// 三个 model 共用的工具：可重复的随机数、几何计算、成对比较
export const WIDTH = 1280;
export const HEIGHT = 720;
export const STEP = 1 / 30;

export function createRandom(seed) {
  let state = (seed * 2654435761) >>> 0;
  const next = () => {
    state = (state + 0x6d2b79f5) >>> 0;
    let t = state;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  const gauss = (deviation) =>
    deviation * Math.sqrt(-2 * Math.log(1 - next())) * Math.cos(2 * Math.PI * next());
  return { next, gauss, between: (low, high) => low + (high - low) * next() };
}

export const distance = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);

export function clampToRoom(point, margin = 30) {
  point.x = Math.min(WIDTH - margin, Math.max(margin, point.x));
  point.y = Math.min(HEIGHT - margin, Math.max(margin, point.y));
  return point;
}

export function moveTowards(point, target, length) {
  const gap = distance(point, target);
  if (gap <= length) {
    point.x = target.x;
    point.y = target.y;
    return;
  }
  point.x += ((target.x - point.x) / gap) * length;
  point.y += ((target.y - point.y) / gap) * length;
}

// 每隔一局交换双方的起始位置；返回 planA 的胜率、planB 的胜率与平局率（百分比）
export function compare(playRound, planA, planB, rounds = 200) {
  const wins = [0, 0];
  const results = [];
  const points = [[], []];
  for (let round = 0; round < rounds; round += 1) {
    const swapped = round % 2 === 1;
    const result = playRound(swapped ? [planB, planA] : [planA, planB], round + 1);
    const [a, b] = swapped ? [result.score[1], result.score[0]] : result.score;
    if (a > b) wins[0] += 1;
    if (b > a) wins[1] += 1;
    results.push(result);
    points[0].push(a);
    points[1].push(b);
  }
  const share = (count) => Math.round((count / rounds) * 1000) / 10;
  return { points: points.map(mean),winA: share(wins[0]), winB: share(wins[1]), draw: share(rounds - wins[0] - wins[1]), results };
}

export function momentShare(results, key) {
  const firsts = results.map((result) => result[key]).filter((times) => times.length > 0).map((times) => times[0]);
  firsts.sort((a, b) => a - b);
  const total = results.length;
  const count = results.reduce((sum, result) => sum + result[key].length, 0);
  return {
    within15: Math.round((firsts.filter((time) => time <= 15).length / total) * 1000) / 10,
    inRound: Math.round((firsts.length / total) * 1000) / 10,
    perRound: Math.round((count / total) * 10) / 10,
    medianFirst: firsts.length ? Math.round(firsts[Math.floor(firsts.length / 2)] * 10) / 10 : null,
  };
}

export const mean = (values) => Math.round((values.reduce((a, b) => a + b, 0) / values.length) * 100) / 100;
