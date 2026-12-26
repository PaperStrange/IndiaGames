import { createRandom } from '../shared.mjs';

// 长度 px，时间秒。heightPower：水高 = 起身比例 ** heightPower
export const PITCH_RULES = {
  roundSeconds: 60, tubWidth: 1200, halves: [[120, 520], [680, 1080]], walkSpeed: 260,
  riseSeconds: 0.9, dryRise: 0.3, longestLiftSeconds: 1.5, restSeconds: 0.25, swellSpeed: 520,
  keptAtWall: 2 / 3, keptAtBather: 2 / 3, crownHeight: 0.6, smallestSwell: 0.2, heightPower: 1,
  tumbleSeconds: 1, kickHeight: 0.3, protectedSeconds: 1.6, sumReach: 60, fullPoints: 1,
};
// 假设：与设计者相同的人为误差，便于比较
const HUMAN = { arrivalDeviation: 0.12, missFront: 0.2, missBehind: 0.3, pressDelay: [0.05, 0.4] };
const STEP = 1 / 60;

// plan.kind: act | never | dodge | reply | behind | hold | mash | clock
// plan.height 目标起身比例；plan.ahead 坐下前向前看的秒数；plan.wallDistance 固定座位；plan.extra 计时加按
export function playRound(rules, plans, seed, muted = null) {
  const streams = [0, 1].map((index) => ({
    hands: createRandom(seed * 7 + index + 1), seat: createRandom(seed * 7 + index + 3), eyes: createRandom(seed * 7 + index + 5),
  }));
  const bathers = rules.halves.map(([low, high], index) => ({
    x: (low + high) / 2, targetX: (low + high) / 2, liftedAt: null, restUntil: 0, tumbleUntil: -1, protectedUntil: 0,
    kicked: true, lastPressAt: 0, nextPressAt: streams[index].hands.between(0.1, 0.6), owed: 0,
  }));
  const scores = [0, 0];
  const stats = { atFifty: null, fullTimes: [], ownWater: 0, dead: [0, 0], deadWithRest: [0, 0] };
  let swells = [];
  let now = 0;
  const riseOf = (bather) => (bather.liftedAt === null ? 0 : Math.min(1, (now - bather.liftedAt) / rules.riseSeconds));
  const send = (owner, x, height, full) => {
    for (const direction of [-1, 1]) swells.push({ owner, x, direction, height, full, turned: false, passed: new Set([owner]), seen: [null, null] });
  };
  const threatsFor = (index) => {
    const times = [];
    for (const swell of swells) {
      if (swell.height < rules.crownHeight) continue;
      const gap = (bathers[index].x - swell.x) * swell.direction;
      if (gap < -30) continue;
      if (swell.seen[index] === null) {
        const behind = (index === 0) === (swell.direction > 0);
        const { eyes } = streams[index];
        swell.seen[index] = { missed: eyes.next() < (behind ? HUMAN.missBehind : HUMAN.missFront), error: eyes.normal(HUMAN.arrivalDeviation) };
      }
      if (!swell.seen[index].missed) times.push(gap / rules.swellSpeed + swell.seen[index].error);
    }
    return times;
  };
  const keyDown = (index) => {
    const bather = bathers[index];
    const plan = plans[index];
    const lifted = bather.liftedAt !== null;
    if (muted !== null && muted.index === index && now >= muted.from) return false;
    if (plan.kind === 'never') return false;
    if (plan.kind === 'hold') return true;
    if (plan.kind === 'mash') return Math.floor(now * 15) % 2 === 0;
    if (plan.kind === 'clock') return lifted ? riseOf(bather) < plan.height : now - bather.lastPressAt >= plan.interval;
    const threats = threatsFor(index);
    const lead = (rules.dryRise * rules.riseSeconds) + 0.11;
    const dodge = threats.some((time) => time < (lifted ? Math.max(lead, plan.ahead ?? 0) : lead) && time > -0.12);
    let attacks = plan.kind === 'act';
    if (plan.kind === 'behind') attacks = now >= rules.roundSeconds - 15 || scores[index] < scores[1 - index] - 1;
    if (plan.kind === 'reply') attacks = bather.owed > 0;
    if (!lifted) {
      const extra = plan.extra !== undefined && now - bather.lastPressAt >= plan.extra;
      return dodge || extra || (attacks && now >= bather.nextPressAt);
    }
    return dodge || (attacks && riseOf(bather) < plan.height);
  };

  for (let tick = 1; tick <= Math.round(rules.roundSeconds / STEP); tick += 1) {
    now = tick * STEP;
    if (stats.atFifty === null && now >= rules.roundSeconds - 10) stats.atFifty = [...scores];
    bathers.forEach((bather, index) => {
      const plan = plans[index];
      if (now < bather.tumbleUntil) {
        const canKick = !bather.kicked && now >= bather.tumbleUntil - rules.tumbleSeconds / 2;
        if (!canKick) { stats.dead[index] += STEP; stats.deadWithRest[index] += STEP; }
        const isMuted = muted !== null && muted.index === index && now >= muted.from;
        if (canKick && !isMuted && !['never', 'dodge'].includes(plan.kind)) {
          bather.kicked = true;
          send(index, bather.x, rules.kickHeight, false);
        }
        return;
      }
      if (now < bather.restUntil) stats.deadWithRest[index] += STEP;
      const down = keyDown(index);
      if (bather.liftedAt === null) {
        const way = bather.targetX - bather.x;
        bather.x += Math.sign(way) * Math.min(Math.abs(way), rules.walkSpeed * STEP);
        if (down && now >= bather.restUntil) {
          bather.liftedAt = now;
          bather.lastPressAt = now;
          bathers[1 - index].owed = 1;
        }
      } else if (!down || now - bather.liftedAt >= rules.longestLiftSeconds) {
        const rise = riseOf(bather);
        send(index, bather.x, rise ** rules.heightPower, rise >= 0.95);
        bather.liftedAt = null;
        bather.owed = 0;
        bather.restUntil = now + rules.restSeconds;
        bather.nextPressAt = bather.restUntil + streams[index].hands.between(...HUMAN.pressDelay);
        const [low, high] = rules.halves[index];
        const roll = streams[index].seat.between(low, high);
        bather.targetX = roll;
        if (plan.wallDistance !== undefined) bather.targetX = index === 0 ? plan.wallDistance : rules.tubWidth - plan.wallDistance;
      }
    });
    for (const swell of swells) {
      const before = swell.x;
      swell.x += swell.direction * rules.swellSpeed * STEP;
      if (swell.x < 0 || swell.x > rules.tubWidth) {
        swell.direction *= -1;
        swell.height *= rules.keptAtWall;
        swell.turned = true;
        swell.passed.clear();
      }
      bathers.forEach((bather, index) => {
        if (swell.passed.has(index) || (before - bather.x) * (swell.x - bather.x) > 0) return;
        swell.passed.add(index);
        // 自己刚坐出的水在碰到浴缸边之前不算，这是文字里没有写明的情况
        const here = swells.filter((other) => Math.abs(other.x - bather.x) <= rules.sumReach && (other.owner !== index || other.turned))
          .reduce((sum, other) => sum + other.height, 0);
        swell.height *= rules.keptAtBather;
        if (here < rules.crownHeight || riseOf(bather) >= rules.dryRise || now < bather.protectedUntil) return;
        // fullPoints：对方完整起身后坐出的水打掉泡沫时的分数
        scores[1 - index] += swell.full && swell.owner !== index ? rules.fullPoints : 1;
        if (swell.owner === index) stats.ownWater += 1;
        if (swell.full && swell.owner !== index) stats.fullTimes.push(now);
        bather.liftedAt = null;
        bather.kicked = false;
        bather.tumbleUntil = now + rules.tumbleSeconds;
        bather.protectedUntil = now + rules.protectedSeconds;
        bather.nextPressAt = bather.tumbleUntil + streams[index].hands.between(...HUMAN.pressDelay);
      });
    }
    swells = swells.filter((swell) => swell.height >= rules.smallestSwell);
  }
  return { scores, seconds: now, ...stats };
}

export function duel(rules, first, second, rounds = 200) {
  const total = { win: 0, loss: 0, draw: 0, points: 0, own: 0, early: 0, moments: 0, times: [], seconds: 0, dead: 0, deadWithRest: 0 };
  for (let round = 0; round < rounds; round += 1) {
    const side = round % 2;
    const result = playRound(rules, side ? [second, first] : [first, second], round + 1);
    const [mine, theirs] = [result.scores[side], result.scores[1 - side]];
    if (mine > theirs) total.win += 1;
    else if (mine < theirs) total.loss += 1;
    else total.draw += 1;
    total.points += (mine + theirs) / rounds;
    total.own += result.ownWater / rounds;
    total.moments += result.fullTimes.length / rounds;
    if (result.fullTimes.length > 0) total.times.push(result.fullTimes[0]);
    if (result.fullTimes[0] <= 15) total.early += 1;
    total.seconds = Math.max(total.seconds, result.seconds);
    total.dead = Math.max(total.dead, result.dead[side]);
    total.deadWithRest = Math.max(total.deadWithRest, result.deadWithRest[side]);
  }
  const share = (count) => Number(((100 * count) / rounds).toFixed(1));
  total.times.sort((a, b) => a - b);
  return {
    win: share(total.win), loss: share(total.loss), draw: share(total.draw), points: total.points.toFixed(1), ownWater: total.own.toFixed(1),
    early: share(total.early), moments: total.moments.toFixed(1), median: total.times[Math.floor(total.times.length / 2)]?.toFixed(1) ?? 'none',
    seconds: total.seconds.toFixed(1), dead: total.dead.toFixed(1), deadWithRest: total.deadWithRest.toFixed(1),
  };
}

export function turnedRounds(rules, plan, rounds = 1000) {
  const count = { turned: 0, counted: 0 };
  for (let seed = 1; seed <= rounds; seed += 1) {
    const result = playRound(rules, [plan, plan], seed);
    const [a, b] = result.atFifty;
    if (a === b) continue;
    count.counted += 1;
    const leader = a > b ? 0 : 1;
    const leads = (scores) => scores[leader] > scores[1 - leader];
    if (leads(result.scores)) continue;
    if (leads(playRound(rules, [plan, plan], seed, { index: 1 - leader, from: rules.roundSeconds - 10 }).scores)) count.turned += 1;
  }
  return count;
}
