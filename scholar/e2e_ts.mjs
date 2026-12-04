/**
 * 端到端验证（走真实前端代码）。
 *
 * 直接 import 平台里的 structure.ts，用它把 canvas/*.json 转成请求体，
 * 再 POST 给后端，最后与 gold 逐字符比对。
 *
 * 这样验证的是**前端实际会发出去的东西**，而不是 Python 仿制品。
 *
 * 用法： node e2e_ts.mjs [C01 C02 ...]
 */
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';

const HERE = dirname(fileURLToPath(import.meta.url));
const PLATFORM = 'D:/program_develop/rsidata/rsi-data-platform';
const { toRequestEnvelope } = await import(
  'file:///' + PLATFORM + '/src/xpages/Login/handler/handler/structure.ts'
);

const URL_FLOW = 'http://localhost:3000/dataTesting-core/api/engine/flow';
const FLOW_ID = '@com.horsecoder.common.whuTalent.skillTesting.core/FLOW_RUN';

const readJson = (p) => JSON.parse(readFileSync(p, 'utf8'));

function goldOf(caseId) {
  const md = readFileSync(join(HERE, '..', 'scholar_failure_cases.md'), 'utf8');
  const re = new RegExp('^## ' + caseId + '\\s*$[\\s\\S]*?\\*\\*期望输出\\*\\*\\s*```sql\\s*\\n([\\s\\S]*?)\\n```', 'm');
  const m = md.match(re);
  if (!m) throw new Error('gold not found: ' + caseId);
  // 文档是 CRLF，capture 会带上 \r；gold 本身不含行尾
  return m[1].replace(/\r+$/, '');
}

async function runCase(caseId) {
  const canvas = readJson(join(HERE, 'canvas', caseId + '.json'));
  const slots = readJson(join(HERE, 'slots', caseId + '.json')).slots;

  // ★ 模拟 visual-core 的 getView()：它只回传 {id, elements, links}
  //    （实现见 dist/index.js: Eo = e => ({id, elements: map(x=>x.state), links: ...})）
  //    这样测的就是浏览器里真正拿到的东西，而不是 setView 的入参形态。
  const view = { id: canvas.id, elements: canvas.elements, links: canvas.links };

  // ★ 这里用的就是平台里的真实函数
  const envelope = toRequestEnvelope(view, slots);

  const body = {
    flowId: FLOW_ID,
    params: { structure: JSON.stringify(envelope) },
  };
  const resp = await fetch(URL_FLOW, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json; charset=utf-8' },
    body: JSON.stringify(body),
  });
  const json = await resp.json();
  const got = json?.data?.value?.result ?? '';
  const gold = goldOf(caseId);
  return { ok: got === gold, got, gold };
}

const args = process.argv.slice(2);
const cases = args.length
  ? args.map((s) => s.toUpperCase())
  : ['C01', 'C02', 'C03', 'C04', 'C05', 'C06', 'C07', 'C08', 'C09', 'C10'];

console.log('='.repeat(78));
console.log(' 端到端验证（前端 structure.ts -> 后端 -> SQL）');
console.log('='.repeat(78));
console.log();

let pass = 0;
for (const c of cases) {
  try {
    const { ok, got, gold } = await runCase(c);
    if (ok) {
      pass += 1;
      console.log(`  ${c}  [PASS]  ${got.length} 字符  ${got.slice(0, 88)}...`);
    } else {
      console.log(`  ${c}  [FAIL]  got=${got.length} gold=${gold.length}`);
      let i = 0;
      while (i < Math.min(got.length, gold.length) && got[i] === gold[i]) i += 1;
      console.log(`       首个差异 @ ${i}`);
      console.log(`       gold: ${JSON.stringify(gold.slice(Math.max(0, i - 20), i + 20))}`);
      console.log(`       got : ${JSON.stringify(got.slice(Math.max(0, i - 20), i + 20))}`);
    }
  } catch (e) {
    console.log(`  ${c}  [ERR] ${e.message}`);
  }
  console.log();
}

console.log('-'.repeat(78));
console.log(` 结果: ${pass}/${cases.length} 通过`);
console.log('-'.repeat(78));
process.exit(pass === cases.length ? 0 : 1);
