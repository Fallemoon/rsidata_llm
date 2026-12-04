#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""实验：用前端的「编排结构」约束 LLM 的输出，量化干预效果。

三个条件，同一批问句（C01~C10）、同一个 gold、同一个逐字符判定：

  A  自由生成     只给 schema + 问句，让 LLM 直接写整条 SQL     ← 对照组（= 基线做法）
  B  结构给定     把画布结构交给 LLM，只让它填 slot 值          ← 上界：结构完全锁定骨架
  C  结构目录     给一份 10 个候选结构的菜单，让 LLM 选 + 填值   ← 下一阶段的真实形态

每层都算三个指标：
  骨架正确   表集合 / 输出列 / 过滤字段 / 子句 与 gold 一致（忽略字面量）
  值正确     过滤条件里的字面量与 gold 一致
  逐字符     整条 SQL 与 gold 完全相等（唯一真正的判定标准）

用法： python exp_structure_constraint.py [--n 3] [--cond ABC]
"""
from __future__ import annotations

import json
import re
import ssl
import sys
import time
import urllib.error
import urllib.request
from pathlib import Path

HERE = Path(__file__).resolve().parent
sys.path.insert(0, str(HERE))
from render_sql import render          # noqa: E402
from e2e import parse_gold             # noqa: E402
from compare_before_after import parse, atoms_of, short   # noqa: E402

def _find_key_file() -> Path:
    """密钥位置：环境变量 GPT_KEY_FILE > 本仓库 projects/ 下 > 本地源码目录。"""
    import os
    cands = []
    if os.environ.get("GPT_KEY_FILE"):
        cands.append(Path(os.environ["GPT_KEY_FILE"]))
    cands.append(HERE.parent / "projects" / "rsi-data-spring-boot" / "core-integration"
                 / "src" / "main" / "resources" / "gpt-key" / "key.json")
    cands.append(Path(r"D:\program_develop\rsidata\rsi-data-spring-boot\core-integration"
                      r"\src\main\resources\gpt-key\key.json"))
    for c in cands:
        if c.exists():
            return c
    raise SystemExit(
        "找不到 gpt-key/key.json。请设置环境变量 GPT_KEY_FILE，"
        "或把 projects/rsi-data-spring-boot/.../gpt-key/key.example.json 复制为 key.json 后填入 url/key/model")


KEY_FILE = _find_key_file()
OUT = HERE / "out"
CASES = [f"C{i:02d}" for i in range(1, 11)]

# ---- schema（用于 prompt）；下面会断言它覆盖 structures 里出现的所有字段 ----
SCHEMA = """PAPER(PAPERID, TITLE, YEAR, VENUEID, JOURNALID)
AUTHOR(AUTHORID, AUTHORNAME)
WRITES(AUTHORID, PAPERID)
KEYPHRASE(KEYPHRASEID, KEYPHRASENAME)
PAPERKEYPHRASE(PAPERID, KEYPHRASEID)
CITE(CITINGPAPERID, CITEDPAPERID)
VENUE(VENUEID, VENUENAME)
JOURNAL(JOURNALID, JOURNALNAME)
DATASET(DATASETID)
PAPERDATASET(PAPERID, DATASETID)"""

FKS = """WRITES.AUTHORID = AUTHOR.AUTHORID
WRITES.PAPERID = PAPER.PAPERID
PAPERKEYPHRASE.KEYPHRASEID = KEYPHRASE.KEYPHRASEID
PAPER.PAPERID = PAPERKEYPHRASE.PAPERID
PAPERDATASET.DATASETID = DATASET.DATASETID
PAPERKEYPHRASE.PAPERID = PAPERDATASET.PAPERID
PAPER.PAPERID = CITE.CITEDPAPERID
VENUE.VENUEID = PAPER.VENUEID
WRITES.PAPERID = PAPERKEYPHRASE.PAPERID
PAPER.JOURNALID = JOURNAL.JOURNALID"""

STYLE = """Formatting rules (must follow exactly):
- one line, no markdown, no explanation
- table and column names in UPPER CASE; each table aliased as <TABLE>alias0
- FROM tables separated by " , " and sorted by table name
- WHERE conditions joined by " AND " and sorted by the whole expression (ASCII)
- string literals written as " value " (exactly one space inside each quote)
- end the statement with " ;"
"""


# ============================================================ LLM 调用
def make_caller():
    cfg = json.loads(KEY_FILE.read_text(encoding="utf-8"))
    ctx = ssl.create_default_context()
    ctx.check_hostname = False
    ctx.verify_mode = ssl.CERT_NONE
    opener = urllib.request.build_opener(urllib.request.ProxyHandler({}),
                                        urllib.request.HTTPSHandler(context=ctx))
    usage_total = {"prompt_tokens": 0, "completion_tokens": 0}

    def call(prompt: str, max_tokens: int = 900) -> str:
        payload = {"model": cfg["model"],
                   "messages": [{"role": "user", "content": prompt}],
                   "max_tokens": max_tokens}
        body = json.dumps(payload).encode("utf-8")
        req = urllib.request.Request(cfg["url"], data=body, headers={
            "Authorization": cfg["key"], "Content-Type": "application/json",
            "Accept": "application/json"})
        for attempt in range(2):
            try:
                with opener.open(req, timeout=120) as r:
                    data = json.loads(r.read().decode("utf-8"))
                u = data.get("usage") or {}
                usage_total["prompt_tokens"] += u.get("prompt_tokens", 0)
                usage_total["completion_tokens"] += u.get("completion_tokens", 0)
                return data["choices"][0]["message"]["content"]
            except Exception as exc:  # noqa: BLE001
                if attempt == 1:
                    raise
                time.sleep(2)
        return ""

    return call, usage_total


def strip_fence(text: str) -> str:
    text = text.strip()
    text = re.sub(r"^```[a-zA-Z]*", "", text).strip()
    if text.endswith("```"):
        text = text[:-3].strip()
    return text


def extract_json(text: str) -> dict:
    text = strip_fence(text)
    try:
        return json.loads(text)
    except json.JSONDecodeError:
        pass
    m = re.search(r"\{.*\}", text, re.S)
    if m:
        try:
            return json.loads(m.group(0))
        except json.JSONDecodeError:
            pass
    raise ValueError(f"无法解析成 JSON: {text[:160]!r}")


# ============================================================ 结构 / 目录
def load_structure(cid: str) -> dict:
    return json.loads((HERE / "structures" / f"{cid}.json").read_text(encoding="utf-8"))


def load_question(cid: str) -> str:
    md = (HERE.parent / "scholar_failure_cases.md").read_text(encoding="utf-8")
    chunks = re.split(r"^## (C\d+)\s*$", md, flags=re.MULTILINE)
    for i in range(1, len(chunks) - 1, 2):
        if chunks[i].strip() == cid:
            m = re.search(r"\*\*输入\*\*\s*```text\s*\n(.*?)\n```", chunks[i + 1], re.S)
            if m:
                return m.group(1).strip()
    raise KeyError(cid)


def catalog_entry(cid: str, with_purpose: bool = False) -> dict:
    """中立的"结构签名"—— 不含问句、不含 notes，只描述骨架。

    with_purpose=True 时追加一句"用途描述"（模拟 skill 清单里的人工描述）。
    """
    spec = load_structure(cid)["sql"]
    filters = []
    for w in spec.get("where", []):
        if w.get("type") == "compare":
            filters.append({"field": w["field"], "op": w["op"], "slot": w["value"].get("slot")})
    entry = {
        "id": cid,
        "tables": spec["from"],
        "select": [s.get("field") or f"COUNT({s['agg']['arg']})" for s in spec["select"]],
        "filters": filters,
        "groupBy": spec.get("groupBy", []),
        "orderBy": [o.get("expr") or o.get("field") for o in spec.get("orderBy", [])],
    }
    if with_purpose:
        entry["purpose"] = PURPOSE.get(cid, "")
    return entry


# 每个结构的一句"用途描述"（人工撰写，模拟 skill 清单里的 description）
PURPOSE = {
    "C01": "Return the paper IDs whose title is exactly the given title string.",
    "C02": "Return the venue IDs for a venue whose name is the given string.",
    "C03": "Return the paper IDs written by an author, most recent first (ordered by year descending).",
    "C04": "Return the paper IDs of papers that carry the given keyphrase.",
    "C05": "List an author's papers as paper ID + year (no ordering, no aggregation).",
    "C06": "Return the dataset IDs of datasets used by papers carrying the given keyphrase.",
    "C07": "Count how many times the papers written by an author have been cited.",
    "C08": "Among papers of a given venue and year, return paper ID + citation count, most cited first.",
    "C09": "Count the distinct papers written by an author that carry a given keyphrase.",
    "C10": "Count the papers published in a given journal in a given year.",
}


# ============================================================ 三个条件
def run_A(call, cid: str, question: str) -> str:
    prompt = (f"You are a SQL generator for a scholarly database.\n\nSchema:\n{SCHEMA}\n\n"
              f"Foreign keys:\n{FKS}\n\n{STYLE}\n"
              f"Question: {question}\n\nSQL:")
    return strip_fence(call(prompt))


def run_B(call, cid: str, question: str) -> tuple[str, dict]:
    struct = load_structure(cid)
    struct_txt = json.dumps(struct["sql"], ensure_ascii=False, indent=2)
    prompt = (f"Schema:\n{SCHEMA}\n\n"
              f"A SQL structure has already been decided by a human. "
              f"Do NOT change the structure (do not add/remove tables, columns, filters or clauses). "
              f"Your only job: read the question and fill in the value of every slot.\n\n"
              f"Structure:\n{struct_txt}\n\n"
              f"Question: {question}\n\n"
              f"Output ONLY a JSON object mapping slot name -> literal value "
              f"(numbers as JSON numbers, strings without the surrounding double spaces).\n"
              f"Example: {{\"title0\": \"machine networks for one shot learning\"}}")
    got = extract_json(call(prompt))
    slots = {k: v for k, v in got.items() if isinstance(v, (str, int, float))}
    return render(struct, {k: str(v) for k, v in slots.items()}), slots


def run_C(call, cid: str, question: str, catalog: dict, with_purpose: bool = False) -> tuple[str, str, dict]:
    cat_txt = json.dumps([catalog[c] for c in CASES], ensure_ascii=False)
    extra = ("Each entry also carries a human-written `purpose` describing what that structure "
             "is for — use it to disambiguate.\n\n" if with_purpose else "")
    prompt = (f"Schema:\n{SCHEMA}\n\nForeign keys:\n{FKS}\n\n"
              f"Below is a catalog of pre-approved SQL structures. "
              f"Pick the ONE structure that answers the question, then fill its slots.\n\n"
              f"{extra}"
              f"Catalog:\n{cat_txt}\n\n"
              f"Question: {question}\n\n"
              f"Output ONLY JSON: {{\"structureId\": \"<one id from the catalog>\", "
              f"\"slots\": {{\"<slot>\": <value>}}}}")
    got = extract_json(call(prompt))
    sid = str(got.get("structureId") or "").strip()
    slots = got.get("slots") or {}
    slots = {k: str(v) for k, v in slots.items() if isinstance(v, (str, int, float))}
    if sid not in CASES:
        raise ValueError(f"选了不在目录里的 id: {sid!r}")
    return sid, render(load_structure(sid), slots), slots

# ============================================================ 三层判定
def judge(got: str, gold: str) -> dict:
    if not got:
        return {"skeleton": False, "values": False, "exact": False}
    try:
        g, p = parse(gold), parse(got)
    except ValueError:
        return {"skeleton": False, "values": False, "exact": got == gold}
    gf, _ = atoms_of(g["where"])
    pf, _ = atoms_of(p["where"])

    def head(a: str) -> str:
        m = re.match(r"^(\w+\.\w+ \S+) ", a)
        return m.group(1) if m else a

    skeleton = (
        set(g["from"]) == set(p["from"])
        and [short(x) for x in g["select"]] == [short(x) for x in p["select"]]
        and sorted(head(short(x)) for x in gf) == sorted(head(short(x)) for x in pf)
        and len(gf) == len(pf)
        and len(g["group"]) == len(p["group"])
        and len(g["order"]) == len(p["order"])
        and g["distinct"] == p["distinct"]
    )
    values = sorted(short(x) for x in gf) == sorted(short(x) for x in pf) if skeleton else False
    return {"skeleton": skeleton, "values": values, "exact": got == gold}


# ============================================================ 主流程
def main() -> int:
    n = 10
    conds = "ABCD"
    if "--n" in sys.argv:
        n = int(sys.argv[sys.argv.index("--n") + 1])
    if "--cond" in sys.argv:
        conds = sys.argv[sys.argv.index("--cond") + 1]

    subjects = CASES[:n]
    call, usage = make_caller()
    catalog = {c: catalog_entry(c) for c in CASES}
    OUT.mkdir(exist_ok=True)

    rows, raw = [], {}
    for cid in subjects:
        q = load_question(cid)
        gold = parse_gold(cid)
        r = {"case": cid, "question": q}
        print(f"\n{'='*96}\n {cid}  {q[:70]}\n{'='*96}")

        if "A" in conds:
            try:
                sql = run_A(call, cid, q)
                r["A_sql"], r["A"] = sql, judge(sql, gold)
            except Exception as exc:  # noqa: BLE001
                r["A"] = {"skeleton": False, "values": False, "exact": False}
                r["A_err"] = str(exc)[:120]
            print(f"  A 自由生成  骨架={r['A']['skeleton']!s:<5} 值={r['A']['values']!s:<5} 逐字符={r['A']['exact']}")
            if "A_sql" in r:
                print(f"    {r['A_sql'][:150]}")

        if "B" in conds:
            try:
                sql, slots = run_B(call, cid, q)
                r["B_sql"], r["B_slots"], r["B"] = sql, slots, judge(sql, gold)
            except Exception as exc:  # noqa: BLE001
                r["B"] = {"skeleton": False, "values": False, "exact": False}
                r["B_err"] = str(exc)[:120]
            print(f"  B 结构给定  骨架={r['B']['skeleton']!s:<5} 值={r['B']['values']!s:<5} 逐字符={r['B']['exact']}")
            if "B_slots" in r:
                print(f"    slots={r['B_slots']}")

        if "C" in conds:
            try:
                sid, sql, slots = run_C(call, cid, q, catalog)
                r["C_sid"], r["C_sql"], r["C_slots"], r["C"] = sid, sql, slots, judge(sql, gold)
                r["C_pick_ok"] = (sid == cid)
            except Exception as exc:  # noqa: BLE001
                r["C"] = {"skeleton": False, "values": False, "exact": False}
                r["C_pick_ok"] = False
                r["C_err"] = str(exc)[:120]
            print(f"  C 结构目录  选对={r['C_pick_ok']!s:<5} 骨架={r['C']['skeleton']!s:<5} "
                  f"值={r['C']['values']!s:<5} 逐字符={r['C']['exact']}  (选 {r.get('C_sid')})")

        if "D" in conds:
            try:
                sid, sql, slots = run_C(call, cid, q, catalog, with_purpose=True)
                r["D_sid"], r["D_sql"], r["D_slots"], r["D"] = sid, sql, slots, judge(sql, gold)
                r["D_pick_ok"] = (sid == cid)
            except Exception as exc:  # noqa: BLE001
                r["D"] = {"skeleton": False, "values": False, "exact": False}
                r["D_pick_ok"] = False
                r["D_err"] = str(exc)[:120]
            print(f"  D 带描述    选对={r['D_pick_ok']!s:<5} 骨架={r['D']['skeleton']!s:<5} "
                  f"值={r['D']['values']!s:<5} 逐字符={r['D']['exact']}  (选 {r.get('D_sid')})")

        rows.append(r)

    print(f"\n\n{'#'*96}\n# 汇总（{len(subjects)} 个案例）\n{'#'*96}")
    hdr = f"{'条件':<16}{'骨架对':>8}{'值对':>8}{'逐字符':>9}"
    print(hdr)
    print("-" * 44)
    for key, label in (("A", "A 自由生成"), ("B", "B 结构给定"),
                       ("C", "C 结构目录"), ("D", "D 目录+描述")):
        if f"{key}" not in rows[0] and f"{key}_sql" not in rows[0] and f"{key}_sid" not in rows[0]:
            continue
        sk = sum(1 for r in rows if r.get(key, {}).get("skeleton"))
        vl = sum(1 for r in rows if r.get(key, {}).get("values"))
        ex = sum(1 for r in rows if r.get(key, {}).get("exact"))
        print(f"{label:<16}{sk:>7}/{len(rows)}{vl:>7}/{len(rows)}{ex:>8}/{len(rows)}")
    for key in ("C", "D"):
        if key in conds:
            pick = sum(1 for r in rows if r.get(f"{key}_pick_ok"))
            print(f"{key + ' 里结构选对':<16}{pick:>7}/{len(rows)}")
    print(f"\n  token 用量: prompt={usage['prompt_tokens']}  completion={usage['completion_tokens']}")

    out_name = "llm_intervention.json" if (n >= len(CASES) and conds == "ABCD") \
        else f"llm_intervention_{conds}_{n}.json"
    (OUT / out_name).write_text(
        json.dumps({"usage": usage, "rows": rows}, ensure_ascii=False, indent=2), encoding="utf-8")
    print(f"  明细: {OUT / out_name}")
    return 0


if __name__ == "__main__":
    try:
        sys.stdout.reconfigure(encoding="utf-8")  # type: ignore[attr-defined]
    except Exception:
        pass
    raise SystemExit(main())
