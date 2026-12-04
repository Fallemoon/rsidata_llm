#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""分层判定：结构层是否与 gold 一致（忽略取值），槽位层取值是否正确。

结构层比对时把过滤条件里的字面量剥掉，只比 "表.列 算子"；
槽位层则单独比字面量。

用法： python layer_check.py
"""
from __future__ import annotations

import re
import sys
from pathlib import Path

HERE = Path(__file__).resolve().parent
sys.path.insert(0, str(HERE))
from compare_before_after import atoms_of, load_cases, parse, short  # noqa: E402

LITERAL = re.compile(r'^(?P<head>\w+\.\w+ \S+) (?P<lit>.*)$')


def split_filter(atom: str) -> tuple[str, str]:
    """'PAPER.TITLE = " v "' -> ('PAPER.TITLE =', '" v "')"""
    m = LITERAL.match(atom)
    if not m:
        return atom, ""
    return m.group("head"), m.group("lit")


def main() -> int:
    cases = load_cases()
    print("=" * 92)
    print(f" {'案例':<5}{'表':<8}{'输出列':<10}{'过滤字段':<10}{'连接':<8}{'组/序':<8}{'结构层':<10}{'槽位层'}")
    print("=" * 92)

    struct_ok, value_ok = [], []
    for cid in [f"C{i:02d}" for i in range(1, 11)]:
        c = cases[cid]
        g, p = parse(c["gold"]), parse(c["pred"])
        gf, gj = atoms_of(g["where"])
        pf, pj = atoms_of(p["where"])

        t_ok = set(g["from"]) == set(p["from"])
        s_ok = [short(x) for x in g["select"]] == [short(x) for x in p["select"]]
        f_ok = sorted(split_filter(short(x))[0] for x in gf) == sorted(split_filter(short(x))[0] for x in pf)
        j_ok = len(gj) == len(pj)
        go_ok = (len(g["group"]), len(g["order"])) == (len(p["group"]), len(p["order"]))
        d_ok = g["distinct"] == p["distinct"]

        structural = t_ok and s_ok and f_ok and j_ok and go_ok and d_ok
        # 取值：gold 的每个字面量都要在 pred 里出现
        gold_lits = sorted(split_filter(short(x))[1] for x in gf)
        pred_lits = sorted(split_filter(short(x))[1] for x in pf)
        values = gold_lits == pred_lits

        if structural:
            struct_ok.append(cid)
        if values:
            value_ok.append(cid)

        print(f" {cid:<5}{'✓' if t_ok else '×':<8}{'✓' if s_ok else '×':<10}{'✓' if f_ok else '×':<10}"
              f"{'✓' if j_ok else '×':<8}{('✓' if go_ok else '×') + '/':<7}{'✓' if d_ok else '×':<1}"
              f"{'  结构对' if structural else '  结构错':<8}{'值对' if values else '值错'}")

    print()
    print(f"  结构层正确: {len(struct_ok)}/{10}  {struct_ok}")
    print(f"  槽位层正确: {len(value_ok)}/{10}  {value_ok}")
    return 0


if __name__ == "__main__":
    try:
        sys.stdout.reconfigure(encoding="utf-8")  # type: ignore[attr-defined]
    except Exception:
        pass
    raise SystemExit(main())
