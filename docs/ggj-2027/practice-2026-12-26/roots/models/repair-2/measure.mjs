import { RULE, playRound } from './rule.mjs';

// 用法: node measure.mjs probe|table|ends0..ends3|lead [name=value ...]
const [part, ...changes] = process.argv.slice(2);
if (!['probe', 'table', 'ends0', 'ends1', 'ends2', 'ends3', 'lead'].includes(part)) throw new Error(`Unknown part: ${part}`);
const rule = { ...RULE };
for (const change of changes) {
  const [name, value] = change.split('=');
  if (!(name in rule) || !Number.isFinite(Number(value))) throw new Error(`Unknown change: ${change}`);
  rule[name] = Number(value);
}
console.log(part, changes.join(' ') || 'no change');

const act = { honkFrom: 9, margin: 0.2, avoid: true, pressShare: 1 };
const waits = { never: { never: true }, answer: { answers: true } };
const eves = {
  evePlace: { ...act, eve: true, eveChase: 0 },
  eveChase3: { ...act, eve: true, eveChase: 3 },
  eveChase5: { ...act, eve: true, eveChase: 5 },
};
const smallest = {
  freeFlap: { ...act, freeFlap: true },
  alwaysFlap: { ...act, alwaysFlap: true },
  alwaysFlapHunt: { ...act, alwaysFlap: true, honkFrom: 2, chaseFrom: 4 },
};
const others = {
  designer: { honkFrom: 9, margin: 0.5 },
  prompt: { ...act, margin: 0.5 },
  small: { ...act, honkFrom: 2 },
  smallHunt: { ...act, honkFrom: 2, chaseFrom: 5 },
  large: { ...act, honkFrom: 25 },
  mash: { mash: true },
};

function duel(row, column, rounds = 200) {
  const tally = { row: 0, column: 0, draw: 0, early: 0, times: 0, firsts: [], longest: 0, idle: 0, idleRun: 0, honks: 0, flaps: 0, uncountedPhotos: 0, secondsWithOne: 0, score: 0 };
  for (let index = 0; index < rounds; index += 1) {
    const own = index % 2;
    const result = playRound(5000 + index, own === 1 ? [column, row] : [row, column], rule);
    const difference = result.scores[own] - result.scores[1 - own];
    tally[difference > 0 ? 'row' : difference < 0 ? 'column' : 'draw'] += 1;
    if (result.moments.length > 0) {
      tally.firsts.push(result.moments[0]);
      if (result.moments[0] <= 15) tally.early += 1;
    }
    tally.times += result.moments.length / rounds;
    tally.longest = Math.max(tally.longest, result.seconds);
    const goose = result.geese[own];
    tally.idle = Math.max(tally.idle, goose.idleSeconds);
    tally.idleRun = Math.max(tally.idleRun, goose.longestIdle);
    tally.score += goose.photos / rounds;
    for (const name of ['honks', 'flaps', 'uncountedPhotos', 'secondsWithOne']) tally[name] += goose[name] / rounds;
  }
  tally.firsts.sort((a, b) => a - b);
  const share = (count) => Number(((100 * count) / rounds).toFixed(1));
  return {
    ...Object.fromEntries(['row', 'column', 'draw', 'early'].map((name) => [name, share(tally[name])])),
    first: tally.firsts[Math.floor(tally.firsts.length / 2)]?.toFixed(1) ?? 'none',
    ...Object.fromEntries(['times', 'idle', 'idleRun', 'honks', 'flaps', 'uncountedPhotos', 'secondsWithOne', 'score', 'longest'].map((name) => [name, Number(tally[name].toFixed(2))])),
  };
}

const intervals = [...new Set([rule.swellSeconds, rule.scatterLockSeconds, rule.openingSeconds, rule.safeSeconds, rule.rechargeSeconds,
  rule.swellSeconds + rule.rechargeSeconds, rule.photoSeconds, (rule.maxDucklings - rule.startLoose - 2 * rule.startFlock) * rule.spawnSeconds])];
const stronger = (options) => Object.entries(options).map(([label, plan]) => ({ label, plan, row: duel(plan, act).row })).reduce((best, option) => (option.row > best.row ? option : best));

if (part === 'probe') {
  const table = { act: duel(act, act) };
  for (const [name, plan] of Object.entries({ ...waits, ...eves, ...smallest, ...others })) table[`${name} v act`] = duel(plan, act);
  for (const [name, plan] of Object.entries({ ...waits, ...eves })) table[`${name} v itself`] = duel(plan, plan);
  console.table(table);
}
if (part === 'table') {
  const wait = stronger(waits);
  const eve = stronger(eves);
  const plans = { Act: act, [`Wait (${wait.label})`]: wait.plan, [`Before photo (${eve.label})`]: eve.plan, 'Stay behind': { ...act, stayBehind: true } };
  const columns = Object.entries(plans);
  for (const interval of intervals) {
    const best = stronger({ a: { ...act, interval, clockMode: 'a' }, b: { ...act, interval, clockMode: 'b' } });
    plans[`${interval}s ${best.label}`] = best.plan;
  }
  const table = {};
  for (const [row, plan] of Object.entries(plans)) {
    table[row] = {};
    for (const [column, columnPlan] of columns) {
      const cell = duel(plan, columnPlan);
      table[row][column] = `${cell.row} : ${cell.column}`;
    }
  }
  console.table(table);
}
if (part.startsWith('ends')) {
  const all = [act, ...Object.values(waits), ...Object.values(eves), { ...act, stayBehind: true }, ...Object.values(smallest), { mash: true }];
  for (const interval of intervals) for (const clockMode of ['a', 'b']) all.push({ ...act, interval, clockMode });
  let longest = 0;
  let pairs = 0;
  let order = 0;
  for (let i = 0; i < all.length; i += 1) {
    for (let j = i; j < all.length; j += 1) {
      // 四个进程各算四分之一：ends0 至 ends3
      order += 1;
      if (order % 4 !== Number(part.at(-1))) continue;
      longest = Math.max(longest, duel(all[i], all[j], 100).longest);
      pairs += 1;
    }
  }
  console.log('E1 plans', all.length, 'pairs', pairs, 'rounds each 100, longest', longest);
}
if (part === 'lead') {
  const counts = { counted: 0, changed: 0, turned: 0 };
  for (let index = 0; index < 1000; index += 1) {
    const result = playRound(20000 + index, [act, act], rule);
    if (result.leader === 0) continue;
    counts.counted += 1;
    if (Math.sign(result.scores[0] - result.scores[1]) === result.leader) continue;
    counts.changed += 1;
    const replay = playRound(20000 + index, [act, act], rule, { side: result.leader > 0 ? 1 : 0, second: rule.roundSeconds - 10 });
    if (Math.sign(replay.scores[0] - replay.scores[1]) === result.leader) counts.turned += 1;
  }
  console.log('E2', JSON.stringify(counts));
}
