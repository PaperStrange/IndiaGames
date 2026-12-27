export const STEP_SECONDS = 1 / 60;
export const ARENA = { left: 60, right: 1220, top: 60, bottom: 660 };

// mulberry32：给定 seed 时每一局可以重放
export function createRandom(seed) {
  let state = seed >>> 0;
  return () => {
    state = (state + 0x6d2b79f5) >>> 0;
    let mixed = Math.imul(state ^ (state >>> 15), 1 | state);
    mixed = (mixed + Math.imul(mixed ^ (mixed >>> 7), 61 | mixed)) ^ mixed;
    return ((mixed ^ (mixed >>> 14)) >>> 0) / 4294967296;
  };
}

export const between = (random, low, high) => low + (high - low) * random();
export const distanceBetween = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);

export function directionTo(from, to) {
  const length = distanceBetween(from, to) || 1;
  return { x: (to.x - from.x) / length, y: (to.y - from.y) / length };
}

export function keepInside(figure) {
  figure.x = Math.min(ARENA.right, Math.max(ARENA.left, figure.x));
  figure.y = Math.min(ARENA.bottom, Math.max(ARENA.top, figure.y));
}

// 离开对手，同时离开墙：墙在 220 像素以内开始推回
export function fleeDirection(self, rival) {
  const away = directionTo(rival, self);
  const push = { x: 0, y: 0 };
  const reach = 220;
  push.x += Math.max(0, reach - (self.x - ARENA.left)) / reach;
  push.x -= Math.max(0, reach - (ARENA.right - self.x)) / reach;
  push.y += Math.max(0, reach - (self.y - ARENA.top)) / reach;
  push.y -= Math.max(0, reach - (ARENA.bottom - self.y)) / reach;
  const x = away.x + push.x * 1.3;
  const y = away.y + push.y * 1.3;
  const length = Math.hypot(x, y) || 1;
  return { x: x / length, y: y / length };
}

// 每个第二局交换起始位置；返回 row 与 column 的胜率和 moment 的统计
export function playCell(playRound, rowPlan, columnPlan, rounds = 200, seedBase = 1) {
  const total = { row: 0, column: 0, draw: 0, withMoment: 0, moments: 0, firstSeconds: [], idle: 0, scores: 0, leadLost: 0 };
  for (let index = 0; index < rounds; index += 1) {
    const swapped = index % 2 === 1;
    const plans = swapped ? [columnPlan, rowPlan] : [rowPlan, columnPlan];
    const result = playRound(plans, seedBase + index * 7919);
    const rowSide = swapped ? 1 : 0;
    if (result.winner === -1) total.draw += 1;
    else if (result.winner === rowSide) total.row += 1;
    else total.column += 1;
    const first = result.moments[0];
    if (first !== undefined) total.firstSeconds.push(first);
    if (first !== undefined && first <= 15) total.withMoment += 1;
    if (result.leaderAtTen !== -1 && result.winner !== result.leaderAtTen) total.leadLost += 1;
    total.moments += result.moments.length;
    total.idle += result.idleSeconds[rowSide];
    total.scores += result.scores[0] + result.scores[1];
  }
  total.firstSeconds.sort((a, b) => a - b);
  const percent = (count) => ((100 * count) / rounds).toFixed(1);
  const middle = total.firstSeconds[Math.floor(total.firstSeconds.length / 2)];
  return `${rowPlan} against ${columnPlan}: row wins ${percent(total.row)}%, column wins ${percent(total.column)}%, draws ${percent(total.draw)}%`
    + ` | moment by second 15 in ${percent(total.withMoment)}% of rounds, ${(total.moments / rounds).toFixed(1)} a round, first at ${middle?.toFixed(1)} s (middle round)`
    + ` | key without effect for the row ${(total.idle / rounds).toFixed(1)} s a round | points of both ${(total.scores / rounds).toFixed(1)} | the leader ten seconds before the end does not win in ${percent(total.leadLost)}%`;
}
