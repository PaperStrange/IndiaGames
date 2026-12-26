// 三个 pitch 的 model 共用的部分：随机数与成对比较
export const STEP_SECONDS = 1 / 60;

export function createRandom(seed) {
  let state = (seed * 2654435761) >>> 0;
  return () => {
    state = (state + 0x6d2b79f5) >>> 0;
    let value = Math.imul(state ^ (state >>> 15), 1 | state);
    value = (value + Math.imul(value ^ (value >>> 7), 61 | value)) ^ value;
    return ((value ^ (value >>> 14)) >>> 0) / 4294967296;
  };
}

export const between = (random, low, high) => low + (high - low) * random();
export const clamp = (value, low, high) => Math.min(high, Math.max(low, value));

// 每隔一局交换双方的位置；winner 是 0、1 或 null（平局）
export function runCell(playRound, rowPlan, columnPlan, rounds) {
  const cell = { row: 0, column: 0, draw: 0, results: [] };
  for (let round = 0; round < rounds; round += 1) {
    const isSwapped = round % 2 === 1;
    const plans = isSwapped ? [columnPlan, rowPlan] : [rowPlan, columnPlan];
    const result = playRound(plans, round + 1);
    if (result.winner === null) cell.draw += 1;
    else if ((result.winner === 0) !== isSwapped) cell.row += 1;
    else cell.column += 1;
    cell.results.push(result);
  }
  return cell;
}

const percent = (part, whole) => `${((100 * part) / whole).toFixed(1)}%`;

export function reportCell(label, cell) {
  const rounds = cell.results.length;
  console.log(`${label}: row ${percent(cell.row, rounds)}, column ${percent(cell.column, rounds)}, draw ${percent(cell.draw, rounds)}`);
}

// result.moments 是 Q2 的那个时刻在这一局里每次发生的秒数
export function reportMoment(label, cell) {
  const rounds = cell.results.length;
  const firsts = cell.results.map((result) => result.moments[0] ?? Infinity).sort((a, b) => a - b);
  const total = cell.results.reduce((sum, result) => sum + result.moments.length, 0);
  const early = firsts.filter((second) => second <= 15).length;
  const held = firsts.filter((second) => second < Infinity).length;
  console.log(`${label}: in ${percent(held, rounds)} of rounds, ${(total / rounds).toFixed(1)} times a round, `
    + `first at ${firsts[rounds >> 1].toFixed(1)} s (middle), within 15 s in ${percent(early, rounds)}`);
}

// result.idle 是每个玩家按键没有作用的秒数
export function reportIdle(label, cell, roundSeconds) {
  const worst = cell.results.map((result) => Math.max(...result.idle));
  const mean = worst.reduce((sum, value) => sum + value, 0) / worst.length;
  console.log(`${label}: key without effect, worse player, mean ${mean.toFixed(1)} s (${percent(mean, roundSeconds)}), highest round ${Math.max(...worst).toFixed(1)} s`);
}

export function reportScores(label, cell) {
  const mean = (pick) => (cell.results.reduce((sum, result) => sum + pick(result.score), 0) / cell.results.length).toFixed(1);
  console.log(`${label}: mean higher score ${mean((score) => Math.max(...score))}, mean lower score ${mean((score) => Math.min(...score))}`);
}
