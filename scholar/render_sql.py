#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""StructurePayload + SlotBindings -> SQL 确定性渲染器。

两个输入是**两类不同性质的东西**，必须分开：

  structures/CXX.json  「结构编排」的产物 —— 谁来决定：人（本阶段）/ LLM（下一阶段）
                        只有位置和算子，没有任何具体取值
  slots/CXX.json        「槽位绑定」      —— 不属于编排；本阶段用确定性规则，下一阶段由 LLM 产出

渲染器**机械地拒绝**把值写进结构（见 render_literal 的 ValueError）：
如果结构里出现 "text"，说明值混进了编排层，这是越界，不是风格问题。

规则来源：对 scholar_failure_cases.md 里 12 条 gold SQL 的逐字符反推，
条目见 SQL_STRUCTURE_SCHEMA.md 的 R1~R11。

用法：
    python render_sql.py structures/C01.json slots/C01.json
    python render_sql.py structures/C01.json slots/C01.json --json
"""
from __future__ import annotations

import json
import sys
from pathlib import Path
from typing import Any


# ---------------------------------------------------------------- 值渲染（R6）

def render_literal(value: dict[str, Any], slots: dict[str, str]) -> str:
    """把 (kind, slot) 解析成字面量。

    string -> " v "   （引号【内】两侧各补一个空格，gold 的固定排版）
    number -> v       （不加引号）
    """
    kind = value.get("kind")

    # 越界检查：值不允许写死在结构里
    if "text" in value:
        raise ValueError(
            "结构里出现了写死的值 (text)：值不属于「结构编排」。"
            f'请改成 {{"kind": "{kind}", "slot": "<slot名>"}}，'
            "并把实际取值放进 slots 文件。"
        )

    slot = value.get("slot")
    if not slot:
        raise ValueError(f"值缺少 slot 引用: {value!r}")

    if slot not in slots:
        raise ValueError(
            f"slot {slot!r} 没有绑定值（现有 {sorted(slots)}）；请补在 slots 文件里"
        )
    text = slots[slot]

    if kind == "string":
        return f'" {text} "'
    if kind == "number":
        return f"{text}"
    raise ValueError(f"不支持的值类型 kind={kind!r}（只支持 string / number）")


# ---------------------------------------------------------------- 渲染器

class Renderer:
    def __init__(self, spec: dict[str, Any], slots: dict[str, str]) -> None:
        if "sql" not in spec:
            raise ValueError("结构里缺少 sql 字段")
        self.spec = spec
        self.sql: dict[str, Any] = spec["sql"]
        self.slots = slots

        # 表 -> aliasIndex（R10：默认 0，嵌套内同表第二次出现用 1）
        self.alias_index: dict[str, int] = {}
        for item in self.sql.get("from", []):
            if isinstance(item, str):
                self.alias_index[item] = 0
            elif isinstance(item, dict):
                self.alias_index[item["table"]] = int(item.get("aliasIndex", 0))
            else:
                raise ValueError(f"from 项格式错误: {item!r}")

        # 记录被引用的 slot，便于检查是否有未使用的绑定
        self.used_slots: set[str] = set()

    # ------------------------------------------------ 限定名（R10）

    def q(self, ref: str) -> str:
        """'PAPER.TITLE' -> 'PAPERalias0.TITLE'"""
        if "." not in ref:
            raise ValueError(f"字段引用必须是 TABLE.COLUMN 形式，收到 {ref!r}")
        table, column = ref.split(".", 1)
        if table not in self.alias_index:
            raise ValueError(
                f"表 {table!r} 不在 from 列表里（现有 {sorted(self.alias_index)}）；请先加入 from"
            )
        return f"{table}alias{self.alias_index[table]}.{column}"

    # ------------------------------------------------ select 项（R1 / R7）

    def render_select(self, item: dict[str, Any]) -> str:
        if "expr" in item:                      # 包装层，递归下去
            return self.render_select(item["expr"])
        if "func" in item:                      # 聚合函数：FN( expr ) / FN( DISTINCT expr )
            fn = str(item["func"]).upper()
            if "field" not in item:
                raise ValueError(f"聚合函数缺少 field: {item!r}")
            inner = self.q(item["field"])
            if item.get("distinct"):
                return f"{fn}( DISTINCT {inner} )"
            return f"{fn}( {inner} )"
        if "field" in item:                     # 普通列
            return self.q(item["field"])
        raise ValueError(f"不支持的 select 项: {item!r}")

    # ------------------------------------------------ where 项（R4 / R5 / R6）

    def _lit(self, value: dict[str, Any]) -> str:
        if "slot" in value:
            self.used_slots.add(value["slot"])
        return render_literal(value, self.slots)

    def render_where_atom(self, item: dict[str, Any]) -> str:
        kind = item.get("type")
        if kind == "join":                      # 表间连接（纯结构，没有值）
            return f"{self.q(item['left'])} = {self.q(item['right'])}"
        if kind == "compare":                   # 值过滤：字段和算子是结构，值是槽位
            return (
                f"{self.q(item['field'])} {item['op']} "
                f"{self._lit(item['value'])}"
            )
        raise ValueError(f"不支持的 where 项 type={kind!r}（只支持 join / compare）")

    # ------------------------------------------------ orderBy 项（R9）

    def render_order_item(self, item: dict[str, Any]) -> str:
        if "expr" in item:
            expr = self.render_select(item["expr"])
        elif "field" in item:
            expr = self.q(item["field"])
        else:
            raise ValueError(f"不支持的 orderBy 项: {item!r}")
        direction = str(item.get("dir", "ASC")).upper()
        if direction not in ("ASC", "DESC"):
            raise ValueError(f"排序方向只能是 ASC/DESC，收到 {direction!r}")
        return f"{expr} {direction}"

    # ------------------------------------------------ 主流程

    def render(self) -> str:
        if self.sql.get("subqueries"):
            raise NotImplementedError(
                "subqueries 尚未实现（C11 标量子查询 / C12 IN 子查询需要）"
            )

        # R1: SELECT [DISTINCT] 项 , 项
        select_items = self.sql.get("select") or []
        if not select_items:
            raise ValueError("select 不能为空")
        head = "SELECT "
        if self.sql.get("distinct"):
            head += "DISTINCT "
        head += " , ".join(self.render_select(s) for s in select_items)

        # R2 + R3: FROM 的表按表名字典序排列
        if not self.alias_index:
            raise ValueError("from 不能为空")
        tables = sorted(self.alias_index.items(), key=lambda kv: kv[0])
        out = head + " FROM " + " , ".join(
            f"{table} AS {table}alias{idx}" for table, idx in tables
        )

        # R4 + R5: WHERE 条件按整条表达式的 ASCII 字典序（Python str 排序即码点序）
        atoms = [self.render_where_atom(w) for w in (self.sql.get("where") or [])]
        if atoms:
            atoms.sort()
            out += " WHERE " + " AND ".join(atoms)

        # R8: GROUP BY
        group_by = self.sql.get("groupBy") or []
        if group_by:
            out += " GROUP BY " + " , ".join(self.q(g) for g in group_by)

        # R9: ORDER BY
        order_by = self.sql.get("orderBy") or []
        if order_by:
            out += " ORDER BY " + " , ".join(
                self.render_order_item(o) for o in order_by
            )

        # R11: 语句结尾是 " ;"（分号前有一个空格）
        return out + " ;"


def render(spec: dict[str, Any], slots: dict[str, str]) -> str:
    return Renderer(spec, slots).render()


def main(argv: list[str]) -> int:
    args = [a for a in argv[1:] if not a.startswith("-")]
    if len(args) < 2:
        print(__doc__)
        return 2
    spec = json.loads(Path(args[0]).read_text(encoding="utf-8"))
    slots = json.loads(Path(args[1]).read_text(encoding="utf-8"))["slots"]
    sql = render(spec, slots)
    if "--json" in argv:
        print(json.dumps(sql, ensure_ascii=False))
    else:
        print(sql)
    return 0


if __name__ == "__main__":
    try:
        sys.stdout.reconfigure(encoding="utf-8")  # type: ignore[attr-defined]
    except Exception:
        pass
    raise SystemExit(main(sys.argv))
