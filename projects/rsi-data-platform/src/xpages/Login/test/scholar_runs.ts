// 本文件由 data_analysis/scholar/gen_ts.py 自动生成，请勿手改。
// 「运行」按钮所需的三份数据：数据模型画布 / 槽位 / 期望 SQL

export const scholarRunOrder: string[] = [
  'C01', 'C02', 'C03', 'C04', 'C05', 'C06', 'C07', 'C08', 'C09', 'C10',
];

// 数据模型画布（节点=表，连线=外键）
export const scholarCanvases: Record<string, any> = {
  C01:   {
    "id": "C01",
    "distinct": true,
    "question": "machine networks for one shot learning",
    "notes": "单表。问句整体是论文标题，只查 PAPER，TITLE 精确匹配。基线误判为关键词检索并 JOIN 到 VENUE。",
    "elements": [
      {
        "id": "@com.horsecoder.scholar/PAPER",
        "name": "论文",
        "type": "model",
        "color": "#95de64",
        "x": 800,
        "y": 60,
        "select": false,
        "locked": false,
        "pendant": {
          "data": {
            "type": "model",
            "detail": {
              "id": "@com.horsecoder.scholar/PAPER",
              "query": {
                "distinct": true
              },
              "model": {
                "module": "scholar",
                "modelTitle": "论文",
                "name": "PAPER",
                "id": "@com.horsecoder.scholar/PAPER",
                "pk": [
                  "PAPERID"
                ],
                "fields": [
                  {
                    "notes": "PAPER.TITLE",
                    "name": "TITLE",
                    "length": "200",
                    "type": "String",
                    "fieldTitle": "TITLE",
                    "filterTypes": [
                      "equal",
                      "in"
                    ],
                    "filter": {
                      "op": "=",
                      "slot": "title0",
                      "kind": "string"
                    }
                  },
                  {
                    "notes": "PAPER.PAPERID",
                    "name": "PAPERID",
                    "length": "32",
                    "type": "String",
                    "fieldTitle": "PAPERID",
                    "output": true
                  }
                ],
                "order": "PAPERID desc"
              },
              "component": {
                "id": "@com.horsecoder.scholar/PAPER",
                "modelId": "@com.horsecoder.scholar/PAPER",
                "isCollapse": false,
                "x": 800,
                "y": 60
              },
              "fields": [
                {
                  "field": {
                    "notes": "PAPER.TITLE",
                    "name": "TITLE",
                    "length": "200",
                    "type": "String",
                    "fieldTitle": "TITLE",
                    "filterTypes": [
                      "equal",
                      "in"
                    ],
                    "filter": {
                      "op": "=",
                      "slot": "title0",
                      "kind": "string"
                    }
                  }
                },
                {
                  "field": {
                    "notes": "PAPER.PAPERID",
                    "name": "PAPERID",
                    "length": "32",
                    "type": "String",
                    "fieldTitle": "PAPERID",
                    "output": true
                  }
                }
              ],
              "familyId": "com.horsecoder.scholar",
              "thirdParty": false,
              "size": {
                "width": 230,
                "height": 110
              }
            }
          }
        }
      }
    ],
    "links": []
  },
  C02:   {
    "id": "C02",
    "distinct": true,
    "question": "What venues are for Neuroscience ?",
    "notes": "单表。按机构名查会议/期刊。模板不可见类：基线候选里没有『单表 VENUE』这一形状。",
    "elements": [
      {
        "id": "@com.horsecoder.scholar/VENUE",
        "name": "会议期刊",
        "type": "model",
        "color": "#95de64",
        "x": 800,
        "y": 60,
        "select": false,
        "locked": false,
        "pendant": {
          "data": {
            "type": "model",
            "detail": {
              "id": "@com.horsecoder.scholar/VENUE",
              "query": {
                "distinct": true
              },
              "model": {
                "module": "scholar",
                "modelTitle": "会议期刊",
                "name": "VENUE",
                "id": "@com.horsecoder.scholar/VENUE",
                "pk": [
                  "VENUEID"
                ],
                "fields": [
                  {
                    "notes": "VENUE.VENUENAME",
                    "name": "VENUENAME",
                    "length": "200",
                    "type": "String",
                    "fieldTitle": "VENUENAME",
                    "filterTypes": [
                      "equal",
                      "in"
                    ],
                    "filter": {
                      "op": "=",
                      "slot": "venuename0",
                      "kind": "string"
                    }
                  },
                  {
                    "notes": "VENUE.VENUEID",
                    "name": "VENUEID",
                    "length": "32",
                    "type": "String",
                    "fieldTitle": "VENUEID",
                    "output": true
                  }
                ],
                "order": "VENUEID desc"
              },
              "component": {
                "id": "@com.horsecoder.scholar/VENUE",
                "modelId": "@com.horsecoder.scholar/VENUE",
                "isCollapse": false,
                "x": 800,
                "y": 60
              },
              "fields": [
                {
                  "field": {
                    "notes": "VENUE.VENUENAME",
                    "name": "VENUENAME",
                    "length": "200",
                    "type": "String",
                    "fieldTitle": "VENUENAME",
                    "filterTypes": [
                      "equal",
                      "in"
                    ],
                    "filter": {
                      "op": "=",
                      "slot": "venuename0",
                      "kind": "string"
                    }
                  }
                },
                {
                  "field": {
                    "notes": "VENUE.VENUEID",
                    "name": "VENUEID",
                    "length": "32",
                    "type": "String",
                    "fieldTitle": "VENUEID",
                    "output": true
                  }
                }
              ],
              "familyId": "com.horsecoder.scholar",
              "thirdParty": false,
              "size": {
                "width": 230,
                "height": 110
              }
            }
          }
        }
      }
    ],
    "links": []
  },
  C03:   {
    "id": "C03",
    "distinct": true,
    "question": "most recent papers by oren etzioni",
    "notes": "3 节点链 AUTHOR—WRITES—PAPER；『most recent』= ORDER BY YEAR DESC（对比 C11 的 MIN 子查询）。输出在中间的 WRITES。",
    "elements": [
      {
        "id": "@com.horsecoder.scholar/AUTHOR",
        "name": "作者",
        "type": "model",
        "color": "#95de64",
        "x": 800,
        "y": 60,
        "select": false,
        "locked": false,
        "pendant": {
          "data": {
            "type": "model",
            "detail": {
              "id": "@com.horsecoder.scholar/AUTHOR",
              "query": {
                "distinct": true
              },
              "model": {
                "module": "scholar",
                "modelTitle": "作者",
                "name": "AUTHOR",
                "id": "@com.horsecoder.scholar/AUTHOR",
                "pk": [
                  "AUTHORID"
                ],
                "fields": [
                  {
                    "notes": "AUTHOR.AUTHORNAME",
                    "name": "AUTHORNAME",
                    "length": "200",
                    "type": "String",
                    "fieldTitle": "AUTHORNAME",
                    "filterTypes": [
                      "equal",
                      "in"
                    ],
                    "filter": {
                      "op": "=",
                      "slot": "authorname0",
                      "kind": "string"
                    }
                  },
                  {
                    "notes": "AUTHOR.AUTHORID",
                    "name": "AUTHORID",
                    "length": "32",
                    "type": "String",
                    "fieldTitle": "AUTHORID",
                    "pk": true
                  }
                ],
                "order": "AUTHORID desc"
              },
              "component": {
                "id": "@com.horsecoder.scholar/AUTHOR",
                "modelId": "@com.horsecoder.scholar/AUTHOR",
                "isCollapse": false,
                "x": 800,
                "y": 60
              },
              "fields": [
                {
                  "field": {
                    "notes": "AUTHOR.AUTHORNAME",
                    "name": "AUTHORNAME",
                    "length": "200",
                    "type": "String",
                    "fieldTitle": "AUTHORNAME",
                    "filterTypes": [
                      "equal",
                      "in"
                    ],
                    "filter": {
                      "op": "=",
                      "slot": "authorname0",
                      "kind": "string"
                    }
                  }
                },
                {
                  "field": {
                    "notes": "AUTHOR.AUTHORID",
                    "name": "AUTHORID",
                    "length": "32",
                    "type": "String",
                    "fieldTitle": "AUTHORID",
                    "pk": true
                  }
                }
              ],
              "familyId": "com.horsecoder.scholar",
              "thirdParty": false,
              "size": {
                "width": 230,
                "height": 110
              }
            }
          }
        }
      },
      {
        "id": "@com.horsecoder.scholar/WRITES",
        "name": "写作",
        "type": "model",
        "color": "#5cdbd3",
        "x": 800,
        "y": 230,
        "select": false,
        "locked": false,
        "pendant": {
          "data": {
            "type": "model",
            "detail": {
              "id": "@com.horsecoder.scholar/WRITES",
              "query": {},
              "model": {
                "module": "scholar",
                "modelTitle": "写作",
                "name": "WRITES",
                "id": "@com.horsecoder.scholar/WRITES",
                "pk": [
                  "AUTHORID"
                ],
                "fields": [
                  {
                    "notes": "WRITES.PAPERID",
                    "name": "PAPERID",
                    "length": "32",
                    "type": "String",
                    "fieldTitle": "PAPERID",
                    "output": true
                  },
                  {
                    "notes": "WRITES.AUTHORID",
                    "name": "AUTHORID",
                    "length": "32",
                    "type": "String",
                    "fieldTitle": "AUTHORID",
                    "pk": true
                  }
                ],
                "order": "AUTHORID desc"
              },
              "component": {
                "id": "@com.horsecoder.scholar/WRITES",
                "modelId": "@com.horsecoder.scholar/WRITES",
                "isCollapse": false,
                "x": 800,
                "y": 230
              },
              "fields": [
                {
                  "field": {
                    "notes": "WRITES.PAPERID",
                    "name": "PAPERID",
                    "length": "32",
                    "type": "String",
                    "fieldTitle": "PAPERID",
                    "output": true
                  }
                },
                {
                  "field": {
                    "notes": "WRITES.AUTHORID",
                    "name": "AUTHORID",
                    "length": "32",
                    "type": "String",
                    "fieldTitle": "AUTHORID",
                    "pk": true
                  }
                }
              ],
              "familyId": "com.horsecoder.scholar",
              "thirdParty": false,
              "size": {
                "width": 230,
                "height": 110
              }
            }
          }
        }
      },
      {
        "id": "@com.horsecoder.scholar/PAPER",
        "name": "论文",
        "type": "model",
        "color": "#ffa940",
        "x": 800,
        "y": 400,
        "select": false,
        "locked": false,
        "pendant": {
          "data": {
            "type": "model",
            "detail": {
              "id": "@com.horsecoder.scholar/PAPER",
              "query": {},
              "model": {
                "module": "scholar",
                "modelTitle": "论文",
                "name": "PAPER",
                "id": "@com.horsecoder.scholar/PAPER",
                "pk": [
                  "PAPERID"
                ],
                "fields": [
                  {
                    "notes": "PAPER.YEAR",
                    "name": "YEAR",
                    "length": "4",
                    "type": "Integer",
                    "fieldTitle": "YEAR",
                    "sort": {
                      "dir": "DESC"
                    }
                  },
                  {
                    "notes": "PAPER.PAPERID",
                    "name": "PAPERID",
                    "length": "32",
                    "type": "String",
                    "fieldTitle": "PAPERID",
                    "pk": true
                  }
                ],
                "order": "PAPERID desc"
              },
              "component": {
                "id": "@com.horsecoder.scholar/PAPER",
                "modelId": "@com.horsecoder.scholar/PAPER",
                "isCollapse": false,
                "x": 800,
                "y": 400
              },
              "fields": [
                {
                  "field": {
                    "notes": "PAPER.YEAR",
                    "name": "YEAR",
                    "length": "4",
                    "type": "Integer",
                    "fieldTitle": "YEAR",
                    "sort": {
                      "dir": "DESC"
                    }
                  }
                },
                {
                  "field": {
                    "notes": "PAPER.PAPERID",
                    "name": "PAPERID",
                    "length": "32",
                    "type": "String",
                    "fieldTitle": "PAPERID",
                    "pk": true
                  }
                }
              ],
              "familyId": "com.horsecoder.scholar",
              "thirdParty": false,
              "size": {
                "width": 230,
                "height": 110
              }
            }
          }
        }
      }
    ],
    "links": [
      {
        "id": "@com.horsecoder.scholar/WRITES$AUTHOR$AUTHORID2$AUTHORID",
        "name": "写作关联作者",
        "color": "#ffa940",
        "type": "relation",
        "points": [
          {
            "x": 915,
            "y": 340
          },
          {
            "x": 915,
            "y": 60
          }
        ],
        "fromElementId": "@com.horsecoder.scholar/WRITES",
        "toElementId": "@com.horsecoder.scholar/AUTHOR",
        "pendant": {
          "data": {
            "type": "relation",
            "detail": {
              "id": "@com.horsecoder.scholar/WRITES$AUTHOR$AUTHORID2$AUTHORID",
              "relation": {
                "relationType": "MANY2ONE",
                "modelMainKey": [
                  "AUTHORID"
                ],
                "relationName": "WRITES_AUTHOR_AUTHORID",
                "modelMainId": "@com.horsecoder.scholar/WRITES",
                "modelRelatedKey": [
                  "AUTHORID"
                ],
                "modelRelatedId": "@com.horsecoder.scholar/AUTHOR",
                "relationTitle": "写作的AUTHORID关联作者的AUTHORID",
                "id": "@com.horsecoder.scholar/WRITES$AUTHOR$AUTHORID2$AUTHORID"
              },
              "link": {
                "id": "@com.horsecoder.scholar/WRITES$AUTHOR$AUTHORID2$AUTHORID",
                "relationId": "@com.horsecoder.scholar/WRITES$AUTHOR$AUTHORID2$AUTHORID",
                "color": "#ffa940",
                "points": []
              },
              "thirdParty": false
            }
          }
        }
      },
      {
        "id": "@com.horsecoder.scholar/WRITES$PAPER$PAPERID2$PAPERID",
        "name": "写作关联论文",
        "color": "#ffa940",
        "type": "relation",
        "points": [
          {
            "x": 915,
            "y": 340
          },
          {
            "x": 915,
            "y": 400
          }
        ],
        "fromElementId": "@com.horsecoder.scholar/WRITES",
        "toElementId": "@com.horsecoder.scholar/PAPER",
        "pendant": {
          "data": {
            "type": "relation",
            "detail": {
              "id": "@com.horsecoder.scholar/WRITES$PAPER$PAPERID2$PAPERID",
              "relation": {
                "relationType": "MANY2ONE",
                "modelMainKey": [
                  "PAPERID"
                ],
                "relationName": "WRITES_PAPER_PAPERID",
                "modelMainId": "@com.horsecoder.scholar/WRITES",
                "modelRelatedKey": [
                  "PAPERID"
                ],
                "modelRelatedId": "@com.horsecoder.scholar/PAPER",
                "relationTitle": "写作的PAPERID关联论文的PAPERID",
                "id": "@com.horsecoder.scholar/WRITES$PAPER$PAPERID2$PAPERID"
              },
              "link": {
                "id": "@com.horsecoder.scholar/WRITES$PAPER$PAPERID2$PAPERID",
                "relationId": "@com.horsecoder.scholar/WRITES$PAPER$PAPERID2$PAPERID",
                "color": "#ffa940",
                "points": []
              },
              "thirdParty": false
            }
          }
        }
      }
    ]
  },
  C04:   {
    "id": "C04",
    "distinct": true,
    "question": "What is the paper about semantic image segmentation ?",
    "notes": "3 节点链 KEYPHRASE—PAPERKEYPHRASE—PAPER，和 C03 拓扑相同、只换表。基线多加了 YEAR 列和 ORDER BY。",
    "elements": [
      {
        "id": "@com.horsecoder.scholar/KEYPHRASE",
        "name": "关键词",
        "type": "model",
        "color": "#95de64",
        "x": 800,
        "y": 60,
        "select": false,
        "locked": false,
        "pendant": {
          "data": {
            "type": "model",
            "detail": {
              "id": "@com.horsecoder.scholar/KEYPHRASE",
              "query": {
                "distinct": true
              },
              "model": {
                "module": "scholar",
                "modelTitle": "关键词",
                "name": "KEYPHRASE",
                "id": "@com.horsecoder.scholar/KEYPHRASE",
                "pk": [
                  "KEYPHRASEID"
                ],
                "fields": [
                  {
                    "notes": "KEYPHRASE.KEYPHRASENAME",
                    "name": "KEYPHRASENAME",
                    "length": "200",
                    "type": "String",
                    "fieldTitle": "KEYPHRASENAME",
                    "filterTypes": [
                      "equal",
                      "in"
                    ],
                    "filter": {
                      "op": "=",
                      "slot": "keyphrasename0",
                      "kind": "string"
                    }
                  },
                  {
                    "notes": "KEYPHRASE.KEYPHRASEID",
                    "name": "KEYPHRASEID",
                    "length": "32",
                    "type": "String",
                    "fieldTitle": "KEYPHRASEID",
                    "pk": true
                  }
                ],
                "order": "KEYPHRASEID desc"
              },
              "component": {
                "id": "@com.horsecoder.scholar/KEYPHRASE",
                "modelId": "@com.horsecoder.scholar/KEYPHRASE",
                "isCollapse": false,
                "x": 800,
                "y": 60
              },
              "fields": [
                {
                  "field": {
                    "notes": "KEYPHRASE.KEYPHRASENAME",
                    "name": "KEYPHRASENAME",
                    "length": "200",
                    "type": "String",
                    "fieldTitle": "KEYPHRASENAME",
                    "filterTypes": [
                      "equal",
                      "in"
                    ],
                    "filter": {
                      "op": "=",
                      "slot": "keyphrasename0",
                      "kind": "string"
                    }
                  }
                },
                {
                  "field": {
                    "notes": "KEYPHRASE.KEYPHRASEID",
                    "name": "KEYPHRASEID",
                    "length": "32",
                    "type": "String",
                    "fieldTitle": "KEYPHRASEID",
                    "pk": true
                  }
                }
              ],
              "familyId": "com.horsecoder.scholar",
              "thirdParty": false,
              "size": {
                "width": 230,
                "height": 110
              }
            }
          }
        }
      },
      {
        "id": "@com.horsecoder.scholar/PAPERKEYPHRASE",
        "name": "论文关键词",
        "type": "model",
        "color": "#5cdbd3",
        "x": 800,
        "y": 230,
        "select": false,
        "locked": false,
        "pendant": {
          "data": {
            "type": "model",
            "detail": {
              "id": "@com.horsecoder.scholar/PAPERKEYPHRASE",
              "query": {},
              "model": {
                "module": "scholar",
                "modelTitle": "论文关键词",
                "name": "PAPERKEYPHRASE",
                "id": "@com.horsecoder.scholar/PAPERKEYPHRASE",
                "pk": [
                  "PAPERID"
                ],
                "fields": [
                  {
                    "notes": "PAPERKEYPHRASE.PAPERID",
                    "name": "PAPERID",
                    "length": "32",
                    "type": "String",
                    "fieldTitle": "PAPERID",
                    "pk": true
                  }
                ],
                "order": "PAPERID desc"
              },
              "component": {
                "id": "@com.horsecoder.scholar/PAPERKEYPHRASE",
                "modelId": "@com.horsecoder.scholar/PAPERKEYPHRASE",
                "isCollapse": false,
                "x": 800,
                "y": 230
              },
              "fields": [
                {
                  "field": {
                    "notes": "PAPERKEYPHRASE.PAPERID",
                    "name": "PAPERID",
                    "length": "32",
                    "type": "String",
                    "fieldTitle": "PAPERID",
                    "pk": true
                  }
                }
              ],
              "familyId": "com.horsecoder.scholar",
              "thirdParty": false,
              "size": {
                "width": 230,
                "height": 110
              }
            }
          }
        }
      },
      {
        "id": "@com.horsecoder.scholar/PAPER",
        "name": "论文",
        "type": "model",
        "color": "#ffa940",
        "x": 800,
        "y": 400,
        "select": false,
        "locked": false,
        "pendant": {
          "data": {
            "type": "model",
            "detail": {
              "id": "@com.horsecoder.scholar/PAPER",
              "query": {},
              "model": {
                "module": "scholar",
                "modelTitle": "论文",
                "name": "PAPER",
                "id": "@com.horsecoder.scholar/PAPER",
                "pk": [
                  "PAPERID"
                ],
                "fields": [
                  {
                    "notes": "PAPER.PAPERID",
                    "name": "PAPERID",
                    "length": "32",
                    "type": "String",
                    "fieldTitle": "PAPERID",
                    "output": true
                  }
                ],
                "order": "PAPERID desc"
              },
              "component": {
                "id": "@com.horsecoder.scholar/PAPER",
                "modelId": "@com.horsecoder.scholar/PAPER",
                "isCollapse": false,
                "x": 800,
                "y": 400
              },
              "fields": [
                {
                  "field": {
                    "notes": "PAPER.PAPERID",
                    "name": "PAPERID",
                    "length": "32",
                    "type": "String",
                    "fieldTitle": "PAPERID",
                    "output": true
                  }
                }
              ],
              "familyId": "com.horsecoder.scholar",
              "thirdParty": false,
              "size": {
                "width": 230,
                "height": 110
              }
            }
          }
        }
      }
    ],
    "links": [
      {
        "id": "@com.horsecoder.scholar/PAPERKEYPHRASE$KEYPHRASE$KEYPHRASEID2$KEYPHRASEID",
        "name": "论文关键词关联关键词",
        "color": "#ffa940",
        "type": "relation",
        "points": [
          {
            "x": 915,
            "y": 340
          },
          {
            "x": 915,
            "y": 60
          }
        ],
        "fromElementId": "@com.horsecoder.scholar/PAPERKEYPHRASE",
        "toElementId": "@com.horsecoder.scholar/KEYPHRASE",
        "pendant": {
          "data": {
            "type": "relation",
            "detail": {
              "id": "@com.horsecoder.scholar/PAPERKEYPHRASE$KEYPHRASE$KEYPHRASEID2$KEYPHRASEID",
              "relation": {
                "relationType": "MANY2ONE",
                "modelMainKey": [
                  "KEYPHRASEID"
                ],
                "relationName": "PAPERKEYPHRASE_KEYPHRASE_KEYPHRASEID",
                "modelMainId": "@com.horsecoder.scholar/PAPERKEYPHRASE",
                "modelRelatedKey": [
                  "KEYPHRASEID"
                ],
                "modelRelatedId": "@com.horsecoder.scholar/KEYPHRASE",
                "relationTitle": "论文关键词的KEYPHRASEID关联关键词的KEYPHRASEID",
                "id": "@com.horsecoder.scholar/PAPERKEYPHRASE$KEYPHRASE$KEYPHRASEID2$KEYPHRASEID"
              },
              "link": {
                "id": "@com.horsecoder.scholar/PAPERKEYPHRASE$KEYPHRASE$KEYPHRASEID2$KEYPHRASEID",
                "relationId": "@com.horsecoder.scholar/PAPERKEYPHRASE$KEYPHRASE$KEYPHRASEID2$KEYPHRASEID",
                "color": "#ffa940",
                "points": []
              },
              "thirdParty": false
            }
          }
        }
      },
      {
        "id": "@com.horsecoder.scholar/PAPER$PAPERKEYPHRASE$PAPERID2$PAPERID",
        "name": "论文关联论文关键词",
        "color": "#ffa940",
        "type": "relation",
        "points": [
          {
            "x": 915,
            "y": 510
          },
          {
            "x": 915,
            "y": 230
          }
        ],
        "fromElementId": "@com.horsecoder.scholar/PAPER",
        "toElementId": "@com.horsecoder.scholar/PAPERKEYPHRASE",
        "pendant": {
          "data": {
            "type": "relation",
            "detail": {
              "id": "@com.horsecoder.scholar/PAPER$PAPERKEYPHRASE$PAPERID2$PAPERID",
              "relation": {
                "relationType": "ONE2MANY",
                "modelMainKey": [
                  "PAPERID"
                ],
                "relationName": "PAPER_PAPERKEYPHRASE_PAPERID",
                "modelMainId": "@com.horsecoder.scholar/PAPER",
                "modelRelatedKey": [
                  "PAPERID"
                ],
                "modelRelatedId": "@com.horsecoder.scholar/PAPERKEYPHRASE",
                "relationTitle": "论文的PAPERID关联论文关键词的PAPERID",
                "id": "@com.horsecoder.scholar/PAPER$PAPERKEYPHRASE$PAPERID2$PAPERID"
              },
              "link": {
                "id": "@com.horsecoder.scholar/PAPER$PAPERKEYPHRASE$PAPERID2$PAPERID",
                "relationId": "@com.horsecoder.scholar/PAPER$PAPERKEYPHRASE$PAPERID2$PAPERID",
                "color": "#ffa940",
                "points": []
              },
              "thirdParty": false
            }
          }
        }
      }
    ]
  },
  C05:   {
    "id": "C05",
    "distinct": true,
    "question": "list papers published by balakrishnan prabhakaran",
    "notes": "和 C03 完全同一条链、同一个过滤，差别只在输出两列且不排序。模板不可见类。",
    "elements": [
      {
        "id": "@com.horsecoder.scholar/AUTHOR",
        "name": "作者",
        "type": "model",
        "color": "#95de64",
        "x": 800,
        "y": 60,
        "select": false,
        "locked": false,
        "pendant": {
          "data": {
            "type": "model",
            "detail": {
              "id": "@com.horsecoder.scholar/AUTHOR",
              "query": {
                "distinct": true
              },
              "model": {
                "module": "scholar",
                "modelTitle": "作者",
                "name": "AUTHOR",
                "id": "@com.horsecoder.scholar/AUTHOR",
                "pk": [
                  "AUTHORID"
                ],
                "fields": [
                  {
                    "notes": "AUTHOR.AUTHORNAME",
                    "name": "AUTHORNAME",
                    "length": "200",
                    "type": "String",
                    "fieldTitle": "AUTHORNAME",
                    "filterTypes": [
                      "equal",
                      "in"
                    ],
                    "filter": {
                      "op": "=",
                      "slot": "authorname0",
                      "kind": "string"
                    }
                  },
                  {
                    "notes": "AUTHOR.AUTHORID",
                    "name": "AUTHORID",
                    "length": "32",
                    "type": "String",
                    "fieldTitle": "AUTHORID",
                    "pk": true
                  }
                ],
                "order": "AUTHORID desc"
              },
              "component": {
                "id": "@com.horsecoder.scholar/AUTHOR",
                "modelId": "@com.horsecoder.scholar/AUTHOR",
                "isCollapse": false,
                "x": 800,
                "y": 60
              },
              "fields": [
                {
                  "field": {
                    "notes": "AUTHOR.AUTHORNAME",
                    "name": "AUTHORNAME",
                    "length": "200",
                    "type": "String",
                    "fieldTitle": "AUTHORNAME",
                    "filterTypes": [
                      "equal",
                      "in"
                    ],
                    "filter": {
                      "op": "=",
                      "slot": "authorname0",
                      "kind": "string"
                    }
                  }
                },
                {
                  "field": {
                    "notes": "AUTHOR.AUTHORID",
                    "name": "AUTHORID",
                    "length": "32",
                    "type": "String",
                    "fieldTitle": "AUTHORID",
                    "pk": true
                  }
                }
              ],
              "familyId": "com.horsecoder.scholar",
              "thirdParty": false,
              "size": {
                "width": 230,
                "height": 110
              }
            }
          }
        }
      },
      {
        "id": "@com.horsecoder.scholar/WRITES",
        "name": "写作",
        "type": "model",
        "color": "#5cdbd3",
        "x": 800,
        "y": 230,
        "select": false,
        "locked": false,
        "pendant": {
          "data": {
            "type": "model",
            "detail": {
              "id": "@com.horsecoder.scholar/WRITES",
              "query": {},
              "model": {
                "module": "scholar",
                "modelTitle": "写作",
                "name": "WRITES",
                "id": "@com.horsecoder.scholar/WRITES",
                "pk": [
                  "AUTHORID"
                ],
                "fields": [
                  {
                    "notes": "WRITES.AUTHORID",
                    "name": "AUTHORID",
                    "length": "32",
                    "type": "String",
                    "fieldTitle": "AUTHORID",
                    "pk": true
                  }
                ],
                "order": "AUTHORID desc"
              },
              "component": {
                "id": "@com.horsecoder.scholar/WRITES",
                "modelId": "@com.horsecoder.scholar/WRITES",
                "isCollapse": false,
                "x": 800,
                "y": 230
              },
              "fields": [
                {
                  "field": {
                    "notes": "WRITES.AUTHORID",
                    "name": "AUTHORID",
                    "length": "32",
                    "type": "String",
                    "fieldTitle": "AUTHORID",
                    "pk": true
                  }
                }
              ],
              "familyId": "com.horsecoder.scholar",
              "thirdParty": false,
              "size": {
                "width": 230,
                "height": 110
              }
            }
          }
        }
      },
      {
        "id": "@com.horsecoder.scholar/PAPER",
        "name": "论文",
        "type": "model",
        "color": "#ffa940",
        "x": 800,
        "y": 400,
        "select": false,
        "locked": false,
        "pendant": {
          "data": {
            "type": "model",
            "detail": {
              "id": "@com.horsecoder.scholar/PAPER",
              "query": {},
              "model": {
                "module": "scholar",
                "modelTitle": "论文",
                "name": "PAPER",
                "id": "@com.horsecoder.scholar/PAPER",
                "pk": [
                  "PAPERID"
                ],
                "fields": [
                  {
                    "notes": "PAPER.PAPERID",
                    "name": "PAPERID",
                    "length": "32",
                    "type": "String",
                    "fieldTitle": "PAPERID",
                    "output": true
                  },
                  {
                    "notes": "PAPER.YEAR",
                    "name": "YEAR",
                    "length": "4",
                    "type": "Integer",
                    "fieldTitle": "YEAR",
                    "output": true
                  }
                ],
                "order": "PAPERID desc"
              },
              "component": {
                "id": "@com.horsecoder.scholar/PAPER",
                "modelId": "@com.horsecoder.scholar/PAPER",
                "isCollapse": false,
                "x": 800,
                "y": 400
              },
              "fields": [
                {
                  "field": {
                    "notes": "PAPER.PAPERID",
                    "name": "PAPERID",
                    "length": "32",
                    "type": "String",
                    "fieldTitle": "PAPERID",
                    "output": true
                  }
                },
                {
                  "field": {
                    "notes": "PAPER.YEAR",
                    "name": "YEAR",
                    "length": "4",
                    "type": "Integer",
                    "fieldTitle": "YEAR",
                    "output": true
                  }
                }
              ],
              "familyId": "com.horsecoder.scholar",
              "thirdParty": false,
              "size": {
                "width": 230,
                "height": 110
              }
            }
          }
        }
      }
    ],
    "links": [
      {
        "id": "@com.horsecoder.scholar/WRITES$AUTHOR$AUTHORID2$AUTHORID",
        "name": "写作关联作者",
        "color": "#ffa940",
        "type": "relation",
        "points": [
          {
            "x": 915,
            "y": 340
          },
          {
            "x": 915,
            "y": 60
          }
        ],
        "fromElementId": "@com.horsecoder.scholar/WRITES",
        "toElementId": "@com.horsecoder.scholar/AUTHOR",
        "pendant": {
          "data": {
            "type": "relation",
            "detail": {
              "id": "@com.horsecoder.scholar/WRITES$AUTHOR$AUTHORID2$AUTHORID",
              "relation": {
                "relationType": "MANY2ONE",
                "modelMainKey": [
                  "AUTHORID"
                ],
                "relationName": "WRITES_AUTHOR_AUTHORID",
                "modelMainId": "@com.horsecoder.scholar/WRITES",
                "modelRelatedKey": [
                  "AUTHORID"
                ],
                "modelRelatedId": "@com.horsecoder.scholar/AUTHOR",
                "relationTitle": "写作的AUTHORID关联作者的AUTHORID",
                "id": "@com.horsecoder.scholar/WRITES$AUTHOR$AUTHORID2$AUTHORID"
              },
              "link": {
                "id": "@com.horsecoder.scholar/WRITES$AUTHOR$AUTHORID2$AUTHORID",
                "relationId": "@com.horsecoder.scholar/WRITES$AUTHOR$AUTHORID2$AUTHORID",
                "color": "#ffa940",
                "points": []
              },
              "thirdParty": false
            }
          }
        }
      },
      {
        "id": "@com.horsecoder.scholar/WRITES$PAPER$PAPERID2$PAPERID",
        "name": "写作关联论文",
        "color": "#ffa940",
        "type": "relation",
        "points": [
          {
            "x": 915,
            "y": 340
          },
          {
            "x": 915,
            "y": 400
          }
        ],
        "fromElementId": "@com.horsecoder.scholar/WRITES",
        "toElementId": "@com.horsecoder.scholar/PAPER",
        "pendant": {
          "data": {
            "type": "relation",
            "detail": {
              "id": "@com.horsecoder.scholar/WRITES$PAPER$PAPERID2$PAPERID",
              "relation": {
                "relationType": "MANY2ONE",
                "modelMainKey": [
                  "PAPERID"
                ],
                "relationName": "WRITES_PAPER_PAPERID",
                "modelMainId": "@com.horsecoder.scholar/WRITES",
                "modelRelatedKey": [
                  "PAPERID"
                ],
                "modelRelatedId": "@com.horsecoder.scholar/PAPER",
                "relationTitle": "写作的PAPERID关联论文的PAPERID",
                "id": "@com.horsecoder.scholar/WRITES$PAPER$PAPERID2$PAPERID"
              },
              "link": {
                "id": "@com.horsecoder.scholar/WRITES$PAPER$PAPERID2$PAPERID",
                "relationId": "@com.horsecoder.scholar/WRITES$PAPER$PAPERID2$PAPERID",
                "color": "#ffa940",
                "points": []
              },
              "thirdParty": false
            }
          }
        }
      }
    ]
  },
  C06:   {
    "id": "C06",
    "distinct": true,
    "question": "datasets used for evaluating semantic parsing",
    "notes": "4 节点链 DATASET—PAPERDATASET—PAPERKEYPHRASE—KEYPHRASE。真正的失败点是槽位（值应去掉 evaluating），不是结构。",
    "elements": [
      {
        "id": "@com.horsecoder.scholar/DATASET",
        "name": "数据集",
        "type": "model",
        "color": "#95de64",
        "x": 800,
        "y": 60,
        "select": false,
        "locked": false,
        "pendant": {
          "data": {
            "type": "model",
            "detail": {
              "id": "@com.horsecoder.scholar/DATASET",
              "query": {
                "distinct": true
              },
              "model": {
                "module": "scholar",
                "modelTitle": "数据集",
                "name": "DATASET",
                "id": "@com.horsecoder.scholar/DATASET",
                "pk": [
                  "DATASETID"
                ],
                "fields": [
                  {
                    "notes": "DATASET.DATASETID",
                    "name": "DATASETID",
                    "length": "32",
                    "type": "String",
                    "fieldTitle": "DATASETID",
                    "output": true
                  }
                ],
                "order": "DATASETID desc"
              },
              "component": {
                "id": "@com.horsecoder.scholar/DATASET",
                "modelId": "@com.horsecoder.scholar/DATASET",
                "isCollapse": false,
                "x": 800,
                "y": 60
              },
              "fields": [
                {
                  "field": {
                    "notes": "DATASET.DATASETID",
                    "name": "DATASETID",
                    "length": "32",
                    "type": "String",
                    "fieldTitle": "DATASETID",
                    "output": true
                  }
                }
              ],
              "familyId": "com.horsecoder.scholar",
              "thirdParty": false,
              "size": {
                "width": 230,
                "height": 110
              }
            }
          }
        }
      },
      {
        "id": "@com.horsecoder.scholar/PAPERDATASET",
        "name": "论文数据集",
        "type": "model",
        "color": "#5cdbd3",
        "x": 800,
        "y": 230,
        "select": false,
        "locked": false,
        "pendant": {
          "data": {
            "type": "model",
            "detail": {
              "id": "@com.horsecoder.scholar/PAPERDATASET",
              "query": {},
              "model": {
                "module": "scholar",
                "modelTitle": "论文数据集",
                "name": "PAPERDATASET",
                "id": "@com.horsecoder.scholar/PAPERDATASET",
                "pk": [
                  "PAPERID"
                ],
                "fields": [
                  {
                    "notes": "PAPERDATASET.PAPERID",
                    "name": "PAPERID",
                    "length": "32",
                    "type": "String",
                    "fieldTitle": "PAPERID",
                    "pk": true
                  }
                ],
                "order": "PAPERID desc"
              },
              "component": {
                "id": "@com.horsecoder.scholar/PAPERDATASET",
                "modelId": "@com.horsecoder.scholar/PAPERDATASET",
                "isCollapse": false,
                "x": 800,
                "y": 230
              },
              "fields": [
                {
                  "field": {
                    "notes": "PAPERDATASET.PAPERID",
                    "name": "PAPERID",
                    "length": "32",
                    "type": "String",
                    "fieldTitle": "PAPERID",
                    "pk": true
                  }
                }
              ],
              "familyId": "com.horsecoder.scholar",
              "thirdParty": false,
              "size": {
                "width": 230,
                "height": 110
              }
            }
          }
        }
      },
      {
        "id": "@com.horsecoder.scholar/PAPERKEYPHRASE",
        "name": "论文关键词",
        "type": "model",
        "color": "#ffa940",
        "x": 800,
        "y": 400,
        "select": false,
        "locked": false,
        "pendant": {
          "data": {
            "type": "model",
            "detail": {
              "id": "@com.horsecoder.scholar/PAPERKEYPHRASE",
              "query": {},
              "model": {
                "module": "scholar",
                "modelTitle": "论文关键词",
                "name": "PAPERKEYPHRASE",
                "id": "@com.horsecoder.scholar/PAPERKEYPHRASE",
                "pk": [
                  "PAPERID"
                ],
                "fields": [
                  {
                    "notes": "PAPERKEYPHRASE.PAPERID",
                    "name": "PAPERID",
                    "length": "32",
                    "type": "String",
                    "fieldTitle": "PAPERID",
                    "pk": true
                  }
                ],
                "order": "PAPERID desc"
              },
              "component": {
                "id": "@com.horsecoder.scholar/PAPERKEYPHRASE",
                "modelId": "@com.horsecoder.scholar/PAPERKEYPHRASE",
                "isCollapse": false,
                "x": 800,
                "y": 400
              },
              "fields": [
                {
                  "field": {
                    "notes": "PAPERKEYPHRASE.PAPERID",
                    "name": "PAPERID",
                    "length": "32",
                    "type": "String",
                    "fieldTitle": "PAPERID",
                    "pk": true
                  }
                }
              ],
              "familyId": "com.horsecoder.scholar",
              "thirdParty": false,
              "size": {
                "width": 230,
                "height": 110
              }
            }
          }
        }
      },
      {
        "id": "@com.horsecoder.scholar/KEYPHRASE",
        "name": "关键词",
        "type": "model",
        "color": "#36cfc9",
        "x": 800,
        "y": 570,
        "select": false,
        "locked": false,
        "pendant": {
          "data": {
            "type": "model",
            "detail": {
              "id": "@com.horsecoder.scholar/KEYPHRASE",
              "query": {},
              "model": {
                "module": "scholar",
                "modelTitle": "关键词",
                "name": "KEYPHRASE",
                "id": "@com.horsecoder.scholar/KEYPHRASE",
                "pk": [
                  "KEYPHRASEID"
                ],
                "fields": [
                  {
                    "notes": "KEYPHRASE.KEYPHRASENAME",
                    "name": "KEYPHRASENAME",
                    "length": "200",
                    "type": "String",
                    "fieldTitle": "KEYPHRASENAME",
                    "filterTypes": [
                      "equal",
                      "in"
                    ],
                    "filter": {
                      "op": "=",
                      "slot": "keyphrasename0",
                      "kind": "string"
                    }
                  },
                  {
                    "notes": "KEYPHRASE.KEYPHRASEID",
                    "name": "KEYPHRASEID",
                    "length": "32",
                    "type": "String",
                    "fieldTitle": "KEYPHRASEID",
                    "pk": true
                  }
                ],
                "order": "KEYPHRASEID desc"
              },
              "component": {
                "id": "@com.horsecoder.scholar/KEYPHRASE",
                "modelId": "@com.horsecoder.scholar/KEYPHRASE",
                "isCollapse": false,
                "x": 800,
                "y": 570
              },
              "fields": [
                {
                  "field": {
                    "notes": "KEYPHRASE.KEYPHRASENAME",
                    "name": "KEYPHRASENAME",
                    "length": "200",
                    "type": "String",
                    "fieldTitle": "KEYPHRASENAME",
                    "filterTypes": [
                      "equal",
                      "in"
                    ],
                    "filter": {
                      "op": "=",
                      "slot": "keyphrasename0",
                      "kind": "string"
                    }
                  }
                },
                {
                  "field": {
                    "notes": "KEYPHRASE.KEYPHRASEID",
                    "name": "KEYPHRASEID",
                    "length": "32",
                    "type": "String",
                    "fieldTitle": "KEYPHRASEID",
                    "pk": true
                  }
                }
              ],
              "familyId": "com.horsecoder.scholar",
              "thirdParty": false,
              "size": {
                "width": 230,
                "height": 110
              }
            }
          }
        }
      }
    ],
    "links": [
      {
        "id": "@com.horsecoder.scholar/PAPERDATASET$DATASET$DATASETID2$DATASETID",
        "name": "论文数据集关联数据集",
        "color": "#ffa940",
        "type": "relation",
        "points": [
          {
            "x": 915,
            "y": 340
          },
          {
            "x": 915,
            "y": 60
          }
        ],
        "fromElementId": "@com.horsecoder.scholar/PAPERDATASET",
        "toElementId": "@com.horsecoder.scholar/DATASET",
        "pendant": {
          "data": {
            "type": "relation",
            "detail": {
              "id": "@com.horsecoder.scholar/PAPERDATASET$DATASET$DATASETID2$DATASETID",
              "relation": {
                "relationType": "MANY2ONE",
                "modelMainKey": [
                  "DATASETID"
                ],
                "relationName": "PAPERDATASET_DATASET_DATASETID",
                "modelMainId": "@com.horsecoder.scholar/PAPERDATASET",
                "modelRelatedKey": [
                  "DATASETID"
                ],
                "modelRelatedId": "@com.horsecoder.scholar/DATASET",
                "relationTitle": "论文数据集的DATASETID关联数据集的DATASETID",
                "id": "@com.horsecoder.scholar/PAPERDATASET$DATASET$DATASETID2$DATASETID"
              },
              "link": {
                "id": "@com.horsecoder.scholar/PAPERDATASET$DATASET$DATASETID2$DATASETID",
                "relationId": "@com.horsecoder.scholar/PAPERDATASET$DATASET$DATASETID2$DATASETID",
                "color": "#ffa940",
                "points": []
              },
              "thirdParty": false
            }
          }
        }
      },
      {
        "id": "@com.horsecoder.scholar/PAPERKEYPHRASE$PAPERDATASET$PAPERID2$PAPERID",
        "name": "论文关键词关联论文数据集",
        "color": "#ffa940",
        "type": "relation",
        "points": [
          {
            "x": 915,
            "y": 510
          },
          {
            "x": 915,
            "y": 230
          }
        ],
        "fromElementId": "@com.horsecoder.scholar/PAPERKEYPHRASE",
        "toElementId": "@com.horsecoder.scholar/PAPERDATASET",
        "pendant": {
          "data": {
            "type": "relation",
            "detail": {
              "id": "@com.horsecoder.scholar/PAPERKEYPHRASE$PAPERDATASET$PAPERID2$PAPERID",
              "relation": {
                "relationType": "MANY2ONE",
                "modelMainKey": [
                  "PAPERID"
                ],
                "relationName": "PAPERKEYPHRASE_PAPERDATASET_PAPERID",
                "modelMainId": "@com.horsecoder.scholar/PAPERKEYPHRASE",
                "modelRelatedKey": [
                  "PAPERID"
                ],
                "modelRelatedId": "@com.horsecoder.scholar/PAPERDATASET",
                "relationTitle": "论文关键词的PAPERID关联论文数据集的PAPERID",
                "id": "@com.horsecoder.scholar/PAPERKEYPHRASE$PAPERDATASET$PAPERID2$PAPERID"
              },
              "link": {
                "id": "@com.horsecoder.scholar/PAPERKEYPHRASE$PAPERDATASET$PAPERID2$PAPERID",
                "relationId": "@com.horsecoder.scholar/PAPERKEYPHRASE$PAPERDATASET$PAPERID2$PAPERID",
                "color": "#ffa940",
                "points": []
              },
              "thirdParty": false
            }
          }
        }
      },
      {
        "id": "@com.horsecoder.scholar/PAPERKEYPHRASE$KEYPHRASE$KEYPHRASEID2$KEYPHRASEID",
        "name": "论文关键词关联关键词",
        "color": "#ffa940",
        "type": "relation",
        "points": [
          {
            "x": 915,
            "y": 510
          },
          {
            "x": 915,
            "y": 570
          }
        ],
        "fromElementId": "@com.horsecoder.scholar/PAPERKEYPHRASE",
        "toElementId": "@com.horsecoder.scholar/KEYPHRASE",
        "pendant": {
          "data": {
            "type": "relation",
            "detail": {
              "id": "@com.horsecoder.scholar/PAPERKEYPHRASE$KEYPHRASE$KEYPHRASEID2$KEYPHRASEID",
              "relation": {
                "relationType": "MANY2ONE",
                "modelMainKey": [
                  "KEYPHRASEID"
                ],
                "relationName": "PAPERKEYPHRASE_KEYPHRASE_KEYPHRASEID",
                "modelMainId": "@com.horsecoder.scholar/PAPERKEYPHRASE",
                "modelRelatedKey": [
                  "KEYPHRASEID"
                ],
                "modelRelatedId": "@com.horsecoder.scholar/KEYPHRASE",
                "relationTitle": "论文关键词的KEYPHRASEID关联关键词的KEYPHRASEID",
                "id": "@com.horsecoder.scholar/PAPERKEYPHRASE$KEYPHRASE$KEYPHRASEID2$KEYPHRASEID"
              },
              "link": {
                "id": "@com.horsecoder.scholar/PAPERKEYPHRASE$KEYPHRASE$KEYPHRASEID2$KEYPHRASEID",
                "relationId": "@com.horsecoder.scholar/PAPERKEYPHRASE$KEYPHRASE$KEYPHRASEID2$KEYPHRASEID",
                "color": "#ffa940",
                "points": []
              },
              "thirdParty": false
            }
          }
        }
      }
    ]
  },
  C07:   {
    "id": "C07",
    "distinct": true,
    "question": "how many citations does noah a smith have ?",
    "notes": "4 节点链 AUTHOR—WRITES—PAPER—CITE，计数 CITE.CITEDPAPERID。失败点是槽位（noah a smith 不能只剩 smith）。",
    "elements": [
      {
        "id": "@com.horsecoder.scholar/AUTHOR",
        "name": "作者",
        "type": "model",
        "color": "#95de64",
        "x": 800,
        "y": 60,
        "select": false,
        "locked": false,
        "pendant": {
          "data": {
            "type": "model",
            "detail": {
              "id": "@com.horsecoder.scholar/AUTHOR",
              "query": {
                "distinct": true
              },
              "model": {
                "module": "scholar",
                "modelTitle": "作者",
                "name": "AUTHOR",
                "id": "@com.horsecoder.scholar/AUTHOR",
                "pk": [
                  "AUTHORID"
                ],
                "fields": [
                  {
                    "notes": "AUTHOR.AUTHORNAME",
                    "name": "AUTHORNAME",
                    "length": "200",
                    "type": "String",
                    "fieldTitle": "AUTHORNAME",
                    "filterTypes": [
                      "equal",
                      "in"
                    ],
                    "filter": {
                      "op": "=",
                      "slot": "authorname0",
                      "kind": "string"
                    }
                  },
                  {
                    "notes": "AUTHOR.AUTHORID",
                    "name": "AUTHORID",
                    "length": "32",
                    "type": "String",
                    "fieldTitle": "AUTHORID",
                    "pk": true
                  }
                ],
                "order": "AUTHORID desc"
              },
              "component": {
                "id": "@com.horsecoder.scholar/AUTHOR",
                "modelId": "@com.horsecoder.scholar/AUTHOR",
                "isCollapse": false,
                "x": 800,
                "y": 60
              },
              "fields": [
                {
                  "field": {
                    "notes": "AUTHOR.AUTHORNAME",
                    "name": "AUTHORNAME",
                    "length": "200",
                    "type": "String",
                    "fieldTitle": "AUTHORNAME",
                    "filterTypes": [
                      "equal",
                      "in"
                    ],
                    "filter": {
                      "op": "=",
                      "slot": "authorname0",
                      "kind": "string"
                    }
                  }
                },
                {
                  "field": {
                    "notes": "AUTHOR.AUTHORID",
                    "name": "AUTHORID",
                    "length": "32",
                    "type": "String",
                    "fieldTitle": "AUTHORID",
                    "pk": true
                  }
                }
              ],
              "familyId": "com.horsecoder.scholar",
              "thirdParty": false,
              "size": {
                "width": 230,
                "height": 110
              }
            }
          }
        }
      },
      {
        "id": "@com.horsecoder.scholar/WRITES",
        "name": "写作",
        "type": "model",
        "color": "#5cdbd3",
        "x": 800,
        "y": 230,
        "select": false,
        "locked": false,
        "pendant": {
          "data": {
            "type": "model",
            "detail": {
              "id": "@com.horsecoder.scholar/WRITES",
              "query": {},
              "model": {
                "module": "scholar",
                "modelTitle": "写作",
                "name": "WRITES",
                "id": "@com.horsecoder.scholar/WRITES",
                "pk": [
                  "AUTHORID"
                ],
                "fields": [
                  {
                    "notes": "WRITES.AUTHORID",
                    "name": "AUTHORID",
                    "length": "32",
                    "type": "String",
                    "fieldTitle": "AUTHORID",
                    "pk": true
                  }
                ],
                "order": "AUTHORID desc"
              },
              "component": {
                "id": "@com.horsecoder.scholar/WRITES",
                "modelId": "@com.horsecoder.scholar/WRITES",
                "isCollapse": false,
                "x": 800,
                "y": 230
              },
              "fields": [
                {
                  "field": {
                    "notes": "WRITES.AUTHORID",
                    "name": "AUTHORID",
                    "length": "32",
                    "type": "String",
                    "fieldTitle": "AUTHORID",
                    "pk": true
                  }
                }
              ],
              "familyId": "com.horsecoder.scholar",
              "thirdParty": false,
              "size": {
                "width": 230,
                "height": 110
              }
            }
          }
        }
      },
      {
        "id": "@com.horsecoder.scholar/PAPER",
        "name": "论文",
        "type": "model",
        "color": "#ffa940",
        "x": 800,
        "y": 400,
        "select": false,
        "locked": false,
        "pendant": {
          "data": {
            "type": "model",
            "detail": {
              "id": "@com.horsecoder.scholar/PAPER",
              "query": {},
              "model": {
                "module": "scholar",
                "modelTitle": "论文",
                "name": "PAPER",
                "id": "@com.horsecoder.scholar/PAPER",
                "pk": [
                  "PAPERID"
                ],
                "fields": [
                  {
                    "notes": "PAPER.PAPERID",
                    "name": "PAPERID",
                    "length": "32",
                    "type": "String",
                    "fieldTitle": "PAPERID",
                    "pk": true
                  }
                ],
                "order": "PAPERID desc"
              },
              "component": {
                "id": "@com.horsecoder.scholar/PAPER",
                "modelId": "@com.horsecoder.scholar/PAPER",
                "isCollapse": false,
                "x": 800,
                "y": 400
              },
              "fields": [
                {
                  "field": {
                    "notes": "PAPER.PAPERID",
                    "name": "PAPERID",
                    "length": "32",
                    "type": "String",
                    "fieldTitle": "PAPERID",
                    "pk": true
                  }
                }
              ],
              "familyId": "com.horsecoder.scholar",
              "thirdParty": false,
              "size": {
                "width": 230,
                "height": 110
              }
            }
          }
        }
      },
      {
        "id": "@com.horsecoder.scholar/CITE",
        "name": "引用",
        "type": "model",
        "color": "#36cfc9",
        "x": 800,
        "y": 570,
        "select": false,
        "locked": false,
        "pendant": {
          "data": {
            "type": "model",
            "detail": {
              "id": "@com.horsecoder.scholar/CITE",
              "query": {},
              "model": {
                "module": "scholar",
                "modelTitle": "引用",
                "name": "CITE",
                "id": "@com.horsecoder.scholar/CITE",
                "pk": [
                  "CITINGPAPERID"
                ],
                "fields": [
                  {
                    "notes": "CITE.CITEDPAPERID",
                    "name": "CITEDPAPERID",
                    "length": "32",
                    "type": "String",
                    "fieldTitle": "CITEDPAPERID",
                    "agg": "COUNT"
                  },
                  {
                    "notes": "CITE.CITINGPAPERID",
                    "name": "CITINGPAPERID",
                    "length": "32",
                    "type": "String",
                    "fieldTitle": "CITINGPAPERID",
                    "pk": true
                  }
                ],
                "order": "CITINGPAPERID desc"
              },
              "component": {
                "id": "@com.horsecoder.scholar/CITE",
                "modelId": "@com.horsecoder.scholar/CITE",
                "isCollapse": false,
                "x": 800,
                "y": 570
              },
              "fields": [
                {
                  "field": {
                    "notes": "CITE.CITEDPAPERID",
                    "name": "CITEDPAPERID",
                    "length": "32",
                    "type": "String",
                    "fieldTitle": "CITEDPAPERID",
                    "agg": "COUNT"
                  }
                },
                {
                  "field": {
                    "notes": "CITE.CITINGPAPERID",
                    "name": "CITINGPAPERID",
                    "length": "32",
                    "type": "String",
                    "fieldTitle": "CITINGPAPERID",
                    "pk": true
                  }
                }
              ],
              "familyId": "com.horsecoder.scholar",
              "thirdParty": false,
              "size": {
                "width": 230,
                "height": 110
              }
            }
          }
        }
      }
    ],
    "links": [
      {
        "id": "@com.horsecoder.scholar/WRITES$AUTHOR$AUTHORID2$AUTHORID",
        "name": "写作关联作者",
        "color": "#ffa940",
        "type": "relation",
        "points": [
          {
            "x": 915,
            "y": 340
          },
          {
            "x": 915,
            "y": 60
          }
        ],
        "fromElementId": "@com.horsecoder.scholar/WRITES",
        "toElementId": "@com.horsecoder.scholar/AUTHOR",
        "pendant": {
          "data": {
            "type": "relation",
            "detail": {
              "id": "@com.horsecoder.scholar/WRITES$AUTHOR$AUTHORID2$AUTHORID",
              "relation": {
                "relationType": "MANY2ONE",
                "modelMainKey": [
                  "AUTHORID"
                ],
                "relationName": "WRITES_AUTHOR_AUTHORID",
                "modelMainId": "@com.horsecoder.scholar/WRITES",
                "modelRelatedKey": [
                  "AUTHORID"
                ],
                "modelRelatedId": "@com.horsecoder.scholar/AUTHOR",
                "relationTitle": "写作的AUTHORID关联作者的AUTHORID",
                "id": "@com.horsecoder.scholar/WRITES$AUTHOR$AUTHORID2$AUTHORID"
              },
              "link": {
                "id": "@com.horsecoder.scholar/WRITES$AUTHOR$AUTHORID2$AUTHORID",
                "relationId": "@com.horsecoder.scholar/WRITES$AUTHOR$AUTHORID2$AUTHORID",
                "color": "#ffa940",
                "points": []
              },
              "thirdParty": false
            }
          }
        }
      },
      {
        "id": "@com.horsecoder.scholar/WRITES$PAPER$PAPERID2$PAPERID",
        "name": "写作关联论文",
        "color": "#ffa940",
        "type": "relation",
        "points": [
          {
            "x": 915,
            "y": 340
          },
          {
            "x": 915,
            "y": 400
          }
        ],
        "fromElementId": "@com.horsecoder.scholar/WRITES",
        "toElementId": "@com.horsecoder.scholar/PAPER",
        "pendant": {
          "data": {
            "type": "relation",
            "detail": {
              "id": "@com.horsecoder.scholar/WRITES$PAPER$PAPERID2$PAPERID",
              "relation": {
                "relationType": "MANY2ONE",
                "modelMainKey": [
                  "PAPERID"
                ],
                "relationName": "WRITES_PAPER_PAPERID",
                "modelMainId": "@com.horsecoder.scholar/WRITES",
                "modelRelatedKey": [
                  "PAPERID"
                ],
                "modelRelatedId": "@com.horsecoder.scholar/PAPER",
                "relationTitle": "写作的PAPERID关联论文的PAPERID",
                "id": "@com.horsecoder.scholar/WRITES$PAPER$PAPERID2$PAPERID"
              },
              "link": {
                "id": "@com.horsecoder.scholar/WRITES$PAPER$PAPERID2$PAPERID",
                "relationId": "@com.horsecoder.scholar/WRITES$PAPER$PAPERID2$PAPERID",
                "color": "#ffa940",
                "points": []
              },
              "thirdParty": false
            }
          }
        }
      },
      {
        "id": "@com.horsecoder.scholar/PAPER$CITE$PAPERID2$CITEDPAPERID",
        "name": "论文关联引用",
        "color": "#ffa940",
        "type": "relation",
        "points": [
          {
            "x": 915,
            "y": 510
          },
          {
            "x": 915,
            "y": 570
          }
        ],
        "fromElementId": "@com.horsecoder.scholar/PAPER",
        "toElementId": "@com.horsecoder.scholar/CITE",
        "pendant": {
          "data": {
            "type": "relation",
            "detail": {
              "id": "@com.horsecoder.scholar/PAPER$CITE$PAPERID2$CITEDPAPERID",
              "relation": {
                "relationType": "ONE2MANY",
                "modelMainKey": [
                  "PAPERID"
                ],
                "relationName": "PAPER_CITE_PAPERID",
                "modelMainId": "@com.horsecoder.scholar/PAPER",
                "modelRelatedKey": [
                  "CITEDPAPERID"
                ],
                "modelRelatedId": "@com.horsecoder.scholar/CITE",
                "relationTitle": "论文的PAPERID关联引用的CITEDPAPERID",
                "id": "@com.horsecoder.scholar/PAPER$CITE$PAPERID2$CITEDPAPERID"
              },
              "link": {
                "id": "@com.horsecoder.scholar/PAPER$CITE$PAPERID2$CITEDPAPERID",
                "relationId": "@com.horsecoder.scholar/PAPER$CITE$PAPERID2$CITEDPAPERID",
                "color": "#ffa940",
                "points": []
              },
              "thirdParty": false
            }
          }
        }
      }
    ]
  },
  C08:   {
    "id": "C08",
    "distinct": true,
    "question": "most cited EMNLP 2010 papers",
    "notes": "3 节点链 VENUE—PAPER—CITE，两个过滤 + 同一列兼任输出/聚合/分组/排序。『most cited』= GROUP BY + ORDER BY COUNT DESC。",
    "elements": [
      {
        "id": "@com.horsecoder.scholar/VENUE",
        "name": "会议期刊",
        "type": "model",
        "color": "#95de64",
        "x": 800,
        "y": 60,
        "select": false,
        "locked": false,
        "pendant": {
          "data": {
            "type": "model",
            "detail": {
              "id": "@com.horsecoder.scholar/VENUE",
              "query": {
                "distinct": true
              },
              "model": {
                "module": "scholar",
                "modelTitle": "会议期刊",
                "name": "VENUE",
                "id": "@com.horsecoder.scholar/VENUE",
                "pk": [
                  "VENUEID"
                ],
                "fields": [
                  {
                    "notes": "VENUE.VENUENAME",
                    "name": "VENUENAME",
                    "length": "200",
                    "type": "String",
                    "fieldTitle": "VENUENAME",
                    "filterTypes": [
                      "equal",
                      "in"
                    ],
                    "filter": {
                      "op": "=",
                      "slot": "venuename0",
                      "kind": "string"
                    }
                  },
                  {
                    "notes": "VENUE.VENUEID",
                    "name": "VENUEID",
                    "length": "32",
                    "type": "String",
                    "fieldTitle": "VENUEID",
                    "pk": true
                  }
                ],
                "order": "VENUEID desc"
              },
              "component": {
                "id": "@com.horsecoder.scholar/VENUE",
                "modelId": "@com.horsecoder.scholar/VENUE",
                "isCollapse": false,
                "x": 800,
                "y": 60
              },
              "fields": [
                {
                  "field": {
                    "notes": "VENUE.VENUENAME",
                    "name": "VENUENAME",
                    "length": "200",
                    "type": "String",
                    "fieldTitle": "VENUENAME",
                    "filterTypes": [
                      "equal",
                      "in"
                    ],
                    "filter": {
                      "op": "=",
                      "slot": "venuename0",
                      "kind": "string"
                    }
                  }
                },
                {
                  "field": {
                    "notes": "VENUE.VENUEID",
                    "name": "VENUEID",
                    "length": "32",
                    "type": "String",
                    "fieldTitle": "VENUEID",
                    "pk": true
                  }
                }
              ],
              "familyId": "com.horsecoder.scholar",
              "thirdParty": false,
              "size": {
                "width": 230,
                "height": 110
              }
            }
          }
        }
      },
      {
        "id": "@com.horsecoder.scholar/PAPER",
        "name": "论文",
        "type": "model",
        "color": "#5cdbd3",
        "x": 800,
        "y": 230,
        "select": false,
        "locked": false,
        "pendant": {
          "data": {
            "type": "model",
            "detail": {
              "id": "@com.horsecoder.scholar/PAPER",
              "query": {},
              "model": {
                "module": "scholar",
                "modelTitle": "论文",
                "name": "PAPER",
                "id": "@com.horsecoder.scholar/PAPER",
                "pk": [
                  "PAPERID"
                ],
                "fields": [
                  {
                    "notes": "PAPER.YEAR",
                    "name": "YEAR",
                    "length": "4",
                    "type": "Integer",
                    "fieldTitle": "YEAR",
                    "filterTypes": [
                      "equal",
                      "in"
                    ],
                    "filter": {
                      "op": "=",
                      "slot": "year0",
                      "kind": "number"
                    }
                  },
                  {
                    "notes": "PAPER.PAPERID",
                    "name": "PAPERID",
                    "length": "32",
                    "type": "String",
                    "fieldTitle": "PAPERID",
                    "pk": true
                  }
                ],
                "order": "PAPERID desc"
              },
              "component": {
                "id": "@com.horsecoder.scholar/PAPER",
                "modelId": "@com.horsecoder.scholar/PAPER",
                "isCollapse": false,
                "x": 800,
                "y": 230
              },
              "fields": [
                {
                  "field": {
                    "notes": "PAPER.YEAR",
                    "name": "YEAR",
                    "length": "4",
                    "type": "Integer",
                    "fieldTitle": "YEAR",
                    "filterTypes": [
                      "equal",
                      "in"
                    ],
                    "filter": {
                      "op": "=",
                      "slot": "year0",
                      "kind": "number"
                    }
                  }
                },
                {
                  "field": {
                    "notes": "PAPER.PAPERID",
                    "name": "PAPERID",
                    "length": "32",
                    "type": "String",
                    "fieldTitle": "PAPERID",
                    "pk": true
                  }
                }
              ],
              "familyId": "com.horsecoder.scholar",
              "thirdParty": false,
              "size": {
                "width": 230,
                "height": 110
              }
            }
          }
        }
      },
      {
        "id": "@com.horsecoder.scholar/CITE",
        "name": "引用",
        "type": "model",
        "color": "#ffa940",
        "x": 800,
        "y": 400,
        "select": false,
        "locked": false,
        "pendant": {
          "data": {
            "type": "model",
            "detail": {
              "id": "@com.horsecoder.scholar/CITE",
              "query": {},
              "model": {
                "module": "scholar",
                "modelTitle": "引用",
                "name": "CITE",
                "id": "@com.horsecoder.scholar/CITE",
                "pk": [
                  "CITINGPAPERID"
                ],
                "fields": [
                  {
                    "notes": "CITE.CITEDPAPERID",
                    "name": "CITEDPAPERID",
                    "length": "32",
                    "type": "String",
                    "fieldTitle": "CITEDPAPERID",
                    "output": true,
                    "agg": "COUNT",
                    "group": true,
                    "sort": {
                      "dir": "DESC",
                      "byAgg": true
                    }
                  },
                  {
                    "notes": "CITE.CITINGPAPERID",
                    "name": "CITINGPAPERID",
                    "length": "32",
                    "type": "String",
                    "fieldTitle": "CITINGPAPERID",
                    "pk": true
                  }
                ],
                "order": "CITINGPAPERID desc"
              },
              "component": {
                "id": "@com.horsecoder.scholar/CITE",
                "modelId": "@com.horsecoder.scholar/CITE",
                "isCollapse": false,
                "x": 800,
                "y": 400
              },
              "fields": [
                {
                  "field": {
                    "notes": "CITE.CITEDPAPERID",
                    "name": "CITEDPAPERID",
                    "length": "32",
                    "type": "String",
                    "fieldTitle": "CITEDPAPERID",
                    "output": true,
                    "agg": "COUNT",
                    "group": true,
                    "sort": {
                      "dir": "DESC",
                      "byAgg": true
                    }
                  }
                },
                {
                  "field": {
                    "notes": "CITE.CITINGPAPERID",
                    "name": "CITINGPAPERID",
                    "length": "32",
                    "type": "String",
                    "fieldTitle": "CITINGPAPERID",
                    "pk": true
                  }
                }
              ],
              "familyId": "com.horsecoder.scholar",
              "thirdParty": false,
              "size": {
                "width": 230,
                "height": 110
              }
            }
          }
        }
      }
    ],
    "links": [
      {
        "id": "@com.horsecoder.scholar/VENUE$PAPER$VENUEID2$VENUEID",
        "name": "会议期刊关联论文",
        "color": "#ffa940",
        "type": "relation",
        "points": [
          {
            "x": 915,
            "y": 170
          },
          {
            "x": 915,
            "y": 230
          }
        ],
        "fromElementId": "@com.horsecoder.scholar/VENUE",
        "toElementId": "@com.horsecoder.scholar/PAPER",
        "pendant": {
          "data": {
            "type": "relation",
            "detail": {
              "id": "@com.horsecoder.scholar/VENUE$PAPER$VENUEID2$VENUEID",
              "relation": {
                "relationType": "ONE2MANY",
                "modelMainKey": [
                  "VENUEID"
                ],
                "relationName": "VENUE_PAPER_VENUEID",
                "modelMainId": "@com.horsecoder.scholar/VENUE",
                "modelRelatedKey": [
                  "VENUEID"
                ],
                "modelRelatedId": "@com.horsecoder.scholar/PAPER",
                "relationTitle": "会议期刊的VENUEID关联论文的VENUEID",
                "id": "@com.horsecoder.scholar/VENUE$PAPER$VENUEID2$VENUEID"
              },
              "link": {
                "id": "@com.horsecoder.scholar/VENUE$PAPER$VENUEID2$VENUEID",
                "relationId": "@com.horsecoder.scholar/VENUE$PAPER$VENUEID2$VENUEID",
                "color": "#ffa940",
                "points": []
              },
              "thirdParty": false
            }
          }
        }
      },
      {
        "id": "@com.horsecoder.scholar/PAPER$CITE$PAPERID2$CITEDPAPERID",
        "name": "论文关联引用",
        "color": "#ffa940",
        "type": "relation",
        "points": [
          {
            "x": 915,
            "y": 340
          },
          {
            "x": 915,
            "y": 400
          }
        ],
        "fromElementId": "@com.horsecoder.scholar/PAPER",
        "toElementId": "@com.horsecoder.scholar/CITE",
        "pendant": {
          "data": {
            "type": "relation",
            "detail": {
              "id": "@com.horsecoder.scholar/PAPER$CITE$PAPERID2$CITEDPAPERID",
              "relation": {
                "relationType": "ONE2MANY",
                "modelMainKey": [
                  "PAPERID"
                ],
                "relationName": "PAPER_CITE_PAPERID",
                "modelMainId": "@com.horsecoder.scholar/PAPER",
                "modelRelatedKey": [
                  "CITEDPAPERID"
                ],
                "modelRelatedId": "@com.horsecoder.scholar/CITE",
                "relationTitle": "论文的PAPERID关联引用的CITEDPAPERID",
                "id": "@com.horsecoder.scholar/PAPER$CITE$PAPERID2$CITEDPAPERID"
              },
              "link": {
                "id": "@com.horsecoder.scholar/PAPER$CITE$PAPERID2$CITEDPAPERID",
                "relationId": "@com.horsecoder.scholar/PAPER$CITE$PAPERID2$CITEDPAPERID",
                "color": "#ffa940",
                "points": []
              },
              "thirdParty": false
            }
          }
        }
      }
    ]
  },
  C09:   {
    "id": "C09",
    "distinct": true,
    "question": "How many Learning Algorithm papers has Luke S Zettlemoyer written ?",
    "notes": "4 节点链 AUTHOR—WRITES—PAPERKEYPHRASE—KEYPHRASE，COUNT DISTINCT。『Learning Algorithm』是关键词，必须走链——基线把它丢了。",
    "elements": [
      {
        "id": "@com.horsecoder.scholar/AUTHOR",
        "name": "作者",
        "type": "model",
        "color": "#95de64",
        "x": 800,
        "y": 60,
        "select": false,
        "locked": false,
        "pendant": {
          "data": {
            "type": "model",
            "detail": {
              "id": "@com.horsecoder.scholar/AUTHOR",
              "query": {
                "distinct": true
              },
              "model": {
                "module": "scholar",
                "modelTitle": "作者",
                "name": "AUTHOR",
                "id": "@com.horsecoder.scholar/AUTHOR",
                "pk": [
                  "AUTHORID"
                ],
                "fields": [
                  {
                    "notes": "AUTHOR.AUTHORNAME",
                    "name": "AUTHORNAME",
                    "length": "200",
                    "type": "String",
                    "fieldTitle": "AUTHORNAME",
                    "filterTypes": [
                      "equal",
                      "in"
                    ],
                    "filter": {
                      "op": "=",
                      "slot": "authorname0",
                      "kind": "string"
                    }
                  },
                  {
                    "notes": "AUTHOR.AUTHORID",
                    "name": "AUTHORID",
                    "length": "32",
                    "type": "String",
                    "fieldTitle": "AUTHORID",
                    "pk": true
                  }
                ],
                "order": "AUTHORID desc"
              },
              "component": {
                "id": "@com.horsecoder.scholar/AUTHOR",
                "modelId": "@com.horsecoder.scholar/AUTHOR",
                "isCollapse": false,
                "x": 800,
                "y": 60
              },
              "fields": [
                {
                  "field": {
                    "notes": "AUTHOR.AUTHORNAME",
                    "name": "AUTHORNAME",
                    "length": "200",
                    "type": "String",
                    "fieldTitle": "AUTHORNAME",
                    "filterTypes": [
                      "equal",
                      "in"
                    ],
                    "filter": {
                      "op": "=",
                      "slot": "authorname0",
                      "kind": "string"
                    }
                  }
                },
                {
                  "field": {
                    "notes": "AUTHOR.AUTHORID",
                    "name": "AUTHORID",
                    "length": "32",
                    "type": "String",
                    "fieldTitle": "AUTHORID",
                    "pk": true
                  }
                }
              ],
              "familyId": "com.horsecoder.scholar",
              "thirdParty": false,
              "size": {
                "width": 230,
                "height": 110
              }
            }
          }
        }
      },
      {
        "id": "@com.horsecoder.scholar/WRITES",
        "name": "写作",
        "type": "model",
        "color": "#5cdbd3",
        "x": 800,
        "y": 230,
        "select": false,
        "locked": false,
        "pendant": {
          "data": {
            "type": "model",
            "detail": {
              "id": "@com.horsecoder.scholar/WRITES",
              "query": {},
              "model": {
                "module": "scholar",
                "modelTitle": "写作",
                "name": "WRITES",
                "id": "@com.horsecoder.scholar/WRITES",
                "pk": [
                  "AUTHORID"
                ],
                "fields": [
                  {
                    "notes": "WRITES.PAPERID",
                    "name": "PAPERID",
                    "length": "32",
                    "type": "String",
                    "fieldTitle": "PAPERID",
                    "agg": "COUNT",
                    "aggDistinct": true
                  },
                  {
                    "notes": "WRITES.AUTHORID",
                    "name": "AUTHORID",
                    "length": "32",
                    "type": "String",
                    "fieldTitle": "AUTHORID",
                    "pk": true
                  }
                ],
                "order": "AUTHORID desc"
              },
              "component": {
                "id": "@com.horsecoder.scholar/WRITES",
                "modelId": "@com.horsecoder.scholar/WRITES",
                "isCollapse": false,
                "x": 800,
                "y": 230
              },
              "fields": [
                {
                  "field": {
                    "notes": "WRITES.PAPERID",
                    "name": "PAPERID",
                    "length": "32",
                    "type": "String",
                    "fieldTitle": "PAPERID",
                    "agg": "COUNT",
                    "aggDistinct": true
                  }
                },
                {
                  "field": {
                    "notes": "WRITES.AUTHORID",
                    "name": "AUTHORID",
                    "length": "32",
                    "type": "String",
                    "fieldTitle": "AUTHORID",
                    "pk": true
                  }
                }
              ],
              "familyId": "com.horsecoder.scholar",
              "thirdParty": false,
              "size": {
                "width": 230,
                "height": 110
              }
            }
          }
        }
      },
      {
        "id": "@com.horsecoder.scholar/PAPERKEYPHRASE",
        "name": "论文关键词",
        "type": "model",
        "color": "#ffa940",
        "x": 800,
        "y": 400,
        "select": false,
        "locked": false,
        "pendant": {
          "data": {
            "type": "model",
            "detail": {
              "id": "@com.horsecoder.scholar/PAPERKEYPHRASE",
              "query": {},
              "model": {
                "module": "scholar",
                "modelTitle": "论文关键词",
                "name": "PAPERKEYPHRASE",
                "id": "@com.horsecoder.scholar/PAPERKEYPHRASE",
                "pk": [
                  "PAPERID"
                ],
                "fields": [
                  {
                    "notes": "PAPERKEYPHRASE.PAPERID",
                    "name": "PAPERID",
                    "length": "32",
                    "type": "String",
                    "fieldTitle": "PAPERID",
                    "pk": true
                  }
                ],
                "order": "PAPERID desc"
              },
              "component": {
                "id": "@com.horsecoder.scholar/PAPERKEYPHRASE",
                "modelId": "@com.horsecoder.scholar/PAPERKEYPHRASE",
                "isCollapse": false,
                "x": 800,
                "y": 400
              },
              "fields": [
                {
                  "field": {
                    "notes": "PAPERKEYPHRASE.PAPERID",
                    "name": "PAPERID",
                    "length": "32",
                    "type": "String",
                    "fieldTitle": "PAPERID",
                    "pk": true
                  }
                }
              ],
              "familyId": "com.horsecoder.scholar",
              "thirdParty": false,
              "size": {
                "width": 230,
                "height": 110
              }
            }
          }
        }
      },
      {
        "id": "@com.horsecoder.scholar/KEYPHRASE",
        "name": "关键词",
        "type": "model",
        "color": "#36cfc9",
        "x": 800,
        "y": 570,
        "select": false,
        "locked": false,
        "pendant": {
          "data": {
            "type": "model",
            "detail": {
              "id": "@com.horsecoder.scholar/KEYPHRASE",
              "query": {},
              "model": {
                "module": "scholar",
                "modelTitle": "关键词",
                "name": "KEYPHRASE",
                "id": "@com.horsecoder.scholar/KEYPHRASE",
                "pk": [
                  "KEYPHRASEID"
                ],
                "fields": [
                  {
                    "notes": "KEYPHRASE.KEYPHRASENAME",
                    "name": "KEYPHRASENAME",
                    "length": "200",
                    "type": "String",
                    "fieldTitle": "KEYPHRASENAME",
                    "filterTypes": [
                      "equal",
                      "in"
                    ],
                    "filter": {
                      "op": "=",
                      "slot": "keyphrasename0",
                      "kind": "string"
                    }
                  },
                  {
                    "notes": "KEYPHRASE.KEYPHRASEID",
                    "name": "KEYPHRASEID",
                    "length": "32",
                    "type": "String",
                    "fieldTitle": "KEYPHRASEID",
                    "pk": true
                  }
                ],
                "order": "KEYPHRASEID desc"
              },
              "component": {
                "id": "@com.horsecoder.scholar/KEYPHRASE",
                "modelId": "@com.horsecoder.scholar/KEYPHRASE",
                "isCollapse": false,
                "x": 800,
                "y": 570
              },
              "fields": [
                {
                  "field": {
                    "notes": "KEYPHRASE.KEYPHRASENAME",
                    "name": "KEYPHRASENAME",
                    "length": "200",
                    "type": "String",
                    "fieldTitle": "KEYPHRASENAME",
                    "filterTypes": [
                      "equal",
                      "in"
                    ],
                    "filter": {
                      "op": "=",
                      "slot": "keyphrasename0",
                      "kind": "string"
                    }
                  }
                },
                {
                  "field": {
                    "notes": "KEYPHRASE.KEYPHRASEID",
                    "name": "KEYPHRASEID",
                    "length": "32",
                    "type": "String",
                    "fieldTitle": "KEYPHRASEID",
                    "pk": true
                  }
                }
              ],
              "familyId": "com.horsecoder.scholar",
              "thirdParty": false,
              "size": {
                "width": 230,
                "height": 110
              }
            }
          }
        }
      }
    ],
    "links": [
      {
        "id": "@com.horsecoder.scholar/WRITES$AUTHOR$AUTHORID2$AUTHORID",
        "name": "写作关联作者",
        "color": "#ffa940",
        "type": "relation",
        "points": [
          {
            "x": 915,
            "y": 340
          },
          {
            "x": 915,
            "y": 60
          }
        ],
        "fromElementId": "@com.horsecoder.scholar/WRITES",
        "toElementId": "@com.horsecoder.scholar/AUTHOR",
        "pendant": {
          "data": {
            "type": "relation",
            "detail": {
              "id": "@com.horsecoder.scholar/WRITES$AUTHOR$AUTHORID2$AUTHORID",
              "relation": {
                "relationType": "MANY2ONE",
                "modelMainKey": [
                  "AUTHORID"
                ],
                "relationName": "WRITES_AUTHOR_AUTHORID",
                "modelMainId": "@com.horsecoder.scholar/WRITES",
                "modelRelatedKey": [
                  "AUTHORID"
                ],
                "modelRelatedId": "@com.horsecoder.scholar/AUTHOR",
                "relationTitle": "写作的AUTHORID关联作者的AUTHORID",
                "id": "@com.horsecoder.scholar/WRITES$AUTHOR$AUTHORID2$AUTHORID"
              },
              "link": {
                "id": "@com.horsecoder.scholar/WRITES$AUTHOR$AUTHORID2$AUTHORID",
                "relationId": "@com.horsecoder.scholar/WRITES$AUTHOR$AUTHORID2$AUTHORID",
                "color": "#ffa940",
                "points": []
              },
              "thirdParty": false
            }
          }
        }
      },
      {
        "id": "@com.horsecoder.scholar/WRITES$PAPERKEYPHRASE$PAPERID2$PAPERID",
        "name": "写作关联论文关键词",
        "color": "#ffa940",
        "type": "relation",
        "points": [
          {
            "x": 915,
            "y": 340
          },
          {
            "x": 915,
            "y": 400
          }
        ],
        "fromElementId": "@com.horsecoder.scholar/WRITES",
        "toElementId": "@com.horsecoder.scholar/PAPERKEYPHRASE",
        "pendant": {
          "data": {
            "type": "relation",
            "detail": {
              "id": "@com.horsecoder.scholar/WRITES$PAPERKEYPHRASE$PAPERID2$PAPERID",
              "relation": {
                "relationType": "MANY2ONE",
                "modelMainKey": [
                  "PAPERID"
                ],
                "relationName": "WRITES_PAPERKEYPHRASE_PAPERID",
                "modelMainId": "@com.horsecoder.scholar/WRITES",
                "modelRelatedKey": [
                  "PAPERID"
                ],
                "modelRelatedId": "@com.horsecoder.scholar/PAPERKEYPHRASE",
                "relationTitle": "写作的PAPERID关联论文关键词的PAPERID",
                "id": "@com.horsecoder.scholar/WRITES$PAPERKEYPHRASE$PAPERID2$PAPERID"
              },
              "link": {
                "id": "@com.horsecoder.scholar/WRITES$PAPERKEYPHRASE$PAPERID2$PAPERID",
                "relationId": "@com.horsecoder.scholar/WRITES$PAPERKEYPHRASE$PAPERID2$PAPERID",
                "color": "#ffa940",
                "points": []
              },
              "thirdParty": false
            }
          }
        }
      },
      {
        "id": "@com.horsecoder.scholar/PAPERKEYPHRASE$KEYPHRASE$KEYPHRASEID2$KEYPHRASEID",
        "name": "论文关键词关联关键词",
        "color": "#ffa940",
        "type": "relation",
        "points": [
          {
            "x": 915,
            "y": 510
          },
          {
            "x": 915,
            "y": 570
          }
        ],
        "fromElementId": "@com.horsecoder.scholar/PAPERKEYPHRASE",
        "toElementId": "@com.horsecoder.scholar/KEYPHRASE",
        "pendant": {
          "data": {
            "type": "relation",
            "detail": {
              "id": "@com.horsecoder.scholar/PAPERKEYPHRASE$KEYPHRASE$KEYPHRASEID2$KEYPHRASEID",
              "relation": {
                "relationType": "MANY2ONE",
                "modelMainKey": [
                  "KEYPHRASEID"
                ],
                "relationName": "PAPERKEYPHRASE_KEYPHRASE_KEYPHRASEID",
                "modelMainId": "@com.horsecoder.scholar/PAPERKEYPHRASE",
                "modelRelatedKey": [
                  "KEYPHRASEID"
                ],
                "modelRelatedId": "@com.horsecoder.scholar/KEYPHRASE",
                "relationTitle": "论文关键词的KEYPHRASEID关联关键词的KEYPHRASEID",
                "id": "@com.horsecoder.scholar/PAPERKEYPHRASE$KEYPHRASE$KEYPHRASEID2$KEYPHRASEID"
              },
              "link": {
                "id": "@com.horsecoder.scholar/PAPERKEYPHRASE$KEYPHRASE$KEYPHRASEID2$KEYPHRASEID",
                "relationId": "@com.horsecoder.scholar/PAPERKEYPHRASE$KEYPHRASE$KEYPHRASEID2$KEYPHRASEID",
                "color": "#ffa940",
                "points": []
              },
              "thirdParty": false
            }
          }
        }
      }
    ]
  },
  C10:   {
    "id": "C10",
    "distinct": true,
    "question": "How many articles were published in the Cell journal in 2015 ?",
    "notes": "3 节点链 JOURNAL—PAPER—PAPERKEYPHRASE，两个过滤（期刊名 + 年份）。JOURNAL 表是基线候选里没有的，属结构性不可达。",
    "elements": [
      {
        "id": "@com.horsecoder.scholar/JOURNAL",
        "name": "期刊",
        "type": "model",
        "color": "#95de64",
        "x": 800,
        "y": 60,
        "select": false,
        "locked": false,
        "pendant": {
          "data": {
            "type": "model",
            "detail": {
              "id": "@com.horsecoder.scholar/JOURNAL",
              "query": {
                "distinct": true
              },
              "model": {
                "module": "scholar",
                "modelTitle": "期刊",
                "name": "JOURNAL",
                "id": "@com.horsecoder.scholar/JOURNAL",
                "pk": [
                  "JOURNALID"
                ],
                "fields": [
                  {
                    "notes": "JOURNAL.JOURNALNAME",
                    "name": "JOURNALNAME",
                    "length": "200",
                    "type": "String",
                    "fieldTitle": "JOURNALNAME",
                    "filterTypes": [
                      "equal",
                      "in"
                    ],
                    "filter": {
                      "op": "=",
                      "slot": "journalname0",
                      "kind": "string"
                    }
                  },
                  {
                    "notes": "JOURNAL.JOURNALID",
                    "name": "JOURNALID",
                    "length": "32",
                    "type": "String",
                    "fieldTitle": "JOURNALID",
                    "pk": true
                  }
                ],
                "order": "JOURNALID desc"
              },
              "component": {
                "id": "@com.horsecoder.scholar/JOURNAL",
                "modelId": "@com.horsecoder.scholar/JOURNAL",
                "isCollapse": false,
                "x": 800,
                "y": 60
              },
              "fields": [
                {
                  "field": {
                    "notes": "JOURNAL.JOURNALNAME",
                    "name": "JOURNALNAME",
                    "length": "200",
                    "type": "String",
                    "fieldTitle": "JOURNALNAME",
                    "filterTypes": [
                      "equal",
                      "in"
                    ],
                    "filter": {
                      "op": "=",
                      "slot": "journalname0",
                      "kind": "string"
                    }
                  }
                },
                {
                  "field": {
                    "notes": "JOURNAL.JOURNALID",
                    "name": "JOURNALID",
                    "length": "32",
                    "type": "String",
                    "fieldTitle": "JOURNALID",
                    "pk": true
                  }
                }
              ],
              "familyId": "com.horsecoder.scholar",
              "thirdParty": false,
              "size": {
                "width": 230,
                "height": 110
              }
            }
          }
        }
      },
      {
        "id": "@com.horsecoder.scholar/PAPER",
        "name": "论文",
        "type": "model",
        "color": "#5cdbd3",
        "x": 800,
        "y": 230,
        "select": false,
        "locked": false,
        "pendant": {
          "data": {
            "type": "model",
            "detail": {
              "id": "@com.horsecoder.scholar/PAPER",
              "query": {},
              "model": {
                "module": "scholar",
                "modelTitle": "论文",
                "name": "PAPER",
                "id": "@com.horsecoder.scholar/PAPER",
                "pk": [
                  "PAPERID"
                ],
                "fields": [
                  {
                    "notes": "PAPER.YEAR",
                    "name": "YEAR",
                    "length": "4",
                    "type": "Integer",
                    "fieldTitle": "YEAR",
                    "filterTypes": [
                      "equal",
                      "in"
                    ],
                    "filter": {
                      "op": "=",
                      "slot": "year0",
                      "kind": "number"
                    }
                  },
                  {
                    "notes": "PAPER.PAPERID",
                    "name": "PAPERID",
                    "length": "32",
                    "type": "String",
                    "fieldTitle": "PAPERID",
                    "agg": "COUNT"
                  }
                ],
                "order": "PAPERID desc"
              },
              "component": {
                "id": "@com.horsecoder.scholar/PAPER",
                "modelId": "@com.horsecoder.scholar/PAPER",
                "isCollapse": false,
                "x": 800,
                "y": 230
              },
              "fields": [
                {
                  "field": {
                    "notes": "PAPER.YEAR",
                    "name": "YEAR",
                    "length": "4",
                    "type": "Integer",
                    "fieldTitle": "YEAR",
                    "filterTypes": [
                      "equal",
                      "in"
                    ],
                    "filter": {
                      "op": "=",
                      "slot": "year0",
                      "kind": "number"
                    }
                  }
                },
                {
                  "field": {
                    "notes": "PAPER.PAPERID",
                    "name": "PAPERID",
                    "length": "32",
                    "type": "String",
                    "fieldTitle": "PAPERID",
                    "agg": "COUNT"
                  }
                }
              ],
              "familyId": "com.horsecoder.scholar",
              "thirdParty": false,
              "size": {
                "width": 230,
                "height": 110
              }
            }
          }
        }
      },
      {
        "id": "@com.horsecoder.scholar/PAPERKEYPHRASE",
        "name": "论文关键词",
        "type": "model",
        "color": "#ffa940",
        "x": 800,
        "y": 400,
        "select": false,
        "locked": false,
        "pendant": {
          "data": {
            "type": "model",
            "detail": {
              "id": "@com.horsecoder.scholar/PAPERKEYPHRASE",
              "query": {},
              "model": {
                "module": "scholar",
                "modelTitle": "论文关键词",
                "name": "PAPERKEYPHRASE",
                "id": "@com.horsecoder.scholar/PAPERKEYPHRASE",
                "pk": [
                  "PAPERID"
                ],
                "fields": [
                  {
                    "notes": "PAPERKEYPHRASE.PAPERID",
                    "name": "PAPERID",
                    "length": "32",
                    "type": "String",
                    "fieldTitle": "PAPERID",
                    "pk": true
                  }
                ],
                "order": "PAPERID desc"
              },
              "component": {
                "id": "@com.horsecoder.scholar/PAPERKEYPHRASE",
                "modelId": "@com.horsecoder.scholar/PAPERKEYPHRASE",
                "isCollapse": false,
                "x": 800,
                "y": 400
              },
              "fields": [
                {
                  "field": {
                    "notes": "PAPERKEYPHRASE.PAPERID",
                    "name": "PAPERID",
                    "length": "32",
                    "type": "String",
                    "fieldTitle": "PAPERID",
                    "pk": true
                  }
                }
              ],
              "familyId": "com.horsecoder.scholar",
              "thirdParty": false,
              "size": {
                "width": 230,
                "height": 110
              }
            }
          }
        }
      }
    ],
    "links": [
      {
        "id": "@com.horsecoder.scholar/PAPER$JOURNAL$JOURNALID2$JOURNALID",
        "name": "论文关联期刊",
        "color": "#ffa940",
        "type": "relation",
        "points": [
          {
            "x": 915,
            "y": 340
          },
          {
            "x": 915,
            "y": 60
          }
        ],
        "fromElementId": "@com.horsecoder.scholar/PAPER",
        "toElementId": "@com.horsecoder.scholar/JOURNAL",
        "pendant": {
          "data": {
            "type": "relation",
            "detail": {
              "id": "@com.horsecoder.scholar/PAPER$JOURNAL$JOURNALID2$JOURNALID",
              "relation": {
                "relationType": "MANY2ONE",
                "modelMainKey": [
                  "JOURNALID"
                ],
                "relationName": "PAPER_JOURNAL_JOURNALID",
                "modelMainId": "@com.horsecoder.scholar/PAPER",
                "modelRelatedKey": [
                  "JOURNALID"
                ],
                "modelRelatedId": "@com.horsecoder.scholar/JOURNAL",
                "relationTitle": "论文的JOURNALID关联期刊的JOURNALID",
                "id": "@com.horsecoder.scholar/PAPER$JOURNAL$JOURNALID2$JOURNALID"
              },
              "link": {
                "id": "@com.horsecoder.scholar/PAPER$JOURNAL$JOURNALID2$JOURNALID",
                "relationId": "@com.horsecoder.scholar/PAPER$JOURNAL$JOURNALID2$JOURNALID",
                "color": "#ffa940",
                "points": []
              },
              "thirdParty": false
            }
          }
        }
      },
      {
        "id": "@com.horsecoder.scholar/PAPER$PAPERKEYPHRASE$PAPERID2$PAPERID",
        "name": "论文关联论文关键词",
        "color": "#ffa940",
        "type": "relation",
        "points": [
          {
            "x": 915,
            "y": 340
          },
          {
            "x": 915,
            "y": 400
          }
        ],
        "fromElementId": "@com.horsecoder.scholar/PAPER",
        "toElementId": "@com.horsecoder.scholar/PAPERKEYPHRASE",
        "pendant": {
          "data": {
            "type": "relation",
            "detail": {
              "id": "@com.horsecoder.scholar/PAPER$PAPERKEYPHRASE$PAPERID2$PAPERID",
              "relation": {
                "relationType": "ONE2MANY",
                "modelMainKey": [
                  "PAPERID"
                ],
                "relationName": "PAPER_PAPERKEYPHRASE_PAPERID",
                "modelMainId": "@com.horsecoder.scholar/PAPER",
                "modelRelatedKey": [
                  "PAPERID"
                ],
                "modelRelatedId": "@com.horsecoder.scholar/PAPERKEYPHRASE",
                "relationTitle": "论文的PAPERID关联论文关键词的PAPERID",
                "id": "@com.horsecoder.scholar/PAPER$PAPERKEYPHRASE$PAPERID2$PAPERID"
              },
              "link": {
                "id": "@com.horsecoder.scholar/PAPER$PAPERKEYPHRASE$PAPERID2$PAPERID",
                "relationId": "@com.horsecoder.scholar/PAPER$PAPERKEYPHRASE$PAPERID2$PAPERID",
                "color": "#ffa940",
                "points": []
              },
              "thirdParty": false
            }
          }
        }
      }
    ]
  },
};

// 槽位绑定（值，不属于结构编排）
export const scholarSlots: Record<string, any> = {
  C01:   {
    "title0": "machine networks for one shot learning"
  },
  C02:   {
    "venuename0": "Neuroscience"
  },
  C03:   {
    "authorname0": "oren etzioni"
  },
  C04:   {
    "keyphrasename0": "semantic image segmentation"
  },
  C05:   {
    "authorname0": "balakrishnan prabhakaran"
  },
  C06:   {
    "keyphrasename0": "semantic parsing"
  },
  C07:   {
    "authorname0": "noah a smith"
  },
  C08:   {
    "venuename0": "EMNLP",
    "year0": "2010"
  },
  C09:   {
    "authorname0": "Luke S Zettlemoyer",
    "keyphrasename0": "Learning Algorithm"
  },
  C10:   {
    "journalname0": "Cell",
    "year0": "2015"
  },
};

// 期望 SQL（用于 PASS/FAIL 判定）
export const scholarGold: Record<string, any> = {
  C01:   "SELECT DISTINCT PAPERalias0.PAPERID FROM PAPER AS PAPERalias0 WHERE PAPERalias0.TITLE = \" machine networks for one shot learning \" ;",
  C02:   "SELECT DISTINCT VENUEalias0.VENUEID FROM VENUE AS VENUEalias0 WHERE VENUEalias0.VENUENAME = \" Neuroscience \" ;",
  C03:   "SELECT DISTINCT WRITESalias0.PAPERID FROM AUTHOR AS AUTHORalias0 , PAPER AS PAPERalias0 , WRITES AS WRITESalias0 WHERE AUTHORalias0.AUTHORNAME = \" oren etzioni \" AND WRITESalias0.AUTHORID = AUTHORalias0.AUTHORID AND WRITESalias0.PAPERID = PAPERalias0.PAPERID ORDER BY PAPERalias0.YEAR DESC ;",
  C04:   "SELECT DISTINCT PAPERalias0.PAPERID FROM KEYPHRASE AS KEYPHRASEalias0 , PAPER AS PAPERalias0 , PAPERKEYPHRASE AS PAPERKEYPHRASEalias0 WHERE KEYPHRASEalias0.KEYPHRASENAME = \" semantic image segmentation \" AND PAPERKEYPHRASEalias0.KEYPHRASEID = KEYPHRASEalias0.KEYPHRASEID AND PAPERalias0.PAPERID = PAPERKEYPHRASEalias0.PAPERID ;",
  C05:   "SELECT DISTINCT PAPERalias0.PAPERID , PAPERalias0.YEAR FROM AUTHOR AS AUTHORalias0 , PAPER AS PAPERalias0 , WRITES AS WRITESalias0 WHERE AUTHORalias0.AUTHORNAME = \" balakrishnan prabhakaran \" AND WRITESalias0.AUTHORID = AUTHORalias0.AUTHORID AND WRITESalias0.PAPERID = PAPERalias0.PAPERID ;",
  C06:   "SELECT DISTINCT DATASETalias0.DATASETID FROM DATASET AS DATASETalias0 , KEYPHRASE AS KEYPHRASEalias0 , PAPERDATASET AS PAPERDATASETalias0 , PAPERKEYPHRASE AS PAPERKEYPHRASEalias0 WHERE KEYPHRASEalias0.KEYPHRASENAME = \" semantic parsing \" AND PAPERDATASETalias0.DATASETID = DATASETalias0.DATASETID AND PAPERKEYPHRASEalias0.KEYPHRASEID = KEYPHRASEalias0.KEYPHRASEID AND PAPERKEYPHRASEalias0.PAPERID = PAPERDATASETalias0.PAPERID ;",
  C07:   "SELECT DISTINCT COUNT( CITEalias0.CITEDPAPERID ) FROM AUTHOR AS AUTHORalias0 , CITE AS CITEalias0 , PAPER AS PAPERalias0 , WRITES AS WRITESalias0 WHERE AUTHORalias0.AUTHORNAME = \" noah a smith \" AND PAPERalias0.PAPERID = CITEalias0.CITEDPAPERID AND WRITESalias0.AUTHORID = AUTHORalias0.AUTHORID AND WRITESalias0.PAPERID = PAPERalias0.PAPERID ;",
  C08:   "SELECT DISTINCT CITEalias0.CITEDPAPERID , COUNT( CITEalias0.CITEDPAPERID ) FROM CITE AS CITEalias0 , PAPER AS PAPERalias0 , VENUE AS VENUEalias0 WHERE PAPERalias0.PAPERID = CITEalias0.CITEDPAPERID AND PAPERalias0.YEAR = 2010 AND VENUEalias0.VENUEID = PAPERalias0.VENUEID AND VENUEalias0.VENUENAME = \" EMNLP \" GROUP BY CITEalias0.CITEDPAPERID ORDER BY COUNT( CITEalias0.CITEDPAPERID ) DESC ;",
  C09:   "SELECT DISTINCT COUNT( DISTINCT WRITESalias0.PAPERID ) FROM AUTHOR AS AUTHORalias0 , KEYPHRASE AS KEYPHRASEalias0 , PAPERKEYPHRASE AS PAPERKEYPHRASEalias0 , WRITES AS WRITESalias0 WHERE AUTHORalias0.AUTHORNAME = \" Luke S Zettlemoyer \" AND KEYPHRASEalias0.KEYPHRASENAME = \" Learning Algorithm \" AND PAPERKEYPHRASEalias0.KEYPHRASEID = KEYPHRASEalias0.KEYPHRASEID AND WRITESalias0.AUTHORID = AUTHORalias0.AUTHORID AND WRITESalias0.PAPERID = PAPERKEYPHRASEalias0.PAPERID ;",
  C10:   "SELECT DISTINCT COUNT( PAPERalias0.PAPERID ) FROM JOURNAL AS JOURNALalias0 , PAPER AS PAPERalias0 , PAPERKEYPHRASE AS PAPERKEYPHRASEalias0 WHERE JOURNALalias0.JOURNALNAME = \" Cell \" AND PAPERalias0.JOURNALID = JOURNALalias0.JOURNALID AND PAPERalias0.PAPERID = PAPERKEYPHRASEalias0.PAPERID AND PAPERalias0.YEAR = 2015 ;",
};
