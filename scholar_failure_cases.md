# Scholar 测试集：基线具体失败案例清单

下列案例均取自测试集（218 条），且**在 8 次独立运行中至少失败 6/8 次**，属稳定失败而非偶然失误。展示的预测结果是 8 次中出现次数最多的那个输出。

## 判定标准

| 项目     | 规则                                                                                 |
| -------- | ------------------------------------------------------------------------------------ |
| 输入     | 问句中的占位符（如 `authorname0`）替换为该样本实际取值后的句子，即模型真正读到的文本 |
| 期望输出 | 数据集中该问句对应的金标准查询（变量替换为实际取值后的完整字符串）                   |
| 判定为对 | 模型输出与期望输出**逐字符完全相等**：大小写、空格、逗号、分号均需一致               |
| 判定为错 | 上述字符串有任何差异即判错，哪怕语义等价、执行结果相同也算错                         |

失败原因按发生位置分三类：

| 类型       | 含义                                    | 能否通过学习改善         |
| ---------- | --------------------------------------- | ------------------------ |
| 模板不可见 | 金标准模板不在训练集的 160 个候选模板里 | 否，模型结构上不可能输出 |
| 模板选错   | 正确模板在候选内，但模型选了另一条      | 是，属选择错误           |
| 槽位填错   | 模板选对了，但填入的取值有误            | 是，属填空错误           |

## 汇总

| 编号 | 类别       | 输入（自然语言）                                                    | 失败次数 | 失败类型   |
| ---- | ---------- | ------------------------------------------------------------------- | -------: | ---------- |
| C01  | 单表单条件 | machine networks for one shot learning                              |      8/8 | 模板选错   |
| C02  | 单表单条件 | What venues are for Neuroscience ?                                  |      8/8 | 模板不可见 |
| C03  | 多表连接   | most recent papers by oren etzioni                                  |      8/8 | 模板选错   |
| C04  | 多表连接   | What is the paper about semantic image segmentation ?               |      8/8 | 模板选错   |
| C05  | 多表连接   | list papers published by balakrishnan prabhakaran                   |      8/8 | 模板不可见 |
| C06  | 多表连接   | datasets used for evaluating semantic parsing                       |      8/8 | 槽位填错   |
| C07  | 聚合分组   | how many citations does noah a smith have ?                         |      8/8 | 槽位填错   |
| C08  | 聚合分组   | most cited EMNLP 2010 papers                                        |      8/8 | 模板选错   |
| C09  | 聚合分组   | How many Learning Algorithm papers has Luke S Zettlemoyer written ? |      8/8 | 模板选错   |
| C10  | 聚合分组   | How many articles were published in the Cell journal in 2015 ?      |      8/8 | 模板不可见 |

---

## C01

| 项目         | 内容                  |
| ------------ | --------------------- |
| 类别         | 单表单条件（class 1） |
| 测试集序号   | 31                    |
| 8 次运行结果 | 8 / 8 次答错          |

**输入**

```text
machine networks for one shot learning
```

**期望输出**

```sql
SELECT DISTINCT PAPERalias0.PAPERID FROM PAPER AS PAPERalias0 WHERE PAPERalias0.TITLE = " machine networks for one shot learning " ;
```

**当前实际输出**（8 次中有 2 次是这样）

```sql
SELECT DISTINCT PAPERalias0.VENUEID FROM KEYPHRASE AS KEYPHRASEalias0 , PAPER AS PAPERalias0 , PAPERKEYPHRASE AS PAPERKEYPHRASEalias0 WHERE KEYPHRASEalias0.KEYPHRASENAME = " learning " AND PAPERKEYPHRASEalias0.KEYPHRASEID = KEYPHRASEalias0.KEYPHRASEID AND PAPERalias0.PAPERID = PAPERKEYPHRASEalias0.PAPERID ;
```

**判定**：与期望输出不相等 → 错误。

**失败原因**

模板**选错**。正确模板确实在候选范围内，但模型挑中了另一条：

| 对比项                 | 内容                                                                                                                     |
| ---------------------- | ------------------------------------------------------------------------------------------------------------------------ |
| 正确模板有、预测模板缺 | `PAPERalias0.PAPERID PAPERalias0.TITLE title0`                                                                           |
| 预测模板有、正确模板无 | `PAPERalias0.VENUEID KEYPHRASE AS KEYPHRASEalias0 , PAPERKEYPHRASE PAPERKEYPHRASEalias0 KEYPHRASEalias0.KEYPHRASENAME …` |

两条都是合法查询，差别在用了哪些表、加了什么分组——属于语义结构层面的混淆，仅靠改写问句措辞无法区分。

---

## C02

| 项目         | 内容                  |
| ------------ | --------------------- |
| 类别         | 单表单条件（class 1） |
| 测试集序号   | 198                   |
| 8 次运行结果 | 8 / 8 次答错          |

**输入**

```text
What venues are for Neuroscience ?
```

**期望输出**

```sql
SELECT DISTINCT VENUEalias0.VENUEID FROM VENUE AS VENUEalias0 WHERE VENUEalias0.VENUENAME = " Neuroscience " ;
```

**当前实际输出**（8 次中有 3 次是这样）

```sql
SELECT DISTINCT COUNT( DISTINCT CITEalias0.CITINGPAPERID ) , PAPERalias0.VENUEID FROM CITE AS CITEalias0 , KEYPHRASE AS KEYPHRASEalias0 , PAPER AS PAPERalias0 , PAPERKEYPHRASE AS PAPERKEYPHRASEalias0 WHERE KEYPHRASEalias0.KEYPHRASENAME = " keyphrasename0 " AND PAPERKEYPHRASEalias0.KEYPHRASEID = KEYPHRASEalias0.KEYPHRASEID AND PAPERalias0.PAPERID = CITEalias0.CITEDPAPERID AND PAPERalias0.PAPERID = PAPERKEYPHRASEalias0.PAPERID GROUP BY PAPERalias0.VENUEID ORDER BY COUNT( DISTINCT CITEalias0.CITINGPAPERID ) DESC ;
```

**判定**：与期望输出不相等 → 错误。

**失败原因**

该题的金标准模板**不在训练集的 160 个候选模板中**。该基线只能从训练时见过的模板里挑选，因此无论训练多久、槽位标得多准，都**不可能**输出正确答案。属于模型结构的硬上限。

---

## C03

| 项目         | 内容                |
| ------------ | ------------------- |
| 类别         | 多表连接（class 2） |
| 测试集序号   | 26                  |
| 8 次运行结果 | 8 / 8 次答错        |

**输入**

```text
most recent papers by oren etzioni
```

**期望输出**

```sql
SELECT DISTINCT WRITESalias0.PAPERID FROM AUTHOR AS AUTHORalias0 , PAPER AS PAPERalias0 , WRITES AS WRITESalias0 WHERE AUTHORalias0.AUTHORNAME = " oren etzioni " AND WRITESalias0.AUTHORID = AUTHORalias0.AUTHORID AND WRITESalias0.PAPERID = PAPERalias0.PAPERID ORDER BY PAPERalias0.YEAR DESC ;
```

**当前实际输出**（8 次中有 7 次是这样）

```sql
SELECT DISTINCT PAPERalias0.PAPERID , PAPERalias0.YEAR FROM AUTHOR AS AUTHORalias0 , PAPER AS PAPERalias0 , WRITES AS WRITESalias0 WHERE AUTHORalias0.AUTHORNAME = " oren etzioni " AND PAPERalias0.YEAR = ( SELECT MIN( PAPERalias1.YEAR ) FROM AUTHOR AS AUTHORalias1 , PAPER AS PAPERalias1 , WRITES AS WRITESalias1 WHERE AUTHORalias1.AUTHORNAME = " oren etzioni " AND WRITESalias1.AUTHORID = AUTHORalias1.AUTHORID AND WRITESalias1.PAPERID = PAPERalias1.PAPERID ) AND WRITESalias0.AUTHORID = AUTHORalias0.AUTHORID AND WRITESalias0.PAPERID = PAPERalias0.PAPERID ;
```

**判定**：与期望输出不相等 → 错误。

**失败原因**

模板**选错**。正确模板确实在候选范围内，但模型挑中了另一条：

| 对比项                 | 内容                                                                        |
| ---------------------- | --------------------------------------------------------------------------- |
| 正确模板有、预测模板缺 | `WRITESalias0.PAPERID ORDER BY PAPERalias0.YEAR DESC`                       |
| 预测模板有、正确模板无 | `PAPERalias0.PAPERID , PAPERalias0.YEAR = ( SELECT MIN( PAPERalias1.YEAR …` |

两条都是合法查询，差别在用了哪些表、加了什么分组——属于语义结构层面的混淆，仅靠改写问句措辞无法区分。

---

## C04

| 项目         | 内容                |
| ------------ | ------------------- |
| 类别         | 多表连接（class 2） |
| 测试集序号   | 59                  |
| 8 次运行结果 | 8 / 8 次答错        |

**输入**

```text
What is the paper about semantic image segmentation ?
```

**期望输出**

```sql
SELECT DISTINCT PAPERalias0.PAPERID FROM KEYPHRASE AS KEYPHRASEalias0 , PAPER AS PAPERalias0 , PAPERKEYPHRASE AS PAPERKEYPHRASEalias0 WHERE KEYPHRASEalias0.KEYPHRASENAME = " semantic image segmentation " AND PAPERKEYPHRASEalias0.KEYPHRASEID = KEYPHRASEalias0.KEYPHRASEID AND PAPERalias0.PAPERID = PAPERKEYPHRASEalias0.PAPERID ;
```

**当前实际输出**（8 次中有 7 次是这样）

```sql
SELECT DISTINCT PAPERalias0.PAPERID , PAPERalias0.YEAR FROM KEYPHRASE AS KEYPHRASEalias0 , PAPER AS PAPERalias0 , PAPERKEYPHRASE AS PAPERKEYPHRASEalias0 WHERE KEYPHRASEalias0.KEYPHRASENAME = " semantic image segmentation " AND PAPERKEYPHRASEalias0.KEYPHRASEID = KEYPHRASEalias0.KEYPHRASEID AND PAPERalias0.PAPERID = PAPERKEYPHRASEalias0.PAPERID ORDER BY PAPERalias0.YEAR DESC ;
```

**判定**：与期望输出不相等 → 错误。

**失败原因**

模板**选错**。正确模板确实在候选范围内，但模型挑中了另一条：

| 对比项                 | 内容                               |
| ---------------------- | ---------------------------------- |
| 预测模板有、正确模板无 | `, PAPERalias0.YEAR ORDER BY DESC` |

两条都是合法查询，差别在用了哪些表、加了什么分组——属于语义结构层面的混淆，仅靠改写问句措辞无法区分。

---

## C05

| 项目         | 内容                |
| ------------ | ------------------- |
| 类别         | 多表连接（class 2） |
| 测试集序号   | 73                  |
| 8 次运行结果 | 8 / 8 次答错        |

**输入**

```text
list papers published by balakrishnan prabhakaran
```

**期望输出**

```sql
SELECT DISTINCT PAPERalias0.PAPERID , PAPERalias0.YEAR FROM AUTHOR AS AUTHORalias0 , PAPER AS PAPERalias0 , WRITES AS WRITESalias0 WHERE AUTHORalias0.AUTHORNAME = " balakrishnan prabhakaran " AND WRITESalias0.AUTHORID = AUTHORalias0.AUTHORID AND WRITESalias0.PAPERID = PAPERalias0.PAPERID ;
```

**当前实际输出**（8 次中有 4 次是这样）

```sql
SELECT DISTINCT PAPERalias0.PAPERID FROM AUTHOR AS AUTHORalias0 , PAPER AS PAPERalias0 , WRITES AS WRITESalias0 WHERE AUTHORalias0.AUTHORNAME = " balakrishnan prabhakaran " AND WRITESalias0.AUTHORID = AUTHORalias0.AUTHORID AND WRITESalias0.PAPERID = PAPERalias0.PAPERID ;
```

**判定**：与期望输出不相等 → 错误。

**失败原因**

该题的金标准模板**不在训练集的 160 个候选模板中**。该基线只能从训练时见过的模板里挑选，因此无论训练多久、槽位标得多准，都**不可能**输出正确答案。属于模型结构的硬上限。

---

## C06

| 项目         | 内容                |
| ------------ | ------------------- |
| 类别         | 多表连接（class 2） |
| 测试集序号   | 94                  |
| 8 次运行结果 | 8 / 8 次答错        |

**输入**

```text
datasets used for evaluating semantic parsing
```

**期望输出**

```sql
SELECT DISTINCT DATASETalias0.DATASETID FROM DATASET AS DATASETalias0 , KEYPHRASE AS KEYPHRASEalias0 , PAPERDATASET AS PAPERDATASETalias0 , PAPERKEYPHRASE AS PAPERKEYPHRASEalias0 WHERE KEYPHRASEalias0.KEYPHRASENAME = " semantic parsing " AND PAPERDATASETalias0.DATASETID = DATASETalias0.DATASETID AND PAPERKEYPHRASEalias0.KEYPHRASEID = KEYPHRASEalias0.KEYPHRASEID AND PAPERKEYPHRASEalias0.PAPERID = PAPERDATASETalias0.PAPERID ;
```

**当前实际输出**（8 次中有 8 次是这样）

```sql
SELECT DISTINCT DATASETalias0.DATASETID FROM DATASET AS DATASETalias0 , KEYPHRASE AS KEYPHRASEalias0 , PAPERDATASET AS PAPERDATASETalias0 , PAPERKEYPHRASE AS PAPERKEYPHRASEalias0 WHERE KEYPHRASEalias0.KEYPHRASENAME = " evaluating semantic parsing " AND PAPERDATASETalias0.DATASETID = DATASETalias0.DATASETID AND PAPERKEYPHRASEalias0.KEYPHRASEID = KEYPHRASEalias0.KEYPHRASEID AND PAPERKEYPHRASEalias0.PAPERID = PAPERDATASETalias0.PAPERID ;
```

**判定**：与期望输出不相等 → 错误。

**失败原因**

模板**选对了**，但填入的取值错误。差异位置：

| 正确值   | 预测值       |
| -------- | ------------ |
| `（空）` | `evaluating` |

骨架正确而填错内容，说明问题不在模板判别，而在槽位与取值的对齐。

---

## C07

| 项目         | 内容                |
| ------------ | ------------------- |
| 类别         | 聚合分组（class 3） |
| 测试集序号   | 8                   |
| 8 次运行结果 | 8 / 8 次答错        |

**输入**

```text
how many citations does noah a smith have ?
```

**期望输出**

```sql
SELECT DISTINCT COUNT( CITEalias0.CITEDPAPERID ) FROM AUTHOR AS AUTHORalias0 , CITE AS CITEalias0 , PAPER AS PAPERalias0 , WRITES AS WRITESalias0 WHERE AUTHORalias0.AUTHORNAME = " noah a smith " AND PAPERalias0.PAPERID = CITEalias0.CITEDPAPERID AND WRITESalias0.AUTHORID = AUTHORalias0.AUTHORID AND WRITESalias0.PAPERID = PAPERalias0.PAPERID ;
```

**当前实际输出**（8 次中有 3 次是这样）

```sql
SELECT DISTINCT COUNT( CITEalias0.CITEDPAPERID ) FROM AUTHOR AS AUTHORalias0 , CITE AS CITEalias0 , PAPER AS PAPERalias0 , WRITES AS WRITESalias0 WHERE AUTHORalias0.AUTHORNAME = " smith " AND PAPERalias0.PAPERID = CITEalias0.CITEDPAPERID AND WRITESalias0.AUTHORID = AUTHORalias0.AUTHORID AND WRITESalias0.PAPERID = PAPERalias0.PAPERID ;
```

**判定**：与期望输出不相等 → 错误。

**失败原因**

模板**选对了**，但填入的取值错误。差异位置：

| 正确值   | 预测值   |
| -------- | -------- |
| `noah a` | `（空）` |

骨架正确而填错内容，说明问题不在模板判别，而在槽位与取值的对齐。

---

## C08

| 项目         | 内容                |
| ------------ | ------------------- |
| 类别         | 聚合分组（class 3） |
| 测试集序号   | 32                  |
| 8 次运行结果 | 8 / 8 次答错        |

**输入**

```text
most cited EMNLP 2010 papers
```

**期望输出**

```sql
SELECT DISTINCT CITEalias0.CITEDPAPERID , COUNT( CITEalias0.CITEDPAPERID ) FROM CITE AS CITEalias0 , PAPER AS PAPERalias0 , VENUE AS VENUEalias0 WHERE PAPERalias0.PAPERID = CITEalias0.CITEDPAPERID AND PAPERalias0.YEAR = 2010 AND VENUEalias0.VENUEID = PAPERalias0.VENUEID AND VENUEalias0.VENUENAME = " EMNLP " GROUP BY CITEalias0.CITEDPAPERID ORDER BY COUNT( CITEalias0.CITEDPAPERID ) DESC ;
```

**当前实际输出**（8 次中有 2 次是这样）

```sql
SELECT DISTINCT WRITESalias0.AUTHORID FROM PAPER AS PAPERalias0 , VENUE AS VENUEalias0 , WRITES AS WRITESalias0 WHERE PAPERalias0.YEAR = 2010 AND VENUEalias0.VENUEID = PAPERalias0.VENUEID AND VENUEalias0.VENUENAME = " EMNLP " AND WRITESalias0.PAPERID = PAPERalias0.PAPERID ;
```

**判定**：与期望输出不相等 → 错误。

**失败原因**

模板**选错**。正确模板确实在候选范围内，但模型挑中了另一条：

| 对比项                 | 内容                                                                          |
| ---------------------- | ----------------------------------------------------------------------------- |
| 正确模板有、预测模板缺 | `CITEalias0.CITEDPAPERID , COUNT( ) CITE AS CITEalias0 PAPERalias0.PAPERID …` |
| 预测模板有、正确模板无 | `WRITESalias0.AUTHORID , WRITES AS WRITESalias0 AND WRITESalias0.PAPERID = …` |

两条都是合法查询，差别在用了哪些表、加了什么分组——属于语义结构层面的混淆，仅靠改写问句措辞无法区分。

---

## C09

| 项目         | 内容                |
| ------------ | ------------------- |
| 类别         | 聚合分组（class 3） |
| 测试集序号   | 53                  |
| 8 次运行结果 | 8 / 8 次答错        |

**输入**

```text
How many Learning Algorithm papers has Luke S Zettlemoyer written ?
```

**期望输出**

```sql
SELECT DISTINCT COUNT( DISTINCT WRITESalias0.PAPERID ) FROM AUTHOR AS AUTHORalias0 , KEYPHRASE AS KEYPHRASEalias0 , PAPERKEYPHRASE AS PAPERKEYPHRASEalias0 , WRITES AS WRITESalias0 WHERE AUTHORalias0.AUTHORNAME = " Luke S Zettlemoyer " AND KEYPHRASEalias0.KEYPHRASENAME = " Learning Algorithm " AND PAPERKEYPHRASEalias0.KEYPHRASEID = KEYPHRASEalias0.KEYPHRASEID AND WRITESalias0.AUTHORID = AUTHORalias0.AUTHORID AND WRITESalias0.PAPERID = PAPERKEYPHRASEalias0.PAPERID ;
```

**当前实际输出**（8 次中有 4 次是这样）

```sql
SELECT DISTINCT COUNT( DISTINCT WRITESalias0.PAPERID ) FROM AUTHOR AS AUTHORalias0 , WRITES AS WRITESalias0 WHERE AUTHORalias0.AUTHORNAME = " Luke S Zettlemoyer " AND WRITESalias0.AUTHORID = AUTHORalias0.AUTHORID ;
```

**判定**：与期望输出不相等 → 错误。

**失败原因**

模板**选错**。正确模板确实在候选范围内，但模型挑中了另一条：

| 对比项                 | 内容                                                                                                   |
| ---------------------- | ------------------------------------------------------------------------------------------------------ |
| 正确模板有、预测模板缺 | `KEYPHRASE AS KEYPHRASEalias0 , PAPERKEYPHRASE PAPERKEYPHRASEalias0 KEYPHRASEalias0.KEYPHRASENAME = …` |

两条都是合法查询，差别在用了哪些表、加了什么分组——属于语义结构层面的混淆，仅靠改写问句措辞无法区分。

---

## C10

| 项目         | 内容                |
| ------------ | ------------------- |
| 类别         | 聚合分组（class 3） |
| 测试集序号   | 169                 |
| 8 次运行结果 | 8 / 8 次答错        |

**输入**

```text
How many articles were published in the Cell journal in 2015 ?
```

**期望输出**

```sql
SELECT DISTINCT COUNT( PAPERalias0.PAPERID ) FROM JOURNAL AS JOURNALalias0 , PAPER AS PAPERalias0 , PAPERKEYPHRASE AS PAPERKEYPHRASEalias0 WHERE JOURNALalias0.JOURNALNAME = " Cell " AND PAPERalias0.JOURNALID = JOURNALalias0.JOURNALID AND PAPERalias0.PAPERID = PAPERKEYPHRASEalias0.PAPERID AND PAPERalias0.YEAR = 2015 ;
```

**当前实际输出**（8 次中有 6 次是这样）

```sql
SELECT DISTINCT COUNT( PAPERalias0.PAPERID ) FROM PAPER AS PAPERalias0 , VENUE AS VENUEalias0 WHERE PAPERalias0.YEAR = 2015 AND VENUEalias0.VENUEID = PAPERalias0.VENUEID AND VENUEalias0.VENUENAME = " venuename0 " ;
```

**判定**：与期望输出不相等 → 错误。

**失败原因**

该题的金标准模板**不在训练集的 160 个候选模板中**。该基线只能从训练时见过的模板里挑选，因此无论训练多久、槽位标得多准，都**不可能**输出正确答案。属于模型结构的硬上限。

---
