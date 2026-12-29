// 写出 week-model.mjs 的完整表格，由人启动：node tests/measure-week.mjs [夜数] [星期数]
import { NIGHTS } from '../src/nights.js';
import { averageIncome, averageWeek, PLANS } from './week-model.mjs';

const nightCount = Number(process.argv[2] ?? 200);
const weekCount = Number(process.argv[3] ?? 100);
const startedAt = performance.now();
const percent = (share) => `${Math.round(share * 100)}%`;

console.log(`| Night, no tools, ${nightCount} nights a cell | Practised, wild / sealed | Lead | Newcomer, wild / sealed | Lead |\n|---|---|---|---|---|`);
for (const { id } of NIGHTS) {
  const cells = ['practised', 'newcomer'].flatMap((hand) => {
    const [wild, sealed] = ['wild', 'sealed'].map((sign) => averageIncome({ hand, nightId: id, sign }, nightCount));
    const lead = Math.max(wild, sealed) / Math.min(wild, sealed) - 1;
    return [`${wild.toFixed(0)} / ${sealed.toFixed(0)}`, `${wild > sealed ? 'wild' : 'sealed'} ${percent(lead)}`];
  });
  console.log(`| ${id} | ${cells.join(' | ')} |`);
}

console.log(`\n| The week, no tools, ${weekCount} weeks a cell | Practised, coins (open) | Newcomer, coins (open) |\n|---|---|---|`);
for (const plan of Object.keys(PLANS)) {
  const cells = ['practised', 'newcomer'].map((hand) => {
    const { coins, openShare } = averageWeek({ plan, hand }, weekCount);
    return `${coins.toFixed(0)} (${percent(openShare)})`;
  });
  console.log(`| ${plan} | ${cells.join(' | ')} |`);
}
const GIFT_PAIRS = [
  ['vine', 'street-lamp'],
  ['cutting-hand', 'dark-street'],
  ['cutting-hand', 'street-lamp'],
  ['vine', 'dark-street'],
];
console.log('\n| Night 7 with two gifts, no tools | Practised, wild / sealed | Newcomer, wild / sealed |\n|---|---|---|');
for (const gifts of GIFT_PAIRS) {
  const cells = ['practised', 'newcomer'].map((hand) =>
    ['wild', 'sealed'].map((sign) => averageIncome({ hand, nightId: 'lights-out', sign, gifts }, nightCount).toFixed(0)).join(' / '),
  );
  console.log(`| ${gifts.join(' and ')} | ${cells.join(' | ')} |`);
}

console.log('\n| Wild sign while the swarm flies | Turns away | Cuts on |\n|---|---|---|');
for (const nightId of ['opening', 'moth-week', 'weak-power', 'swarm-night', 'lights-out']) {
  const cells = [true, false].map((dodgesMoths) => averageIncome({ nightId, sign: 'wild', options: { dodgesMoths } }, nightCount).toFixed(0));
  console.log(`| ${nightId} | ${cells.join(' | ')} |`);
}

const FIRST_TOOLS = [[], ['maker'], ['second-blade'], ['basket']];
const BUYERS = [
  { plan: 'always wild', hand: 'practised' },
  { plan: 'reads both lines and the own shop', hand: 'practised' },
  { plan: 'reads both lines and the own shop', hand: 'newcomer' },
];
console.log(`\n| One tool in the week, coins (open) | ${FIRST_TOOLS.map((tools) => tools[0] ?? 'none').join(' | ')} |\n|---|---|---|---|---|`);
for (const { plan, hand } of BUYERS) {
  const cells = FIRST_TOOLS.map((tools) => {
    const { coins, openShare } = averageWeek({ plan, hand, tools }, weekCount);
    return `${coins.toFixed(0)} (${percent(openShare)})`;
  });
  console.log(`| ${hand}, ${plan} | ${cells.join(' | ')} |`);
}
console.log(`\n${((performance.now() - startedAt) / 1000).toFixed(1)} s`);
