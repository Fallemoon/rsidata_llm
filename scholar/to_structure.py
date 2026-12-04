#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""画布数据（ViewState）-> StructurePayload 的转换器。

这就是任务里「基座转成结构化数据」那一步的实现原型。

输入：`canvas/CXX.json` —— 画布上的图，形状沿用
      rsi-data-platform 的 `user_favorites_test.tsx`
输出：StructurePayload —— 只有位置和算子，没有任何取值

转换规则（画布元素 -> payload 字段）：

    view.elements[].pendant.data.detail.model.name      -> sql.from[]
    view.links[]                                        -> sql.where[] 里的 {type:"join"}
    fields[].field.output                               -> sql.select[]（普通列）
    fields[].field.agg                                  -> sql.select[]（聚合）
    fields[].field.filter {op, slot}                    -> sql.where[] 里的 {type:"compare"}
    fields[].field.group                                -> sql.groupBy[]
    fields[].field.sort {dir}                           -> sql.orderBy[]
    view.distinct                                       -> sql.distinct

注意：**画布里不该出现任何具体取值**。值只在 slots 里，由 render 阶段合并。
"""
from __future__ import annotations

from typing import Any


def _unwrap(item: Any) -> Any:
    """拆掉单键包装层。

    平台数据里常见两种包装：
      detail.fields[i] = { "field": <字段定义> }     ← FieldVisual
      element.pendant  = { "data": ... }
    这里只处理 `{ "field": X }`。
    """
    if isinstance(item, dict) and len(item) == 1 and "field" in item:
        return item["field"]
    return item


def _query_config(view: dict[str, Any]) -> dict[str, Any]:
    """查询级配置（如 distinct）。

    优先读画布根（setView 的入参形态）；如果没有，退回到节点
    pendant.data.detail.query —— 因为 visual-core 的 getView() 只回传
    {id, elements, links}，画布根上的字段在浏览器里会被丢掉。
    """
    if "distinct" in view:
        return {"distinct": bool(view["distinct"])}
    for element in view.get("elements", []):
        detail = element.get("pendant", {}).get("data", {}).get("detail", {})
        cfg = detail.get("query")
        if cfg:
            return cfg
    return {}


def to_structure(view: dict[str, Any]) -> dict[str, Any]:
    qcfg = _query_config(view)
    sql: dict[str, Any] = {
        "distinct": bool(qcfg.get("distinct")),
        "from": [],
        "select": [],
        "where": [],
        "groupBy": [],
        "orderBy": [],
    }

    # 元素 id -> 表名（给 links 用）
    id_to_table: dict[str, str] = {}

    for element in view.get("elements", []):
        try:
            detail = element["pendant"]["data"]["detail"]
        except KeyError as exc:
            raise ValueError(f"节点缺少 pendant.data.detail: {element.get('id')!r}") from exc

        model = detail["model"]
        table = model["name"]
        id_to_table[element["id"]] = table
        sql["from"].append(table)

        # 字段标注（优先用 detail.fields，它才是"视图上的字段"）
        field_views = detail.get("fields")
        if field_views is None:
            field_views = [{"field": f} for f in model.get("fields", [])]

        for field_view in field_views:
            field = _unwrap(field_view)
            name = field.get("name")
            if not name:
                continue
            column = f"{table}.{name}"

            # ---- 普通输出列（进 SELECT；先于聚合，C08 需要顺序）----
            if field.get("output"):
                sql["select"].append({"field": column})

            # ---- 聚合（进 SELECT）----
            if field.get("agg"):
                item: dict[str, Any] = {"func": field["agg"], "field": column}
                if field.get("aggDistinct"):
                    item["distinct"] = True
                sql["select"].append(item)

            # ---- 过滤（进 WHERE，只带 slot 名）----
            filt = field.get("filter")
            if filt:
                if "value" in filt and "slot" not in filt:
                    raise ValueError(
                        f"字段 {column} 的 filter 里写了具体值：值不属于结构编排，"
                        "请改成 {op, slot} 并把值放进 slots"
                    )
                sql["where"].append(
                    {
                        "type": "compare",
                        "field": column,
                        "op": filt["op"],
                        "value": {
                            "kind": filt.get("kind", "string"),
                            "slot": filt["slot"],
                        },
                    }
                )

            # ---- 分组 ----
            if field.get("group"):
                sql["groupBy"].append(column)

            # ---- 排序（支持"按聚合结果排序"，C08 需要）----
            sort = field.get("sort")
            if sort:
                direction = sort.get("dir", "ASC")
                if sort.get("byAgg"):
                    if not field.get("agg"):
                        raise ValueError(
                            f"字段 {column} 声明了 sort.byAgg 但没有 agg，无法按聚合排序"
                        )
                    agg_expr: dict[str, Any] = {
                        "func": field["agg"],
                        "field": column,
                    }
                    if field.get("aggDistinct"):
                        agg_expr["distinct"] = True
                    sql["orderBy"].append({"expr": agg_expr, "dir": direction})
                else:
                    sql["orderBy"].append({"field": column, "dir": direction})

    # ---- 边 -> JOIN ----
    for link in view.get("links", []):
        detail = link["pendant"]["data"]["detail"]
        relation = detail["relation"]
        main_id = relation["modelMainId"]
        related_id = relation["modelRelatedId"]
        if main_id not in id_to_table or related_id not in id_to_table:
            raise ValueError(f"关系 {relation.get('id')!r} 指向了不存在的节点")

        main_table = id_to_table[main_id]
        related_table = id_to_table[related_id]
        main_keys = relation["modelMainKey"]
        related_keys = relation["modelRelatedKey"]
        if len(main_keys) != len(related_keys):
            raise ValueError(f"关系 {relation.get('id')!r} 的主外键数量不一致")

        for main_key, related_key in zip(main_keys, related_keys):
            sql["where"].append(
                {
                    "type": "join",
                    "left": f"{main_table}.{main_key}",
                    "right": f"{related_table}.{related_key}",
                }
            )

    return {"caseId": view.get("id", ""), "sql": sql}


def to_request_body(view: dict[str, Any], slots: dict[str, str]) -> dict[str, Any]:
    """发给后端的信封：结构来自画布，槽位来自槽位层，物理隔离。"""
    return {"structure": to_structure(view), "slots": slots}
