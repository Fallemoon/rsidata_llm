#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""用后端实际注册的 flow id 跑完 C01~C10，与 gold 逐字符比对。

背景：远端拉下来的 flow-run.json 把 id 从
  @com.horsecoder.common.whuTalent.dataTesting.core/FLOW_RUN
改成了
  @com.horsecoder.common.whuTalent.skillTesting.core/FLOW_RUN
本脚本用新 id 验证渲染能力是否仍然完好。
"""
from __future__ import annotations

import json
import sys
import urllib.error
import urllib.request
from pathlib import Path

HERE = Path(__file__).resolve().parent
sys.path.insert(0, str(HERE))
from to_structure import to_structure  # noqa: E402
from e2e import parse_gold  # noqa: E402

URL = "http://127.0.0.1:30845/api/engine/flow"
FLOW_IDS = [
    "@com.horsecoder.common.whuTalent.skillTesting.core/FLOW_RUN",   # 新（后端已注册）
    "@com.horsecoder.common.whuTalent.dataTesting.core/FLOW_RUN",    # 旧（前端在用）
]


def post(flow_id: str, envelope: str) -> tuple[int, dict | str]:
    body = json.dumps({"flowId": flow_id, "params": {"structure": envelope}},
                      ensure_ascii=False).encode("utf-8")
    req = urllib.request.Request(URL, data=body,
                                 headers={"Content-Type": "application/json; charset=utf-8"},
                                 method="POST")
    try:
        with urllib.request.urlopen(req, timeout=60) as r:
            return r.status, json.loads(r.read().decode("utf-8"))
    except urllib.error.HTTPError as e:
        return e.code, e.read(400).decode("utf-8", "replace")


def main() -> int:
    for fid in FLOW_IDS:
        print("=" * 90)
        print(f" flow id: {fid}")
        print("=" * 90)
        passed = 0
        for i in range(1, 11):
            cid = f"C{i:02d}"
            canvas = json.loads((HERE / "canvas" / f"{cid}.json").read_text(encoding="utf-8"))
            slots = json.loads((HERE / "slots" / f"{cid}.json").read_text(encoding="utf-8"))["slots"]
            envelope = json.dumps({"structure": to_structure(canvas), "slots": slots},
                                  ensure_ascii=False)
            gold = parse_gold(cid)
            st, body = post(fid, envelope)
            if st != 200 or not isinstance(body, dict):
                print(f"  {cid}  HTTP {st}  {str(body)[:120]}")
                continue
            got = (body.get("data", {}).get("value", {}) or {}).get("result", "")
            ok = got == gold
            passed += ok
            flag = "PASS" if ok else "FAIL"
            print(f"  {cid}  [{flag}]  {len(got)} / {len(gold)} 字符")
            if not ok:
                for n, (a, b) in enumerate(zip(gold, got)):
                    if a != b:
                        print(f"        首个差异 @{n}: gold={a!r} got={b!r}")
                        break
        print(f"\n  合计: {passed}/10\n")
    return 0


if __name__ == "__main__":
    try:
        sys.stdout.reconfigure(encoding="utf-8")  # type: ignore[attr-defined]
    except Exception:
        pass
    raise SystemExit(main())
