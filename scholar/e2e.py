#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""端到端验证：画布数据 -> 请求体 -> POST 后端 -> 渲染 SQL -> 与 gold 逐字符比对。

这一步验证的是**真实链路**，不是本地渲染器：
    canvas/CXX.json + slots/CXX.json
        -> to_structure()               (基座转结构化数据)
        -> POST /api/engine/flow        (rsi-data-spring-boot 的 FlowCodeRun)
        -> ScholarSqlRenderer           (后端 Java 版渲染器)
        -> 返回 SQL
        -> 与 scholar_failure_cases.md 里的 gold 逐字符比对

用法：
    python e2e.py                       # 跑 canvas/ 下全部案例
    python e2e.py C01                   # 只跑指定案例
    python e2e.py --url http://localhost:3000/dataTesting-core/api/engine/flow
"""
from __future__ import annotations

import hashlib
import json
import re
import sys
import urllib.error
import urllib.request
from pathlib import Path

HERE = Path(__file__).resolve().parent
sys.path.insert(0, str(HERE))

from to_structure import to_structure  # noqa: E402

FLOW_ID = "@com.horsecoder.common.whuTalent.skillTesting.core/FLOW_RUN"
DEFAULT_URL = "http://localhost:3000/dataTesting-core/api/engine/flow"


def parse_gold(case_id: str) -> str:
    md = (HERE.parent / "scholar_failure_cases.md").read_text(encoding="utf-8")
    chunks = re.split(r"^## (C\d+)\s*$", md, flags=re.MULTILINE)
    for i in range(1, len(chunks) - 1, 2):
        if chunks[i].strip() != case_id:
            continue
        m = re.search(r"\*\*期望输出\*\*\s*```sql\s*\n(.*?)\n```", chunks[i + 1], re.S)
        if m:
            return m.group(1)
    raise KeyError(f"gold not found for {case_id}")


def post(url: str, payload: dict, timeout: int = 120) -> dict:
    data = json.dumps(payload, ensure_ascii=False).encode("utf-8")
    req = urllib.request.Request(
        url, data=data, headers={"Content-Type": "application/json; charset=utf-8"}, method="POST"
    )
    with urllib.request.urlopen(req, timeout=timeout) as resp:
        return json.loads(resp.read().decode("utf-8"))


def run_case(case_id: str, url: str) -> tuple[str, str, str]:
    """返回 (状态, 后端 SQL, gold)"""
    canvas = json.loads((HERE / "canvas" / f"{case_id}.json").read_text(encoding="utf-8"))
    slots = json.loads((HERE / "slots" / f"{case_id}.json").read_text(encoding="utf-8"))["slots"]

    envelope = {"structure": to_structure(canvas), "slots": slots}
    body = {"flowId": FLOW_ID, "params": {"structure": json.dumps(envelope, ensure_ascii=False)}}

    resp = post(url, body)
    got = resp.get("data", {}).get("value", {}).get("result", "")
    if got is None:
        got = ""
    gold = parse_gold(case_id)
    status = "PASS" if got == gold else "FAIL"
    return status, got, gold


def main(argv: list[str]) -> int:
    url = DEFAULT_URL
    if "--url" in argv:
        url = argv[argv.index("--url") + 1]
        argv = [a for a in argv if a != "--url" and a != url]

    wanted = [a.upper() for a in argv[1:] if not a.startswith("-")]
    files = sorted((HERE / "canvas").glob("*.json"))
    cases = wanted or [f.stem.upper() for f in files]

    print("=" * 78)
    print(f" 端到端验证  |  POST {url}")
    print("=" * 78)
    print()

    passed = failed = 0
    for case_id in cases:
        try:
            status, got, gold = run_case(case_id, url)
        except urllib.error.URLError as exc:
            print(f"  {case_id}  [NET] {exc}")
            failed += 1
            continue
        except Exception as exc:  # noqa: BLE001
            print(f"  {case_id}  [ERR] {type(exc).__name__}: {exc}")
            failed += 1
            continue

        if status == "PASS":
            passed += 1
            print(f"  {case_id}  [PASS]  后端返回与 gold 逐字符相等 ({len(got)} 字符)")
            print(f"       {got[:110]}{'...' if len(got) > 110 else ''}")
        else:
            failed += 1
            print(f"  {case_id}  [FAIL]  长度 got={len(got)} gold={len(gold)}")
            idx = next(
                (i for i, (a, b) in enumerate(zip(gold, got)) if a != b),
                min(len(gold), len(got)),
            )
            print(f"       首个差异 @ {idx}")
            print(f"       gold: {gold[max(0, idx - 20):idx + 20]!r}")
            print(f"       got : {got[max(0, idx - 20):idx + 20]!r}")
        print()

    total = passed + failed
    print("-" * 78)
    print(f" 结果: {passed}/{total} 通过")
    print("-" * 78)
    return 0 if failed == 0 else 1


if __name__ == "__main__":
    try:
        sys.stdout.reconfigure(encoding="utf-8")  # type: ignore[attr-defined]
    except Exception:
        pass
    raise SystemExit(main(sys.argv))
