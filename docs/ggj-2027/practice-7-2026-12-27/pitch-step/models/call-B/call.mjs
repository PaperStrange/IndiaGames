import { ACT, RULE, cell, round } from './pot.mjs';

// node call.mjs [rattle=1.8 ...]：G-21 的窗口与 G-23 的危险表
const rule = { ...RULE, atPress: 1, evenSwap: 1, rattle: 1.5, startDrops: 1, drops: 6, piece3: 8 };
for (const pair of process.argv.slice(2)) {
  const [key, value] = pair.split('=');
  if (!(key in rule)) throw new Error(`unknown value ${key}`);
  rule[key] = Number(value);
}
const act = { ...ACT, fear: 3, jab: 1, hop: 150 };
console.log(new Date().toISOString(), process.argv.slice(2).join(' ') || 'the rule as picked');
const at = (list, q) => (list.length ? list.slice().sort((a, b) => a - b)[Math.floor(list.length * q)].toFixed(2) : 'none');
const three = (list) => `${at(list, 0.1)} / ${at(list, 0.5)} / ${at(list, 0.9)}`;

const deaf = { ...act, call: 1e9 };
const uncalled = cell(rule, deaf, act);
console.log('G-21 uncalled : Act', uncalled.text);
for (const call of [0.5, 1, 1.5, 2, 2.5]) {
  const c = cell(rule, { ...act, call }, act);
  console.log(`G-21 called after ${call} s : Act ${c.text}, lead over uncalled ${(c.won - uncalled.won).toFixed(1)}, against the uncalled one ${cell(rule, { ...act, call }, deaf).text}`);
}

// 被叫到的一方：每次危险的结局
for (const [name, plan] of [['uncalled', deaf], ['called 0.5', { ...act, call: 0.5 }], ['called 1', { ...act, call: 1 }], ['Act', act]]) {
  const ends = {}; let total = 0;
  for (let k = 0; k < 200; k++) for (const d of round(rule, k % 2 ? [act, plan] : [plan, act], 40000 + k).log.danger) {
    if (d.by === k % 2) continue;
    ends[d.end] = (ends[d.end] ?? 0) + 1; total++;
  }
  console.log(`ends of a danger for ${name}:`, Object.entries(ends).map(([e, v]) => `${e} ${((100 * v) / total).toFixed(1)}%`).join(', '), `of ${total}`);
}

const start = [[], [], [], [], [], []], count = [], quiet = [], quietSum = [], length = [], firstHit = [], early = [], difference = [];
let each2 = 0, each3 = 0, small = 0, rounds = 1000, tail = 0, four = 0;
for (let k = 0; k < rounds; k++) {
  const { log } = round(rule, [act, act], 300000 + k), d = log.danger;
  d.slice(0, 6).forEach((x, n) => start[n].push(x.from));
  count.push(d.length); length.push(...d.map((x) => x.to - x.from));
  const by = [0, 1].map((i) => d.filter((x) => x.by === i).length);
  difference.push(Math.abs(by[0] - by[1]));
  if (Math.min(...by) >= 2) each2++; if (Math.min(...by) >= 3) each3++;
  if (d[3] && d[3].from <= 50) four++;
  if (d.some((x) => x.from >= 65)) tail++;
  const big = log.all.find((h) => h.k === 3), light = log.all.find((h) => h.k > 0 && h.k < 3);
  if (big) firstHit.push(big.t);
  if (light) early.push(light.t);
  if (light && (!big || light.t < big.t)) small++;
  let end = 0, longest = 0, sum = 0;
  for (const x of d) { if (x.from > end) { longest = Math.max(longest, x.from - end); sum += x.from - end; } end = Math.max(end, x.to); }
  longest = Math.max(longest, rule.seconds - end); sum += rule.seconds - end;
  quiet.push(longest); quietSum.push(sum);
}
console.log(`G-23 dangers a round ${three(count)} (tenth, middle, ninth tenth)`);
start.forEach((s, n) => console.log(`  danger ${n + 1} starts at ${three(s)} s, in ${(s.length / 10).toFixed(1)}% of rounds`));
console.log(`  length of a danger ${three(length)} s`);
console.log(`  seconds with nothing to call: sum ${three(quietSum)}, longest ${three(quiet)}`);
console.log(`  first hit with 3 drops ${three(firstHit)}, first hit with 1 or 2 drops ${three(early)}, small one before the big one in ${(small / 10).toFixed(1)}%`);
console.log(`G-24 each player at least 2 dangers ${(each2 / 10).toFixed(1)}%, at least 3 ${(each3 / 10).toFixed(1)}%, difference between the two ${three(difference)}; fourth danger by second 50 ${(four / 10).toFixed(1)}%, a danger in the last ten seconds ${(tail / 10).toFixed(1)}%`);
