/**
 * 画布 ViewState -> StructurePayload
 *
 * 这就是任务里「基座把画布转成结构化数据」那一步的前端实现
 * （Python 原型：data_analysis/scholar/to_structure.py，两者逐条对应）。
 *
 * 做两件事：
 *   1. 剥离渲染态：x / y / color / select / locked / points 全部丢弃
 *   2. 提取编排态：字段上的 output / agg / aggDistinct / filter / group / sort
 *      和边上的外键连接，变成后端能直接渲染的 sql 描述
 *
 * 注意：结构里**不允许出现具体取值**。值只以 slot 名出现，实际取值由
 * scholar_slots 模块单独提供（「值不属于结构编排」）。
 */

export interface StructurePayload {
  caseId: string;
  sql: {
    distinct: boolean;
    from: string[];
    select: any[];
    where: any[];
    groupBy: string[];
    orderBy: any[];
  };
}

/** detail.fields 的每一项可能是 { field: {...} }，也可能是裸字段 */
const unwrapField = (item: any) => {
  if (item && typeof item === 'object' && 'field' in item && Object.keys(item).length === 1) {
    return item.field;
  }
  return item;
};

/**
 * 查询级配置（如 distinct）。
 *
 * visual-core 的 getView() 只回传 {id, elements, links}，画布根上的字段会被丢掉，
 * 所以我们同时支持两种来源：
 *   ① 画布根 view.distinct（setView 的入参形态 / 预置数据）
 *   ② 节点 pendant.data.detail.query（getView() 之后仍能存活的形态）
 */
const queryConfig = (view: any): { distinct?: boolean } => {
  if (view && view.distinct !== undefined) return { distinct: !!view.distinct };
  for (const element of view?.elements ?? []) {
    const cfg = element?.pendant?.data?.detail?.query;
    if (cfg && Object.keys(cfg).length > 0) return cfg;
  }
  return {};
};

export const toStructure = (view: any): StructurePayload => {
  const sql: StructurePayload['sql'] = {
    distinct: !!queryConfig(view).distinct,
    from: [],
    select: [],
    where: [],
    groupBy: [],
    orderBy: [],
  };

  // 元素 id -> 表名（给 links 用）
  const idToTable: Record<string, string> = {};

  for (const element of view?.elements ?? []) {
    const detail = element?.pendant?.data?.detail;
    if (!detail) {
      throw new Error(`节点缺少 pendant.data.detail: ${element?.id}`);
    }

    const model = detail.model ?? {};
    const table: string = model.name;
    if (!table) {
      throw new Error(`节点缺少 model.name（表名）: ${element?.id}`);
    }
    idToTable[element.id] = table;
    sql.from.push(table);

    const fieldViews: any[] =
      detail.fields ?? (model.fields ?? []).map((f: any) => ({ field: f }));

    for (const fieldView of fieldViews) {
      const field = unwrapField(fieldView);
      const name = field?.name;
      if (!name) continue;
      const column = `${table}.${name}`;

      // ---- 普通输出列（先于聚合）----
      if (field.output) {
        sql.select.push({ field: column });
      }

      // ---- 聚合 ----
      if (field.agg) {
        const item: any = { func: field.agg, field: column };
        if (field.aggDistinct) item.distinct = true;
        sql.select.push(item);
      }

      // ---- 过滤（只带 slot 名）----
      if (field.filter) {
        const filt = field.filter;
        if (filt.value !== undefined && filt.slot === undefined) {
          throw new Error(
            `字段 ${column} 的 filter 里写了具体值：值不属于结构编排，请改成 {op, slot}`,
          );
        }
        sql.where.push({
          type: 'compare',
          field: column,
          op: filt.op,
          value: { kind: filt.kind ?? 'string', slot: filt.slot },
        });
      }

      // ---- 分组 ----
      if (field.group) {
        sql.groupBy.push(column);
      }

      // ---- 排序（支持按聚合结果排序）----
      if (field.sort) {
        const dir = field.sort.dir ?? 'ASC';
        if (field.sort.byAgg) {
          if (!field.agg) {
            throw new Error(`字段 ${column} 声明了 sort.byAgg 但没有 agg`);
          }
          const expr: any = { func: field.agg, field: column };
          if (field.aggDistinct) expr.distinct = true;
          sql.orderBy.push({ expr, dir });
        } else {
          sql.orderBy.push({ field: column, dir });
        }
      }
    }
  }

  // ---- 边 -> JOIN ----
  for (const link of view?.links ?? []) {
    const relation = link?.pendant?.data?.detail?.relation;
    if (!relation) {
      throw new Error(`关系缺少 pendant.data.detail.relation: ${link?.id}`);
    }
    const mainTable = idToTable[relation.modelMainId];
    const relatedTable = idToTable[relation.modelRelatedId];
    if (!mainTable || !relatedTable) {
      throw new Error(`关系 ${relation?.id} 指向了不存在的节点`);
    }

    const mainKeys: string[] = relation.modelMainKey ?? [];
    const relatedKeys: string[] = relation.modelRelatedKey ?? [];
    if (mainKeys.length !== relatedKeys.length) {
      throw new Error(`关系 ${relation?.id} 的主外键数量不一致`);
    }
    for (let i = 0; i < mainKeys.length; i += 1) {
      sql.where.push({
        type: 'join',
        left: `${mainTable}.${mainKeys[i]}`,
        right: `${relatedTable}.${relatedKeys[i]}`,
      });
    }
  }

  return { caseId: view?.id ?? '', sql };
};

/**
 * 发给后端的信封。
 *
 * structure 来自画布（人编排 / 未来 LLM 产出）
 * slots     来自槽位层（不属于编排）
 * 两者物理隔离，便于分层归因和分层评测。
 */
export const toRequestEnvelope = (view: any, slots: Record<string, string>) => ({
  structure: toStructure(view),
  slots: slots ?? {},
});
