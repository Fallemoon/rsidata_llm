#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""逐例核对最终产物 out/llm_intervention.json 的每个条件，定位翻转的案例。"""
from __future__ import annotations

import json
import sys
from pathlib import Path

HERE = Path(__file__).resolve().parent
sys.path.insert(0, str(HERE))
from e2e import parse_gold  # noqa: E402

DATA = json.loads((HERE / "out" / "llm_intervention.json").read_text(encoding="utf-8"))
ROWS = DATA["rows"]

print("=" * 100)
print(" 条件 B：结构完全给定，LLM 只填值")
print("=" * 100)
for r in ROWS:
    b = r.get("B", {})
    flag = "✓" if b.get("exact") else ("值错" if b.get("skeleton") else "骨架错")
    print(f"  {r['case']}  {flag:<5} slots={r.get('B_slots')}")
    if not b.get("exact") and r.get("B_sql"):
        gold = parse_gold(r["case"])
        print(f"        期望: {gold[:160]}")
        print(f"        得到: {r['B_sql'][:160]}")

print()
print("=" * 100)
print(" 条件 C / D：选结构")
print("=" * 100)
for r in ROWS:
    c, d = r.get("C", {}), r.get("D", {})
    print(f"  {r['case']}  C: 选{r.get('C_sid')} {'✓' if c.get('exact') else '✗'}   "
          f"D: 选{r.get('D_sid')} {'✓' if d.get('exact') else '✗'}")
    if not d.get("exact") and r.get("D_sql"):
        gold = parse_gold(r["case"])
        print(f"        期望: {gold[:150]}")
        print(f"        D得到: {r['D_sql'][:150]}")
        print(f"        D槽位: {r.get('D_slots')}")
