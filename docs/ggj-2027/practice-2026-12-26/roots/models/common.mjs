// 可重复的随机序列 (mulberry32)
export function createRandom(seed) {
  let state = seed >>> 0;
  return () => {
    state = (state + 0x6d2b79f5) >>> 0;
    let mixed = Math.imul(state ^ (state >>> 15), state | 1);
    mixed ^= mixed + Math.imul(mixed ^ (mixed >>> 7), mixed | 61);
    return ((mixed ^ (mixed >>> 14)) >>> 0) / 4294967296;
  };
}

export const distance = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
export const clamp = (value, low, high) => Math.min(high, Math.max(low, value));

// 向目标移动，每步不超过 maxStep
export function moveToward(body, target, maxStep) {
  const gap = distance(body, target);
  if (gap < 1e-6) return;
  const share = Math.min(1, maxStep / gap);
  body.x += (target.x - body.x) * share;
  body.y += (target.y - body.y) * share;
}

const percent = (count, total) => `${((100 * count) / total).toFixed(1)}%`;

// 奇数回合交换起始位置；scores 总是换回 [row, column] 的顺序
export function duel(playRound, rowPlan, columnPlan, rounds = 200) {
  const tally = { row: 0, column: 0, draw: 0, held: 0, early: 0, times: 0, firsts: [], changed: 0, led: 0, rowScore: 0, columnScore: 0, extra: 0, idle: 0 };
  for (let index = 0; index < rounds; index += 1) {
    const swapped = index % 2 === 1;
    const result = playRound(1000 + index, swapped ? [columnPlan, rowPlan] : [rowPlan, columnPlan]);
    const [row, column] = swapped ? [result.scores[1], result.scores[0]] : result.scores;
    if (row > column) tally.row += 1;
    else if (column > row) tally.column += 1;
    else tally.draw += 1;
    tally.rowScore += row / rounds;
    tally.columnScore += column / rounds;
    tally.times += result.moments.length / rounds;
    tally.extra += result.extra / rounds;
    tally.idle = Math.max(tally.idle, result.idle);
    if (result.moments.length > 0) {
      tally.held += 1;
      tally.firsts.push(result.moments[0]);
      if (result.moments[0] <= 15) tally.early += 1;
    }
    const finalLead = Math.sign(result.scores[0] - result.scores[1]);
    if (result.leadAtTen !== 0) {
      tally.led += 1;
      if (finalLead !== result.leadAtTen) tally.changed += 1;
    }
  }
  tally.firsts.sort((a, b) => a - b);
  const median = tally.firsts.length ? tally.firsts[Math.floor(tally.firsts.length / 2)].toFixed(1) : 'none';
  return {
    rowWins: percent(tally.row, rounds),
    columnWins: percent(tally.column, rounds),
    draws: percent(tally.draw, rounds),
    momentHeld: percent(tally.held, rounds),
    momentBy15: percent(tally.early, rounds),
    momentsPerRound: tally.times.toFixed(1),
    medianFirst: median,
    leadChangedLast10: percent(tally.changed, rounds),
    meanScores: `${tally.rowScore.toFixed(1)} / ${tally.columnScore.toFixed(1)}`,
    extraPerRound: tally.extra.toFixed(1),
    worstIdleSeconds: tally.idle.toFixed(1),
  };
}

export function printTable(playRound, plans, pairs) {
  const table = {};
  for (const [row, column] of pairs) {
    table[`${row} : ${column}`] = duel(playRound, plans[row], plans[column]);
  }
  console.table(table);
}
