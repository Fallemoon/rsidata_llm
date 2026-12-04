/**
 * 复刻「运行」按钮的完整逻辑，用 Node 直接跑一遍。
 *
 * 和 index.tsx 里 handleRunAll 做的事完全一样：
 *   for 每个案例: toRequestEnvelope(数据模型画布, 槽位) -> POST 后端 -> 与 gold 比对
 *
 * 区别只是没有 React（不点按钮，直接调用）。所以这条测试通过 == 按钮能跑通。
 *
 * 用法： node e2e_runall.mjs
 */
import { fileURLToPath } from 'node:url';
import { dirname } from 'node:path';

const HERE = dirname(fileURLToPath(import.meta.url));
const PLATFORM = 'D:/program_develop/rsidata/rsi-data-platform';
const TEST_DIR = PLATFORM + '/src/xpages/Login';

const { toRequestEnvelope } = await import(
  'file:///' + TEST_DIR + '/handler/handler/structure.ts'
);
const { scholarRunOrder, scholarCanvases, scholarSlots, scholarGold } = await import(
  'file:///' + TEST_DIR + '/test/scholar_runs.ts'
);

const URL_FLOW = 'http://localhost:3000/dataTesting-core/api/engine/flow';
const FLOW_ID = '@com.horsecoder.common.whuTalent.skillTesting.core/FLOW_RUN';

console.log('='.repeat(78));
console.log(' 复刻「运行」按钮：10 个案例全部走真实链路');
console.log(' 画布 -> toStructure -> POST 后端 -> SQL -> 与 gold 比对');
console.log('='.repeat(78));
console.log();

const lines = [];
let pass = 0;

for (const cid of scholarRunOrder) {
  try {
    const envelope = toRequestEnvelope(scholarCanvases[cid], scholarSlots[cid] ?? {});
    const resp = await fetch(URL_FLOW, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json; charset=utf-8' },
      body: JSON.stringify({ flowId: FLOW_ID, params: { structure: JSON.stringify(envelope) } }),
    });
    const json = await resp.json();
    const sql = String(json?.data?.value?.result ?? '');
    const ok = sql === (scholarGold[cid] ?? '');
    if (ok) pass += 1;
    const brief = sql.length > 60 ? sql.slice(0, 60) + '…' : sql;
    lines.push(`${ok ? '[PASS]' : '[FAIL]'} ${cid}  ${String(sql.length).padStart(3)}字  ${brief}`);
  } catch (e) {
    lines.push(`[ERR ] ${cid}  ${e.message}`);
  }
}

for (const l of lines) console.log('  ' + l);
console.log();
console.log('-'.repeat(78));
console.log(` ${pass}/${scholarRunOrder.length} 通过（与 gold 逐字符相等）`);
console.log('-'.repeat(78));

process.exit(pass === scholarRunOrder.length ? 0 : 1);
