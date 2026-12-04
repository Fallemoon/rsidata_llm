#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""断点 1 修复：把 flow id 命名空间从 dataTesting 对齐到后端实际注册的 skillTesting。

只替换 `com.horsecoder.common.whuTalent.dataTesting.core` 这一段，
不会影响 `next.config.ts` 里的代理路径 `/dataTesting-core/xxx`（那是 URL 前缀，不是 flow id）。
"""
from pathlib import Path

OLD = "com.horsecoder.common.whuTalent.dataTesting.core"
NEW = "com.horsecoder.common.whuTalent.skillTesting.core"

PLAT = Path(r"D:\program_develop\rsidata\rsi-data-platform")
SCH = Path(r"D:\program_develop\data_analysis\scholar")

TARGETS = [
    PLAT / "src/flows/com.horsecoder.common.whuTalent.dataTesting.core/Run/index.ts",
    PLAT / "src/flows/com.horsecoder.common.whuTalent.dataTesting.core/Run/flow.json",
    PLAT / "src/flows/flows.ts",
    SCH / "e2e.py",
    SCH / "e2e_ts.mjs",
    SCH / "e2e_runall.mjs",
    SCH / "make_request.py",
    SCH / "probe_flows.py",
]

total = 0
for p in TARGETS:
    if not p.exists():
        print(f"  [跳过] 不存在: {p}")
        continue
    text = p.read_text(encoding="utf-8")
    n = text.count(OLD)
    if n == 0:
        print(f"  [无变化] {p.name}")
        continue
    p.write_text(text.replace(OLD, NEW), encoding="utf-8", newline="\n")
    total += n
    print(f"  [已改] {p.parent.name}/{p.name}  {n} 处")
print(f"\n  合计替换 {total} 处")
