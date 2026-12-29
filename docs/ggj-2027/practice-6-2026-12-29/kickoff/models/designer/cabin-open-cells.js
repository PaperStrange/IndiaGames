import { DEFAULT_RULE, playRound } from '../check-1/rule.js';

const rule = { ...DEFAULT_RULE, clash: 2, margin: 1, keep: 1 };
const plan = (kind, more = {}) => ({ kind, act: 'timed5', ...more });
const act = plan('act');

// 与 run.js 相同的 seed 和座位交换
function playPair(planA, planB, rounds) {
  const total = { a: 0, b: 0, draw: 0, longest: 0, unnamed: 0 };
  for (let i = 0; i < rounds; i += 1) {
    const swapped = i % 2;
    const result = playRound(swapped ? [planB, planA] : [planA, planB], 7000 + i, rule);
    if (![-1, 0, 1].includes(result.winner)) total.unnamed += 1;
    if (result.winner < 0) total.draw += 1;
    else if (result.winner === swapped) total.a += 1;
    else total.b += 1;
    total.longest = Math.max(total.longest, result.seconds);
  }
  return total;
}

console.log(`rule ${JSON.stringify(rule)}`);
for (const [name, row] of [
  ['Act', act],
  ['clock 1.0 a', plan('clockA', { every: 1.0, held: 0.72 })],
  ['clock 1.7 a', plan('clockA', { every: 1.7, held: 0.72 })],
]) {
  const total = playPair(row, act, 200);
  console.log(`${name} v Act: ${total.a / 2} to ${total.b / 2}, draw ${total.draw / 2}`);
}

const measuredBefore = [act, plan('never'), plan('answer'), plan('behind'), plan('still'),
  ...[0.35, 0.7, 2.2].map((every) => plan('clockB', { every }))];
const openRows = [0.14, 0.15, 0.2, 0.38, 0.5, 0.6, 1.0, 1.2, 1.7].map((every) => plan('clockB', { every }));
let longest = 0;
let unnamed = 0;
let pairs = 0;
// 参数：E1 从第几个 row 开始
for (let i = Number(process.argv[2] ?? 0); i < openRows.length; i += 1) {
  for (const other of [...measuredBefore, ...openRows.slice(i)]) {
    const total = playPair(openRows[i], other, 100);
    longest = Math.max(longest, total.longest);
    unnamed += total.unnamed;
    pairs += 1;
  }
  console.log(`E1 up to clock ${openRows[i].every}: pairs ${pairs}, longest ${longest.toFixed(2)} s, unnamed ${unnamed}`);
}
