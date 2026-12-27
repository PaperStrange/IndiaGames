import { RULE, playCell } from './rule.mjs';
import { PLANS } from './plans.mjs';

// 用法：node duel.mjs <rounds> [规则名=数值 ...]；每个 plan 对每个 plan，读出最差结果最好的一个
const [rounds, ...settings] = process.argv.slice(2);
const rule = { ...RULE };
for (const setting of settings) {
  const [name, value] = setting.split('=');
  if (!(name in rule)) throw new Error(`Unknown rule value: ${name}`);
  rule[name] = Number(value);
}
const names = Object.keys(PLANS);
const margin = names.map(() => names.map(() => 0));
names.forEach((row, i) => names.forEach((column, j) => {
  if (j <= i) return;
  const cell = playCell(rule, PLANS[row], PLANS[column], Number(rounds));
  margin[i][j] = cell.row - cell.column;
  margin[j][i] = -margin[i][j];
}));
console.log(`changed values: ${settings.join(' ') || 'none'}; rounds ${rounds}; lead of the row in points, columns in the same order`);
names.forEach((row, i) => console.log(`${row}: ${margin[i].map((value) => value.toFixed(0)).join(' ')} | worst ${Math.min(...margin[i]).toFixed(0)}`));
