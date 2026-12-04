#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""把 C01~C10 的「基线输出 vs 期望输出」结构化拆解，供报告使用。

对每条 SQL 解析出：
    distinct / select 项 / from 表 / where 原子 / groupBy / orderBy
然后按维度做差集：表集合、输出列、过滤字段、子句有无、值。

用法： python compare_before_after.py
"""
from __future__ import annotations

import json
import re
import sys
from pathlib import Path

HERE = Path(__file__).resolve().parent
sys.path.insert(0, str(HERE))
MD = HERE.parent / "scholar_failure_cases.md"

PATTERN = re.compile(
    r"^SELECT (?P<distinct>DISTINCT )?(?P<select>.*?) FROM (?P<from>.*?)"
    r"(?: WHERE (?P<where>.*?))?"
    r"(?: GROUP BY (?P<group>.*?))?"
    r"(?: ORDER BY (?P<order>.*?))?"
    r" ;$"
)


def parse(sql: str) -> dict:
    m = PATTERN.match(sql)
    if not m:
        raise ValueError("cannot parse: " + sql[:80])
    return {
        "distinct": bool(m.group("distinct")),
        "select": [s.strip() for s in m.group("select").split(" , ")],
        "from": [s.strip().split(" AS ")[0] for s in m.group("from").split(" , ")],
        "where": [s.strip() for s in (m.group("where") or "").split(" AND ")] if m.group("where") else [],
        "group": [s.strip() for s in m.group("group").split(" , ")] if m.group("group") else [],
        "order": [s.strip() for s in m.group("order").split(" , ")] if m.group("order") else [],
    }


def atoms_of(where: list[str]) -> tuple[set[str], set[str]]:
    """把 where 原子分成 (过滤, 连接)"""
    filters, joins = set(), set()
    for a in where:
        (joins if " = " in a and a.split(" = ")[0].split(".")[0].strip() == a.split(" = ")[1].split(".")[0].replace("alias0", "").replace("alias1", "").strip()[:0] or (". " not in a and a.count(".") >= 2) else filters).add(a)
    # 简化：含两个 "aliasN." 且中间只有 "=" 的判为连接
    filters, joins = set(), set()
    for a in where:
        if re.match(r"^\w+alias\d\.\w+ = \w+alias\d\.\w+$", a):
            joins.add(a)
        else:
            filters.add(a)
    return filters, joins


def short(atom: str) -> str:
    return atom.replace("alias0", "").replace("alias1", "")


def load_cases() -> dict[str, dict[str, str]]:
    text = MD.read_text(encoding="utf-8")
    chunks = re.split(r"^## (C\d+)\s*$", text, flags=re.MULTILINE)
    out = {}
    for i in range(1, len(chunks) - 1, 2):
        cid = chunks[i].strip()
        body = chunks[i + 1]
        q = re.search(r"\*\*输入\*\*\s*```text\s*\n(.*?)\n```", body, re.S)
        g = re.search(r"\*\*期望输出\*\*\s*```sql\s*\n(.*?)\n```", body, re.S)
        p = re.search(r"\*\*当前实际输出\*\*[^`]*```sql\s*\n(.*?)\n```", body, re.S)
        if g:
            out[cid] = {
                "question": q.group(1).strip() if q else "",
                "gold": g.group(1),
                "pred": p.group(1) if p else "",
            }
    return out


def main() -> int:
    cases = load_cases()
    rows = []
    for cid in [f"C{i:02d}" for i in range(1, 11)]:
        c = cases[cid]
        g = parse(c["gold"])
        p = parse(c["pred"]) if c["pred"] else {"select": [], "from": [], "where": [], "group": [], "order": [], "distinct": False}
        gf, gj = atoms_of(g["where"])
        pf, pj = atoms_of(p["where"])
        rows.append({
            "case": cid,
            "question": c["question"],
            "gold_len": len(c["gold"]),
            "pred_len": len(c["pred"]),
            "same_pos": sum(1 for a, b in zip(c["gold"], c["pred"]) if a == b),
            "tables_gold": len(g["from"]), "tables_pred": len(p["from"]),
            "tables_missing": sorted(set(g["from"]) - set(p["from"])),
            "tables_extra": sorted(set(p["from"]) - set(g["from"])),
            "select_gold": [short(s) for s in g["select"]],
            "select_pred": [short(s) for s in p["select"]],
            "filters_gold": sorted(short(x) for x in gf),
            "filters_pred": sorted(short(x) for x in pf),
            "joins_gold": len(gj), "joins_pred": len(pj),
            "group_gold": len(g["group"]), "group_pred": len(p["group"]),
            "order_gold": [short(x) for x in g["order"]],
            "order_pred": [short(x) for x in p["order"]],
            "distinct_gold": g["distinct"], "distinct_pred": p["distinct"],
        })

    print("=" * 100)
    print(f" {'案例':<5}{'问句':<44}{'gold':>5}{'pred':>6}{'同位':>6}{'表g/p':>7}{'列g/p':>7}{'滤g/p':>7}{'连g/p':>7}{'组g/p':>7}{'序g/p':>7}")
    print("=" * 100)
    for r in rows:
        print(f" {r['case']:<5}{r['question'][:42]:<44}{r['gold_len']:>5}{r['pred_len']:>6}{r['same_pos']:>6}"
              f"{str(r['tables_gold'])+'/'+str(r['tables_pred']):>7}"
              f"{str(len(r['select_gold']))+'/'+str(len(r['select_pred'])):>7}"
              f"{str(len(r['filters_gold']))+'/'+str(len(r['filters_pred'])):>7}"
              f"{str(r['joins_gold'])+'/'+str(r['joins_pred']):>7}"
              f"{str(r['group_gold'])+'/'+str(r['group_pred']):>7}"
              f"{str(len(r['order_gold']))+'/'+str(len(r['order_pred'])):>7}")
    print()
    print("=" * 100)
    print(" 差异明细")
    print("=" * 100)
    for r in rows:
        diffs = []
        if r["tables_missing"]:
            diffs.append(f"基线缺表 {r['tables_missing']}")
        if r["tables_extra"]:
            diffs.append(f"基线多表 {r['tables_extra']}")
        if r["select_gold"] != r["select_pred"]:
            diffs.append(f"输出列 {r['select_pred']} -> {r['select_gold']}")
        if r["filters_gold"] != r["filters_pred"]:
            diffs.append(f"过滤 {r['filters_pred']} -> {r['filters_gold']}")
        if r["joins_gold"] != r["joins_pred"]:
            diffs.append(f"连接数 {r['joins_pred']} -> {r['joins_gold']}")
        if r["group_gold"] != r["group_pred"]:
            diffs.append(f"分组 {r['group_pred']} -> {r['group_gold']}")
        if r["order_gold"] != r["order_pred"]:
            diffs.append(f"排序 {r['order_pred']} -> {r['order_gold']}")
        if r["distinct_gold"] != r["distinct_pred"]:
            diffs.append("DISTINCT 不同")
        print(f"\n {r['case']}  {r['question']}")
        for d in diffs:
            print(f"    · {d}")

    out = HERE / "out" / "before_after.json"
    out.parent.mkdir(exist_ok=True)
    out.write_text(json.dumps(rows, ensure_ascii=False, indent=2), encoding="utf-8")
    print(f"\n 明细已写入 {out}")
    return 0


if __name__ == "__main__":
    try:
        sys.stdout.reconfigure(encoding="utf-8")  # type: ignore[attr-defined]
    except Exception:
        pass
    raise SystemExit(main())
