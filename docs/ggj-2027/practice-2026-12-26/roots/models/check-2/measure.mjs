import { RULE, playRound } from './rule.mjs';

// 用法: node measure.mjs [plans|list] [name=value ...]
const [part = 'list', ...changes] = process.argv.slice(2);
const rule = { ...RULE };
for (const change of changes) {
  const [name, value] = change.split('=');
  if (!(name in rule) || !Number.isFinite(Number(value))) throw new Error(`Unknown change: ${change}`);
  rule[name] = Number(value);
}

const designer = { honkFrom: 9, margin: 0.5 };
const candidates = {
  designer,
  avoid: { honkFrom: 9, margin: 0.5, avoid: true },
  edge: { honkFrom: 9, margin: 0.2, avoid: true, pressShare: 1 },
  prompt: { honkFrom: 9, margin: 0.5, avoid: true, pressShare: 1 },
  small: { honkFrom: 2, margin: 0.5, avoid: true },
  promptSmall: { honkFrom: 2, margin: 0.5, avoid: true, pressShare: 1 },
  promptSmallClose: { honkFrom: 2, margin: 0.9, avoid: true, pressShare: 1 },
  promptSmallEdge: { honkFrom: 2, margin: 0.2, avoid: true, pressShare: 1 },
  promptSmallHunt: { honkFrom: 2, margin: 0.5, chaseFrom: 5, avoid: true, pressShare: 1 },
  rush: { honkFrom: 9, margin: 0.5, avoid: true, rushBelow: 4 },
  photo: { honkFrom: 9, margin: 0.5, avoid: true, photoAware: true, lateSeconds: 1.5 },
  photoClose: { honkFrom: 9, margin: 1.1, avoid: true, photoAware: true, lateSeconds: 1.5 },
  close: { honkFrom: 9, margin: 1.1, avoid: true },
  closeChase: { honkFrom: 6, margin: 1.1, chaseFrom: 9 },
};

function duel(row, column, rounds = 200) {
  const tally = { row: 0, column: 0, draw: 0, early: 0, held: 0, times: 0, firsts: [], longest: 0, idle: 0, idleRun: 0, honks: 0, honkHits: 0, flaps: 0 };
  for (let index = 0; index < rounds; index += 1) {
    const swapped = index % 2 === 1;
    const result = playRound(5000 + index, swapped ? [column, row] : [row, column], rule);
    const own = swapped ? 1 : 0;
    const difference = result.scores[own] - result.scores[1 - own];
    tally[difference > 0 ? 'row' : difference < 0 ? 'column' : 'draw'] += 1;
    if (result.moments.length > 0) {
      tally.held += 1;
      tally.firsts.push(result.moments[0]);
      if (result.moments[0] <= 15) tally.early += 1;
    }
    tally.times += result.moments.length / rounds;
    tally.longest = Math.max(tally.longest, result.seconds);
    const goose = result.geese[own];
    tally.idle = Math.max(tally.idle, goose.idleSeconds);
    tally.idleRun = Math.max(tally.idleRun, goose.longestIdle);
    for (const name of ['honks', 'honkHits', 'flaps']) tally[name] += goose[name] / rounds;
  }
  tally.firsts.sort((a, b) => a - b);
  const share = (count) => Number(((100 * count) / rounds).toFixed(1));
  return {
    row: share(tally.row), column: share(tally.column), draw: share(tally.draw), early: share(tally.early), held: share(tally.held),
    times: tally.times.toFixed(1), first: tally.firsts[Math.floor(tally.firsts.length / 2)]?.toFixed(1) ?? 'none',
    longest: tally.longest, idle: tally.idle.toFixed(1), idleRun: tally.idleRun.toFixed(2),
    honks: tally.honks.toFixed(1), honkHits: tally.honkHits.toFixed(1), flaps: tally.flaps.toFixed(1),
  };
}

// 每个候选方案对其他候选的平均胜率最高者即 "Act"
function strongestAct(print) {
  const names = Object.keys(candidates);
  const table = {};
  for (const row of names) {
    table[row] = {};
    for (const column of names) if (row !== column) table[row][column] = duel(candidates[row], candidates[column]).row;
    const values = Object.values(table[row]);
    table[row].mean = values.reduce((sum, value) => sum + value, 0) / values.length;
  }
  if (print) console.table(table);
  return names.reduce((best, name) => (table[name].mean > table[best].mean ? name : best));
}

// plans 比较所有候选；list 与 probe 使用 plans 选出的 "avoid"
const actName = part === 'plans' ? strongestAct(true) : 'edge';
if (part === 'probe') {
  const rows = {};
  for (const name of ['designer', 'prompt', 'small', 'promptSmallClose', 'promptSmallEdge', 'promptSmallHunt', 'avoid']) {
    rows[name] = { avoid: duel(candidates[name], candidates.avoid).row, promptSmall: duel(candidates[name], candidates.promptSmall).row };
  }
  console.log(changes.join(' '));
  console.table(rows);
}
const act = candidates[actName];
console.log('changes', changes.join(' ') || 'none', 'Act =', actName, JSON.stringify(act));
if (part === 'list') {
  const versusAct = (plan) => duel(plan, act);
  const stronger = (options) => options.map(([label, plan]) => ({ label, plan, row: versusAct(plan).row })).reduce((best, option) => (option.row > best.row ? option : best));
  for (const name of ['designer', 'prompt', 'avoid', 'promptSmallEdge']) console.log('Act v', name, duel(act, candidates[name]).row);
  const wait = stronger([['never', { never: true }], ['answer', { answers: true }]]);
  const plans = { Act: act, [`Wait (${wait.label})`]: wait.plan, 'Stay behind': { ...act, stayBehind: true } };
  const intervals = new Map([
    ['swell / one duckling', rule.swellSeconds], ['scatter lock', rule.scatterLockSeconds], ['opening', rule.openingSeconds], ['protection', rule.safeSeconds],
    ['recharge', rule.rechargeSeconds], ['press to ready', rule.swellSeconds + rule.rechargeSeconds], ['photo', rule.photoSeconds],
    ['whole growth', (rule.maxDucklings - rule.startLoose - 2 * rule.startFlock) * rule.spawnSeconds],
  ]);
  for (const [label, interval] of intervals) {
    const best = stronger(['a', 'b'].map((clockMode) => [clockMode, { ...act, interval, clockMode }]));
    plans[`${label} ${interval}s ${best.label}`] = best.plan;
  }
  const columns = Object.keys(plans).slice(0, 3);
  const table = {};
  for (const row of Object.keys(plans)) {
    table[row] = {};
    for (const column of columns) {
      const cell = duel(plans[row], plans[column]);
      table[row][column] = `${cell.row} : ${cell.column}`;
    }
  }
  console.table(table);
  const both = duel(act, act);
  console.log('N2 and Act', JSON.stringify(both));
  console.log('Act v designer', JSON.stringify(duel(act, designer)));
  console.log('Act v never', JSON.stringify(duel(act, { never: true })), 'Act v answer', JSON.stringify(duel(act, { answers: true })));
  console.log('Q6 mash v Act', JSON.stringify(duel({ mash: true }, act)));
  console.log('honkFrom 25 v 2', JSON.stringify(duel({ ...act, honkFrom: 25 }, { ...act, honkFrom: 2 })));
  // E1
  const all = [...Object.values(plans), { never: true }, { answers: true }, { mash: true }];
  let longest = 0;
  let pairs = 0;
  for (let i = 0; i < all.length; i += 1) for (let j = i; j < all.length; j += 1) {
    longest = Math.max(longest, duel(all[i], all[j], 100).longest);
    pairs += 1;
  }
  console.log('E1 pairs', pairs, 'longest', longest);
}
// E2；单独运行用 node measure.mjs lead
if (part === 'list' || part === 'lead') {
  const counts = { counted: 0, changed: 0, turned: 0 };
  for (let index = 0; index < 1000; index += 1) {
    const result = playRound(20000 + index, [act, act], rule);
    if (result.leader === 0) continue;
    counts.counted += 1;
    if (Math.sign(result.scores[0] - result.scores[1]) === result.leader) continue;
    counts.changed += 1;
    const side = result.leader > 0 ? 1 : 0;
    const replay = playRound(20000 + index, [act, act], rule, { side, second: rule.roundSeconds - 10 });
    if (Math.sign(replay.scores[0] - replay.scores[1]) === result.leader) counts.turned += 1;
  }
  console.log('E2', JSON.stringify(counts));
}
