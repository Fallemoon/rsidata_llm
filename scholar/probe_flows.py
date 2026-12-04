#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""逐跳验证后端的「流通性」：4 个 flow 各打一次，看每跳是否通。

跳 A  FLOW_RUN       画布结构 -> 确定性渲染 -> SQL（已有能力，做回归）
跳 B  FLOW_RETRIEVE  skill 清单检索（给 LLM 看的输入）
跳 C  FLOW_ADD       单个原子 skill（3 + (-5) 应得 -2）
跳 D  FLOW_ADD_ABS   两个 skill 串联编排（|3 + (-5)| = 2 或 |3+(-5)|）

用法： python probe_flows.py [--url http://localhost:30845/api/engine/flow]
"""
from __future__ import annotations

import json
import sys
import time
import urllib.error
import urllib.request
from pathlib import Path

HERE = Path(__file__).resolve().parent
sys.path.insert(0, str(HERE))
from to_structure import to_structure  # noqa: E402

DEFAULT_URL = "http://localhost:30845/api/engine/flow"
FLOW_RUN = "@com.horsecoder.common.whuTalent.skillTesting.core/FLOW_RUN"
FLOW_RETRIEVE = "@com.horsecoder.common.whuTalent.flowTesting.core/FLOW_RETRIEVE"
FLOW_ADD = "@cn.edu.whu/FLOW_ADD"
FLOW_ADD_ABS = "@cn.edu.whu.ymxiong/FLOW_ADD_ABS"


def post(url: str, flow_id: str, params: dict, timeout: int = 90) -> tuple[int, dict | str, float]:
    payload = {"flowId": flow_id, "params": params}
    data = json.dumps(payload, ensure_ascii=False).encode("utf-8")
    req = urllib.request.Request(url, data=data,
                                 headers={"Content-Type": "application/json; charset=utf-8"}, method="POST")
    t0 = time.time()
    try:
        with urllib.request.urlopen(req, timeout=timeout) as r:
            return r.status, json.loads(r.read().decode("utf-8")), time.time() - t0
    except urllib.error.HTTPError as e:
        return e.code, e.read(600).decode("utf-8", "replace"), time.time() - t0
    except Exception as e:
        return -1, f"{type(e).__name__}: {e}", time.time() - t0


def show(label: str, flow_id: str, status, body, dt: float, expect: str = "") -> bool:
    print(f"  [{label}] {flow_id}")
    print(f"         HTTP {status}  {dt:.2f}s")
    text = json.dumps(body, ensure_ascii=False) if isinstance(body, dict) else str(body)
    print(f"         响应: {text[:400]}")
    if expect:
        ok = expect in text
        print(f"         期望包含 {expect!r}: {'✓' if ok else '✗'}")
        return ok
    return status == 200


def main() -> int:
    url = DEFAULT_URL
    if "--url" in sys.argv:
        url = sys.argv[sys.argv.index("--url") + 1]

    canvas = json.loads((HERE / "canvas" / "C01.json").read_text(encoding="utf-8"))
    slots = json.loads((HERE / "slots" / "C01.json").read_text(encoding="utf-8"))["slots"]
    envelope = json.dumps({"structure": to_structure(canvas), "slots": slots}, ensure_ascii=False)

    results = {}

    print("=" * 78)
    print(" 跳 A：FLOW_RUN（结构 -> 确定性渲染 -> SQL）")
    print("=" * 78)
    st, body, dt = post(url, FLOW_RUN, {"structure": envelope})
    results["A"] = show("A", FLOW_RUN, st, body, dt, expect="SELECT DISTINCT PAPERalias0.PAPERID")

    print()
    print("=" * 78)
    print(" 跳 B：FLOW_RETRIEVE（skill 清单）")
    print("=" * 78)
    st, body, dt = post(url, FLOW_RETRIEVE, {"structure": "{}"})
    results["B"] = show("B", FLOW_RETRIEVE, st, body, dt)

    print()
    print("=" * 78)
    print(" 跳 C：FLOW_ADD（单个原子 skill，3 + (-5) 应得 -2）")
    print("=" * 78)
    st, body, dt = post(url, FLOW_ADD, {"num1": 3, "num2": -5})
    results["C"] = show("C", FLOW_ADD, st, body, dt, expect="-2")

    print()
    print("=" * 78)
    print(" 跳 D：FLOW_ADD_ABS（两 skill 串联，3 + (-5) 后取绝对值 应得 2）")
    print("=" * 78)
    st, body, dt = post(url, FLOW_ADD_ABS, {"num1": 3, "num2": -5})
    results["D"] = show("D", FLOW_ADD_ABS, st, body, dt, expect="2.0")

    print()
    print("=" * 78)
    print(f" 小结: A={results.get('A')}  B={results.get('B')}  C={results.get('C')}  D={results.get('D')}")
    print("=" * 78)
    return 0 if all(results.values()) else 1


if __name__ == "__main__":
    try:
        sys.stdout.reconfigure(encoding="utf-8")  # type: ignore[attr-defined]
    except Exception:
        pass
    raise SystemExit(main())
