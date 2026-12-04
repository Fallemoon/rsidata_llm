#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""C01~C10 的【统一编排模板】+ 10 行参数。

## 归类依据（从 10 张图反推出来的事实）

1. **所有图都是「链」**（1~4 个节点的路径），没有任何分叉：
   - 1 节点：C01 C02
   - 3 节点链：C03 C04 C05 C08 C10
   - 4 节点链：C06 C07 C09
2. **过滤条件永远挂在某个节点上**（1~2 个），可以落在链的任意位置（叶子或中间）
3. **输出形态只有 3 种**：
   - list  实体列表   → SELECT 列
   - count 计数       → SELECT COUNT([DISTINCT] 列)
   - group 分组统计   → SELECT 列 , COUNT(列) GROUP BY 列 ORDER BY COUNT DESC

所以「编排」= 三件可参数化的事：**链（chain）、挂载（filters）、输出形态（output）**。
1 个模板 + 10 行参数 = 10 张画布 = 10 条正确 SQL。

## 产出

    canvas/CXX.json       画布数据（ViewState）
    slots/CXX.json        槽位绑定（值，不属于编排）
    structures/CXX.json   结构（由画布派生）

用法： python orchestrate.py
"""
from __future__ import annotations

import json
from pathlib import Path

from to_structure import to_structure

HERE = Path(__file__).resolve().parent
CANVAS_DIR = HERE / "canvas"
SLOT_DIR = HERE / "slots"
STRUCT_DIR = HERE / "structures"

FAMILY = "com.horsecoder.scholar"

TABLE_CN = {
    "PAPER": "论文",
    "AUTHOR": "作者",
    "WRITES": "写作",
    "KEYPHRASE": "关键词",
    "PAPERKEYPHRASE": "论文关键词",
    "CITE": "引用",
    "VENUE": "会议期刊",
    "JOURNAL": "期刊",
    "DATASET": "数据集",
    "PAPERDATASET": "论文数据集",
}

TABLE_PK = {
    "PAPER": "PAPERID",
    "AUTHOR": "AUTHORID",
    "WRITES": "AUTHORID",
    "KEYPHRASE": "KEYPHRASEID",
    "PAPERKEYPHRASE": "PAPERID",
    "CITE": "CITINGPAPERID",
    "VENUE": "VENUEID",
    "JOURNAL": "JOURNALID",
    "DATASET": "DATASETID",
    "PAPERDATASET": "PAPERID",
}

COLOR = ["#95de64", "#5cdbd3", "#ffa940", "#36cfc9", "#9254de", "#4096ff", "#f759ab", "#d4b106"]

NODE_W, NODE_H = 230, 110
NODE_X = 800
NODE_Y0 = 60
NODE_DY = 170


# ---------------------------------------------------------------- 外键登记表
#
# 10 个案例只用到这 10 条外键。键是"无序表对"，值里的 left/right 决定
# 连接条件在 SQL 里的书写朝向（和 gold 一致）。

FK: dict[frozenset, tuple[str, str, str, str, str]] = {}


def fk(t1: str, c1: str, t2: str, c2: str, rel: str) -> None:
    FK[frozenset((t1, t2))] = (t1, c1, t2, c2, rel)


fk("WRITES", "AUTHORID", "AUTHOR", "AUTHORID", "MANY2ONE")
fk("WRITES", "PAPERID", "PAPER", "PAPERID", "MANY2ONE")
fk("PAPERKEYPHRASE", "KEYPHRASEID", "KEYPHRASE", "KEYPHRASEID", "MANY2ONE")
fk("PAPER", "PAPERID", "PAPERKEYPHRASE", "PAPERID", "ONE2MANY")
fk("PAPERDATASET", "DATASETID", "DATASET", "DATASETID", "MANY2ONE")
fk("PAPERKEYPHRASE", "PAPERID", "PAPERDATASET", "PAPERID", "MANY2ONE")
fk("PAPER", "PAPERID", "CITE", "CITEDPAPERID", "ONE2MANY")
fk("VENUE", "VENUEID", "PAPER", "VENUEID", "ONE2MANY")
fk("WRITES", "PAPERID", "PAPERKEYPHRASE", "PAPERID", "MANY2ONE")
fk("PAPER", "JOURNALID", "JOURNAL", "JOURNALID", "MANY2ONE")


def edge_of(a: str, b: str) -> tuple[str, str, str, str, str]:
    key = frozenset((a, b))
    if key not in FK:
        raise KeyError(f"表 {a} 和 {b} 之间没有登记外键")
    return FK[key]


def col_meta(name: str) -> tuple[str, str, str]:
    """(type, length, value_kind)"""
    if name == "YEAR":
        return "Integer", "4", "number"
    if name.endswith("ID"):
        return "String", "32", "string"
    return "String", "200", "string"


# ================================================================ 统一模板参数
#
#   chain    有序表链（1~4 个）；相邻两表自动补外键边
#   filters  [(表, 列, 算子, slot)] —— 结构里只留 slot 名，不写值
#   output   三种形态之一
#              dict(form='list',  cols=[(表,列), ...], order=[((表,列),'DESC'), ...])
#              dict(form='count', col=(表,列), distinct=False)
#              dict(form='group', col=(表,列), order='DESC')
#   slots    槽位绑定
# ----------------------------------------------------------------

SPECS: dict[str, dict] = {
    # ---------------- 类 A：单实体直查（链长 1）----------------
    "C01": dict(
        question="machine networks for one shot learning",
        notes="单表。问句整体是论文标题，只查 PAPER，TITLE 精确匹配。基线误判为关键词检索并 JOIN 到 VENUE。",
        chain=["PAPER"],
        filters=[("PAPER", "TITLE", "=", "title0")],
        output=dict(form="list", cols=[("PAPER", "PAPERID")]),
        slots={"title0": "machine networks for one shot learning"},
    ),
    "C02": dict(
        question="What venues are for Neuroscience ?",
        notes="单表。按机构名查会议/期刊。模板不可见类：基线候选里没有『单表 VENUE』这一形状。",
        chain=["VENUE"],
        filters=[("VENUE", "VENUENAME", "=", "venuename0")],
        output=dict(form="list", cols=[("VENUE", "VENUEID")]),
        slots={"venuename0": "Neuroscience"},
    ),
    # ---------------- 类 B：链式实体检索 ----------------
    "C03": dict(
        question="most recent papers by oren etzioni",
        notes="3 节点链 AUTHOR—WRITES—PAPER；『most recent』= ORDER BY YEAR DESC（对比 C11 的 MIN 子查询）。输出在中间的 WRITES。",
        chain=["AUTHOR", "WRITES", "PAPER"],
        filters=[("AUTHOR", "AUTHORNAME", "=", "authorname0")],
        output=dict(
            form="list",
            cols=[("WRITES", "PAPERID")],
            order=[(("PAPER", "YEAR"), "DESC")],
        ),
        slots={"authorname0": "oren etzioni"},
    ),
    "C04": dict(
        question="What is the paper about semantic image segmentation ?",
        notes="3 节点链 KEYPHRASE—PAPERKEYPHRASE—PAPER，和 C03 拓扑相同、只换表。基线多加了 YEAR 列和 ORDER BY。",
        chain=["KEYPHRASE", "PAPERKEYPHRASE", "PAPER"],
        filters=[("KEYPHRASE", "KEYPHRASENAME", "=", "keyphrasename0")],
        output=dict(form="list", cols=[("PAPER", "PAPERID")]),
        slots={"keyphrasename0": "semantic image segmentation"},
    ),
    "C05": dict(
        question="list papers published by balakrishnan prabhakaran",
        notes="和 C03 完全同一条链、同一个过滤，差别只在输出两列且不排序。模板不可见类。",
        chain=["AUTHOR", "WRITES", "PAPER"],
        filters=[("AUTHOR", "AUTHORNAME", "=", "authorname0")],
        output=dict(form="list", cols=[("PAPER", "PAPERID"), ("PAPER", "YEAR")]),
        slots={"authorname0": "balakrishnan prabhakaran"},
    ),
    "C06": dict(
        question="datasets used for evaluating semantic parsing",
        notes="4 节点链 DATASET—PAPERDATASET—PAPERKEYPHRASE—KEYPHRASE。真正的失败点是槽位（值应去掉 evaluating），不是结构。",
        chain=["DATASET", "PAPERDATASET", "PAPERKEYPHRASE", "KEYPHRASE"],
        filters=[("KEYPHRASE", "KEYPHRASENAME", "=", "keyphrasename0")],
        output=dict(form="list", cols=[("DATASET", "DATASETID")]),
        slots={"keyphrasename0": "semantic parsing"},
    ),
    # ---------------- 类 C：计数 ----------------
    "C07": dict(
        question="how many citations does noah a smith have ?",
        notes="4 节点链 AUTHOR—WRITES—PAPER—CITE，计数 CITE.CITEDPAPERID。失败点是槽位（noah a smith 不能只剩 smith）。",
        chain=["AUTHOR", "WRITES", "PAPER", "CITE"],
        filters=[("AUTHOR", "AUTHORNAME", "=", "authorname0")],
        output=dict(form="count", col=("CITE", "CITEDPAPERID")),
        slots={"authorname0": "noah a smith"},
    ),
    "C09": dict(
        question="How many Learning Algorithm papers has Luke S Zettlemoyer written ?",
        notes="4 节点链 AUTHOR—WRITES—PAPERKEYPHRASE—KEYPHRASE，COUNT DISTINCT。『Learning Algorithm』是关键词，必须走链——基线把它丢了。",
        chain=["AUTHOR", "WRITES", "PAPERKEYPHRASE", "KEYPHRASE"],
        filters=[
            ("AUTHOR", "AUTHORNAME", "=", "authorname0"),
            ("KEYPHRASE", "KEYPHRASENAME", "=", "keyphrasename0"),
        ],
        output=dict(form="count", col=("WRITES", "PAPERID"), distinct=True),
        slots={"authorname0": "Luke S Zettlemoyer", "keyphrasename0": "Learning Algorithm"},
    ),
    "C10": dict(
        question="How many articles were published in the Cell journal in 2015 ?",
        notes="3 节点链 JOURNAL—PAPER—PAPERKEYPHRASE，两个过滤（期刊名 + 年份）。JOURNAL 表是基线候选里没有的，属结构性不可达。",
        chain=["JOURNAL", "PAPER", "PAPERKEYPHRASE"],
        filters=[
            ("JOURNAL", "JOURNALNAME", "=", "journalname0"),
            ("PAPER", "YEAR", "=", "year0"),
        ],
        output=dict(form="count", col=("PAPER", "PAPERID")),
        slots={"journalname0": "Cell", "year0": "2015"},
    ),
    # ---------------- 类 D：分组统计 + 排序 ----------------
    "C08": dict(
        question="most cited EMNLP 2010 papers",
        notes="3 节点链 VENUE—PAPER—CITE，两个过滤 + 同一列兼任输出/聚合/分组/排序。『most cited』= GROUP BY + ORDER BY COUNT DESC。",
        chain=["VENUE", "PAPER", "CITE"],
        filters=[
            ("VENUE", "VENUENAME", "=", "venuename0"),
            ("PAPER", "YEAR", "=", "year0"),
        ],
        output=dict(form="group", col=("CITE", "CITEDPAPERID"), order="DESC"),
        slots={"venuename0": "EMNLP", "year0": "2010"},
    ),
}


# ---------------------------------------------------------------- 参数 -> 字段标注

def field_annotations(spec: dict) -> tuple[dict[str, list[str]], dict[str, dict]]:
    """把 chain/filters/output 三旋钮翻译成「每张表上每个字段的标注」。

    返回 (order, ann)：
        order[table] = [col, ...]         字段顺序（决定 SELECT 顺序）
        ann[table][col] = {filter/output/agg/aggDistinct/group/sort}
    """
    ann: dict[str, dict[str, dict]] = {}
    order: dict[str, list[str]] = {}

    def touch(table: str, col: str) -> dict:
        ann.setdefault(table, {})
        order.setdefault(table, [])
        if col not in ann[table]:
            ann[table][col] = {}
            order[table].append(col)
        return ann[table][col]

    # ① 过滤挂载：结构里只留 slot 名，不写值
    for table, col, op, slot in spec["filters"]:
        touch(table, col)["filter"] = {"op": op, "slot": slot}

    # ② 输出形态
    out = spec["output"]
    form = out["form"]

    if form == "list":
        for table, col in out["cols"]:
            touch(table, col)["output"] = True
        for (table, col), direction in out.get("order", []):
            touch(table, col)["sort"] = {"dir": direction}

    elif form == "count":
        table, col = out["col"]
        item = touch(table, col)
        item["agg"] = "COUNT"
        if out.get("distinct"):
            item["aggDistinct"] = True

    elif form == "group":
        table, col = out["col"]
        item = touch(table, col)
        item["output"] = True          # 普通列先出
        item["agg"] = "COUNT"          # 再出 COUNT(同一列)
        item["group"] = True
        item["sort"] = {"dir": out.get("order", "DESC"), "byAgg": True}

    else:
        raise ValueError(f"未知输出形态 form={form!r}")

    return order, ann


# ---------------------------------------------------------------- 构造画布

def build_element(table: str, index: int, cols: list[str], ann: dict[str, dict]) -> dict:
    pk_name = TABLE_PK[table]
    fields: list[dict] = []

    for col in cols:
        typ, length, kind = col_meta(col)
        field: dict = {
            "notes": f"{table}.{col}",
            "name": col,
            "length": length,
            "type": typ,
            "fieldTitle": col,
        }
        a = ann[table][col]
        if "filter" in a:
            field["filterTypes"] = ["equal", "in"]
            field["filter"] = {
                "op": a["filter"]["op"],
                "slot": a["filter"]["slot"],
                "kind": kind,
            }
        for key in ("output", "agg", "aggDistinct", "group"):
            if a.get(key):
                field[key] = a[key]
        if a.get("sort"):
            field["sort"] = dict(a["sort"])
        fields.append(field)

    # 没有显式声明 pk 时补一列，保证节点上至少有一列可看
    if not any(f["name"] == pk_name for f in fields):
        typ, length, _ = col_meta(pk_name)
        fields.append(
            {
                "notes": f"{table}.{pk_name}",
                "name": pk_name,
                "length": length,
                "type": typ,
                "fieldTitle": pk_name,
                "pk": True,
            }
        )

    model_id = f"@{FAMILY}/{table}"
    x, y = NODE_X, NODE_Y0 + index * NODE_DY
    return {
        "id": model_id,
        "name": TABLE_CN[table],
        "type": "model",
        "color": COLOR[index % len(COLOR)],
        "x": x,
        "y": y,
        "select": False,
        "locked": False,
        "pendant": {
            "data": {
                "type": "model",
                "detail": {
                    "id": model_id,
                    # 查询级开关必须放进 detail：visual-core 的 getView() 只回传
                    # {id, elements, links}，画布根上的字段会被丢掉。
                    # 只有链首节点携带，避免每张图重复。
                    "query": {"distinct": True} if index == 0 else {},
                    "model": {
                        "module": "scholar",
                        "modelTitle": TABLE_CN[table],
                        "name": table,
                        "id": model_id,
                        "pk": [pk_name],
                        "fields": fields,
                        "order": f"{pk_name} desc",
                    },
                    "component": {
                        "id": model_id,
                        "modelId": model_id,
                        "isCollapse": False,
                        "x": x,
                        "y": y,
                    },
                    "fields": [{"field": f} for f in fields],
                    "familyId": FAMILY,
                    "thirdParty": False,
                    "size": {"width": NODE_W, "height": NODE_H},
                },
            }
        },
    }


def build_link(
    main_table: str,
    main_key: str,
    related_table: str,
    related_key: str,
    rel_type: str,
    main_y: int,
    related_y: int,
) -> dict:
    main_id = f"@{FAMILY}/{main_table}"
    related_id = f"@{FAMILY}/{related_table}"
    relation_id = f"@{FAMILY}/{main_table}${related_table}${main_key}2${related_key}"
    cx = NODE_X + NODE_W // 2
    return {
        "id": relation_id,
        "name": f"{TABLE_CN[main_table]}关联{TABLE_CN[related_table]}",
        "color": "#ffa940",
        "type": "relation",
        "points": [
            {"x": cx, "y": main_y + NODE_H},
            {"x": cx, "y": related_y},
        ],
        "fromElementId": main_id,
        "toElementId": related_id,
        "pendant": {
            "data": {
                "type": "relation",
                "detail": {
                    "id": relation_id,
                    "relation": {
                        "relationType": rel_type,
                        "modelMainKey": [main_key],
                        "relationName": f"{main_table}_{related_table}_{main_key}",
                        "modelMainId": main_id,
                        "modelRelatedKey": [related_key],
                        "modelRelatedId": related_id,
                        "relationTitle": f"{TABLE_CN[main_table]}的{main_key}关联{TABLE_CN[related_table]}的{related_key}",
                        "id": relation_id,
                    },
                    "link": {
                        "id": relation_id,
                        "relationId": relation_id,
                        "color": "#ffa940",
                        "points": [],
                    },
                    "thirdParty": False,
                },
            }
        },
    }


def build_case(case_id: str, spec: dict) -> dict:
    chain: list[str] = spec["chain"]
    order, ann = field_annotations(spec)
    y_of = {t: NODE_Y0 + i * NODE_DY for i, t in enumerate(chain)}

    elements = [build_element(t, i, order.get(t, []), ann) for i, t in enumerate(chain)]

    links = []
    for left_table, right_table in zip(chain, chain[1:]):
        mt, mk, rt, rk, rel = edge_of(left_table, right_table)
        links.append(build_link(mt, mk, rt, rk, rel, y_of[mt], y_of[rt]))

    return {
        "id": case_id,
        "distinct": True,
        "question": spec["question"],
        "notes": spec.get("notes", ""),
        "elements": elements,
        "links": links,
    }


# ---------------------------------------------------------------- 主流程

def main() -> int:
    for d in (CANVAS_DIR, SLOT_DIR, STRUCT_DIR):
        d.mkdir(parents=True, exist_ok=True)

    print(f"  {'案例':<6}{'输出形态':<8}{'链长':>5}   链")
    print("  " + "-" * 72)
    for case_id, spec in sorted(SPECS.items()):
        canvas = build_case(case_id, spec)

        (CANVAS_DIR / f"{case_id}.json").write_text(
            json.dumps(canvas, ensure_ascii=False, indent=2) + "\n", encoding="utf-8"
        )
        (SLOT_DIR / f"{case_id}.json").write_text(
            json.dumps(
                {
                    "caseId": case_id,
                    "notes": "槽位绑定。不属于结构编排：结构里只声明 slot 名，值在这里。",
                    "slots": spec["slots"],
                },
                ensure_ascii=False,
                indent=2,
            )
            + "\n",
            encoding="utf-8",
        )

        struct = to_structure(canvas)
        struct["question"] = spec["question"]
        struct["notes"] = spec.get("notes", "")
        (STRUCT_DIR / f"{case_id}.json").write_text(
            json.dumps(struct, ensure_ascii=False, indent=2) + "\n", encoding="utf-8"
        )

        print(
            f"  {case_id:<6}{spec['output']['form']:<8}{len(spec['chain']):>5}   "
            + " — ".join(spec["chain"])
        )

    print()
    print(f"  1 个统一模板 + {len(SPECS)} 行参数 -> canvas/ slots/ structures/")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
