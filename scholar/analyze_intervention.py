#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""分析 exp_structure_constraint.py 的产出，量化各条件的失败类型。"""
from __future__ import annotations

import json
import re
import sys
from pathlib import Path

HERE = Path(__file__).resolve().parent
sys.path.insert(0, str(HERE))
from compare_before_after import parse, atoms_of, short  # noqa: E402
from e2e import parse_gold                        # noqa: E402

DATA = json.loads((HERE / "out" / "llm_intervention.json").read_text(encoding="utf-8"))
ROWS = DATA["rows"]


def char_ratio(a: str, b: str) -> float:
    if not a or not b:
        return 0.0
    return sum(1 for x, y in zip(a, b) if x == y) / max(len(a), len(b))


print("=" * 92)
print(" A 条件（自由生成）的失败类型分布")
print("=" * 92)
counts: dict[str, int] = {}
for r in ROWS:
    sql = r.get("A_sql", "")
    gold = parse_gold(r["case"])
    types = []
    if not sql:
        types.append("空输出")
    else:
        if re.search(r"\b(?!AS\b)[A-Z_]+ [A-Z_]+alias0", sql) and " AS " not in sql:
            types.append("别名缺 AS")
        if " LIKE " in sql:
            types.append("用了 LIKE")
        if "%" in sql:
            types.append("值里带 %")
        if "COUNT( * )" in sql or "COUNT(*)" in sql:
            types.append("COUNT(*) 而非具体列")
        try:
            g, p = parse(gold), parse(sql)
            if set(g["from"]) != set(p["from"]):
                types.append(f"表集合错({len(p['from'])}vs{len(g['from'])})")
            if len(g["select"]) != len(p["select"]):
                types.append(f"输出列数 {len(p['select'])}vs{len(g['select'])}")
            gf, _ = atoms_of(g["where"])
            pf, _ = atoms_of(p["where"])
            gl = sorted(short(x) for x in gf)
            pl = sorted(short(x) for x in pf)
            if gl != pl and len(gl) == len(pl):
                types.append("值/字段不一致")
        except ValueError:
            types.append("SQL 解析失败")
        # 值大小写被改动
        gv = re.findall(r'" ([^"]+) "', gold)
        pv = re.findall(r'" ([^"]+) "', sql)
        if gv and pv and any(a.lower() == b.lower() and a != b for a, b in zip(gv, pv)):
            types.append("值大小写被改")
    for t in types:
        counts[t] = counts.get(t, 0) + 1
    ratio = char_ratio(sql, gold)
    print(f"  {r['case']}  字符匹配 {ratio*100:5.1f}%   {'、'.join(types) or '—'}")

print()
for k, v in sorted(counts.items(), key=lambda kv: -kv[1]):
    print(f"  {k:<24} {v:>2} 例")

print()
print("=" * 92)
print(" 三个条件的字符级接近度（说明 A 不是差一点，而是结构就错了）")
print("=" * 92)
for key, label in (("A_sql", "A 自由生成"), ("B_sql", "B 结构给定"), ("C_sql", "C 结构目录")):
    vals = []
    for r in ROWS:
        if r.get(key):
            vals.append(char_ratio(r[key], parse_gold(r["case"])))
    if vals:
        print(f"  {label:<14} 平均字符匹配 {sum(vals)/len(vals)*100:5.1f}%   最低 {min(vals)*100:5.1f}%")

print()
print("=" * 92)
print(" C 条件里唯一的失败")
print("=" * 92)
for r in ROWS:
    if r.get("C_sid") and r["C_sid"] != r["case"]:
        print(f"  {r['case']}  问句: {r['question']}")
        print(f"    选了 {r['C_sid']}（同一族：AUTHOR -> WRITES -> PAPER）")
        gold = parse_gold(r["case"])
        print(f"    期望: {gold[:150]}")
        print(f"    得到: {r.get('C_sql','')[:150]}")
        print(f"    槽位: {r.get('C_slots')}")

print()
print("=" * 92)
print(" B 条件：LLM 只填值时的准确率（结构完全给定）")
print("=" * 92)
for r in ROWS:
    ok = r.get("B", {}).get("exact")
    print(f"  {r['case']}  {'✓' if ok else '✗'}  slots={r.get('B_slots')}")
