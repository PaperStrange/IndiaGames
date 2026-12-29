import { PITCH_RULE, playRound, runPair } from './cats-rule.js';

// 用法: node table.js '<规则改动>' '<Act 的参数改动>' quick|full
const rule = { ...PITCH_RULE, ...JSON.parse(process.argv[2] ?? '{}') };
const act = { kind: 'move', far: true, carry: 2, robbery: 2, chase: 1, back: 0.5, hold: 50, ...JSON.parse(process.argv[3] ?? '{}') };
const full = process.argv[4] === 'full';
const percent = (count, rounds) => (100 * count / rounds).toFixed(1);
const cell = (total, rounds) => `${percent(total.a, rounds)} : ${percent(total.b, rounds)} (draw ${percent(total.draw, rounds)})`;
const withMode = (mode, interval) => ({ ...act, mode, interval });

const base = runPair(act, act, 200, rule);
const firsts = base.firsts.sort((a, b) => a - b);
console.log(`act v act ${cell(base, 200)}; N2 ${percent(base.early, 200)}%, ${(base.moments / 200).toFixed(1)} a round, first ${firsts[100].toFixed(1)} s; presses ${(base.pressesA / 200).toFixed(1)}, guards ${(base.guardsA / 200).toFixed(1)}; cats ${(base.livesA / 200).toFixed(1)}; free cats inside a yard ${(base.falseSeconds / 200).toFixed(1)} cat-seconds`);
const stand = runPair({ kind: 'stand' }, act, 200, rule);
console.log(`stand v act ${cell(stand, 200)}; presses ${(stand.pressesA / 200).toFixed(1)}, bring a cat ${(stand.gaveA / 200).toFixed(1)}, take from the rival ${(stand.tookA / 200).toFixed(1)}, guard ${(stand.guardsA / 200).toFixed(1)}; cats ${(stand.livesA / 200).toFixed(1)} : ${(stand.livesB / 200).toFixed(1)}`);

const versusAct = {};
for (const [name, plan] of [['never', withMode('never')], ['answer', withMode('answer')]]) versusAct[name] = { plan, total: runPair(plan, act, 200, rule) };
const waitName = versusAct.never.total.a > versusAct.answer.total.a ? 'never' : 'answer';
const wait = versusAct[waitName].plan;
for (const name of ['never', 'answer']) console.log(`wait ${name} v act ${cell(versusAct[name].total, 200)}`);
const behind = withMode('behind');
console.log(`behind v act ${cell(runPair(behind, act, 200, rule), 200)}`);
const clocks = [];
for (const interval of [...new Set([rule.callPauseSeconds, rule.emptyPauseSeconds, rule.earsSeconds, rule.followSeconds])]) {
  const planA = withMode('clockA', interval);
  const planB = withMode('clockB', interval);
  const totalA = runPair(planA, act, 200, rule);
  const totalB = runPair(planB, act, 200, rule);
  const changed = totalB.winners.filter((winner, round) => winner !== base.winners[round]).length;
  console.log(`clock ${interval}: a v act ${cell(totalA, 200)}; b v act ${cell(totalB, 200)}, b changes ${changed} rounds`);
  clocks.push([`clock ${interval} a`, planA], [`clock ${interval} b`, planB]);
}
let changedLead = 0;
let turned = 0;
for (let round = 0; round < 1000; round += 1) {
  const result = playRound([act, act], 20000 + round, rule);
  if (result.leaderAtTen === -1 || result.winner === result.leaderAtTen) continue;
  changedLead += 1;
  if (playRound([act, act], 20000 + round, rule, 1 - result.leaderAtTen).winner === result.leaderAtTen) turned += 1;
}
console.log(`E2 changed ${changedLead}, turned by a press ${turned} of 1000`);
if (full) {
  const rows = [['act', act], [`wait ${waitName}`, wait], ['behind', behind], ...clocks];
  for (const [name, plan] of rows) console.log(`${name}: v wait ${cell(runPair(plan, wait, 200, rule), 200)}; v behind ${cell(runPair(plan, behind, 200, rule), 200)}`);
  const all = [...rows, ['undo', { kind: 'undo' }], ['idle', { kind: 'idle' }]];
  let longest = 0;
  let pairs = 0;
  let decided = 0;
  for (let i = 0; i < all.length; i += 1) for (let j = i; j < all.length; j += 1) {
    const total = runPair(all[i][1], all[j][1], 100, rule, 40000);
    longest = Math.max(longest, total.longest);
    decided += total.a + total.b + total.draw;
    pairs += 1;
  }
  console.log(`E1 ${pairs} pairs, ${decided} rounds with a winner or a draw, longest ${longest.toFixed(2)} s`);
}
