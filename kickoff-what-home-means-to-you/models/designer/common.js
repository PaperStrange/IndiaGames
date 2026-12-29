export const STEP = 1 / 60;
export const FIELD = { left: 30, right: 1250, top: 166, bottom: 590 };

export function createRandom(seed) {
  let state = seed >>> 0;
  return () => {
    state = (state + 0x6d2b79f5) >>> 0;
    let mixed = Math.imul(state ^ (state >>> 15), 1 | state);
    mixed = (mixed + Math.imul(mixed ^ (mixed >>> 7), 61 | mixed)) ^ mixed;
    return ((mixed ^ (mixed >>> 14)) >>> 0) / 4294967296;
  };
}

export const clamp = (value, low, high) => Math.max(low, Math.min(high, value));
export const distance = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);

export function directionTo(from, to) {
  const length = distance(from, to);
  return length < 1 ? { x: 0, y: 0 } : { x: (to.x - from.x) / length, y: (to.y - from.y) / length };
}

// 每两局交换一次座位；playRound 返回 { winner, momentTimes, info }
export function runPair(playRound, planA, planB, rounds) {
  const total = { a: 0, b: 0, draw: 0, momentRounds: 0, moments: 0, firstTimes: [], infos: [] };
  for (let round = 0; round < rounds; round += 1) {
    const swapped = round % 2 === 1;
    const result = playRound(swapped ? [planB, planA] : [planA, planB], 1000 + round);
    if (result.winner === -1) total.draw += 1;
    else if ((result.winner === 0) !== swapped) total.a += 1;
    else total.b += 1;
    total.moments += result.momentTimes.length;
    if (result.momentTimes.length > 0) {
      total.firstTimes.push(result.momentTimes[0]);
      if (result.momentTimes[0] <= 15) total.momentRounds += 1;
    }
    total.infos.push(result.info);
  }
  return total;
}

export function describePair(name, total, rounds) {
  const share = (count) => `${((100 * count) / rounds).toFixed(1)}%`;
  const sorted = [...total.firstTimes].sort((x, y) => x - y);
  const middle = sorted.length > 0 ? sorted[Math.floor(sorted.length / 2)].toFixed(1) : 'none';
  const means = Object.keys(total.infos[0]).map((key) => {
    const sum = total.infos.reduce((accumulated, info) => accumulated + info[key], 0);
    return `${key} ${(sum / rounds).toFixed(1)}`;
  });
  return `${name}: row ${share(total.a)}, column ${share(total.b)}, draw ${share(total.draw)} | moment by 15 s ${share(total.momentRounds)}, per round ${(total.moments / rounds).toFixed(1)}, middle first second ${middle} | ${means.join(', ')}`;
}

export function countTurned(playRound, plans, rounds) {
  let changed = 0;
  let turned = 0;
  for (let round = 0; round < rounds; round += 1) {
    const result = playRound(plans, 5000 + round);
    if (result.leaderBeforeEnd === -1 || result.winner === result.leaderBeforeEnd) continue;
    changed += 1;
    const again = playRound(plans, 5000 + round, 1 - result.leaderBeforeEnd);
    if (again.winner === result.leaderBeforeEnd) turned += 1;
  }
  return `E2 of ${rounds}: lead changed ${changed}, turned by a press ${turned}`;
}
