import { PITCH_RULES, duel } from './tub.mjs';

// 用法：node tournament.mjs '<rules JSON>' '[高度]'，各种 "Act" 互相比赛，找出最强的一种
const rules = { ...PITCH_RULES, ...JSON.parse(process.argv[2]) };
const heights = JSON.parse(process.argv[3]);
const plans = [];
for (const height of heights) {
  for (const wallDistance of [undefined, 180, 250, 320]) {
    for (const ahead of [0.5, 0.7]) plans.push({ kind: 'act', height, wallDistance, ahead, extra: 0 });
  }
}
plans.push({ kind: 'act', height: 1 }, { kind: 'hold' });
const standings = plans.map((plan) => ({ plan, sum: 0, worst: 100 }));
for (let first = 0; first < plans.length; first += 1) {
  for (let second = first + 1; second < plans.length; second += 1) {
    const { win, loss } = duel(rules, plans[first], plans[second], 80);
    standings[first].sum += win - loss;
    standings[second].sum += loss - win;
    standings[first].worst = Math.min(standings[first].worst, win - loss);
    standings[second].worst = Math.min(standings[second].worst, loss - win);
  }
}
standings.sort((a, b) => b.sum - a.sum);
console.log(process.argv[2]);
for (const { plan, sum, worst } of standings.slice(0, 9)) console.log(`${JSON.stringify(plan)} mean lead ${(sum / (plans.length - 1)).toFixed(1)} worst lead ${worst.toFixed(1)}`);
for (const { plan, sum, worst } of standings.filter((entry) => entry.plan.kind === 'hold' || entry.plan.extra === undefined)) console.log(`${JSON.stringify(plan)} mean lead ${(sum / (plans.length - 1)).toFixed(1)} worst lead ${worst.toFixed(1)}`);
