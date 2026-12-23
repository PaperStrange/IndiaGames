// Pitch B：走路途中按固定间隔扑出去的打法。用法：node try-lunge.mjs <seeds>
import { compare } from './common.mjs';
import { playRound, RULE } from './laundry.mjs';

const seeds = Number(process.argv[2]);
RULE.hop.distance = Number(process.argv[3] ?? RULE.hop.distance);
console.log(`lunge distance ${RULE.hop.distance}`);
const pairs = [];
for (const lunge of [0.3, 0.6, 1.2]) pairs.push([`lunge every ${lunge} s`, { lunge }, 'act', {}]);
const best = { lunge: 1.2, catchWithin: 400 };
pairs.push(['best', best, 'best', best]);
pairs.push(['best, behind', { ...best, lastCycles: 1, margin: 0 }, 'best', best]);
pairs.push(['wait', 'wait', 'best', best]);
const chaser = { catchWithin: 400 };
const chaserBehind = { ...chaser, lastCycles: 1, margin: 0 };
pairs.push(['act', chaser, 'act', chaser], ['act', chaser, 'wait', 'wait'], ['act', chaser, 'behind', chaserBehind]);
pairs.push(['wait', 'wait', 'act', chaser], ['wait', 'wait', 'behind', chaserBehind]);
pairs.push(['behind', chaserBehind, 'act', chaser], ['behind', chaserBehind, 'wait', 'wait'], ['behind', chaserBehind, 'behind', chaserBehind]);
pairs.push(['lunge every 1.2 s', best, 'act chasing', chaser], ['mash', 'mash', 'act', chaser], ['far strip', { ...chaser, row: 3 }, 'act', chaser]);
for (const [rowName, row, columnName, column] of pairs) {
  const result = compare(playRound, row, column, seeds);
  console.log(`${rowName} vs ${columnName}: ${((100 * result.rowWins) / seeds).toFixed(1)} : ${((100 * result.columnWins) / seeds).toFixed(1)} | ${result.rowScore.toFixed(0)} : ${result.columnScore.toFixed(0)} | hops ${result.rowStats.hops.toFixed(1)}, taken ${result.rowStats.taken.toFixed(1)}, caught ${result.rowStats.caught.toFixed(1)}`);
}
