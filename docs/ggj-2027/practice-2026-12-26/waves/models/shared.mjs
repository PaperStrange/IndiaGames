// 可重复的随机序列：同一个 seed 得到同一局
export function createRandom(seed) {
  let state = (seed * 2654435761) >>> 0;
  const next = () => {
    state = (state + 0x6d2b79f5) >>> 0;
    let mixed = Math.imul(state ^ (state >>> 15), 1 | state);
    mixed = (mixed + Math.imul(mixed ^ (mixed >>> 7), 61 | mixed)) ^ mixed;
    return ((mixed ^ (mixed >>> 14)) >>> 0) / 4294967296;
  };
  const between = (low, high) => low + (high - low) * next();
  const normal = (deviation) => deviation * Math.sqrt(-2 * Math.log(1 - next())) * Math.cos(2 * Math.PI * next());
  return { next, between, normal };
}

export const percent = (count, total) => `${((100 * count) / total).toFixed(1)}%`;

// playRound(plans, seed) 返回 { scores, moments, longestOff }。每隔一局交换两边
export function comparePlans(playRound, first, second, rounds) {
  const totals = { first: 0, second: 0, draw: 0, points: 0, early: 0, momentCount: 0, firstTimes: [], longestOff: 0 };
  for (let round = 0; round < rounds; round += 1) {
    const swapped = round % 2 === 1;
    const result = playRound(swapped ? [second, first] : [first, second], round + 1);
    const [mine, theirs] = swapped ? [result.scores[1], result.scores[0]] : result.scores;
    if (mine > theirs) totals.first += 1;
    else if (theirs > mine) totals.second += 1;
    else totals.draw += 1;
    totals.points += mine + theirs;
    totals.momentCount += result.moments.length;
    totals.longestOff = Math.max(totals.longestOff, result.longestOff);
    if (result.moments.length > 0) {
      totals.firstTimes.push(result.moments[0]);
      if (result.moments[0] <= 15) totals.early += 1;
    }
  }
  totals.firstTimes.sort((a, b) => a - b);
  return {
    pair: `${first} / ${second}`,
    firstWins: percent(totals.first, rounds),
    secondWins: percent(totals.second, rounds),
    draws: percent(totals.draw, rounds),
    pointsPerRound: (totals.points / rounds).toFixed(1),
    momentWithin15: percent(totals.early, rounds),
    momentsPerRound: (totals.momentCount / rounds).toFixed(1),
    medianFirst: totals.firstTimes[Math.floor(totals.firstTimes.length / 2)]?.toFixed(1) ?? 'none',
  };
}

// E2：终局前十秒的落后者如果不再按键，领先者是否会赢。mutedPlayer 从 muteFrom 起不按动作键
export function countTurnedRounds(playRound, plan, roundSeconds, rounds) {
  let turned = 0;
  for (let seed = 1; seed <= rounds; seed += 1) {
    const result = playRound([plan, plan], seed);
    const [a, b] = result.scoresAtTen;
    if (a === b) continue;
    const leader = a > b ? 0 : 1;
    const wins = (scores) => scores[leader] > scores[1 - leader];
    if (wins(result.scores)) continue;
    const replay = playRound([plan, plan], seed, { mutedPlayer: 1 - leader, muteFrom: roundSeconds - 10 });
    if (wins(replay.scores)) turned += 1;
  }
  return `${turned} of ${rounds}`;
}
