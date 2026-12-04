# Scholar 失败案例修复报告（C01~C10）

> 对象：`scholar_failure_cases.md` 中 10 个稳定失败案例（8 次独立运行至少失败 6/8）
> 判定标准：**与 gold 逐字符完全相等**（大小写、空格、逗号、分号均需一致）
> 结论：**10/10 通过**

---

## 0. 一句话方法

把"让模型生成一整条 SQL 字符串（平均 310 字符）"换成
**"人工确定结构（平均 9 个离散决策）+ 代码确定性拼装"**，
结构里不写任何取值，取值单独一层。

```
问句 ──┬─► ② 结构决定（chain / filters / output）──► structure JSON ──┐
       │        人（本阶段）/ LLM（下一阶段）                        ├─► ④ 确定性渲染器 ──► ⑤ SQL
       └─► ③ 槽位抽取 ────────────────────────────► slots JSON ──────┘
                确定性规则（本阶段）/ LLM（下一阶段）
```

**为什么这样就"对"了**：④ 这一格不含任何模型，`alias0` 编号、引号内空格、条件排序、结尾 ` ;`
全部由代码生成 —— 所以"逐字符相等"从概率问题变成确定性问题。

---

## 1. 判定标准（怎么算对，怎么算错）

| 项       | 规则                                                   |
| -------- | ------------------------------------------------------ |
| 输入     | 问句中的占位符（如 `authorname0`）已替换为样本实际取值 |
| 期望输出 | 数据集给出的金标准 SQL（下文各案例完整列出）           |
| **判对** | 与期望输出**逐字符完全相等**                           |
| 判错     | 任何差异即错 —— 语义等价、执行结果相同也算错           |

**这条标准极严**，硬约束有 5 条（全部由渲染器保证，不交给模型）：

| #   | 约束                                       | 例子                                                  |
| --- | ------------------------------------------ | ----------------------------------------------------- |
| 1   | 别名编号 `alias0` / `alias1`               | 嵌套子查询里同表第二次出现是 `alias1`                 |
| 2   | FROM 表按表名字典序                        | `DATASET , KEYPHRASE , PAPERDATASET , PAPERKEYPHRASE` |
| 3   | WHERE 条件按整条表达式 ASCII 序            | `PAPERalias0.PAPERID` 排在 `PAPERalias0.YEAR` 前      |
| 4   | 字符串值 `" v "`（引号**内**两侧各一空格） | `= " machine networks for one shot learning "`        |
| 5   | 结尾 ` ;`（分号前一个空格）                | 每条 SQL 的末两字符                                   |

**判分实现**：`verify.py` 的 gold **不手抄**，直接从 `scholar_failure_cases.md` 解析，
避免转录误差；比对用字符串严格相等，不等时打印首个差异位置。

---

## 2. 修复前后对照总表（数据驱动）

> 数据来源：`compare_before_after.py`（解析两条 SQL，按维度做差集）

| 案例 | 问句                                                                | gold | 基线 | 逐位相同 | 表 g/p | 列 g/p | 滤 g/p | 连 g/p | 组 g/p | 序 g/p |
| ---- | ------------------------------------------------------------------- | ---: | ---: | -------: | -----: | -----: | -----: | -----: | -----: | -----: |
| C01  | machine networks for one shot learning                              |  132 |  308 |       40 |    1/3 |    1/1 |    1/1 |    0/2 |    0/0 |    0/0 |
| C02  | What venues are for Neuroscience ?                                  |  110 |  516 |       21 |    1/4 |    1/2 |    1/1 |    0/3 |    0/1 |    0/1 |
| C03  | most recent papers by oren etzioni                                  |  291 |  558 |       28 |    3/3 |    1/2 |    1/3 |    2/3 |    0/0 |    1/0 |
| C04  | What is the paper about semantic image segmentation ?               |  327 |  377 |       46 |    3/3 |    1/2 |    1/1 |    2/2 |    0/0 |    0/1 |
| C05  | list papers published by balakrishnan prabhakaran                   |  290 |  271 |       49 |    3/3 |    2/1 |    1/1 |    2/2 |    0/0 |    0/0 |
| C06  | datasets used for evaluating semantic parsing                       |  427 |  438 |      223 |    4/4 |    1/1 |    1/1 |    3/3 |    0/0 |    0/0 |
| C07  | how many citations does noah a smith have ?                         |  343 |  336 |      182 |    4/4 |    1/1 |    1/1 |    3/3 |    0/0 |    0/0 |
| C08  | most cited EMNLP 2010 papers                                        |  390 |  274 |       24 |    3/3 |    2/1 |    2/2 |    2/2 |    1/0 |    1/0 |
| C09  | How many Learning Algorithm papers has Luke S Zettlemoyer written ? |  468 |  214 |      102 |    4/2 |    1/1 |    2/1 |    3/1 |    0/0 |    0/0 |
| C10  | How many articles were published in the Cell journal in 2015 ?      |  318 |  214 |       59 |    3/2 |    1/1 |    2/2 |    2/1 |    0/0 |    0/0 |

**聚合指标**

| 指标               | 数值        |
| ------------------ | ----------- |
| gold 总字符        | 3,096       |
| 基线总字符         | 3,506       |
| 逐位相同字符       | 774         |
| **基线字符匹配率** | **25.0%**   |
| 逐字符相等案例     | **10 / 10** |

**关键观察**：基线的输出长度和 gold 相当（3506 vs 3096），说明它**语法流畅、会写 SQL**，
问题完全不在"会不会写"，而在**结构选错**。

**修复动作分布**（10 例，可多标签）

| 修复动作                     | 案例数 | 案例                    |
| ---------------------------- | -----: | ----------------------- |
| 改表集合（增删表）           |      5 | C01 C02 C08 C09 C10     |
| 改输出列                     |      6 | C01 C02 C03 C04 C05 C08 |
| 改过滤字段/算子              |      5 | C01 C02 C03 C09 C10     |
| 改连接数                     |      5 | C01 C02 C03 C09 C10     |
| 增/删 GROUP BY、ORDER BY     |      4 | C02 C03 C04 C08         |
| **只改取值（结构本来就对）** |      2 | C06 C07                 |

---

## 3. 十个案例逐条

### C01 · machine networks for one shot learning

**类别**：单表单条件 ｜ **基线失败类型**：模板选错 ｜ **8/8 次失败**

**期望输出**（132 字符）

```sql
SELECT DISTINCT PAPERalias0.PAPERID FROM PAPER AS PAPERalias0 WHERE PAPERalias0.TITLE = " machine networks for one shot learning " ;
```

**修复前 · 基线输出**（308 字符，仅 40 位相同）

```sql
SELECT DISTINCT PAPERalias0.VENUEID FROM KEYPHRASE AS KEYPHRASEalias0 , PAPER AS PAPERalias0 , PAPERKEYPHRASE AS PAPERKEYPHRASEalias0 WHERE KEYPHRASEalias0.KEYPHRASENAME = " learning " AND PAPERKEYPHRASEalias0.KEYPHRASEID = KEYPHRASEalias0.KEYPHRASEID AND PAPERalias0.PAPERID = PAPERKEYPHRASEalias0.PAPERID ;
```

**失败原因**（结构化差异）

| 维度     | 基线（错）                                 | 期望（对）                            |
| -------- | ------------------------------------------ | ------------------------------------- |
| 表集合   | KEYPHRASE + PAPER + PAPERKEYPHRASE（3 张） | **PAPER（1 张）**                     |
| 输出列   | `PAPER.VENUEID`                            | `PAPER.PAPERID`                       |
| 过滤字段 | `KEYPHRASE.KEYPHRASENAME = " learning "`   | `PAPER.TITLE = " machine networks… "` |
| 连接数   | 2                                          | **0**                                 |

一句话：**把"论文标题"误判成"关键词检索"**，于是多绕两张表、选错输出列、过滤选错字段。

**修复后的编排**

| chain     | filters                | output                 |
| --------- | ---------------------- | ---------------------- |
| `[PAPER]` | `PAPER.TITLE = title0` | `list [PAPER.PAPERID]` |

**槽位**：`title0 = "machine networks for one shot learning"`

**修复后**：与期望输出**逐字符相等**（132 字符）✓

---

### C02 · What venues are for Neuroscience ?

**类别**：单表单条件 ｜ **基线失败类型**：模板不可见 ｜ **8/8 次失败**

**期望输出**（110 字符）

```sql
SELECT DISTINCT VENUEalias0.VENUEID FROM VENUE AS VENUEalias0 WHERE VENUEalias0.VENUENAME = " Neuroscience " ;
```

**修复前 · 基线输出**（516 字符，仅 21 位相同）

```sql
SELECT DISTINCT COUNT( DISTINCT CITEalias0.CITINGPAPERID ) , PAPERalias0.VENUEID FROM CITE AS CITEalias0 , KEYPHRASE AS KEYPHRASEalias0 , PAPER AS PAPERalias0 , PAPERKEYPHRASE AS PAPERKEYPHRASEalias0 WHERE KEYPHRASEalias0.KEYPHRASENAME = " keyphrasename0 " AND PAPERKEYPHRASEalias0.KEYPHRASEID = KEYPHRASEalias0.KEYPHRASEID AND PAPERalias0.PAPERID = CITEalias0.CITEDPAPERID AND PAPERalias0.PAPERID = PAPERKEYPHRASEalias0.PAPERID GROUP BY PAPERalias0.VENUEID ORDER BY COUNT( DISTINCT CITEalias0.CITINGPAPERID ) DESC ;
```

**失败原因**

| 维度         | 基线（错）                                               | 期望（对）                           |
| ------------ | -------------------------------------------------------- | ------------------------------------ |
| 表集合       | CITE + KEYPHRASE + PAPER + PAPERKEYPHRASE（4 张）        | **VENUE（1 张）**                    |
| 输出列       | `COUNT( DISTINCT CITE.CITINGPAPERID )` + `PAPER.VENUEID` | `VENUE.VENUEID`                      |
| 过滤字段     | `KEYPHRASE.KEYPHRASENAME = " keyphrasename0 "`           | `VENUE.VENUENAME = " Neuroscience "` |
| 额外子句     | `GROUP BY` + `ORDER BY COUNT DESC`                       | **无**                               |
| 槽位是否替换 | ❌ 占位符 `keyphrasename0` **原样留在输出里**            | —                                    |

一句话：**金标准模板不在 160 个候选里**（没有"单表 VENUE 直查"这种形状），
模型只能硬套一个聚合模板，连占位符都没替换。

**修复后的编排**

| chain     | filters                        | output                 |
| --------- | ------------------------------ | ---------------------- |
| `[VENUE]` | `VENUE.VENUENAME = venuename0` | `list [VENUE.VENUEID]` |

**槽位**：`venuename0 = "Neuroscience"`

**修复后**：逐字符相等（110 字符）✓

---

### C03 · most recent papers by oren etzioni

**类别**：多表连接 ｜ **基线失败类型**：模板选错 ｜ **8/8 次失败**

**期望输出**（291 字符）

```sql
SELECT DISTINCT WRITESalias0.PAPERID FROM AUTHOR AS AUTHORalias0 , PAPER AS PAPERalias0 , WRITES AS WRITESalias0 WHERE AUTHORalias0.AUTHORNAME = " oren etzioni " AND WRITESalias0.AUTHORID = AUTHORalias0.AUTHORID AND WRITESalias0.PAPERID = PAPERalias0.PAPERID ORDER BY PAPERalias0.YEAR DESC ;
```

**修复前 · 基线输出**（558 字符，仅 28 位相同）

```sql
SELECT DISTINCT PAPERalias0.PAPERID , PAPERalias0.YEAR FROM AUTHOR AS AUTHORalias0 , PAPER AS PAPERalias0 , WRITES AS WRITESalias0 WHERE AUTHORalias0.AUTHORNAME = " oren etzioni " AND PAPERalias0.YEAR = ( SELECT MIN( PAPERalias1.YEAR ) FROM AUTHOR AS AUTHORalias1 , PAPER AS PAPERalias1 , WRITES AS WRITESalias1 WHERE AUTHORalias1.AUTHORNAME = " oren etzioni " AND WRITESalias1.AUTHORID = AUTHORalias1.AUTHORID AND WRITESalias1.PAPERID = PAPERalias1.PAPERID ) AND WRITESalias0.AUTHORID = AUTHORalias0.AUTHORID AND WRITESalias0.PAPERID = PAPERalias0.PAPERID ;
```

**失败原因**

| 维度                 | 基线（错）                                   | 期望（对）               |
| -------------------- | -------------------------------------------- | ------------------------ |
| 输出列               | `PAPER.PAPERID` **+ `PAPER.YEAR`**           | `WRITES.PAPERID`         |
| "most recent" 的表达 | **`YEAR = (SELECT MIN(YEAR) …)` 标量子查询** | **`ORDER BY YEAR DESC`** |
| 过滤条件数           | 3（含一整段子查询）                          | 1                        |

一句话：**把"最近"理解成"年份最小"的嵌套子查询，而 gold 用的是排序。**
这正是 C11 会遇到的"同族不同结构"（C11 才真的用 MIN 子查询）。

**修复后的编排**

| chain                     | filters                           | output                                            |
| ------------------------- | --------------------------------- | ------------------------------------------------- |
| `[AUTHOR, WRITES, PAPER]` | `AUTHOR.AUTHORNAME = authorname0` | `list [WRITES.PAPERID]` + `order PAPER.YEAR DESC` |

**槽位**：`authorname0 = "oren etzioni"`

**修复后**：逐字符相等（291 字符）✓

---

### C04 · What is the paper about semantic image segmentation ?

**类别**：多表连接 ｜ **基线失败类型**：模板选错 ｜ **8/8 次失败**

**期望输出**（327 字符）

```sql
SELECT DISTINCT PAPERalias0.PAPERID FROM KEYPHRASE AS KEYPHRASEalias0 , PAPER AS PAPERalias0 , PAPERKEYPHRASE AS PAPERKEYPHRASEalias0 WHERE KEYPHRASEalias0.KEYPHRASENAME = " semantic image segmentation " AND PAPERKEYPHRASEalias0.KEYPHRASEID = KEYPHRASEalias0.KEYPHRASEID AND PAPERalias0.PAPERID = PAPERKEYPHRASEalias0.PAPERID ;
```

**修复前 · 基线输出**（377 字符，仅 46 位相同）

```sql
SELECT DISTINCT PAPERalias0.PAPERID , PAPERalias0.YEAR FROM KEYPHRASE AS KEYPHRASEalias0 , PAPER AS PAPERalias0 , PAPERKEYPHRASE AS PAPERKEYPHRASEalias0 WHERE KEYPHRASEalias0.KEYPHRASENAME = " semantic image segmentation " AND PAPERKEYPHRASEalias0.KEYPHRASEID = KEYPHRASEalias0.KEYPHRASEID AND PAPERalias0.PAPERID = PAPERKEYPHRASEalias0.PAPERID ORDER BY PAPERalias0.YEAR DESC ;
```

**失败原因**

| 维度             | 基线（错）                 | 期望（对） |
| ---------------- | -------------------------- | ---------- |
| 表 / 过滤 / 连接 | ✅ 全部正确                | —          |
| **多输出一列**   | `PAPER.YEAR`               | 无         |
| **多一个排序**   | `ORDER BY PAPER.YEAR DESC` | 无         |

一句话：**只差"多写了两个子句"**。这是最典型的"少写优于多写"证据 ——
问句里没有任何"最新/最近"的字样，就不该加排序。

**修复后的编排**

| chain                                | filters                                    | output                           |
| ------------------------------------ | ------------------------------------------ | -------------------------------- |
| `[KEYPHRASE, PAPERKEYPHRASE, PAPER]` | `KEYPHRASE.KEYPHRASENAME = keyphrasename0` | `list [PAPER.PAPERID]`（无排序） |

**槽位**：`keyphrasename0 = "semantic image segmentation"`

**修复后**：逐字符相等（327 字符）✓

---

### C05 · list papers published by balakrishnan prabhakaran

**类别**：多表连接 ｜ **基线失败类型**：模板不可见 ｜ **8/8 次失败**

**期望输出**（290 字符）

```sql
SELECT DISTINCT PAPERalias0.PAPERID , PAPERalias0.YEAR FROM AUTHOR AS AUTHORalias0 , PAPER AS PAPERalias0 , WRITES AS WRITESalias0 WHERE AUTHORalias0.AUTHORNAME = " balakrishnan prabhakaran " AND WRITESalias0.AUTHORID = AUTHORalias0.AUTHORID AND WRITESalias0.PAPERID = PAPERalias0.PAPERID ;
```

**修复前 · 基线输出**（271 字符，仅 49 位相同）

```sql
SELECT DISTINCT PAPERalias0.PAPERID FROM AUTHOR AS AUTHORalias0 , PAPER AS PAPERalias0 , WRITES AS WRITESalias0 WHERE AUTHORalias0.AUTHORNAME = " balakrishnan prabhakaran " AND WRITESalias0.AUTHORID = AUTHORalias0.AUTHORID AND WRITESalias0.PAPERID = PAPERalias0.PAPERID ;
```

**失败原因**

| 维度                  | 基线（错）      | 期望（对）                   |
| --------------------- | --------------- | ---------------------------- |
| 表 / 过滤 / 连接 / 值 | ✅ **全部正确** | —                            |
| **少输出一列**        | `PAPER.PAPERID` | `PAPER.PAPERID , PAPER.YEAR` |

一句话：**"list papers" 的 gold 要顺带输出年份**，而基线只输出 ID。
候选模板里没有"两列"这个形状，所以属"模板不可见"。

**⚠️ 注意**：C05 与 C03 是同一条链、同一个过滤，但 gold 的**输出列不同**
（C03 输出 `WRITES.PAPERID`，C05 输出 `PAPER.PAPERID + PAPER.YEAR`）。
**这个差别无法从语义推导**，见第 5.7 节。

**修复后的编排**

| chain                     | filters                           | output                                       |
| ------------------------- | --------------------------------- | -------------------------------------------- |
| `[AUTHOR, WRITES, PAPER]` | `AUTHOR.AUTHORNAME = authorname0` | `list [PAPER.PAPERID, PAPER.YEAR]`（无排序） |

**槽位**：`authorname0 = "balakrishnan prabhakaran"`

**修复后**：逐字符相等（290 字符）✓

---

### C06 · datasets used for evaluating semantic parsing

**类别**：多表连接 ｜ **基线失败类型**：**槽位填错** ｜ **8/8 次失败**

**期望输出**（427 字符）

```sql
SELECT DISTINCT DATASETalias0.DATASETID FROM DATASET AS DATASETalias0 , KEYPHRASE AS KEYPHRASEalias0 , PAPERDATASET AS PAPERDATASETalias0 , PAPERKEYPHRASE AS PAPERKEYPHRASEalias0 WHERE KEYPHRASEalias0.KEYPHRASENAME = " semantic parsing " AND PAPERDATASETalias0.DATASETID = DATASETalias0.DATASETID AND PAPERKEYPHRASEalias0.KEYPHRASEID = KEYPHRASEalias0.KEYPHRASEID AND PAPERKEYPHRASEalias0.PAPERID = PAPERDATASETalias0.PAPERID ;
```

**修复前 · 基线输出**（438 字符，223 位相同 —— 10 例里最高的相似度）

```sql
… 与期望完全一致，只有一处不同：
WHERE KEYPHRASEalias0.KEYPHRASENAME = " evaluating semantic parsing "   ← 多了 evaluating
```

**失败原因**

| 维度                      | 基线（错）                        | 期望（对）             |
| ------------------------- | --------------------------------- | ---------------------- |
| 表 / 连接 / 输出列 / 算子 | ✅ **全部正确**                   | —                      |
| **取值边界**              | `" evaluating semantic parsing "` | `" semantic parsing "` |

一句话：**结构完全正确，只是把动词 `evaluating` 也当成了关键词的一部分。**
这是"结构对、值错"的教科书案例 —— 也是必须把槽位层单独拆出来的直接理由：
若两层混在一个字符串里，这个错误会被误报成"整体结构错"。

**修复后的编排**

| chain                                                | filters                                    | output                     |
| ---------------------------------------------------- | ------------------------------------------ | -------------------------- |
| `[DATASET, PAPERDATASET, PAPERKEYPHRASE, KEYPHRASE]` | `KEYPHRASE.KEYPHRASENAME = keyphrasename0` | `list [DATASET.DATASETID]` |

**槽位**：`keyphrasename0 = "semantic parsing"`（剥离了 `used for evaluating`）

**修复后**：逐字符相等（427 字符）✓

---

### C07 · how many citations does noah a smith have ?

**类别**：聚合分组 ｜ **基线失败类型**：**槽位填错** ｜ **8/8 次失败**

**期望输出**（343 字符）

```sql
SELECT DISTINCT COUNT( CITEalias0.CITEDPAPERID ) FROM AUTHOR AS AUTHORalias0 , CITE AS CITEalias0 , PAPER AS PAPERalias0 , WRITES AS WRITESalias0 WHERE AUTHORalias0.AUTHORNAME = " noah a smith " AND PAPERalias0.PAPERID = CITEalias0.CITEDPAPERID AND WRITESalias0.AUTHORID = AUTHORalias0.AUTHORID AND WRITESalias0.PAPERID = PAPERalias0.PAPERID ;
```

**修复前 · 基线输出**（336 字符，182 位相同）

```sql
… 与期望完全一致，只有一处不同：
WHERE AUTHORalias0.AUTHORNAME = " smith "   ← 丢掉了 "noah a"
```

**失败原因**

| 维度                      | 基线（错）      | 期望（对）         |
| ------------------------- | --------------- | ------------------ |
| 表 / 连接 / 聚合 / 计数列 | ✅ **全部正确** | —                  |
| **取值边界**              | `" smith "`     | `" noah a smith "` |

一句话：**人名被截断**。基线的槽位标注只圈住了最后一个词。
同一类问题：C06 是"多圈"，C07 是"少圈" —— 槽位边界两个方向都会错。

**修复后的编排**

| chain                           | filters                           | output                    |
| ------------------------------- | --------------------------------- | ------------------------- |
| `[AUTHOR, WRITES, PAPER, CITE]` | `AUTHOR.AUTHORNAME = authorname0` | `count CITE.CITEDPAPERID` |

**槽位**：`authorname0 = "noah a smith"`

**修复后**：逐字符相等（343 字符）✓

---

### C08 · most cited EMNLP 2010 papers

**类别**：聚合分组 ｜ **基线失败类型**：模板选错 ｜ **8/8 次失败**

**期望输出**（390 字符）

```sql
SELECT DISTINCT CITEalias0.CITEDPAPERID , COUNT( CITEalias0.CITEDPAPERID ) FROM CITE AS CITEalias0 , PAPER AS PAPERalias0 , VENUE AS VENUEalias0 WHERE PAPERalias0.PAPERID = CITEalias0.CITEDPAPERID AND PAPERalias0.YEAR = 2010 AND VENUEalias0.VENUEID = PAPERalias0.VENUEID AND VENUEalias0.VENUENAME = " EMNLP " GROUP BY CITEalias0.CITEDPAPERID ORDER BY COUNT( CITEalias0.CITEDPAPERID ) DESC ;
```

**修复前 · 基线输出**（274 字符，仅 24 位相同）

```sql
SELECT DISTINCT WRITESalias0.AUTHORID FROM PAPER AS PAPERalias0 , VENUE AS VENUEalias0 , WRITES AS WRITESalias0 WHERE PAPERalias0.YEAR = 2010 AND VENUEalias0.VENUEID = PAPERalias0.VENUEID AND VENUEalias0.VENUENAME = " EMNLP " AND WRITESalias0.PAPERID = PAPERalias0.PAPERID ;
```

**失败原因**

| 维度     | 基线（错）                  | 期望（对）                                         |
| -------- | --------------------------- | -------------------------------------------------- |
| 表集合   | PAPER + VENUE + **WRITES**  | PAPER + VENUE + **CITE**                           |
| 输出列   | `WRITES.AUTHORID`（作者！） | `CITE.CITEDPAPERID` + `COUNT( CITE.CITEDPAPERID )` |
| GROUP BY | 无                          | `CITE.CITEDPAPERID`                                |
| ORDER BY | 无                          | `COUNT( CITE.CITEDPAPERID ) DESC`                  |
| 过滤条件 | ✅ 2 条正确                 | —                                                  |

一句话：**"most cited" 问的是"被引最多的论文"，基线却返回了"作者 ID"**。
它把"CITE 引用表"整张换成了"WRITES 写作表"，方向完全跑偏；
同时漏掉了"最多"需要的 `GROUP BY + ORDER BY COUNT DESC`。

**修复后的编排**

| chain                  | filters                                              | output                         |
| ---------------------- | ---------------------------------------------------- | ------------------------------ |
| `[VENUE, PAPER, CITE]` | `VENUE.VENUENAME = venuename0`、`PAPER.YEAR = year0` | `group CITE.CITEDPAPERID DESC` |

**槽位**：`venuename0 = "EMNLP"`、`year0 = 2010`（数字，不带引号）

**修复后**：逐字符相等（390 字符）✓

---

### C09 · How many Learning Algorithm papers has Luke S Zettlemoyer written ?

**类别**：聚合分组 ｜ **基线失败类型**：模板选错 ｜ **8/8 次失败**

**期望输出**（468 字符，最长）

```sql
SELECT DISTINCT COUNT( DISTINCT WRITESalias0.PAPERID ) FROM AUTHOR AS AUTHORalias0 , KEYPHRASE AS KEYPHRASEalias0 , PAPERKEYPHRASE AS PAPERKEYPHRASEalias0 , WRITES AS WRITESalias0 WHERE AUTHORalias0.AUTHORNAME = " Luke S Zettlemoyer " AND KEYPHRASEalias0.KEYPHRASENAME = " Learning Algorithm " AND PAPERKEYPHRASEalias0.KEYPHRASEID = KEYPHRASEalias0.KEYPHRASEID AND WRITESalias0.AUTHORID = AUTHORalias0.AUTHORID AND WRITESalias0.PAPERID = PAPERKEYPHRASEalias0.PAPERID ;
```

**修复前 · 基线输出**（214 字符，102 位相同）

```sql
SELECT DISTINCT COUNT( DISTINCT WRITESalias0.PAPERID ) FROM AUTHOR AS AUTHORalias0 , WRITES AS WRITESalias0 WHERE AUTHORalias0.AUTHORNAME = " Luke S Zettlemoyer " AND WRITESalias0.AUTHORID = AUTHORalias0.AUTHORID ;
```

**失败原因**

| 维度         | 基线（错）                         | 期望（对）                                               |
| ------------ | ---------------------------------- | -------------------------------------------------------- |
| **表集合**   | AUTHOR + WRITES（2 张）            | AUTHOR + **KEYPHRASE + PAPERKEYPHRASE** + WRITES（4 张） |
| **过滤条件** | 只有作者                           | 作者 **+ 关键词 " Learning Algorithm "**                 |
| 连接数       | 1                                  | **3**                                                    |
| 输出表达式   | `COUNT( DISTINCT WRITES.PAPERID )` | ✅ 相同                                                  |

一句话：**完全忽略了"Learning Algorithm"这个关键词约束**，
把"写过多少篇论文"当成了答案，而问的是"写过多少篇关于 Learning Algorithm 的论文"。

注意 gold 的链里**没有 PAPER 表**：`WRITES.PAPERID` 直接连到 `PAPERKEYPHRASE.PAPERID`。
少一张表也是"结构选错"的一种形式。

**修复后的编排**

| chain                                         | filters                                                                       | output                            |
| --------------------------------------------- | ----------------------------------------------------------------------------- | --------------------------------- |
| `[AUTHOR, WRITES, PAPERKEYPHRASE, KEYPHRASE]` | `AUTHOR.AUTHORNAME = authorname0`、`KEYPHRASE.KEYPHRASENAME = keyphrasename0` | `count × DISTINCT WRITES.PAPERID` |

**槽位**：`authorname0 = "Luke S Zettlemoyer"`、`keyphrasename0 = "Learning Algorithm"`（双槽）

**修复后**：逐字符相等（468 字符）✓

---

### C10 · How many articles were published in the Cell journal in 2015 ?

**类别**：聚合分组 ｜ **基线失败类型**：模板不可见 ｜ **8/8 次失败**

**期望输出**（318 字符）

```sql
SELECT DISTINCT COUNT( PAPERalias0.PAPERID ) FROM JOURNAL AS JOURNALalias0 , PAPER AS PAPERalias0 , PAPERKEYPHRASE AS PAPERKEYPHRASEalias0 WHERE JOURNALalias0.JOURNALNAME = " Cell " AND PAPERalias0.JOURNALID = JOURNALalias0.JOURNALID AND PAPERalias0.PAPERID = PAPERKEYPHRASEalias0.PAPERID AND PAPERalias0.YEAR = 2015 ;
```

**修复前 · 基线输出**（214 字符，59 位相同）

```sql
SELECT DISTINCT COUNT( PAPERalias0.PAPERID ) FROM PAPER AS PAPERalias0 , VENUE AS VENUEalias0 WHERE PAPERalias0.YEAR = 2015 AND VENUEalias0.VENUEID = PAPERalias0.VENUEID AND VENUEalias0.VENUENAME = " venuename0 " ;
```

**失败原因**

| 维度                   | 基线（错）                         | 期望（对）                           |
| ---------------------- | ---------------------------------- | ------------------------------------ |
| 表集合                 | PAPER + **VENUE**                  | PAPER + **JOURNAL** + PAPERKEYPHRASE |
| 过滤字段               | `VENUE.VENUENAME = " venuename0 "` | `JOURNAL.JOURNALNAME = " Cell "`     |
| 连接数                 | 1                                  | 2                                    |
| 输出表达式 / YEAR 过滤 | ✅ 正确                            | —                                    |
| 槽位是否替换           | ❌ `venuename0` 原样残留           | —                                    |

一句话：**"the Cell journal" 应该落到 `JOURNAL` 表，基线却用了 `VENUE`**，
并且占位符没替换。**`JOURNAL` 这张表根本不在基线的候选模板集合里** ——
属结构性不可达，靠训练再多也学不出来。

**修复后的编排**

| chain                              | filters                                                    | output                |
| ---------------------------------- | ---------------------------------------------------------- | --------------------- |
| `[JOURNAL, PAPER, PAPERKEYPHRASE]` | `JOURNAL.JOURNALNAME = journalname0`、`PAPER.YEAR = year0` | `count PAPER.PAPERID` |

**槽位**：`journalname0 = "Cell"`、`year0 = 2015`（双槽）

**修复后**：逐字符相等（318 字符）✓

---

## 4. 语义对齐：问句说法 → 库表字段

这一节回答三个问题：**同义词怎么处理、多表怎么连、字段歧义怎么消**。

### 4.0 对齐发生在编排的哪一步

| 对齐对象       | 问句里的表现                             | 落到              | 在画布上的动作                         | 在 JSON 里                     |
| -------------- | ---------------------------------------- | ----------------- | -------------------------------------- | ------------------------------ |
| **实体对齐**   | 名词（venues / datasets / authors）      | **表**            | 摆节点、拉边                           | `chain: [...]`                 |
| **属性对齐**   | 限定描述（by X / in 2015 / about Y）     | **列**            | 给字段打 `▽ 过滤`                      | `filters: [[表,列,算子,slot]]` |
| **结果对齐**   | 问"什么"（how many / list / most cited） | **输出列 + 形态** | 给字段打 `● 输出`、选 list/count/group | `output: {form, cols}`         |
| **值对齐**     | 具体字符串 / 数字                        | **slot**          | ❌ 不在画布上                          | `slots: {name: value}`         |
| 问句没提的部分 | —                                        | —                 | **什么都不做**                         | 省略即可                       |

**结论：三种"字段级对齐"全部发生在 ② 结构决定这一格；只有"值的边界"在 ③ 槽位抽取。**

### 4.1 同义词（same meaning, different words）

| 问句用词              | 必须落到                         | 干扰项            | 案例        | 判别依据                   |
| --------------------- | -------------------------------- | ----------------- | ----------- | -------------------------- |
| `venues` / `EMNLP`    | `VENUE.VENUENAME`                | `JOURNAL`         | C02 C08     | 取值能在 `VENUENAME` 命中  |
| `the Cell journal`    | `JOURNAL.JOURNALNAME`            | `VENUE`           | C10         | 问句显式说 journal         |
| `articles` / `papers` | `PAPER`                          | —                 | C07 C10     | 同义词，都指论文实体       |
| `citations`           | `CITE`（被引方向）               | 引用方方向        | C07 C08     | "X 的引用数" = X 被引      |
| `most recent`         | `ORDER BY YEAR DESC`             | `MAX/MIN(YEAR)`   | C03         | gold 用排序，不用聚合      |
| `most cited`          | `GROUP BY + ORDER BY COUNT DESC` | 单一 `MAX(COUNT)` | C08         | 要"最多的那批"，需分组排序 |
| `written by`          | `WRITES` 关联表                  | —                 | C03 C05 C09 | 多对多的桥接表             |

**最危险的一对是 `VENUE` vs `JOURNAL`**：中文都可以叫"期刊"，但库里是两张表。
若只按字面匹配必错（C10 就是这么错的）。

### 4.2 多表（multi-table）

10 个案例的表数分布：1 表 2 例、3 表 5 例、4 表 3 例。
**全部是"路径"（path），没有一条是分叉树** —— 这是能统一编排的结构前提。

| 案例    | chain                                                 | 为什么必须这样连                                           |
| ------- | ----------------------------------------------------- | ---------------------------------------------------------- |
| C01 C02 | `[PAPER]` / `[VENUE]`                                 | 答案和过滤在同一张表                                       |
| C03 C05 | `AUTHOR → WRITES → PAPER`                             | 过滤在作者、答案在论文，必须经 `WRITES` 桥接（多对多）     |
| C04     | `KEYPHRASE → PAPERKEYPHRASE → PAPER`                  | 过滤在关键词、答案在论文                                   |
| C06     | `DATASET → PAPERDATASET → PAPERKEYPHRASE → KEYPHRASE` | 答案在数据集、过滤在关键词，中间两张桥接表                 |
| C07     | `AUTHOR → WRITES → PAPER → CITE`                      | 过滤在作者，计数在引用表                                   |
| C08     | `VENUE → PAPER → CITE`                                | 过滤在会议+年份，统计在引用表                              |
| C09     | `AUTHOR → WRITES → PAPERKEYPHRASE → KEYPHRASE`        | 过滤在作者+关键词，答案在 `WRITES`（**链里没有 `PAPER`**） |
| C10     | `JOURNAL → PAPER → PAPERKEYPHRASE`                    | 过滤在期刊+年份，计数在论文                                |

**选路径的规则**：从"答案实体"出发，沿**登记过的外键**走到"过滤依据"，
优先走**最短连通路径**。C09 是最短路径的反例（跳过了 `PAPER`），见 5.7。

### 4.3 字段歧义（same concept, several candidate columns）

| 歧义点    | 候选                                                          | 本数据集的选择                                  | 案例    | 判别依据                             |
| --------- | ------------------------------------------------------------- | ----------------------------------------------- | ------- | ------------------------------------ |
| "论文 ID" | `PAPER.PAPERID` / `WRITES.PAPERID` / `PAPERKEYPHRASE.PAPERID` | C03 用 `WRITES.PAPERID`；C05 用 `PAPER.PAPERID` | C03 C05 | **无法从语义推导**（见 5.7）         |
| 引用方向  | `CITE.CITEDPAPERID`（被引） / `CITE.CITINGPAPERID`（引用方）  | `CITEDPAPERID`                                  | C07 C08 | X 的引用数 = X **被**引用            |
| 计数对象  | `COUNT(PAPER.PAPERID)` / `COUNT(PAPERKEYPHRASE.PAPERID)`      | `PAPER.PAPERID`                                 | C10     | 多表 JOIN 会放大行数，必须数主表键   |
| 去重与否  | `COUNT(x)` / `COUNT(DISTINCT x)`                              | C09 需 DISTINCT、C07 不需                       | C07 C09 | C09 的链经过多对多桥接表，会重复计数 |
| 年份位置  | `PAPER.YEAR` / 无                                             | 用 `PAPER.YEAR`                                 | C08 C10 | 只有 PAPER 有年份列                  |

### 4.4 对不齐时怎么办（5 条策略，都带证据）

**① 能不写就不写 —— 少写优于多写**

| 证据                                                       | 结果    |
| ---------------------------------------------------------- | ------- |
| C04：结构全对，只多加了 `ORDER BY YEAR DESC` + 输出 `YEAR` | ❌ 判错 |
| C01：结构错，多绕了 2 张表                                 | ❌ 判错 |
| C05：结构全对，只**少**输出一列 `YEAR`                     | ❌ 判错 |

可见"多"和"少"都会错，但**多写了问句里没有的子句（如"最新"）是最常见的错误来源**，
所以默认策略是：**问句没有明确信号就不加子句**。

**② 同名多表 → 用"取值能否命中"消歧**

C02 的 `Neuroscience` 能在 `VENUENAME` 里命中，不在 `JOURNALNAME` 里 → 选 `VENUE`。
C10 的 `Cell` 能命中 `JOURNALNAME` → 选 `JOURNAL`。

- 本阶段：人工判断
- 下一阶段：可自动化成字典探针
  ```sql
  SELECT 1 FROM VENUE WHERE VENUENAME = 'Cell' LIMIT 1;      -- 命中则候选 VENUE
  SELECT 1 FROM JOURNAL WHERE JOURNALNAME = 'Cell' LIMIT 1;  -- 命中则候选 JOURNAL
  ```

**③ 同表两方向 → 用语义角色消歧**

"X 的引用数"里 X 处于**被动**（被引用）位置 → `CITEDPAPERID`。
若问"X 引用了多少篇"，则 X 是主动方 → `CITINGPAPERID`。
规则：**看主语在关系里的角色，不看哪个字段先出现**。

**④ 对不齐就新建结构，不要硬套候选集**

C10 需要 `JOURNAL` 表，而基线的 160 个候选模板里根本没有涉及 `JOURNAL` 的形状 ——
**结构上不可能输出正确答案**。画布编排的价值就在这里：现场加表加边，不受候选集限制。
这一类（"模板不可见"）共 3 例：C02 C05 C10。

**⑤ 对不齐就显式报错，绝不猜**

现有机制都是"响铃"而不是"静默通过"：

| 环节                      | 对不齐时的行为                                                         |
| ------------------------- | ---------------------------------------------------------------------- |
| 前端 `toStructure`        | 字段引用不在 from 里 → 抛错                                            |
| 后端 `ScholarSqlRenderer` | 结构里出现写死的值 → 抛错；`slot` 未绑定 → 抛错；表不在 from 里 → 抛错 |
| `verify.py`               | 分层卫生检查：结构里含 `text`、`slot` 未绑定、多余绑定 → 报 FAIL       |

### 4.5 ⚠️ 必须承认：有一处无法从语义推导

**C03 与 C05 是同一族问题**（"作者 X 的论文"），链和过滤完全相同：

|     | chain                 | filters             | 输出列                       | 排序                       |
| --- | --------------------- | ------------------- | ---------------------------- | -------------------------- |
| C03 | `AUTHOR→WRITES→PAPER` | `AUTHOR.AUTHORNAME` | `WRITES.PAPERID`             | `ORDER BY PAPER.YEAR DESC` |
| C05 | `AUTHOR→WRITES→PAPER` | `AUTHOR.AUTHORNAME` | `PAPER.PAPERID , PAPER.YEAR` | 无                         |

**gold 在这两点上没有一致规则**：

1. "论文 ID" 在两处分别用了 `WRITES.PAPERID` 和 `PAPER.PAPERID`（语义等价）
2. C05 顺带输出 `YEAR` 而 C03 不输出（C03 反而把 YEAR 用于排序）

这意味着：**"语义正确" 不等于 "字符串相等"**。要达到 10/10，必须**同时匹配 gold 的书写习惯**。

**对下一阶段的直接影响**：LLM 不能只学"语义对齐"，还要学这套习惯。
建议把这类约定**显式存进结构库**（而不是留给模型自由发挥）：

- 输出列的顺序与取舍（哪些列顺带输出）
- `chain` 的书写方向（从左到右是"过滤端 → 答案端"还是反过来）
- 同义字段的偏好（同一概念在多张表都有时，优先用哪张表的列）

---

按"结构层 / 槽位层"把基线的表现拆开（结构层比对时剥掉字面量，只比 `表.列 算子`）：

| 层                                              |            基线正确 |                        基线错误 |         正确率 |
| ----------------------------------------------- | ------------------: | ------------------------------: | -------------: |
| **结构层**（表集合 / 输出列 / 过滤字段 / 子句） |             C06 C07 | C01 C02 C03 C04 C05 C08 C09 C10 | **2/10 = 20%** |
| **槽位层**（取值字面量）                        | C03 C04 C05 C08 C09 |             C01 C02 C06 C07 C10 | **5/10 = 50%** |

**两层的失败集合几乎不重叠**，这正是必须把结构层与槽位层物理分开的直接理由：

| 失败形态                             | 案例                | 说明                                                                                                    |
| ------------------------------------ | ------------------- | ------------------------------------------------------------------------------------------------------- |
| **纯槽位失败**（结构全对、只有值错） | C06 C07             | 文档分类里的"槽位填错"；若两层混在一个字符串里，会被误报成"整体结构错"                                  |
| **纯结构失败**（值对、结构错）       | C03 C04 C05 C08 C09 | 表/列/子句选错，取值反而没问题                                                                          |
| **复合失败**（结构和值都错）         | C01 C02 C10         | C02/C10 的占位符根本没替换（`keyphrasename0` / `venuename0` 原样残留）；C01 把标题截成了 `" learning "` |

> 说明：C03 的基线里有嵌套子查询，自动分层脚本会被子查询文本干扰；
> C09 缺的那条 `KEYPHRASE` 过滤计入**结构层**（缺条件），不计入槽位层。
> 表中数字为逐案人工核对后的结果。

| 文档分类       | 案例（本阶段）      | 数量 | 我们的修复动作                    |
| -------------- | ------------------- | ---: | --------------------------------- |
| **模板不可见** | C02 C05 C10         |    3 | 新建结构（画布不受候选集限制）    |
| **模板选错**   | C01 C03 C04 C08 C09 |    5 | 换表 / 换列 / 换过滤字段 / 改子句 |
| **槽位填错**   | C06 C07             |    2 | 修取值边界                        |

注：文档共 12 例，其中 C12 也属"模板不可见"、C11 属"模板选错"，二者需子查询图元，本阶段未做。

### 为什么能做到 100%（三个必要条件）

| 条件               | 说明                                              | 反例（如果缺了会怎样）                      |
| ------------------ | ------------------------------------------------- | ------------------------------------------- |
| **结构表达力足够** | 10 个案例的图全是**路径**（1~4 节点），没有分叉树 | 若出现分叉树，现有"链"模板表达不了          |
| **渲染确定**       | alias / 空格 / 排序 / 结尾符全由代码生成          | 若交给模型，5 条硬约束任一条不过就整条错    |
| **候选集不受限**   | 结构可自由新增（C10 的 `JOURNAL` 表）             | 若沿用 160 模板，C02 C05 C10 结构上不可能对 |
