import { RULE, playCell } from './rule.mjs';
import { PLANS } from './plans.mjs';

// 量 By the clock 的每一行对 Act、Wait、Stay behind 的胜率，规则含 darkFeeSeconds=4
const rule = { ...RULE, darkFeeSeconds: 4 };
const act = PLANS['eager loose'];
const columns = { Act: act, Wait: { ...act, press: 'afterPress' }, 'Stay behind': { ...act, behind: true } };
for (const interval of [0.5, 0.6, 1, 1.2, 2.5, 4, 10]) {
  for (const press of ['clockA', 'clockB']) {
    const cells = Object.entries(columns).map(([name, column]) => {
      const cell = playCell(rule, { ...act, press, interval }, column);
      return `${name} ${cell.row.toFixed(1)} to ${cell.column.toFixed(1)}`;
    });
    console.log(`${press} ${interval} s | ${cells.join(' | ')}`);
  }
}
