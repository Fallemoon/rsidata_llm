import React from 'react';
import styles from './index.module.css';
import type { StandardModelEntitySingleItemProps } from './types';

/**
 * 组件布局: 标准模型实体单项
 *
 * 扩展：把字段上的【结构标注】渲染成徽章，让「结构编排」在画布上肉眼可见
 *   output: true               -> ● 输出
 *   filter: { op, slot }       -> ▽ op slot
 *   agg: 'COUNT'               -> ∑ COUNT
 *   group: true                -> # 分组
 *   sort: { dir }              -> ↕ dir
 * 标注来自 pendant.data.detail.fields[].field，平台原生没有这几个键，
 * 属于本项目扩展（见 data_analysis/scholar/CANVAS_DESIGN_C01.md）。
 */
const StandardModelEntitySingleItemComponent: React.FC<StandardModelEntitySingleItemProps> = (props) => {

  const field: any = props.fieldVisual.field;

  const badges: string[] = [];
  if (field?.output) badges.push('● 输出');
  if (field?.agg) badges.push(`∑ ${field.agg}${field.aggDistinct ? ' DISTINCT' : ''}`);
  if (field?.filter) badges.push(`▽ ${field.filter.op} ${field.filter.slot}`);
  if (field?.group) badges.push('# 分组');
  if (field?.sort) badges.push(`↕ ${field.sort.dir}`);

  return (
    <>
      <div
        className={styles.div}
        {...props.actions.eventsDiv}
      >
        <p
          className={styles.divP0}
        >
          <span>{props.fieldVisual.field.fieldTitle}</span>
          {badges.length > 0 && (
            <span
              style={{
                marginLeft: 6,
                padding: '0 4px',
                borderRadius: 4,
                fontSize: 10,
                lineHeight: '14px',
                color: '#1677ff',
                background: 'rgba(22, 119, 255, 0.12)',
                whiteSpace: 'nowrap',
              }}
            >
              {badges.join('  ')}
            </span>
          )}
        </p>
      </div>
    </>
  );
};

export default StandardModelEntitySingleItemComponent;
