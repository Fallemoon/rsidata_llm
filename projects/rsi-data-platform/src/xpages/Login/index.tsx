import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Button } from 'antd';
import type { LoginProps } from './types';

import VisualDiagram, {
  VisualCanvasConfig,
  VisualElementConfig,
  VisualLinkConfig,
  VisualToolbarConfig,
} from '@horsecoder/visual-core';
import StandardModelEntityWrapper from '@/components/StandardModelEntity/wrapper';
import StandardModelLinkWrapper from '@/components/StandardModelLink/wrapper';
import { refreshCanvasLocked, setView } from './handler/handler/diagramHandler';
import { toRequestEnvelope } from './handler/handler/structure';

import { flowRun } from '@/src/flows/com.horsecoder.common.whuTalent.skillTesting.core/Run';
import { scholarAllArch } from './test/scholar_all';
import { scholarRunOrder, scholarCanvases, scholarSlots, scholarGold } from './test/scholar_runs';


/**
 * 组件布局: 登录
 *
 * 画布上只有一张图：C01~C10 的【方法架构图】
 *   节点 = 流程步骤，连线 = 数据流
 *   ① 问句 ──► ② 结构决定 ──► list / count / group ──┐
 *          └─► ③ 槽位抽取 ──────────────────────────┤
 *                                                    ▼
 *                                          ④ 确定性渲染器 ──► ⑤ SQL
 *
 * 「运行」按钮不针对某一张图，而是**把这条流水线在 10 个案例上各跑一遍**：
 *   每个案例：数据模型画布 -> toStructure() -> 后端 ScholarSqlRenderer -> SQL
 *   然后与 gold 逐字符比对，汇总出 10/10。
 *
 * 之所以能这么做：架构图画的是 10 个案例共用的流水线，
 * 而每个案例的"数据模型画布"（节点=表）才是可执行的输入。
 */
const LoginPage: React.FC<LoginProps> = () => {

  const diagramRef = useRef<any>(null);

  const [running, setRunning] = useState(false);
  const [lines, setLines] = useState<string[]>([]);
  const [summary, setSummary] = useState('');

  // 工具栏留空：这张图只读
  const toolbarConfig: VisualToolbarConfig = useMemo(() => [], []);

  // 节点尺寸只能靠 elementConfig 的 minSize 决定（visual-core 不读数据里的 detail.size）
  const elementConfig: VisualElementConfig = useMemo(
    () => ({
      components: {
        archA: {
          component: StandardModelEntityWrapper,
          minSize: { width: 300, height: 200 },
        },
        archL: {
          component: StandardModelEntityWrapper,
          minSize: { width: 300, height: 320 },
        },
        archS: {
          component: StandardModelEntityWrapper,
          minSize: { width: 300, height: 150 },
        },
      },
    }),
    [],
  );

  const linkConfig: VisualLinkConfig = useMemo(
    () => ({
      components: {
        relation: {
          component: StandardModelLinkWrapper,
          hasArrow: true,
          showName: true,
        },
      },
    }),
    [],
  );

  const canvasConfig: VisualCanvasConfig = useMemo(
    () => ({
      toolbarConfig,
      elementConfig,
      linkConfig,
      globalConfig: { gridSize: 25 },
    }),
    [toolbarConfig, elementConfig, linkConfig],
  );

  useEffect(() => {
    if (diagramRef.current) {
      refreshCanvasLocked(diagramRef, false);
      setView(diagramRef, scholarAllArch);
    }
  }, []);

  /**
   * 一次跑完全部案例。
   *
   * 注意：这里用的是每个案例的**数据模型画布**（scholarCanvases，节点=表），
   * 不是画布上正在显示的架构图 —— 架构图只是"这条流水线长什么样"的说明书。
   */
  const handleRunAll = async () => {
    if (running) return;
    setRunning(true);
    setSummary('运行中…');
    setLines([]);

    const out: string[] = [];
    let pass = 0;

    for (const cid of scholarRunOrder) {
      try {
        const envelope = toRequestEnvelope(scholarCanvases[cid], scholarSlots[cid] ?? {});
        const resp: any = await flowRun({ structure: JSON.stringify(envelope) });
        const sql = String(
          resp?.data?.value?.result ??
          resp?.data?.result ??
          resp?.value?.result ??
          JSON.stringify(resp),
        );
        const ok = sql === (scholarGold[cid] ?? '');
        if (ok) pass += 1;
        const brief = sql.length > 66 ? `${sql.slice(0, 66)}…` : sql;
        out.push(`${ok ? '[PASS]' : '[FAIL]'} ${cid}  ${String(sql.length).padStart(3)}字  ${brief}`);
      } catch (e: any) {
        out.push(`[ERR ] ${cid}  ${e?.message ?? String(e)}`);
      }
      setLines([...out]);
    }

    setSummary(`${pass}/${scholarRunOrder.length} 通过（与 gold 逐字符相等）`);
    setRunning(false);
  };

  return (
    <>
      <Button
        type="primary"
        loading={running}
        onClick={handleRunAll}
        style={{ position: 'fixed', top: 12, right: 16, zIndex: 9999 }}
      >
        {running ? '运行中' : '运行'}
      </Button>

      <VisualDiagram
        ref={diagramRef}
        canvasConfig={canvasConfig}
      />

      {lines.length > 0 && (
        <div
          style={{
            position: 'fixed',
            left: 8,
            bottom: 8,
            width: 'min(760px, 66vw)',
            maxHeight: '40vh',
            overflow: 'auto',
            padding: '8px 10px',
            background: '#fff',
            border: `1px solid ${summary.startsWith('10/') ? '#b7eb8f' : '#ffd591'}`,
            borderRadius: 6,
            boxShadow: '0 2px 8px rgba(0,0,0,0.12)',
            fontFamily: 'Consolas, Monaco, monospace',
            fontSize: 11,
            lineHeight: 1.6,
            zIndex: 9999,
          }}
        >
          <div style={{ fontSize: 11, color: '#333', marginBottom: 6, fontWeight: 600 }}>
            {summary}
            <span
              onClick={() => { setLines([]); setSummary(''); }}
              style={{ float: 'right', cursor: 'pointer', color: '#999', fontWeight: 400 }}
            >
              关闭
            </span>
          </div>
          {lines.map((line, i) => (
            <div
              key={i}
              style={{
                color: line.startsWith('[PASS]') ? '#389e0d' : line.startsWith('[FAIL]') ? '#cf1322' : '#d46b08',
                whiteSpace: 'pre-wrap',
                wordBreak: 'break-all',
              }}
            >
              {line}
            </div>
          ))}
        </div>
      )}
    </>
  );
};

export default LoginPage;
