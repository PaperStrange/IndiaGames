import { RULE, playCell } from './rule.mjs';
import { PLANS } from './plans.mjs';

// 黑暗的领先者、另外的 eager loose 变化，以及 spark 距离的另一种读法
const act = PLANS['eager loose'];
const variants = {
  'dark leader keeps dark': { ...act, ownDark: 'keep' },
  'steps back from big cheeks': { ...act, dodge: true },
  'pushes the dark rival off': { ...act, onDark: 'stall' },
  'pushes off and keeps dark': { ...act, onDark: 'stall', ownDark: 'keep' },
  'lets the dark rival take a light': { ...act, onDark: 'accept' },
  'dark player blows': { ...act, ownDark: 'spite' },
};
for (const changes of [{}, { darkFeeSeconds: 4 }, { darkFeeSeconds: 3 }, { sparkPush: 65 }, { darkBreathSlows: 1 }]) {
  const rule = { ...RULE, ...changes };
  console.log(`changed values: ${JSON.stringify(changes)}`);
  for (const [name, plan] of [['Act', act], ...Object.entries(variants)]) {
    const cell = playCell(rule, plan, act);
    console.log(`${name} / Act: ${cell.row.toFixed(1)} : ${cell.column.toFixed(1)}, moments ${cell.moments.toFixed(1)}, slices ${cell.slices.map((value) => value.toFixed(1)).join(' : ')}`);
  }
}
