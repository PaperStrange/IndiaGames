import { RULE, playCell, playRound } from './rule.mjs';
import { PLANS } from './plans.mjs';

// 用法：node measure.mjs act=<plan 名> [规则名=数值 ...]
const settings = process.argv.slice(2);
const rule = { ...RULE };
let actName = 'ahead+keep';
for (const setting of settings) {
  const [name, value] = setting.split('=');
  if (name === 'act') {
    if (!(value in PLANS)) throw new Error(`Unknown plan: ${value}`);
    actName = value;
  } else if (name in rule) rule[name] = Number(value);
  else throw new Error(`Unknown rule value: ${name}`);
}
const act = PLANS[actName];
const one = (value) => (value === undefined ? 'none' : value.toFixed(1));
const show = (label, cell) => console.log(`${label}: ${one(cell.row)} : ${one(cell.column)} (draw ${one(cell.draw)}) | moment by 15 s ${one(cell.early)}%, ${one(cell.moments)} a round, first ${one(cell.first)} s | key rests ${one(cell.idle)} s | slices ${one(cell.slices[0])} : ${one(cell.slices[1])}`);
const table = {
  Act: act,
  'Wait never': { ...act, press: 'never' },
  'Wait 0.3 s after a press': { ...act, press: 'afterPress' },
  'Wait 0.3 s after a puff': { ...act, press: 'afterPuff' },
  'Stay behind': { ...act, behind: true },
};
const names = Object.keys(table);

console.log(`changed values: ${settings.join(' ') || 'none'}; Act is ${actName}; 200 rounds a cell; row : column`);
for (const row of names) for (const column of names) show(`Q5 ${row} / ${column}`, playCell(rule, table[row], table[column]));
for (const interval of [0.5, 0.6, 1, 1.2, 2.5, 10]) {
  show(`CLOCK ${interval} s a / Act`, playCell(rule, { ...act, press: 'clockA', interval }, act));
  show(`CLOCK ${interval} s b / Act`, playCell(rule, { ...act, press: 'clockB', interval }, act));
}
show('MASH 7.5 / Act', playCell(rule, { ...act, press: 'mash' }, act));
for (const breath of [0.2, 0.4, 0.6, 0.8, 1]) show(`PREPARE ${breath} / Act`, playCell(rule, { ...act, breath, exact: true, eager: false }, act));
show('PREPARE full / at once', playCell(rule, { ...act, breath: 1 }, { ...act, breath: 0.02, ahead: false, eager: false }));
for (const name of Object.keys(PLANS)) show(`ODD ${name} / Act`, playCell(rule, PLANS[name], act));

let turned = 0;
let changed = 0;
for (let index = 0; index < 1000; index += 1) {
  const seed = 500009 + index * 104729;
  const result = playRound(rule, [act, act], seed);
  if (result.leaderAtTen === -1 || result.winner === result.leaderAtTen) continue;
  changed += 1;
  if (playRound(rule, [act, act], seed, 1 - result.leaderAtTen).winner === result.leaderAtTen) turned += 1;
}
console.log(`E2: leader at second 65 does not win in ${changed} of 1000, turned by a press ${turned} of 1000`);
let longest = 0;
for (const row of names) for (const column of names) longest = Math.max(longest, playCell(rule, table[row], table[column], 100).longest);
console.log(`E1: longest round ${longest} s, every pair of the plans, 100 rounds each`);
