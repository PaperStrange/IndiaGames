import { ACT, RULE, cell, round } from './pot.mjs';

// node run.mjs <search|all|n2> rattle=2 atPress=1 act.need=3 ...
const [mode, ...pairs] = process.argv.slice(2);
const rule = { ...RULE }, act = { ...ACT };
for (const pair of pairs) {
  const [key, value] = pair.split('=');
  if (key.startsWith('act.')) act[key.slice(4)] = Number(value);
  else if (key in rule) rule[key] = Number(value);
  else throw new Error(`unknown value ${key}`);
}
console.log(new Date().toISOString(), mode, pairs.join(' '), 'Act', JSON.stringify(act));
const middle = (list, q = 0.5) => (list.length ? list.slice().sort((a, b) => a - b)[Math.floor(list.length * q)].toFixed(2) : 'none');

function numbers() {
  const all = { window: [], first: [], step: [], full: [], dead: [], times: 0, by15: 0, hits: 0 };
  for (let k = 0; k < 200; k++) {
    const { log } = round(rule, [act, act], 90000 + k);
    const six = log.big.filter((b) => b.moved === 6 || b.moved === rule.piece3);
    all.times += six.length; if (six.length) all.first.push(six[0].t); if (six.length && six[0].t <= 15) all.by15++;
    all.window.push(...log.window); all.step.push(...log.stepTimes); all.full.push(...log.fullTimes); all.dead.push(...log.dead); all.hits += log.hits;
  }
  console.log(`N2 six pieces by 15 s ${all.by15 / 2}%, times a round ${(all.times / 200).toFixed(1)}, middle first ${middle(all.first)} s, all hits ${(all.hits / 200).toFixed(1)}`);
  console.log(`Q7 third drop to hit: 10% ${middle(all.window, 0.1)}, middle ${middle(all.window)}, 90% ${middle(all.window, 0.9)} s`);
  console.log(`growth: one drop ${middle(all.step)} s, whole with rattle ${middle(all.full)} s`);
  console.log(`Q6 Act rest: mean ${(all.dead.reduce((a, b) => a + b) / all.dead.length).toFixed(1)} s, worst ${Math.max(...all.dead).toFixed(1)} s`);
  return { step: Number(middle(all.step)), full: Number(middle(all.full)) };
}

if (mode === 'search') {
  const variants = {
    'need 0': { need: 0 }, 'need 1': { need: 1 }, 'need 2': { need: 2 }, 'fear 1': { fear: 1 }, 'fear 3': { fear: 3 },
    'jab 1': { jab: 1 }, 'jab 2': { jab: 2 }, 'early': { early: 1 }, 'hop 150': { hop: 150 }, 'guard 10': { guard: 10 }, 'late 6': { late: 6 },
    'aim 45': { aim: 45 }, 'aim 70': { aim: 70 }, 'fear+jab1+hop': { fear: 1, jab: 1, hop: 150 }, 'fear+hop+guard+early': { fear: 1, hop: 150, guard: 8, early: 1 },
    'drops seen without delay': { dropLag: 0 },
    'jab 0': { jab: 0 }, 'jab1 need2': { jab: 1, need: 2 }, 'hop 0': { hop: 0 }, 'hop 100': { hop: 100 }, 'hop 220': { hop: 220 }, 'fear 0': { fear: 0 }, 'late 1.5': { late: 1.5 },
    'plain (the first Act)': { fear: 0, jab: 0, hop: 0, need: 3 },
  };
  const part = process.env.PART ? process.env.PART.split('/').map(Number) : [0, 1];
  const wanted = Object.entries(variants).filter((_, i) => i % part[1] === part[0]);
  for (const [name, change] of wanted) console.log(name.padEnd(26), cell(rule, { ...act, ...change }, act).text);
}
if (mode === 'n2') numbers();
const never = { ...act, kind: 'never' }, answer = { ...act, kind: 'answer' }, behind = { ...act, kind: 'behind' };
const show = (name, row, column) => { const c = cell(rule, row, column); console.log(name.padEnd(28), c.text); return c; };
const wait = process.env.WAIT === 'never' ? never : answer;
if (mode === 'table') {
  numbers();
  show('Act : Act', act, act); show('never : Act', never, act); show('answer : Act', answer, act);
  console.log('Wait below is', wait.kind);
  show('Act : never', act, never); show('Act : answer', act, answer);
  show('Wait : Wait', wait, wait); show('Wait : behind', wait, behind);
  show('behind : Act', behind, act); show('behind : Wait', behind, wait); show('behind : behind', behind, behind); show('Act : behind', act, behind);
  show('Act full : need 0', act, { ...act, need: 0, jab: 0 }); show('Act full : need 1', act, { ...act, need: 1 }); show('Act full : need 2', act, { ...act, need: 2 });
}
if (mode === 'clock') {
  const growth = numbers(), own = cell(rule, act, act), clocks = [];
  for (const every of [...new Set([rule.missSlow, rule.wobble, rule.rest, rule.respawn, rule.safe, rule.rattle, growth.step, growth.full])]) {
    const planA = { ...act, kind: 'clock', every }, planB = { ...planA, keep: true };
    const ca = cell(rule, planA, act), cb = cell(rule, planB, act);
    const changed = cb.list.filter((v, i) => v !== own.list[i]).length;
    const best = changed && cb.won > ca.won ? planB : planA;
    clocks.push(best);
    console.log(`clock ${every} : Act  a ${ca.text}  b ${cb.text}  b changes ${changed} rounds; row ${best.keep ? 'b' : 'a'} against Wait ${cell(rule, best, wait).text}, behind ${cell(rule, best, behind).text}`);
  }
}
if (mode === 'e1') {
  const clocks = [rule.missSlow, rule.wobble, rule.rest, rule.respawn, rule.rattle, 6].map((every) => ({ ...act, kind: 'clock', every }));
  let longest = 0, count = 0; const plans = [act, never, answer, behind, ...clocks];
  for (let i = 0; i < plans.length; i++) for (let j = i; j < plans.length; j++) for (let k = 0; k < 100; k++) {
    const r = round(rule, k % 2 ? [plans[j], plans[i]] : [plans[i], plans[j]], 60000 + k);
    if (![0, 1, null].includes(r.winner)) throw new Error('no result');
    longest = Math.max(longest, r.steps / 60); count++;
  }
  console.log(`E1 ${count} rounds, longest ${longest.toFixed(2)} s`);
}
if (mode === 'search2') {
  const variants = {
    'walk only': { hop: 0 }, 'hop 60 gain 40': { hop: 60, hopGain: 40 }, 'hop 90 gain 60': { hop: 90, hopGain: 60 }, 'hop 150 gain 60': { hop: 150, hopGain: 60 }, 'hop 150 gain 110': { hop: 150, hopGain: 110 },
    'shove 1': { shove: 1 }, 'shove 2': { shove: 2 }, 'fear 2': { fear: 2 }, 'fear 5': { fear: 5 }, 'aim 45': { aim: 45 }, 'late 1.5': { late: 1.5 },
    'need 2': { need: 2 }, 'jab 0': { jab: 0 }, 'aim 45 late 1.5 shove 1': { aim: 45, late: 1.5, shove: 1 }, 'guard 5': { guard: 5 }, 'early': { early: 1 },
  };
  const part = process.env.PART.split('/').map(Number);
  for (const [name, change] of Object.entries(variants).filter((_, i) => i % part[1] === part[0])) console.log(name.padEnd(26), cell(rule, { ...act, ...change }, act).text);
}
if (mode === 'n2big') {
  let by15 = 0, empty = 0;
  for (let k = 0; k < 1000; k++) {
    const { log } = round(rule, [act, act], 300000 + k);
    empty += log.emptyMiss[0] + log.emptyMiss[1];
    if (log.big.some((b) => b.moved === rule.piece3 && b.t <= 15)) by15++;
  }
  console.log(`bumps with 0 drops that hit nothing: ${(empty / 1000).toFixed(2)} a round, both players`);
  console.log(`N2 six pieces by 15 s in ${by15 / 10}% of 1000 rounds`);
}
if (mode === 'e2') {
  let lost = 0, turned = 0, bigSame = 0, bigFour = 0, glowSame = 0, glowFour = 0, draws = 0;
  const same = (list) => list.length > 0 && list.every((v) => v === list[0]);
  for (let k = 0; k < 1000; k++) {
    const r = round(rule, [act, act], 200000 + k), big = r.log.big.map((b) => b.i);
    if (r.winner === null) draws++;
    if (same(big)) bigSame++; if (big.length >= 4 && same(big.slice(0, 4))) bigFour++;
    if (same(r.log.glow)) glowSame++; if (r.log.glow.length >= 4 && same(r.log.glow.slice(0, 4))) glowFour++;
    if (r.leader10 === null || r.winner === r.leader10) continue;
    lost++;
    if (round(rule, [act, act], 200000 + k, { side: 1 - r.leader10, step: r.steps - 600 }).winner === r.leader10) turned++;
  }
  console.log(`E2 lead lost ${lost}, turned ${turned} of 1000; draws ${draws}`);
  console.log(`roles of 1000: big hits all by one player ${bigSame}, first four ${bigFour}; third drop all by one ${glowSame}, first four ${glowFour}`);
}
