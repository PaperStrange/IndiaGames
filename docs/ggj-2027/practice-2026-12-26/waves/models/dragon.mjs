import { createRandom, percent } from './shared.mjs';

export const RULES = {
  roundSeconds: 75,
  beatSeconds: 0.6,
  widthSeconds: 0.13,
  beatsPerNoise: 3,
  gapSeconds: 0.6, // 按住 = 留下，放开 = 交给下一个人
  handoverSeconds: 1.5,
  payByNoise: [1, 3, 5, 7], // 同一次拿着时，第 n 段噪声的星
};

// 人的误差是假设：第 n 段噪声更不规则，时间误差与看错的概率都随之增加
const HUMAN = { deviation: [0.075, 0.085, 0.095, 0.105], slip: [0.05, 0.07, 0.09, 0.11] };
const PLAYERS = 4;

// plans[i] 是一次拿着时想留下的噪声段数；0 表示不按键：第一段噪声就打喷嚏
export function playRound(plans, seed, options = {}) {
  const random = createRandom(seed);
  const scores = plans.map(() => 0);
  const sneezes = [];
  let scoresAtTen = null;
  let now = 0;
  let holder = seed % PLAYERS;
  while (now < RULES.roundSeconds) {
    let pocket = 0;
    for (let noise = 0; ; noise += 1) {
      const level = Math.min(noise, 3);
      let sneezeBeat = -1;
      for (let beat = 0; beat < RULES.beatsPerNoise; beat += 1) {
        const failed = Math.abs(random.normal(HUMAN.deviation[level])) > RULES.widthSeconds || random.next() < HUMAN.slip[level];
        if (failed && sneezeBeat < 0) sneezeBeat = beat;
      }
      const still = plans[holder] === 0 || (options.onlyPlayer !== undefined && options.onlyPlayer !== holder && now >= RULES.roundSeconds - 10);
      if (still) sneezeBeat = 0;
      now += (sneezeBeat < 0 ? RULES.beatsPerNoise : sneezeBeat + 1) * RULES.beatSeconds;
      if (now > RULES.roundSeconds) {
        // 天亮时还拿着：口袋里的星归持有人
        scores[holder] += pocket;
        break;
      }
      if (sneezeBeat >= 0) {
        sneezes.push(now);
        pocket = 0;
        break;
      }
      pocket += RULES.payByNoise[level];
      now += RULES.gapSeconds;
      // 最后 12 秒：落后的人留到超过最高分为止，已经超过的人马上交出去
      const lastTurns = now >= RULES.roundSeconds - 12;
      const bestRival = Math.max(...scores.filter((_, index) => index !== holder));
      if (lastTurns ? scores[holder] + pocket > bestRival : noise + 1 >= plans[holder]) break;
    }
    if (now <= RULES.roundSeconds) scores[holder] += pocket;
    now += RULES.handoverSeconds;
    if (scoresAtTen === null && now >= RULES.roundSeconds - 10) scoresAtTen = [...scores];
    holder = (holder + 1) % PLAYERS;
  }
  return { scores, scoresAtTen, sneezes };
}

const rounds = 200;
const winnerOf = (scores) => {
  const best = Math.max(...scores);
  return scores.filter((score) => score === best).length === 1 ? scores.indexOf(best) : -1;
};
for (const keep of [1, 2, 3, 4]) {
  let better = 0;
  let worse = 0;
  let early = 0;
  let count = 0;
  let stars = 0;
  const firsts = [];
  for (let seed = 1; seed <= rounds; seed += 1) {
    const plan = [keep, keep, keep, keep];
    const seat = seed % 2 === 0 ? 0 : 2;
    const act = playRound(plan, seed);
    const wait = playRound(plan.map((value, index) => (index === seat ? 0 : value)), seed);
    if (act.scores[seat] > wait.scores[seat]) better += 1;
    if (act.scores[seat] < wait.scores[seat]) worse += 1;
    stars += act.scores[seat];
    count += act.sneezes.length;
    firsts.push(act.sneezes[0] ?? Infinity);
    if (act.sneezes[0] <= 15) early += 1;
  }
  let turned = 0;
  for (let seed = 1; seed <= 1000; seed += 1) {
    const plan = [keep, keep, keep, keep];
    const full = playRound(plan, seed);
    const leader = winnerOf(full.scoresAtTen);
    if (leader < 0 || winnerOf(full.scores) === leader) continue;
    if (winnerOf(playRound(plan, seed, { onlyPlayer: leader }).scores) === leader) turned += 1;
  }
  firsts.sort((a, b) => a - b);
  console.log(`keep ${keep}: act better ${percent(better, rounds)}, wait better ${percent(worse, rounds)}, stars per player ${(stars / rounds).toFixed(1)}, sneeze within 15 s ${percent(early, rounds)}, sneezes ${(count / rounds).toFixed(1)}, median first ${firsts[100].toFixed(1)}, E2 ${turned} of 1000`);
}
