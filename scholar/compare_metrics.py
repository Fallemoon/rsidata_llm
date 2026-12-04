#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""一次性统计：用语料真实数据支撑「基线 vs 结构编排」的对照。"""
import re
import sys
from pathlib import Path

MD = Path(__file__).resolve().parent.parent / "scholar_failure_cases.md"
text = MD.read_text(encoding="utf-8")
chunks = re.split(r"^## (C\d+)\s*$", text, flags=re.MULTILINE)

FENCE_SQL = "```sql"

cases = {}
for i in range(1, len(chunks) - 1, 2):
    cid = chunks[i].strip()
    body = chunks[i + 1]
    gold_m = re.search(
        r"\*\*期望输出\*\*\s*" + re.escape(FENCE_SQL) + r"\s*\n(.*?)\n```",
        body, flags=re.DOTALL)
    pred_m = re.search(
        r"\*\*当前实际输出\*\*[^`]*" + re.escape(FENCE_SQL) + r"\s*\n(.*?)\n```",
        body, flags=re.DOTALL)
    if gold_m:
        cases[cid] = {
            "gold": gold_m.group(1),
            "pred": pred_m.group(1) if pred_m else "",
        }


def n_tables(sql: str) -> int:
    m = re.search(r"FROM (.*?) (?:WHERE|GROUP BY|ORDER BY|;)", sql)
    return m.group(1).count(" , ") + 1 if m else 0


def n_and(sql: str) -> int:
    return sql.count(" AND ") + (1 if " WHERE " in sql else 0)


print(f"解析到 {len(cases)} 个案例")
print()
hdr = f"{'案例':<6}{'gold长度':>9}{'预测长度':>9}{'逐位相同':>9}{'表(gold)':>10}{'表(预测)':>10}{'表数差':>8}"
print("  " + hdr)
print("  " + "-" * len(hdr))
tot_g = tot_p = 0
same_sum = 0
tab_diff = 0
for cid, v in cases.items():
    g, p = v["gold"], v["pred"]
    tot_g += len(g)
    tot_p += len(p)
    same = sum(1 for a, b in zip(g, p) if a == b)
    same_sum += same
    tg, tp = n_tables(g), n_tables(p)
    tab_diff += abs(tg - tp)
    flag = "" if tg == tp else "  ←"
    print(f"  {cid:<6}{len(g):>9}{len(p):>9}{same:>9}{tg:>10}{tp:>10}{abs(tg - tp):>8}{flag}")
print()
print(f"  gold 总字符 {tot_g} / 预测总字符 {tot_p}")
print(f"  12 个案例里，表数量不一致的: {tab_diff} 处差异累计")
print()

# 每个案例：gold 有几个「结构决策」
print("  每个案例的「结构决策」个数（我的方案里需要人/LLM 定的离散位）")
print("  " + "-" * 66)
print(f"  {'案例':<6}{'表':>4}{'列':>4}{'条件':>5}{'DISTINCT':>9}{'GROUP':>7}{'ORDER':>7}{'合计位':>8}")
print("  " + "-" * 66)
for cid, v in cases.items():
    g = v["gold"]
    sel = re.search(r"SELECT (DISTINCT )?(.*?) FROM", g)
    distinct = 1 if (sel and sel.group(1)) else 0
    cols = sel.group(2).count(" , ") + 1 if sel else 0
    wh = re.search(r"WHERE (.*?)(?: GROUP BY| ORDER BY| ;)", g)
    ncond = len(wh.group(1).split(" AND ")) if wh else 0
    grp = 1 if " GROUP BY " in g else 0
    ordr = 1 if " ORDER BY " in g else 0
    tables = n_tables(g)
    total = tables + cols + ncond + distinct + grp + ordr
    print(f"  {cid:<6}{tables:>4}{cols:>4}{ncond:>5}{distinct:>9}{grp:>7}{ordr:>7}{total:>8}")
print()
print("  注：'表' '列' '条件' 是计数的下限（实际决策是『选哪张表/哪一列/哪个字段』），")
print("      真正的可选空间比这几个数字大得多。")
