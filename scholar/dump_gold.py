#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""把 md 里所有 gold / 预测 SQL 原样打出来，便于人工反推结构。"""
import re
import sys
from pathlib import Path

HERE = Path(__file__).resolve().parent
MD = HERE.parent / "scholar_failure_cases.md"

text = MD.read_text(encoding="utf-8")
chunks = re.split(r"^## (C\d+)\s*$", text, flags=re.MULTILINE)

want = sys.argv[1:] or [f"C{i:02d}" for i in range(1, 13)]

for i in range(1, len(chunks) - 1, 2):
    cid = chunks[i].strip()
    if cid not in want:
        continue
    body = chunks[i + 1]
    q = re.search(r"\*\*输入\*\*\s*```text\s*\n(.*?)\n```", body, re.S)
    g = re.search(r"\*\*期望输出\*\*\s*```sql\s*\n(.*?)\n```", body, re.S)
    p = re.search(r"\*\*当前实际输出\*\*[^`]*```sql\s*\n(.*?)\n```", body, re.S)
    print("=" * 78)
    print(f" {cid}   问句: {q.group(1).strip() if q else '?'}")
    print("=" * 78)
    print()
    print(" GOLD:")
    print("   " + (g.group(1) if g else "<无>"))
    print()
    if p:
        print(" 预测:")
        print("   " + p.group(1))
        print()
