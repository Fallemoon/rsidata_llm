// 本文件由 data_analysis/scholar/gen_ts.py 自动生成，请勿手改。
// 内容：C01~C10 的总方法架构图（数据源 arch/ALL.json）

export const scholarAllArch: any = {
  "id": "ARCH_ALL",
  "kind": "arch",
  "question": "C01~C10 总架构",
  "notes": "10 个案例共用一条流水线；差异用「输出形态」这一层分支表现出来。",
  "elements": [
    {
      "id": "@com.horsecoder.scholar.arch/ALL_Q",
      "name": "① 问句",
      "type": "archA",
      "color": "#4096ff",
      "x": 930,
      "y": 20,
      "select": false,
      "locked": false,
      "pendant": {
        "data": {
          "type": "archA",
          "detail": {
            "id": "@com.horsecoder.scholar.arch/ALL_Q",
            "query": {},
            "model": {
              "module": "scholar.arch",
              "modelTitle": "① 问句",
              "name": "ALL_Q",
              "id": "@com.horsecoder.scholar.arch/ALL_Q",
              "pk": [
                "10 条问句"
              ],
              "fields": [
                {
                  "notes": "10 条问句",
                  "name": "10 条问句",
                  "length": "64",
                  "type": "String",
                  "fieldTitle": "10 条问句"
                },
                {
                  "notes": "占位符 → 实际取值",
                  "name": "占位符 → 实际取值",
                  "length": "64",
                  "type": "String",
                  "fieldTitle": "占位符 → 实际取值"
                },
                {
                  "notes": "分支：结构 / 槽位",
                  "name": "分支：结构 / 槽位",
                  "length": "64",
                  "type": "String",
                  "fieldTitle": "分支：结构 / 槽位"
                }
              ],
              "order": ""
            },
            "component": {
              "id": "@com.horsecoder.scholar.arch/ALL_Q",
              "modelId": "@com.horsecoder.scholar.arch/ALL_Q",
              "isCollapse": false,
              "x": 930,
              "y": 20
            },
            "fields": [
              {
                "field": {
                  "notes": "10 条问句",
                  "name": "10 条问句",
                  "length": "64",
                  "type": "String",
                  "fieldTitle": "10 条问句"
                }
              },
              {
                "field": {
                  "notes": "占位符 → 实际取值",
                  "name": "占位符 → 实际取值",
                  "length": "64",
                  "type": "String",
                  "fieldTitle": "占位符 → 实际取值"
                }
              },
              {
                "field": {
                  "notes": "分支：结构 / 槽位",
                  "name": "分支：结构 / 槽位",
                  "length": "64",
                  "type": "String",
                  "fieldTitle": "分支：结构 / 槽位"
                }
              }
            ],
            "familyId": "com.horsecoder.scholar.arch",
            "thirdParty": false,
            "size": {
              "width": 300,
              "height": 200
            }
          }
        }
      }
    },
    {
      "id": "@com.horsecoder.scholar.arch/ALL_A",
      "name": "② 结构决定",
      "type": "archA",
      "color": "#ffa940",
      "x": 1080,
      "y": 280,
      "select": false,
      "locked": false,
      "pendant": {
        "data": {
          "type": "archA",
          "detail": {
            "id": "@com.horsecoder.scholar.arch/ALL_A",
            "query": {},
            "model": {
              "module": "scholar.arch",
              "modelTitle": "② 结构决定",
              "name": "ALL_A",
              "id": "@com.horsecoder.scholar.arch/ALL_A",
              "pk": [
                "人（本阶段）/ LLM"
              ],
              "fields": [
                {
                  "notes": "人（本阶段）/ LLM",
                  "name": "人（本阶段）/ LLM",
                  "length": "64",
                  "type": "String",
                  "fieldTitle": "人（本阶段）/ LLM"
                },
                {
                  "notes": "chain · filters · output",
                  "name": "chain · filters · ou",
                  "length": "64",
                  "type": "String",
                  "fieldTitle": "chain · filters · output"
                },
                {
                  "notes": "按输出形态分 3 支",
                  "name": "按输出形态分 3 支",
                  "length": "64",
                  "type": "String",
                  "fieldTitle": "按输出形态分 3 支"
                }
              ],
              "order": ""
            },
            "component": {
              "id": "@com.horsecoder.scholar.arch/ALL_A",
              "modelId": "@com.horsecoder.scholar.arch/ALL_A",
              "isCollapse": false,
              "x": 1080,
              "y": 280
            },
            "fields": [
              {
                "field": {
                  "notes": "人（本阶段）/ LLM",
                  "name": "人（本阶段）/ LLM",
                  "length": "64",
                  "type": "String",
                  "fieldTitle": "人（本阶段）/ LLM"
                }
              },
              {
                "field": {
                  "notes": "chain · filters · output",
                  "name": "chain · filters · ou",
                  "length": "64",
                  "type": "String",
                  "fieldTitle": "chain · filters · output"
                }
              },
              {
                "field": {
                  "notes": "按输出形态分 3 支",
                  "name": "按输出形态分 3 支",
                  "length": "64",
                  "type": "String",
                  "fieldTitle": "按输出形态分 3 支"
                }
              }
            ],
            "familyId": "com.horsecoder.scholar.arch",
            "thirdParty": false,
            "size": {
              "width": 300,
              "height": 200
            }
          }
        }
      }
    },
    {
      "id": "@com.horsecoder.scholar.arch/ALL_B",
      "name": "③ 槽位抽取",
      "type": "archA",
      "color": "#36cfc9",
      "x": 40,
      "y": 540,
      "select": false,
      "locked": false,
      "pendant": {
        "data": {
          "type": "archA",
          "detail": {
            "id": "@com.horsecoder.scholar.arch/ALL_B",
            "query": {},
            "model": {
              "module": "scholar.arch",
              "modelTitle": "③ 槽位抽取",
              "name": "ALL_B",
              "id": "@com.horsecoder.scholar.arch/ALL_B",
              "pk": [
                "确定性规则 / LLM"
              ],
              "fields": [
                {
                  "notes": "确定性规则 / LLM",
                  "name": "确定性规则 / LLM",
                  "length": "64",
                  "type": "String",
                  "fieldTitle": "确定性规则 / LLM"
                },
                {
                  "notes": "单槽 7 例 · 双槽 3 例",
                  "name": "单槽 7 例 · 双槽 3 例",
                  "length": "64",
                  "type": "String",
                  "fieldTitle": "单槽 7 例 · 双槽 3 例"
                },
                {
                  "notes": "共 13 个 slot",
                  "name": "共 13 个 slot",
                  "length": "64",
                  "type": "String",
                  "fieldTitle": "共 13 个 slot"
                }
              ],
              "order": ""
            },
            "component": {
              "id": "@com.horsecoder.scholar.arch/ALL_B",
              "modelId": "@com.horsecoder.scholar.arch/ALL_B",
              "isCollapse": false,
              "x": 40,
              "y": 540
            },
            "fields": [
              {
                "field": {
                  "notes": "确定性规则 / LLM",
                  "name": "确定性规则 / LLM",
                  "length": "64",
                  "type": "String",
                  "fieldTitle": "确定性规则 / LLM"
                }
              },
              {
                "field": {
                  "notes": "单槽 7 例 · 双槽 3 例",
                  "name": "单槽 7 例 · 双槽 3 例",
                  "length": "64",
                  "type": "String",
                  "fieldTitle": "单槽 7 例 · 双槽 3 例"
                }
              },
              {
                "field": {
                  "notes": "共 13 个 slot",
                  "name": "共 13 个 slot",
                  "length": "64",
                  "type": "String",
                  "fieldTitle": "共 13 个 slot"
                }
              }
            ],
            "familyId": "com.horsecoder.scholar.arch",
            "thirdParty": false,
            "size": {
              "width": 300,
              "height": 200
            }
          }
        }
      }
    },
    {
      "id": "@com.horsecoder.scholar.arch/ALL_list",
      "name": "list 形态（6 例）",
      "type": "archL",
      "color": "#ffa940",
      "x": 700,
      "y": 540,
      "select": false,
      "locked": false,
      "pendant": {
        "data": {
          "type": "archL",
          "detail": {
            "id": "@com.horsecoder.scholar.arch/ALL_list",
            "query": {},
            "model": {
              "module": "scholar.arch",
              "modelTitle": "list 形态（6 例）",
              "name": "ALL_list",
              "id": "@com.horsecoder.scholar.arch/ALL_list",
              "pk": [
                "C01 1表 PAPER"
              ],
              "fields": [
                {
                  "notes": "C01 1表 PAPER",
                  "name": "C01 1表 PAPER",
                  "length": "64",
                  "type": "String",
                  "fieldTitle": "C01 1表 PAPER"
                },
                {
                  "notes": "C02 1表 VENUE",
                  "name": "C02 1表 VENUE",
                  "length": "64",
                  "type": "String",
                  "fieldTitle": "C02 1表 VENUE"
                },
                {
                  "notes": "C03 3表 AUTHOR→WRITES→PAPER",
                  "name": "C03 3表 AUTHOR→WRITES",
                  "length": "64",
                  "type": "String",
                  "fieldTitle": "C03 3表 AUTHOR→WRITES→PAPER"
                },
                {
                  "notes": "C04 3表 KP→PKP→PAPER",
                  "name": "C04 3表 KP→PKP→PAPER",
                  "length": "64",
                  "type": "String",
                  "fieldTitle": "C04 3表 KP→PKP→PAPER"
                },
                {
                  "notes": "C05 3表 AUTHOR→WRITES→PAPER",
                  "name": "C05 3表 AUTHOR→WRITES",
                  "length": "64",
                  "type": "String",
                  "fieldTitle": "C05 3表 AUTHOR→WRITES→PAPER"
                },
                {
                  "notes": "C06 4表 DATASET→PD→PKP→KP",
                  "name": "C06 4表 DATASET→PD→PK",
                  "length": "64",
                  "type": "String",
                  "fieldTitle": "C06 4表 DATASET→PD→PKP→KP"
                },
                {
                  "notes": "输出列 + 可选 ORDER BY",
                  "name": "输出列 + 可选 ORDER BY",
                  "length": "64",
                  "type": "String",
                  "fieldTitle": "输出列 + 可选 ORDER BY"
                }
              ],
              "order": ""
            },
            "component": {
              "id": "@com.horsecoder.scholar.arch/ALL_list",
              "modelId": "@com.horsecoder.scholar.arch/ALL_list",
              "isCollapse": false,
              "x": 700,
              "y": 540
            },
            "fields": [
              {
                "field": {
                  "notes": "C01 1表 PAPER",
                  "name": "C01 1表 PAPER",
                  "length": "64",
                  "type": "String",
                  "fieldTitle": "C01 1表 PAPER"
                }
              },
              {
                "field": {
                  "notes": "C02 1表 VENUE",
                  "name": "C02 1表 VENUE",
                  "length": "64",
                  "type": "String",
                  "fieldTitle": "C02 1表 VENUE"
                }
              },
              {
                "field": {
                  "notes": "C03 3表 AUTHOR→WRITES→PAPER",
                  "name": "C03 3表 AUTHOR→WRITES",
                  "length": "64",
                  "type": "String",
                  "fieldTitle": "C03 3表 AUTHOR→WRITES→PAPER"
                }
              },
              {
                "field": {
                  "notes": "C04 3表 KP→PKP→PAPER",
                  "name": "C04 3表 KP→PKP→PAPER",
                  "length": "64",
                  "type": "String",
                  "fieldTitle": "C04 3表 KP→PKP→PAPER"
                }
              },
              {
                "field": {
                  "notes": "C05 3表 AUTHOR→WRITES→PAPER",
                  "name": "C05 3表 AUTHOR→WRITES",
                  "length": "64",
                  "type": "String",
                  "fieldTitle": "C05 3表 AUTHOR→WRITES→PAPER"
                }
              },
              {
                "field": {
                  "notes": "C06 4表 DATASET→PD→PKP→KP",
                  "name": "C06 4表 DATASET→PD→PK",
                  "length": "64",
                  "type": "String",
                  "fieldTitle": "C06 4表 DATASET→PD→PKP→KP"
                }
              },
              {
                "field": {
                  "notes": "输出列 + 可选 ORDER BY",
                  "name": "输出列 + 可选 ORDER BY",
                  "length": "64",
                  "type": "String",
                  "fieldTitle": "输出列 + 可选 ORDER BY"
                }
              }
            ],
            "familyId": "com.horsecoder.scholar.arch",
            "thirdParty": false,
            "size": {
              "width": 300,
              "height": 320
            }
          }
        }
      }
    },
    {
      "id": "@com.horsecoder.scholar.arch/ALL_count",
      "name": "count 形态（3 例）",
      "type": "archL",
      "color": "#fa8c16",
      "x": 1080,
      "y": 540,
      "select": false,
      "locked": false,
      "pendant": {
        "data": {
          "type": "archL",
          "detail": {
            "id": "@com.horsecoder.scholar.arch/ALL_count",
            "query": {},
            "model": {
              "module": "scholar.arch",
              "modelTitle": "count 形态（3 例）",
              "name": "ALL_count",
              "id": "@com.horsecoder.scholar.arch/ALL_count",
              "pk": [
                "C07 4表 AUTHOR→WRITES"
              ],
              "fields": [
                {
                  "notes": "C07 4表 AUTHOR→WRITES→PAPER→CITE",
                  "name": "C07 4表 AUTHOR→WRITES",
                  "length": "64",
                  "type": "String",
                  "fieldTitle": "C07 4表 AUTHOR→WRITES→PAPER→CITE"
                },
                {
                  "notes": "C09 4表 AUTHOR→WRITES→PKP→KP",
                  "name": "C09 4表 AUTHOR→WRITES",
                  "length": "64",
                  "type": "String",
                  "fieldTitle": "C09 4表 AUTHOR→WRITES→PKP→KP"
                },
                {
                  "notes": "C10 3表 JOURNAL→PAPER→PKP",
                  "name": "C10 3表 JOURNAL→PAPER",
                  "length": "64",
                  "type": "String",
                  "fieldTitle": "C10 3表 JOURNAL→PAPER→PKP"
                },
                {
                  "notes": "COUNT / COUNT DISTINCT",
                  "name": "COUNT / COUNT DISTIN",
                  "length": "64",
                  "type": "String",
                  "fieldTitle": "COUNT / COUNT DISTINCT"
                }
              ],
              "order": ""
            },
            "component": {
              "id": "@com.horsecoder.scholar.arch/ALL_count",
              "modelId": "@com.horsecoder.scholar.arch/ALL_count",
              "isCollapse": false,
              "x": 1080,
              "y": 540
            },
            "fields": [
              {
                "field": {
                  "notes": "C07 4表 AUTHOR→WRITES→PAPER→CITE",
                  "name": "C07 4表 AUTHOR→WRITES",
                  "length": "64",
                  "type": "String",
                  "fieldTitle": "C07 4表 AUTHOR→WRITES→PAPER→CITE"
                }
              },
              {
                "field": {
                  "notes": "C09 4表 AUTHOR→WRITES→PKP→KP",
                  "name": "C09 4表 AUTHOR→WRITES",
                  "length": "64",
                  "type": "String",
                  "fieldTitle": "C09 4表 AUTHOR→WRITES→PKP→KP"
                }
              },
              {
                "field": {
                  "notes": "C10 3表 JOURNAL→PAPER→PKP",
                  "name": "C10 3表 JOURNAL→PAPER",
                  "length": "64",
                  "type": "String",
                  "fieldTitle": "C10 3表 JOURNAL→PAPER→PKP"
                }
              },
              {
                "field": {
                  "notes": "COUNT / COUNT DISTINCT",
                  "name": "COUNT / COUNT DISTIN",
                  "length": "64",
                  "type": "String",
                  "fieldTitle": "COUNT / COUNT DISTINCT"
                }
              }
            ],
            "familyId": "com.horsecoder.scholar.arch",
            "thirdParty": false,
            "size": {
              "width": 300,
              "height": 320
            }
          }
        }
      }
    },
    {
      "id": "@com.horsecoder.scholar.arch/ALL_group",
      "name": "group 形态（1 例）",
      "type": "archL",
      "color": "#eb2f96",
      "x": 1460,
      "y": 540,
      "select": false,
      "locked": false,
      "pendant": {
        "data": {
          "type": "archL",
          "detail": {
            "id": "@com.horsecoder.scholar.arch/ALL_group",
            "query": {},
            "model": {
              "module": "scholar.arch",
              "modelTitle": "group 形态（1 例）",
              "name": "ALL_group",
              "id": "@com.horsecoder.scholar.arch/ALL_group",
              "pk": [
                "C08 3表 VENUE→PAPER→C"
              ],
              "fields": [
                {
                  "notes": "C08 3表 VENUE→PAPER→CITE",
                  "name": "C08 3表 VENUE→PAPER→C",
                  "length": "64",
                  "type": "String",
                  "fieldTitle": "C08 3表 VENUE→PAPER→CITE"
                },
                {
                  "notes": "GROUP BY + ORDER BY COUNT DESC",
                  "name": "GROUP BY + ORDER BY ",
                  "length": "64",
                  "type": "String",
                  "fieldTitle": "GROUP BY + ORDER BY COUNT DESC"
                }
              ],
              "order": ""
            },
            "component": {
              "id": "@com.horsecoder.scholar.arch/ALL_group",
              "modelId": "@com.horsecoder.scholar.arch/ALL_group",
              "isCollapse": false,
              "x": 1460,
              "y": 540
            },
            "fields": [
              {
                "field": {
                  "notes": "C08 3表 VENUE→PAPER→CITE",
                  "name": "C08 3表 VENUE→PAPER→C",
                  "length": "64",
                  "type": "String",
                  "fieldTitle": "C08 3表 VENUE→PAPER→CITE"
                }
              },
              {
                "field": {
                  "notes": "GROUP BY + ORDER BY COUNT DESC",
                  "name": "GROUP BY + ORDER BY ",
                  "length": "64",
                  "type": "String",
                  "fieldTitle": "GROUP BY + ORDER BY COUNT DESC"
                }
              }
            ],
            "familyId": "com.horsecoder.scholar.arch",
            "thirdParty": false,
            "size": {
              "width": 300,
              "height": 320
            }
          }
        }
      }
    },
    {
      "id": "@com.horsecoder.scholar.arch/ALL_R",
      "name": "④ 确定性渲染器",
      "type": "archS",
      "color": "#9254de",
      "x": 780,
      "y": 920,
      "select": false,
      "locked": false,
      "pendant": {
        "data": {
          "type": "archS",
          "detail": {
            "id": "@com.horsecoder.scholar.arch/ALL_R",
            "query": {},
            "model": {
              "module": "scholar.arch",
              "modelTitle": "④ 确定性渲染器",
              "name": "ALL_R",
              "id": "@com.horsecoder.scholar.arch/ALL_R",
              "pk": [
                "R1~R11 排版规则"
              ],
              "fields": [
                {
                  "notes": "R1~R11 排版规则",
                  "name": "R1~R11 排版规则",
                  "length": "64",
                  "type": "String",
                  "fieldTitle": "R1~R11 排版规则"
                },
                {
                  "notes": "无模型介入 · 确定性",
                  "name": "无模型介入 · 确定性",
                  "length": "64",
                  "type": "String",
                  "fieldTitle": "无模型介入 · 确定性"
                }
              ],
              "order": ""
            },
            "component": {
              "id": "@com.horsecoder.scholar.arch/ALL_R",
              "modelId": "@com.horsecoder.scholar.arch/ALL_R",
              "isCollapse": false,
              "x": 780,
              "y": 920
            },
            "fields": [
              {
                "field": {
                  "notes": "R1~R11 排版规则",
                  "name": "R1~R11 排版规则",
                  "length": "64",
                  "type": "String",
                  "fieldTitle": "R1~R11 排版规则"
                }
              },
              {
                "field": {
                  "notes": "无模型介入 · 确定性",
                  "name": "无模型介入 · 确定性",
                  "length": "64",
                  "type": "String",
                  "fieldTitle": "无模型介入 · 确定性"
                }
              }
            ],
            "familyId": "com.horsecoder.scholar.arch",
            "thirdParty": false,
            "size": {
              "width": 300,
              "height": 150
            }
          }
        }
      }
    },
    {
      "id": "@com.horsecoder.scholar.arch/ALL_S",
      "name": "⑤ SQL",
      "type": "archS",
      "color": "#52c41a",
      "x": 780,
      "y": 1130,
      "select": false,
      "locked": false,
      "pendant": {
        "data": {
          "type": "archS",
          "detail": {
            "id": "@com.horsecoder.scholar.arch/ALL_S",
            "query": {},
            "model": {
              "module": "scholar.arch",
              "modelTitle": "⑤ SQL",
              "name": "ALL_S",
              "id": "@com.horsecoder.scholar.arch/ALL_S",
              "pk": [
                "10 / 10 逐字符相等"
              ],
              "fields": [
                {
                  "notes": "10 / 10 逐字符相等",
                  "name": "10 / 10 逐字符相等",
                  "length": "64",
                  "type": "String",
                  "fieldTitle": "10 / 10 逐字符相等"
                },
                {
                  "notes": "110 ~ 468 字符",
                  "name": "110 ~ 468 字符",
                  "length": "64",
                  "type": "String",
                  "fieldTitle": "110 ~ 468 字符"
                }
              ],
              "order": ""
            },
            "component": {
              "id": "@com.horsecoder.scholar.arch/ALL_S",
              "modelId": "@com.horsecoder.scholar.arch/ALL_S",
              "isCollapse": false,
              "x": 780,
              "y": 1130
            },
            "fields": [
              {
                "field": {
                  "notes": "10 / 10 逐字符相等",
                  "name": "10 / 10 逐字符相等",
                  "length": "64",
                  "type": "String",
                  "fieldTitle": "10 / 10 逐字符相等"
                }
              },
              {
                "field": {
                  "notes": "110 ~ 468 字符",
                  "name": "110 ~ 468 字符",
                  "length": "64",
                  "type": "String",
                  "fieldTitle": "110 ~ 468 字符"
                }
              }
            ],
            "familyId": "com.horsecoder.scholar.arch",
            "thirdParty": false,
            "size": {
              "width": 300,
              "height": 150
            }
          }
        }
      }
    }
  ],
  "links": [
    {
      "id": "@com.horsecoder.scholar.arch/ALL_Q->ALL_A",
      "name": "问句",
      "color": "#ffa940",
      "type": "relation",
      "points": [
        {
          "x": 1050,
          "y": 160
        },
        {
          "x": 1050,
          "y": 220
        },
        {
          "x": 1200,
          "y": 220
        },
        {
          "x": 1200,
          "y": 280
        }
      ],
      "fromElementId": "@com.horsecoder.scholar.arch/ALL_Q",
      "toElementId": "@com.horsecoder.scholar.arch/ALL_A",
      "pendant": {
        "data": {
          "type": "relation",
          "detail": {
            "id": "@com.horsecoder.scholar.arch/ALL_Q->ALL_A",
            "relation": {
              "relationType": "FLOW",
              "modelMainKey": [
                "out"
              ],
              "relationName": "ALL_Q_to_ALL_A",
              "modelMainId": "@com.horsecoder.scholar.arch/ALL_Q",
              "modelRelatedKey": [
                "in"
              ],
              "modelRelatedId": "@com.horsecoder.scholar.arch/ALL_A",
              "relationTitle": "问句",
              "id": "@com.horsecoder.scholar.arch/ALL_Q->ALL_A"
            },
            "link": {
              "id": "@com.horsecoder.scholar.arch/ALL_Q->ALL_A",
              "relationId": "@com.horsecoder.scholar.arch/ALL_Q->ALL_A",
              "color": "#ffa940",
              "points": []
            },
            "thirdParty": false
          }
        }
      }
    },
    {
      "id": "@com.horsecoder.scholar.arch/ALL_Q->ALL_B",
      "name": "问句",
      "color": "#36cfc9",
      "type": "relation",
      "points": [
        {
          "x": 1050,
          "y": 160
        },
        {
          "x": 1050,
          "y": 350
        },
        {
          "x": 160,
          "y": 350
        },
        {
          "x": 160,
          "y": 540
        }
      ],
      "fromElementId": "@com.horsecoder.scholar.arch/ALL_Q",
      "toElementId": "@com.horsecoder.scholar.arch/ALL_B",
      "pendant": {
        "data": {
          "type": "relation",
          "detail": {
            "id": "@com.horsecoder.scholar.arch/ALL_Q->ALL_B",
            "relation": {
              "relationType": "FLOW",
              "modelMainKey": [
                "out"
              ],
              "relationName": "ALL_Q_to_ALL_B",
              "modelMainId": "@com.horsecoder.scholar.arch/ALL_Q",
              "modelRelatedKey": [
                "in"
              ],
              "modelRelatedId": "@com.horsecoder.scholar.arch/ALL_B",
              "relationTitle": "问句",
              "id": "@com.horsecoder.scholar.arch/ALL_Q->ALL_B"
            },
            "link": {
              "id": "@com.horsecoder.scholar.arch/ALL_Q->ALL_B",
              "relationId": "@com.horsecoder.scholar.arch/ALL_Q->ALL_B",
              "color": "#36cfc9",
              "points": []
            },
            "thirdParty": false
          }
        }
      }
    },
    {
      "id": "@com.horsecoder.scholar.arch/ALL_A->ALL_list",
      "name": "list",
      "color": "#ffa940",
      "type": "relation",
      "points": [
        {
          "x": 1200,
          "y": 420
        },
        {
          "x": 1200,
          "y": 480
        },
        {
          "x": 820,
          "y": 480
        },
        {
          "x": 820,
          "y": 540
        }
      ],
      "fromElementId": "@com.horsecoder.scholar.arch/ALL_A",
      "toElementId": "@com.horsecoder.scholar.arch/ALL_list",
      "pendant": {
        "data": {
          "type": "relation",
          "detail": {
            "id": "@com.horsecoder.scholar.arch/ALL_A->ALL_list",
            "relation": {
              "relationType": "FLOW",
              "modelMainKey": [
                "out"
              ],
              "relationName": "ALL_A_to_ALL_list",
              "modelMainId": "@com.horsecoder.scholar.arch/ALL_A",
              "modelRelatedKey": [
                "in"
              ],
              "modelRelatedId": "@com.horsecoder.scholar.arch/ALL_list",
              "relationTitle": "list",
              "id": "@com.horsecoder.scholar.arch/ALL_A->ALL_list"
            },
            "link": {
              "id": "@com.horsecoder.scholar.arch/ALL_A->ALL_list",
              "relationId": "@com.horsecoder.scholar.arch/ALL_A->ALL_list",
              "color": "#ffa940",
              "points": []
            },
            "thirdParty": false
          }
        }
      }
    },
    {
      "id": "@com.horsecoder.scholar.arch/ALL_A->ALL_count",
      "name": "count",
      "color": "#fa8c16",
      "type": "relation",
      "points": [
        {
          "x": 1200,
          "y": 420
        },
        {
          "x": 1200,
          "y": 480
        },
        {
          "x": 1200,
          "y": 480
        },
        {
          "x": 1200,
          "y": 540
        }
      ],
      "fromElementId": "@com.horsecoder.scholar.arch/ALL_A",
      "toElementId": "@com.horsecoder.scholar.arch/ALL_count",
      "pendant": {
        "data": {
          "type": "relation",
          "detail": {
            "id": "@com.horsecoder.scholar.arch/ALL_A->ALL_count",
            "relation": {
              "relationType": "FLOW",
              "modelMainKey": [
                "out"
              ],
              "relationName": "ALL_A_to_ALL_count",
              "modelMainId": "@com.horsecoder.scholar.arch/ALL_A",
              "modelRelatedKey": [
                "in"
              ],
              "modelRelatedId": "@com.horsecoder.scholar.arch/ALL_count",
              "relationTitle": "count",
              "id": "@com.horsecoder.scholar.arch/ALL_A->ALL_count"
            },
            "link": {
              "id": "@com.horsecoder.scholar.arch/ALL_A->ALL_count",
              "relationId": "@com.horsecoder.scholar.arch/ALL_A->ALL_count",
              "color": "#fa8c16",
              "points": []
            },
            "thirdParty": false
          }
        }
      }
    },
    {
      "id": "@com.horsecoder.scholar.arch/ALL_A->ALL_group",
      "name": "group",
      "color": "#eb2f96",
      "type": "relation",
      "points": [
        {
          "x": 1200,
          "y": 420
        },
        {
          "x": 1200,
          "y": 480
        },
        {
          "x": 1580,
          "y": 480
        },
        {
          "x": 1580,
          "y": 540
        }
      ],
      "fromElementId": "@com.horsecoder.scholar.arch/ALL_A",
      "toElementId": "@com.horsecoder.scholar.arch/ALL_group",
      "pendant": {
        "data": {
          "type": "relation",
          "detail": {
            "id": "@com.horsecoder.scholar.arch/ALL_A->ALL_group",
            "relation": {
              "relationType": "FLOW",
              "modelMainKey": [
                "out"
              ],
              "relationName": "ALL_A_to_ALL_group",
              "modelMainId": "@com.horsecoder.scholar.arch/ALL_A",
              "modelRelatedKey": [
                "in"
              ],
              "modelRelatedId": "@com.horsecoder.scholar.arch/ALL_group",
              "relationTitle": "group",
              "id": "@com.horsecoder.scholar.arch/ALL_A->ALL_group"
            },
            "link": {
              "id": "@com.horsecoder.scholar.arch/ALL_A->ALL_group",
              "relationId": "@com.horsecoder.scholar.arch/ALL_A->ALL_group",
              "color": "#eb2f96",
              "points": []
            },
            "thirdParty": false
          }
        }
      }
    },
    {
      "id": "@com.horsecoder.scholar.arch/ALL_list->ALL_R",
      "name": "6 例",
      "color": "#ffa940",
      "type": "relation",
      "points": [
        {
          "x": 820,
          "y": 680
        },
        {
          "x": 820,
          "y": 800
        },
        {
          "x": 900,
          "y": 800
        },
        {
          "x": 900,
          "y": 920
        }
      ],
      "fromElementId": "@com.horsecoder.scholar.arch/ALL_list",
      "toElementId": "@com.horsecoder.scholar.arch/ALL_R",
      "pendant": {
        "data": {
          "type": "relation",
          "detail": {
            "id": "@com.horsecoder.scholar.arch/ALL_list->ALL_R",
            "relation": {
              "relationType": "FLOW",
              "modelMainKey": [
                "out"
              ],
              "relationName": "ALL_list_to_ALL_R",
              "modelMainId": "@com.horsecoder.scholar.arch/ALL_list",
              "modelRelatedKey": [
                "in"
              ],
              "modelRelatedId": "@com.horsecoder.scholar.arch/ALL_R",
              "relationTitle": "6 例",
              "id": "@com.horsecoder.scholar.arch/ALL_list->ALL_R"
            },
            "link": {
              "id": "@com.horsecoder.scholar.arch/ALL_list->ALL_R",
              "relationId": "@com.horsecoder.scholar.arch/ALL_list->ALL_R",
              "color": "#ffa940",
              "points": []
            },
            "thirdParty": false
          }
        }
      }
    },
    {
      "id": "@com.horsecoder.scholar.arch/ALL_count->ALL_R",
      "name": "3 例",
      "color": "#fa8c16",
      "type": "relation",
      "points": [
        {
          "x": 1200,
          "y": 680
        },
        {
          "x": 1200,
          "y": 800
        },
        {
          "x": 900,
          "y": 800
        },
        {
          "x": 900,
          "y": 920
        }
      ],
      "fromElementId": "@com.horsecoder.scholar.arch/ALL_count",
      "toElementId": "@com.horsecoder.scholar.arch/ALL_R",
      "pendant": {
        "data": {
          "type": "relation",
          "detail": {
            "id": "@com.horsecoder.scholar.arch/ALL_count->ALL_R",
            "relation": {
              "relationType": "FLOW",
              "modelMainKey": [
                "out"
              ],
              "relationName": "ALL_count_to_ALL_R",
              "modelMainId": "@com.horsecoder.scholar.arch/ALL_count",
              "modelRelatedKey": [
                "in"
              ],
              "modelRelatedId": "@com.horsecoder.scholar.arch/ALL_R",
              "relationTitle": "3 例",
              "id": "@com.horsecoder.scholar.arch/ALL_count->ALL_R"
            },
            "link": {
              "id": "@com.horsecoder.scholar.arch/ALL_count->ALL_R",
              "relationId": "@com.horsecoder.scholar.arch/ALL_count->ALL_R",
              "color": "#fa8c16",
              "points": []
            },
            "thirdParty": false
          }
        }
      }
    },
    {
      "id": "@com.horsecoder.scholar.arch/ALL_group->ALL_R",
      "name": "1 例",
      "color": "#eb2f96",
      "type": "relation",
      "points": [
        {
          "x": 1580,
          "y": 680
        },
        {
          "x": 1580,
          "y": 800
        },
        {
          "x": 900,
          "y": 800
        },
        {
          "x": 900,
          "y": 920
        }
      ],
      "fromElementId": "@com.horsecoder.scholar.arch/ALL_group",
      "toElementId": "@com.horsecoder.scholar.arch/ALL_R",
      "pendant": {
        "data": {
          "type": "relation",
          "detail": {
            "id": "@com.horsecoder.scholar.arch/ALL_group->ALL_R",
            "relation": {
              "relationType": "FLOW",
              "modelMainKey": [
                "out"
              ],
              "relationName": "ALL_group_to_ALL_R",
              "modelMainId": "@com.horsecoder.scholar.arch/ALL_group",
              "modelRelatedKey": [
                "in"
              ],
              "modelRelatedId": "@com.horsecoder.scholar.arch/ALL_R",
              "relationTitle": "1 例",
              "id": "@com.horsecoder.scholar.arch/ALL_group->ALL_R"
            },
            "link": {
              "id": "@com.horsecoder.scholar.arch/ALL_group->ALL_R",
              "relationId": "@com.horsecoder.scholar.arch/ALL_group->ALL_R",
              "color": "#eb2f96",
              "points": []
            },
            "thirdParty": false
          }
        }
      }
    },
    {
      "id": "@com.horsecoder.scholar.arch/ALL_B->ALL_R",
      "name": "slots",
      "color": "#36cfc9",
      "type": "relation",
      "points": [
        {
          "x": 160,
          "y": 680
        },
        {
          "x": 160,
          "y": 800
        },
        {
          "x": 900,
          "y": 800
        },
        {
          "x": 900,
          "y": 920
        }
      ],
      "fromElementId": "@com.horsecoder.scholar.arch/ALL_B",
      "toElementId": "@com.horsecoder.scholar.arch/ALL_R",
      "pendant": {
        "data": {
          "type": "relation",
          "detail": {
            "id": "@com.horsecoder.scholar.arch/ALL_B->ALL_R",
            "relation": {
              "relationType": "FLOW",
              "modelMainKey": [
                "out"
              ],
              "relationName": "ALL_B_to_ALL_R",
              "modelMainId": "@com.horsecoder.scholar.arch/ALL_B",
              "modelRelatedKey": [
                "in"
              ],
              "modelRelatedId": "@com.horsecoder.scholar.arch/ALL_R",
              "relationTitle": "slots",
              "id": "@com.horsecoder.scholar.arch/ALL_B->ALL_R"
            },
            "link": {
              "id": "@com.horsecoder.scholar.arch/ALL_B->ALL_R",
              "relationId": "@com.horsecoder.scholar.arch/ALL_B->ALL_R",
              "color": "#36cfc9",
              "points": []
            },
            "thirdParty": false
          }
        }
      }
    },
    {
      "id": "@com.horsecoder.scholar.arch/ALL_R->ALL_S",
      "name": "拼接",
      "color": "#9254de",
      "type": "relation",
      "points": [
        {
          "x": 900,
          "y": 1060
        },
        {
          "x": 900,
          "y": 1095
        },
        {
          "x": 900,
          "y": 1095
        },
        {
          "x": 900,
          "y": 1130
        }
      ],
      "fromElementId": "@com.horsecoder.scholar.arch/ALL_R",
      "toElementId": "@com.horsecoder.scholar.arch/ALL_S",
      "pendant": {
        "data": {
          "type": "relation",
          "detail": {
            "id": "@com.horsecoder.scholar.arch/ALL_R->ALL_S",
            "relation": {
              "relationType": "FLOW",
              "modelMainKey": [
                "out"
              ],
              "relationName": "ALL_R_to_ALL_S",
              "modelMainId": "@com.horsecoder.scholar.arch/ALL_R",
              "modelRelatedKey": [
                "in"
              ],
              "modelRelatedId": "@com.horsecoder.scholar.arch/ALL_S",
              "relationTitle": "拼接",
              "id": "@com.horsecoder.scholar.arch/ALL_R->ALL_S"
            },
            "link": {
              "id": "@com.horsecoder.scholar.arch/ALL_R->ALL_S",
              "relationId": "@com.horsecoder.scholar.arch/ALL_R->ALL_S",
              "color": "#9254de",
              "points": []
            },
            "thirdParty": false
          }
        }
      }
    }
  ]
};
