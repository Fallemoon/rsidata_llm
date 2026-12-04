#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""端到端测试：把 canvas/CXX.json 转成前端将要发送的请求体，写到文件里。

请求体格式（前端 onClick 会发的）：
    { "flowId": "@.../FLOW_RUN",
      "params": { "structure": "<JSON 字符串，内含 structure + slots>" } }

用法： python make_request.py C01 > req.json
"""
import json
import sys
from pathlib import Path

HERE = Path(__file__).resolve().parent
sys.path.insert(0, str(HERE))

from to_structure import to_structure  # noqa: E402

FLOW_ID = "@com.horsecoder.common.whuTalent.skillTesting.core/FLOW_RUN"


def build(case_id: str) -> dict:
    canvas = json.loads((HERE / "canvas" / f"{case_id}.json").read_text(encoding="utf-8"))
    slots_doc = json.loads((HERE / "slots" / f"{case_id}.json").read_text(encoding="utf-8"))
    envelope = {
        "structure": to_structure(canvas),
        "slots": slots_doc["slots"],
    }
    return {
        "flowId": FLOW_ID,
        "params": {"structure": json.dumps(envelope, ensure_ascii=False)},
    }


if __name__ == "__main__":
    case = sys.argv[1] if len(sys.argv) > 1 else "C01"
    out = HERE / "out" / f"req-{case}.json"
    out.parent.mkdir(exist_ok=True)
    out.write_text(json.dumps(build(case), ensure_ascii=False, indent=2), encoding="utf-8")
    print(str(out))
