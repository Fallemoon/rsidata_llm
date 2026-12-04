#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""逐字符校验 structure + slots 的渲染结果与 gold 是否相等。

gold 不手抄，直接从 `scholar_failure_cases.md` 里解析
（`## Cxx` 段落中 `**期望输出**` 后的第一个 ```sql 代码块），保证唯一权威来源。

除比对结果，还做**分层卫生检查**，确保「结构」和「槽位」没有互相越界：

  结构层  structures/CXX.json   不允许出现写死的值（"text"）
  槽位层  slots/CXX.json        必须覆盖结构里引用的全部 slot，且不含多余绑定

用法：
    python verify.py                # 校验全部
    python verify.py C01            # 只校验指定 case
    python verify.py -v             # 显示 sha256 与完整分层信息
"""
from __future__ import annotations

import hashlib
import json
import re
import sys
from pathlib import Path

from render_sql import render
from to_structure import to_structure

HERE = Path(__file__).resolve().parent
MD_PATH = HERE.parent / "scholar_failure_cases.md"
STRUCT_DIR = HERE / "structures"
SLOT_DIR = HERE / "slots"
CANVAS_DIR = HERE / "canvas"


# ---------------------------------------------------------------- gold 解析

def parse_gold_cases(md_path: Path) -> dict[str, dict[str, str]]:
    """返回 {caseId: {"question":..., "gold":...}}"""
    text = md_path.read_text(encoding="utf-8")
    chunks = re.split(r"^## (C\d+)\s*$", text, flags=re.MULTILINE)

    cases: dict[str, dict[str, str]] = {}
    for i in range(1, len(chunks) - 1, 2):
        case_id = chunks[i].strip()
        body = chunks[i + 1]

        m_input = re.search(
            r"\*\*输入\*\*\s*```text\s*\n(.*?)\n```", body, flags=re.DOTALL
        )
        m_gold = re.search(
            r"\*\*期望输出\*\*\s*```sql\s*\n(.*?)\n```", body, flags=re.DOTALL
        )
        if not m_gold:
            continue
        cases[case_id] = {
            "question": m_input.group(1).strip() if m_input else "",
            "gold": m_gold.group(1),
        }
    return cases


# ---------------------------------------------------------------- 分层卫生

def scan(node: object, texts: list[str], slots: set[str], path: str = "$") -> None:
    """递归收集：写死的值位置、被引用的 slot 名。"""
    if isinstance(node, dict):
        if "text" in node:
            texts.append(path)
        if isinstance(node.get("slot"), str):
            slots.add(node["slot"])
        for key, value in node.items():
            scan(value, texts, slots, f"{path}.{key}")
    elif isinstance(node, list):
        for i, value in enumerate(node):
            scan(value, texts, slots, f"{path}[{i}]")


# ---------------------------------------------------------------- 比对

def sha256(text: str) -> str:
    return hashlib.sha256(text.encode("utf-8")).hexdigest()


def first_diff(a: str, b: str) -> int | None:
    for i, (ca, cb) in enumerate(zip(a, b)):
        if ca != cb:
            return i
    if len(a) != len(b):
        return min(len(a), len(b))
    return None


def describe_diff(gold: str, got: str) -> list[str]:
    lines: list[str] = []
    idx = first_diff(gold, got)
    lines.append(f"    长度: gold={len(gold)}  rendered={len(got)}")
    if idx is not None:
        lo, hi = max(0, idx - 12), min(max(len(gold), len(got)), idx + 12)
        lines.append(f"    首个差异位置: {idx}")
        lines.append(
            f"      gold[{idx}]     = {gold[idx]!r}" if idx < len(gold)
            else f"      gold[{idx}]     = <EOF>"
        )
        lines.append(
            f"      rendered[{idx}] = {got[idx]!r}" if idx < len(got)
            else f"      rendered[{idx}] = <EOF>"
        )
        lines.append(f"      gold     ...{gold[lo:hi]!r}")
        lines.append(f"      rendered ...{got[lo:hi]!r}")
    return lines


# ---------------------------------------------------------------- 主流程

def main(argv: list[str]) -> int:
    verbose = "-v" in argv
    from_canvas = "--canvas" in argv
    wanted = [a for a in argv[1:] if not a.startswith("-")]

    if not MD_PATH.exists():
        print(f"[ERROR] 找不到失败案例文档: {MD_PATH}", file=sys.stderr)
        return 2

    cases = parse_gold_cases(MD_PATH)
    src_dir = CANVAS_DIR if from_canvas else STRUCT_DIR
    files = sorted(src_dir.glob("*.json"))
    if wanted:
        wanted_set = {w.upper() for w in wanted}
        files = [f for f in files if f.stem.upper() in wanted_set]

    if not files:
        print(f"[ERROR] {src_dir} 下没有可校验的文件", file=sys.stderr)
        return 2

    print("=" * 78)
    print(f" 逐字符校验  |  语料: {MD_PATH.name}  |  解析到 {len(cases)} 个 gold")
    print(f" 数据来源: {src_dir.name}/"
          + ("   (画布 ViewState -> to_structure() -> 渲染)" if from_canvas
             else "   (StructurePayload 直接渲染)"))
    print("=" * 78)
    print()

    passed = failed = errored = 0

    for path in files:
        case_id = path.stem.upper()
        if case_id not in cases:
            print(f"  {case_id}  [SKIP] 文档里没有这个 case")
            continue

        gold = cases[case_id]["gold"]

        try:
            raw = json.loads(path.read_text(encoding="utf-8"))
            spec = to_structure(raw) if from_canvas else raw
        except Exception as exc:  # noqa: BLE001
            errored += 1
            print(f"  {case_id}  [ERROR] {src_dir.name} 文件读不了/转不了: {exc}")
            continue

        # ---- 分层卫生检查 ----
        texts: list[str] = []
        ref_slots: set[str] = set()
        scan(spec, texts, ref_slots)

        slot_path = SLOT_DIR / f"{case_id}.json"
        bound: dict[str, str] = {}
        if slot_path.exists():
            bound = json.loads(slot_path.read_text(encoding="utf-8")).get("slots", {})

        missing = ref_slots - set(bound)
        unused = set(bound) - ref_slots

        hygiene_bad = bool(texts) or bool(missing)

        # ---- 渲染 ----
        try:
            got = render(spec, bound)
        except Exception as exc:  # noqa: BLE001
            errored += 1
            print(f"  {case_id}  [ERROR] {type(exc).__name__}: {exc}")
            continue

        # ---- 输出 ----
        if got == gold and not hygiene_bad:
            passed += 1
            print(f"  {case_id}  [PASS]  逐字符相等  ({len(gold)} 字符)")
            sql = spec["sql"]
            print(
                f"      结构: {len(sql.get('from', []))} 表 / "
                f"{len(sql.get('select', []))} 列 / "
                f"{len(sql.get('where', []))} 条件 / "
                f"无内嵌值 {'✓' if not texts else '✗'}"
            )
            print(
                f"      槽位: 引用 {len(ref_slots)} 个，全部已绑定 "
                f"{'✓' if not missing else '✗'}，多余绑定 "
                f"{len(unused)} 个 {'✓' if not unused else '⚠'}"
            )
            if verbose:
                print(f"      sha256: {sha256(gold)}")
                print(f"      slots : {bound}")
        else:
            failed += 1
            reason = "逐字符不等" if got != gold else "分层卫生不合格"
            print(f"  {case_id}  [FAIL]  {reason}")
            if texts:
                print(f"    ✗ 结构里写死了值（属于槽位层）: {texts}")
            if missing:
                print(f"    ✗ slot 未绑定: {sorted(missing)}")
            if unused:
                print(f"    ⚠ 多余的绑定（结构里没引用）: {sorted(unused)}")
            if got != gold:
                for line in describe_diff(gold, got):
                    print(line)
        print()

    total = passed + failed + errored
    print("-" * 78)
    print(f" 结果: {passed}/{total} 通过    (失败 {failed}, 异常 {errored})")
    print("-" * 78)

    if failed or errored:
        return 1
    return 0


if __name__ == "__main__":
    try:
        sys.stdout.reconfigure(encoding="utf-8")  # type: ignore[attr-defined]
    except Exception:
        pass
    raise SystemExit(main(sys.argv))
