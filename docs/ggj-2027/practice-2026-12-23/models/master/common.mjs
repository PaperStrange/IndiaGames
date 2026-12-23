// 三个模型共用的部分：可重复的随机数、对局表格的统计
export function makeRandom(seed) {
  let state = (seed * 2654435761) >>> 0;
  return () => {
    state = (state + 0x6d2b79f5) >>> 0;
    let mixed = state;
    mixed = Math.imul(mixed ^ (mixed >>> 15), mixed | 1);
    mixed ^= mixed + Math.imul(mixed ^ (mixed >>> 7), mixed | 61);
    return ((mixed ^ (mixed >>> 14)) >>> 0) / 4294967296;
  };
}

export const clamp = (value, low, high) => Math.max(low, Math.min(high, value));

// playRound(planA, planB, seed) 返回 { scores: [a, b], stats: [{...}, {...}] }。
// 奇数 seed 交换两侧，左右位置的差别由此抵消
export function compare(playRound, rowPlan, columnPlan, seeds) {
  const total = { rowWins: 0, columnWins: 0, draws: 0, rowScore: 0, columnScore: 0, rowStats: {} };
  for (let seed = 1; seed <= seeds; seed += 1) {
    const swapped = seed % 2 === 1;
    const result = playRound(swapped ? [columnPlan, rowPlan] : [rowPlan, columnPlan], seed);
    const row = swapped ? 1 : 0;
    const [rowScore, columnScore] = [result.scores[row], result.scores[1 - row]];
    if (rowScore > columnScore) total.rowWins += 1;
    else if (rowScore < columnScore) total.columnWins += 1;
    else total.draws += 1;
    total.rowScore += rowScore / seeds;
    total.columnScore += columnScore / seeds;
    for (const [name, value] of Object.entries(result.stats[row])) {
      total.rowStats[name] = (total.rowStats[name] ?? 0) + value / seeds;
    }
  }
  return total;
}

// 打印每一对打法的结果
export function printTable(playRound, plans, seeds) {
  for (const row of plans) {
    for (const column of plans) {
      const result = compare(playRound, row, column, seeds);
      const percent = (count) => `${((100 * count) / seeds).toFixed(1)}%`;
      const stats = Object.entries(result.rowStats).map(([name, value]) => `${name} ${value.toFixed(1)}`).join(', ');
      console.log(
        `${row} vs ${column}: row ${percent(result.rowWins)}, column ${percent(result.columnWins)}, draw ${percent(result.draws)}` +
          ` | score ${result.rowScore.toFixed(1)} : ${result.columnScore.toFixed(1)} | ${stats}`,
      );
    }
  }
}
