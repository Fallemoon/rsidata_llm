# rsidata_llm — 用「编排结构」干预 LLM 输出

**结论：能，而且是数量级差异。** 同一批 10 个 Scholar 问句、同一把逐字符判定的尺子：

| 条件 | LLM 要做什么 | 逐字符相等 |
|---|---|---:|
| **A 自由生成** | 直接写整条 SQL | **0 / 10** |
| **B 结构给定** | 结构由人定，只填槽位值 | **9 / 10** |
| **C 结构目录** | 从 10 个候选结构里选 1 个 + 填值 | **9 / 10** |
| **D 目录 + 描述** | 同 C，每条再给一句用途描述 | **8 / 10** |

把 LLM 的任务从「写 SQL」降级成「填洞 / 选菜单」，
**错误类型从 6 类塌缩到 1~2 类** —— 这才是可工程化的关键。

完整分析见 **[scholar/SCHOLAR_LLM_INTERVENTION_REPORT.md](scholar/SCHOLAR_LLM_INTERVENTION_REPORT.md)**；
任务与验收标准、可验证证据、完成程度、过程问题台账见
**[scholar/SCHOLAR_LLM_ACCEPTANCE_REPORT.md](scholar/SCHOLAR_LLM_ACCEPTANCE_REPORT.md)**。

## 核心图示

```
无条件（A）      问句 ──────────────────────────► LLM ──► SQL         0/10
                                                         （6 类错误）

强干预（B）      画布结构 ──┐
                            ├─► LLM 只填 slot 值 ──► 确定性渲染器 ──► SQL   9~10/10
                问句 ───────┘                        （格式永不出错）

弱干预（C/D）    结构菜单 ──┐
                            ├─► LLM 选 1 个 + 填值 ──► 渲染器 ──► SQL       8~9/10
                问句 ───────┘                        （只剩"选错"一种错）
```

## 目录

```
scholar_failure_cases.md                    输入：10 个失败案例（含 gold / 基线输出）
scholar/
  SCHOLAR_LLM_INTERVENTION_REPORT.md        ★ 干预实验报告（分析细节）
  SCHOLAR_LLM_ACCEPTANCE_REPORT.md          ★ 验收报告（任务/证据/完成度/问题台账）
  SCHOLAR_10_REPORT.md                      上一阶段：10 例逐字符修复报告（同一把尺子）
  exp_structure_constraint.py               ★ 四条件实验（40 次 LLM 调用）
  analyze_intervention.py                   A 的失败类型分布 + 各条件接近度
  inspect_runs.py                           逐例核对 B/C/D，定位翻转的案例
  check_slot_guard.py                       "槽位值必须是问句字面子串" 护栏验证
  orchestrate.py                            统一编排模板 + 10 行参数（结构从这来）
  to_structure.py                           画布 ViewState -> StructurePayload
  render_sql.py                             确定性渲染器 R1~R11（格式由代码保证）
  verify.py / selftest.py                   逐字符判定 + 渲染器自检
  e2e.py / e2e_ts.mjs / e2e_runall.mjs      走真实后端 / 平台真实 structure.ts
  probe_flows.py                            逐跳验证：FLOW_RUN / FLOW_RETRIEVE / skill 串联
  probe_flow_id_all.py                      对照新旧 flow id（定位断点 1）
  probe_llm.py / probe_llm_chat.py          LLM 端点连通性与真实生成
  fix_flow_id.py                            flow id 命名空间对齐补丁
  canvas/  slots/  structures/              10 例的画布 / 槽位 / 结构
  out/llm_intervention.json                 ★ 实验原始响应（每个条件的 SQL 与槽位）
projects/                                   三个宿主工程源码快照（非本次改动，见下）
docs/canvas-architecture.png                画布上的总方法架构图
```

## 怎么跑

```bash
cd scholar

# ① 四条件全量实验（40 次调用，约 31 万 prompt token）
python exp_structure_constraint.py

# ② 只跑少量案例 / 单个条件（不会覆盖全量结果）
python exp_structure_constraint.py --n 3 --cond B

# ③ 归因与核对
python analyze_intervention.py     # A 的失败类型 + 三条件字符接近度
python inspect_runs.py             # 逐例核对 B/C/D
python check_slot_guard.py         # 验证"字面子串"护栏

# ④ 与上一阶段对照（离线，不需要 LLM）
python verify.py --canvas          # 10/10
python selftest.py                 # 13/13
```

### 密钥怎么配

仓库**不含任何 API key**。把示例配置复制一份再填：

```bash
cp projects/rsi-data-spring-boot/core-integration/src/main/resources/gpt-key/key.example.json \
   projects/rsi-data-spring-boot/core-integration/src/main/resources/gpt-key/key.json
# 编辑 key.json：url / key / model
```

或直接指定位置：`export GPT_KEY_FILE=/path/to/key.json`（`export` 换成 `$env:` 于 PowerShell）。

## 零成本护栏（实测）

> 规则：**LLM 返回的每个槽位值，必须是问句原文的子串**（大小写敏感）

对实验采集到的 **39 个槽位值**跑一遍：

| 结果 | 数量 |
|---|---:|
| 被标记 | 2 |
| 其中真的是错的 | **2** |
| 误伤（标记了但结果对） | **0** |
| 漏检 | 2 处，都是**结构选错**（值本身没错） |

它拦不住结构选择错误 —— 那需要另一条护栏（见报告第 8 节）。

## `projects/` 里三个工程

| 项目 | 说明 |
|---|---|
| **rsi-data-spring-boot**<br>后端 | 本阶段用到它做逐跳验证：`FLOW_RUN`（结构→SQL）、`FLOW_RETRIEVE`（skill 清单，**目前返回空**）、`FLOW_ADD_ABS`（两 skill 串联，**实测能执行 → 2.0**）。改动详见上一阶段报告 |
| **rsi-data-platform**<br>前端 | 画布结构的生产者。本阶段修了一处 **flow id 错位**：后端把 `FLOW_RUN` 的命名空间改成 `skillTesting.core`，前端同步改名（目录 + `flowId` + `flow.json` + `flows.ts` + import），否则请求返回 `700 流程未找到`（实测修前 0/10、修后 10/10）。`/dataTesting-core/` 是 `next.config.ts` 的代理路径前缀，不受影响 |
| **rsi-data-visual**<br>画布库 | 无代码改动。带上是因为 platform 依赖 `file:../rsi-data-visual`，且入口是 `dist/index.js`（`dist/` 已随仓库提供） |

三个项目都是**源码快照**，不含各自 git 历史，也不含 `node_modules` / `.next` / `target`。

## 两点必须承认

1. **样本只有 10 例，且 LLM 输出有随机性**：B 条件在三轮里是 10/10、10/10、9/10；
   C 条件三轮稳定 9/10，错的永远是同一例（C05 选了 C03）。
   单轮数字不能当定论，报告里给的是多轮区间。
2. **C05 的失败是"结构同族歧义"，不是模型能力问题**：C03 与 C05 同链同过滤，
   只差"输出 1 列还是 2 列 / 有没有 ORDER BY"；gold 自身在这两点上也不一致
   （见 `SCHOLAR_10_REPORT.md` §4.5）。加一句用途描述（D）这一轮没有救回来。
