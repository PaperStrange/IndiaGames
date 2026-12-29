import { DEFAULT_RULE, playRound } from './rule.js';

// 用法：node run.js <find|all> [act=<name>] [rule 的键=值 ...]
const [mode, ...pairs] = process.argv.slice(2);
const given = Object.fromEntries(pairs.map((pair) => pair.split('=')));
const actName = given.act ?? 'ahead';
const rule = { ...DEFAULT_RULE };
for (const [key, value] of Object.entries(given)) if (!['act', 'against', 'pairs', 'clock', 'rounds'].includes(key)) rule[key] = Number(value);
const plan = (kind, more = {}) => ({ kind, act: actName, ...more });
const percent = (count, rounds) => ((100 * count) / rounds).toFixed(1);

function cell(planA, planB, rounds = 200) {
  const out = { a: 0, b: 0, draw: 0, results: [] };
  for (let i = 0; i < rounds; i += 1) {
    const swapped = i % 2;
    const result = playRound(swapped ? [planB, planA] : [planA, planB], 7000 + i, rule);
    if (result.winner < 0) out.draw += 1; else if (result.winner === swapped) out.a += 1; else out.b += 1;
    out.results.push({ ...result, me: result.players[swapped], other: result.players[1 - swapped] });
  }
  return { ...out, text: `${percent(out.a, rounds)} to ${percent(out.b, rounds)}, draw ${percent(out.draw, rounds)}` };
}
const mean = (cellOut, pick) => (cellOut.results.reduce((sum, r) => sum + pick(r), 0) / cellOut.results.length).toFixed(1);

console.log(`rule ${JSON.stringify(rule)}`);
if (mode === 'pair') {
  // 一个格子：Act 对 against
  const out = cell(plan('act'), given.clock ? plan('clockB', { every: Number(given.clock) }) : { kind: 'act', act: given.against ?? actName }, Number(given.rounds ?? 200));
  const last = out.results.filter((r) => r.leaderAtTen >= 0 && r.winner !== r.leaderAtTen).length;
  console.log(`${actName} v ${given.against ?? actName}: ${out.text}; throws ${mean(out, (r) => r.throws.length)}, warm ${mean(out, (r) => r.me.warm)} / ${mean(out, (r) => r.other.warm)}, lead changed late ${last} of ${out.results.length}`);
} else if (mode === 'find') {
  const names = ['designer', 'ahead', 'aheadEvade', 'aheadEarly', 'aheadEarlyEvade'];
  for (let i = 0; i < names.length; i += 1) {
    for (let j = i; j < names.length; j += 1) {
      const out = cell({ kind: 'act', act: names[i] }, { kind: 'act', act: names[j] });
      const early = out.results.filter((r) => r.holes.length > 0 && r.holes[0] <= 15).length;
      console.log(`${names[i]} v ${names[j]}: ${out.text} | hole by 15 s ${percent(early, 200)}, throws ${mean(out, (r) => r.throws.length)}, warm ${mean(out, (r) => r.me.warm)} / ${mean(out, (r) => r.other.warm)}`);
    }
  }
} else {
  const act = plan('act');
  const both = cell(act, act);
  const early = both.results.filter((r) => r.holes.length > 0 && r.holes[0] <= 15).length;
  const firsts = both.results.map((r) => r.holes[0] ?? 99).sort((x, y) => x - y);
  console.log(`Act ${actName} v Act: ${both.text}`);
  console.log(`N2 hole by 15 s ${percent(early, 200)}, per round ${mean(both, (r) => r.holes.length)}, middle first ${firsts[100].toFixed(1)}, throws ${mean(both, (r) => r.throws.length)}, warm ${mean(both, (r) => r.me.warm)}`);
  const never = cell(act, plan('never'));
  const answer = cell(act, plan('answer'));
  console.log(`Act v never: ${never.text}; Act v answer: ${answer.text}`);
  const waitKind = answer.b > never.b ? 'answer' : 'never';
  const wait = plan(waitKind);
  const behind = plan('behind');
  const waits = cell(wait, wait);
  console.log(`Wait is ${waitKind}; Wait v Wait ${waits.text}; Act v behind ${cell(act, behind).text}; Wait v behind ${cell(wait, behind).text}; behind v behind ${cell(behind, behind).text}`);
  const clocks = [];
  for (const every of [0.14, 0.15, 0.2, 0.35, 0.38, 0.5, 0.6, 0.7, 1.2, 1.5, 2.2]) {
    if (every >= 0.75 || !clocks.fullHold) clocks.fullHold = cell(plan('clockA', { every: 0.75, held: 0.72 }), act);
    const full = clocks.fullHold;
    const short = cell(plan('clockA', { every, held: 0.72 }), act);
    const a = every < 0.75 && short.a < full.a ? { ...full, name: 'a, next press when the full hold is over', p: plan('clockA', { every: 0.75, held: 0.72 }) } : { ...short, name: 'a', p: plan('clockA', { every, held: 0.72 }) };
    const pb = plan('clockB', { every });
    const b = cell(pb, act);
    const extra = mean(b, (r) => r.me.presses.extra);
    const top = b.a > a.a ? { ...b, name: 'b', p: pb } : a;
    clocks.push(top.p);
    console.log(`clock ${every}: a ${a.text} (${a.name}); b ${b.text}, extra presses ${extra}; stronger ${top.name}: v Act ${top.a / 2}`);
  }
  for (const name of ['quick', 'charge40', 'charge80', 'designer', 'aheadEvade', 'aheadEarly', 'aheadEarlyEvade', 'patient', 'morePatient']) console.log(`odd ${name} v Act: ${cell({ kind: 'act', act: name }, act).text}`);
  for (const kind of ['newcomer', 'newcomerHold']) {
    const out = cell(plan(kind), act);
    const n = (key) => mean(out, (r) => r.me.presses[key]);
    console.log(`${kind} v Act: ${out.text} | per round: dashes ${n('dash')}, enters ${n('enter')}, hits on Act ${n('hit')}, digs ${n('dig')}, ignored ${n('ignored')}, warm ${mean(out, (r) => r.me.warm)} v ${mean(out, (r) => r.other.warm)}; rounds with an entry ${out.results.filter((r) => r.me.presses.enter > 0).length}, with a hit ${out.results.filter((r) => r.me.presses.hit > 0).length} of 200`);
  }
  const mash = cell(plan('mash'), act);
  const q6 = (name, out) => console.log(`Q6 ${name}: mean ${mean(out, (r) => r.me.dead)} s, worst ${Math.max(...out.results.map((r) => r.me.dead)).toFixed(1)} s of ${rule.round}, longest stretch ${Math.max(...out.results.map((r) => r.me.longest)).toFixed(2)} s`);
  q6('Act', both);
  q6('7.5 presses a second', mash);
  const eye = rule.eye;
  rule.eye = 0;
  const clean = cell(act, act);
  rule.eye = eye;
  console.log(`no error: rounds without a point ${clean.results.filter((r) => r.players[0].warm + r.players[1].warm < 0.1).length} of 200, throws ${mean(clean, (r) => r.throws.length)}`);
  const all = [act, plan('never'), plan('answer'), behind, clocks[3], clocks[7], clocks[10], plan('still')];
  let longest = 0;
  let unnamed = 0;
  let draws = 0;
  for (let i = 0; i < all.length; i += 1) for (let j = i; j < all.length; j += 1) {
    const out = cell(all[i], all[j], Number(given.pairs ?? 100));
    draws += out.draw;
    for (const r of out.results) { longest = Math.max(longest, r.seconds); if (![-1, 0, 1].includes(r.winner)) unnamed += 1; }
  }
  const still = cell(plan('still'), plan('still'), 100);
  console.log(`E1 ${all.length} plans, every pair 100 rounds: longest ${longest.toFixed(2)} s, unnamed ${unnamed}, draws ${draws}; two still players: ${still.text}, first loss at ${still.results[0].firstLoss}`);
  let changed = 0;
  let turned = 0;
  let sameAll = 0;
  let firstFour = 0;
  let seatOne = 0;
  let fourPlayed = 0;
  for (let i = 0; i < 1000; i += 1) {
    const r = playRound([act, act], 20000 + i, rule);
    if (r.throws.length > 0 && r.throws.every((t) => t === r.throws[0])) sameAll += 1;
    if (r.throws.length >= 4) { fourPlayed += 1; if (r.throws.slice(0, 4).every((t) => t === r.throws[0])) firstFour += 1; }
    if (r.throws[0] === 0) seatOne += 1;
    if (r.leaderAtTen < 0 || r.winner === r.leaderAtTen) continue;
    changed += 1;
    if (playRound([act, act], 20000 + i, rule, 1 - r.leaderAtTen).winner === r.leaderAtTen) turned += 1;
  }
  console.log(`E2 of 1000: changed ${changed}, turned by a press ${turned}. All throws by one player ${sameAll}; first four by one player ${firstFour} (rounds with four: ${fourPlayed}); seat 1 throws first ${seatOne}`);
}
