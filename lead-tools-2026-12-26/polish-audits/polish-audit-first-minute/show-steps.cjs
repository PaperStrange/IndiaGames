// 从 out-<game-id>/steps.json 里按名称挑出步骤并输出指定字段
// 用法：node show-steps.cjs <game-id> <步骤名称的正则> [字段,字段,...] [每个字段最多输出的字符数]
const fs = require('fs');
const path = require('path');
const { OUT_ROOT } = require('./audit-lib.cjs');

const [gameId, pattern, fieldList, maxChars = '2000'] = process.argv.slice(2);
const steps = JSON.parse(fs.readFileSync(path.join(OUT_ROOT, `out-${gameId}`, 'steps.json'), 'utf8'));
const fields = fieldList ? fieldList.split(',') : null;
for (const step of steps.filter((s) => new RegExp(pattern).test(s.step))) {
  const shown = fields ? Object.fromEntries(fields.filter((f) => f in step).map((f) => [f, step[f]])) : step;
  const lines = Object.entries(shown).filter(([k]) => k !== 'step').map(([k, v]) => `  ${k}: ${(typeof v === 'string' ? v : JSON.stringify(v)).slice(0, Number(maxChars))}`);
  console.log(`${step.step}\n${lines.join('\n')}`);
}
