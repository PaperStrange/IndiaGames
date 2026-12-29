import { DEFAULTS, playRound } from './rule.js';

// 用法: node measure.js [key=value ...]，key 是 rule.js 中 DEFAULTS 的名称
const rule = { ...DEFAULTS };
for (const pair of process.argv.slice(2)) {
  const [key, value] = pair.split('=');
  if (!(key in rule)) throw new Error(`unknown value ${key}`);
  rule[key] = Number(value);
}
const ROUNDS = 200;
const NEVER = 999;
const HOLDS = [0.1, rule.firstBoxSeconds + rule.boxSeconds + 0.1, rule.firstBoxSeconds + 2 * rule.boxSeconds + 0.1, NEVER];
const middle = (values) => [...values].sort((a, b) => a - b)[Math.floor(values.length / 2)];
const mean = (list, key) => list.reduce((sum, r) => sum + r[key], 0) / list.length;
const run = (plan, rounds = ROUNDS, first = 1) => Array.from({ length: rounds }, (_, i) => playRound(rule, plan, first + i));
const compare = (row, column) => ({
  won: (row.filter((r, i) => r.loaded > column[i].loaded).length * 100) / row.length,
  lost: (row.filter((r, i) => r.loaded < column[i].loaded).length * 100) / row.length,
});
const base = { place: null, load: 9, full: 14, hold: NEVER, exit: 'warning', callMin: 2 };
const nameOf = (p) => `place ${p.place ? `${p.place.x}` : 'nearest aunt'}, load ${p.load}, full ${p.full}, hold ${p.hold}, exit ${p.exit}, call at ${p.callMin}`;

// 搜索 Act：站立位置、装车数量、离开拥抱的条件、呼叫人数
const edge = rule.gateX > 0 ? rule.gateX - 10 : rule.carX - rule.carRadius - 15;
const places = rule.gateX > 0
  ? [null, { x: edge, y: 378 }, { x: edge - 170, y: 378 }]
  : [null, { x: rule.carX, y: rule.carY }, { x: edge, y: 378 }];
const found = [];
for (const place of places) for (const load of [1, 4, 6, 8, 10, 13, 20]) for (const full of [8, 12, NEVER]) {
  for (const hold of HOLDS) for (const callMin of [0, 1, 2, 3, 4]) {
    if (full < load) continue;
    const plan = { ...base, place, load, full, hold, callMin };
    found.push({ plan, value: mean(run(plan, 8, 5001), 'loaded') });
  }
}
found.sort((a, b) => b.value - a.value);
const best = (filter) => found.filter(({ plan }) => filter(plan)).slice(0, 5)
  .map(({ plan }) => ({ plan, value: mean(run(plan, 60, 9001), 'loaded') })).sort((a, b) => b.value - a.value)[0];
console.log(`rule: ${process.argv.slice(2).join(' ') || 'as written'}`);
const act = best(() => true).plan;
const designer = base;
console.log(`Act: ${nameOf(act)}`);
for (const place of places) {
  const top = best((p) => p.place === place);
  console.log(`best with ${nameOf(top.plan)}: mean ${top.value.toFixed(1)}`);
}
for (const hold of HOLDS) console.log(`best with hold ${hold}: mean ${best((p) => p.hold === hold).value.toFixed(1)}`);
for (const callMin of [0, 1, 2, 3, 4]) console.log(`best with call at ${callMin}: mean ${best((p) => p.callMin === callMin).value.toFixed(1)}`);

const actRounds = run(act);
const good = middle(actRounds.map((r) => r.loaded));
const report = (label, plan) => {
  const list = run(plan);
  const cell = compare(list, actRounds);
  const share = (list.filter((r) => r.loaded >= good).length * 100) / ROUNDS;
  console.log(`${label} | won ${cell.won}% lost ${cell.lost}% against Act | middle ${middle(list.map((r) => r.loaded))}, good round ${share}% | presses ${mean(list, 'presses').toFixed(1)}, loads ${mean(list, 'loads').toFixed(1)}, given ${mean(list, 'given').toFixed(1)}, spilled ${mean(list, 'spilled').toFixed(1)}, squeezes ${mean(list, 'squeezes').toFixed(1)}, mean x ${mean(list, 'xMean').toFixed(0)}`);
  return { list, cell, plan, label };
};
const early = actRounds.filter((r) => r.moments[0] <= 15).length / 2;
console.log(`good round ${good}; N2 within 15 s ${early}%, per round ${(actRounds.reduce((s, r) => s + r.moments.length, 0) / ROUNDS).toFixed(1)}, middle first ${middle(actRounds.map((r) => r.moments[0] ?? 99)).toFixed(2)}`);
const rows = [];
rows.push(report('Act, other errors of the hand', { ...act, handSeed: 77 }));
rows.push(report('Designer Act', designer));
const never = report('Wait, never presses', { ...act, exit: 'never', hold: NEVER, full: NEVER, callMin: 0 });
const answers = report('Wait, slips at raised arms', { ...act, hold: NEVER, full: NEVER, callMin: 0 });
const quick = report('Wait, slips 0.3 s after each hug starts', { ...act, exit: 'none', hold: 0.3, full: NEVER, callMin: 0 });
const nearestNever = report('Wait, never presses, nearest aunt', { ...act, place: null, exit: 'never', hold: NEVER, full: NEVER, callMin: 0 });
const nearestAnswers = report('Wait, slips at raised arms, nearest aunt', { ...act, place: null, hold: NEVER, full: NEVER, callMin: 0 });
rows.push(never, answers, quick, nearestNever, nearestAnswers);
rows.push(report('Late', { ...act, late: 15 }));
for (const every of [rule.warningSeconds, 0.5, rule.boxSeconds, rule.squeezeFrom, rule.squeezeFrom + rule.squeezeSpread / 2, rule.squeezeFrom + rule.squeezeSpread, rule.dizzySeconds, rule.runSeconds]) {
  const a = { ...act, every, handSeed: 5 };
  rows.push(report(`Clock ${every.toFixed(2)} s (a)`, a));
  const added = run({ ...a, isAdded: true });
  const changed = added.filter((r, i) => r.loaded !== actRounds[i].loaded).length;
  if (changed === 0) console.log(`Clock ${every.toFixed(2)} s (b) adds no press that changes a round`);
  else rows.push(report(`Clock ${every.toFixed(2)} s (b), changes ${changed} rounds`, { ...a, isAdded: true }));
}
rows.push(report('Odd: accepts every squeeze, calls', { ...act, exit: 'never', hold: NEVER, full: NEVER }));
rows.push(report('Odd: presses always, nearest aunt', { ...act, place: null, every: 0.5 }));
rows.push(report('Odd: one trip only', { ...act, load: NEVER, full: NEVER }));
for (const part of [0.2, 0.4, 0.6, 0.8]) rows.push(report(`Odd: load ${part} of Act`, { ...act, load: Math.max(1, Math.round(act.load * part)) }));
rows.push(report('Act without error of the hand', { ...act, isPerfect: true }));
const stand = report('Newcomer stands and presses', { stand: true, press: true });
const newcomer = stand.list;
console.log(`newcomer: calls ${mean(newcomer, 'calls').toFixed(1)} (${mean(newcomer, 'emptyCalls').toFixed(1)} reach nobody), slips ${mean(newcomer, 'slips').toFixed(1)}, slips after a box ${mean(newcomer, 'slipsWithBox').toFixed(1)}, pile at the end ${mean(newcomer, 'pile').toFixed(1)}`);
const idle = report('Stands and presses nothing', { stand: true, press: false });
console.log(`idle: first loss at ${middle(idle.list.map((r) => r.firstLoss)).toFixed(1)} s in the middle round, earliest ${Math.min(...idle.list.map((r) => r.firstLoss)).toFixed(1)}`);
rows.push(stand, idle);
console.log(`E1: longest round ${Math.max(...[...actRounds, ...rows.flatMap((row) => row.list)].map((r) => r.seconds)).toFixed(3)} s, every plan ${ROUNDS} rounds, result a finite number in all: ${rows.every((row) => row.list.every((r) => Number.isFinite(r.loaded)))}`);
