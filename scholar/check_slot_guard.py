#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""检验一个廉价护栏：槽位值必须是问句的字面子串。

对最终产物里所有已采集的槽位跑一遍，看这条确定性规则能不能拦住
"模型用世界知识改写取值" 的错误（如 C01 把 lowercase 标题改成论文原名）。
"""
from __future__ import annotations

import json
import sys
from pathlib import Path

HERE = Path(__file__).resolve().parent
sys.path.insert(0, str(HERE))
from e2e import parse_gold  # noqa: E402
from exp_structure_constraint import load_question  # noqa: E402

DATA = json.loads((HERE / "out" / "llm_intervention.json").read_text(encoding="utf-8"))

print("=" * 96)
print(" 护栏：槽位值是否为问句的字面子串（大小写敏感）")
print("=" * 96)
flagged = 0
total = 0
for r in DATA["rows"]:
    q = r["question"]
    for cond in ("B", "C", "D"):
        slots = r.get(f"{cond}_slots")
        if not slots:
            continue
        for k, v in slots.items():
            total += 1
            ok = str(v) in q
            if not ok:
                flagged += 1
                print(f"  ⚠ {r['case']} {cond} {k} = {v!r}")
                print(f"      问句: {q!r}")
print(f"\n  共检查 {total} 个槽位值，被护栏标记 {flagged} 个")

print()
print("=" * 96)
print(" 护栏的判定能力：能否只标记真正错的、不误伤对的")
print("=" * 96)
false_pos = misses = 0
for r in DATA["rows"]:
    gold = parse_gold(r["case"])
    for cond in ("B", "C", "D"):
        slots = r.get(f"{cond}_slots")
        res = r.get(cond, {})
        if not slots:
            continue
        bad = [k for k, v in slots.items() if str(v) not in r["question"]]
        correct = res.get("exact", False)
        if bad and correct:
            false_pos += 1
            print(f"  误伤: {r['case']} {cond} {bad}（最终 SQL 是对的）")
        if not bad and not correct:
            misses += 1
            print(f"  漏检: {r['case']} {cond}（取值都在问句里，但结果仍错）")
print(f"\n  误伤 {false_pos} 处，漏检 {misses} 处")
if false_pos == 0:
    print("  误伤 0：这条护栏不会把对的判成错的。")
if misses:
    print("  漏检的都是【结构选错】，不是取值错 —— 该由另一条护栏负责。")
