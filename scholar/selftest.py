#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""渲染器自检：确定性不变量 + 对错误的敏感度 + 分层越界拦截。

目的：证明 verify.py 的 PASS 是真 PASS —— 如果渲染器对任何改动都输出同一结果，
或者对越界写法不设防，那 C01 的通过就毫无意义。

不变量（改这些应该【不变】）：
  I1 同一输入重复渲染结果完全相同
  I2 where 数组顺序打乱 -> 结果不变（R4：按表达式排序）
  I3 from 数组顺序打乱 -> 结果不变（R3：按表名排序）
  I4 JSON 键顺序打乱   -> 结果不变

敏感度（改这些必须【变化】）：
  S1 distinct 取反
  S2 槽位值多一个空格
  S3 结构里换字段
  S4 结构里换算子

分层越界（必须报错，而不是静默接受）：
  E1 引用了不在 from 里的表
  E2 字段引用没有点号
  E3 subqueries 未实现
  E4 结构里写死了值（"text"）—— 值不属于结构编排
  E5 结构引用的 slot 没有绑定值

用法： python selftest.py
"""
from __future__ import annotations

import copy
import json
import sys
from pathlib import Path

from render_sql import render

HERE = Path(__file__).resolve().parent

STRUCT = json.loads((HERE / "structures" / "C01.json").read_text(encoding="utf-8"))
SLOTS = json.loads((HERE / "slots" / "C01.json").read_text(encoding="utf-8"))["slots"]

results: list[tuple[str, bool, str]] = []


def check(name: str, ok: bool, detail: str = "") -> None:
    results.append((name, ok, detail))


base = render(STRUCT, SLOTS)


# ---------------------------------------------------------------- 不变量

check("I1 重复渲染一致", render(STRUCT, SLOTS) == base)

s2 = copy.deepcopy(STRUCT)
s2["sql"]["where"].reverse()
check("I2 where 顺序打乱不变", render(s2, SLOTS) == base)

s3 = copy.deepcopy(STRUCT)
s3["sql"]["from"].reverse()
check("I3 from 顺序打乱不变", render(s3, SLOTS) == base)

s4 = json.loads(json.dumps(STRUCT, sort_keys=True))
check("I4 JSON 键顺序打乱不变", render(s4, SLOTS) == base)


# ---------------------------------------------------------------- 敏感度

s5 = copy.deepcopy(STRUCT)
s5["sql"]["distinct"] = False
check("S1 distinct 改动会改变输出", render(s5, SLOTS) != base)

slots6 = dict(SLOTS)
slots6["title0"] = slots6["title0"] + " "
out6 = render(STRUCT, slots6)
check("S2 槽位值多一个空格会改变输出", out6 != base, f"长度 {len(base)} -> {len(out6)}")

s7 = copy.deepcopy(STRUCT)
s7["sql"]["select"][0]["field"] = "PAPER.TITLE"
check("S3 换字段会改变输出", render(s7, SLOTS) != base)

s8 = copy.deepcopy(STRUCT)
s8["sql"]["where"][0]["op"] = "LIKE"
check("S4 换算子会改变输出", render(s8, SLOTS) != base)


# ---------------------------------------------------------------- 分层越界

def expect_error(name: str, spec: dict, slots: dict) -> None:
    try:
        render(spec, slots)
    except Exception as exc:  # noqa: BLE001
        check(name, True, f"{type(exc).__name__}")
    else:
        check(name, False, "应当报错但没报")


e1 = copy.deepcopy(STRUCT)
e1["sql"]["select"][0]["field"] = "AUTHOR.AUTHORNAME"
expect_error("E1 表不在 from 里应报错", e1, SLOTS)

e2 = copy.deepcopy(STRUCT)
e2["sql"]["select"][0]["field"] = "PAPERID"
expect_error("E2 字段无点号应报错", e2, SLOTS)

e3 = copy.deepcopy(STRUCT)
e3["sql"]["subqueries"] = [{"kind": "scalar"}]
expect_error("E3 subqueries 未实现应报错", e3, SLOTS)

e4 = copy.deepcopy(STRUCT)
e4["sql"]["where"][0]["value"] = {
    "kind": "string",
    "text": "machine networks for one shot learning",
}
expect_error("E4 结构里写死值应报错（越界）", e4, SLOTS)

expect_error("E5 slot 未绑定应报错", copy.deepcopy(STRUCT), {})


# ---------------------------------------------------------------- 输出

print("=" * 78)
print(" 渲染器自检")
print("=" * 78)
print()
for name, ok, detail in results:
    mark = "PASS" if ok else "FAIL"
    tail = f"  ({detail})" if detail else ""
    print(f"  [{mark}] {name}{tail}")
print()

n_pass = sum(1 for _, ok, _ in results if ok)
n_total = len(results)
print("-" * 78)
print(f" {n_pass}/{n_total} 通过")
print("-" * 78)
print()
print(" C01 基准输出:")
print(f"   {base}")
print(f"   长度 {len(base)} 字符")

raise SystemExit(0 if n_pass == n_total else 1)
