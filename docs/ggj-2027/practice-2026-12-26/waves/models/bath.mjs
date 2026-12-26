import { createRandom, comparePlans, countTurnedRounds } from './shared.mjs';

// 长度单位 px，时间单位秒，水高 1 = 完整起身后坐下的水高
export const RULES = {
  roundSeconds: 60,
  tubWidth: 1200,
  halves: [[120, 520], [680, 1080]],
  walkSpeed: 260,
  riseSeconds: 0.9,
  dryRise: 0.3,
  longestLiftSeconds: 1.5,
  restSeconds: 0.25,
  swellSpeed: 520,
  keptAtObstacle: 2 / 3,
  crownHeight: 0.6,
  smallestSwell: 0.2,
  tumbleSeconds: 1,
  kickHeight: 0.3,
  protectedSeconds: 1.6,
};

// 人的误差是假设：到达时间的读数误差，以及完全没注意到的概率
const HUMAN = { arrivalDeviation: 0.12, missFront: 0.2, missBehind: 0.3, pressDelay: [0.05, 0.4] };
const STEP = 1 / 60;

function perceive(swell, viewer, bather, random) {
  const fromBehind = (viewer === 0) === (swell.direction > 0);
  const missed = random.next() < (fromBehind ? HUMAN.missBehind : HUMAN.missFront);
  return { missed, error: random.normal(HUMAN.arrivalDeviation) };
}

export function playRound(plans, seed, options = {}) {
  const random = createRandom(seed);
  const bathers = RULES.halves.map(([low, high]) => ({
    x: (low + high) / 2, targetX: (low + high) / 2, lifted: false, liftedAt: 0, restUntil: 0,
    tumbleUntil: -1, protectedUntil: 0, nextPressAt: random.between(0.1, 0.6),
  }));
  const result = { scores: [0, 0], scoresAtTen: null, moments: [], longestOff: RULES.restSeconds };
  let swells = [];
  let now = 0;

  const send = (owner, x, height) => {
    for (const direction of [-1, 1]) {
      swells.push({ owner, x, direction, height, full: height >= 0.95, passed: new Set([owner]), seen: [null, null] });
    }
  };
  const riseOf = (bather) => (bather.lifted ? Math.min(1, (now - bather.liftedAt) / RULES.riseSeconds) : 0);

  // 感知到的下一道能打掉泡沫的水，还有几秒到达
  const nextThreat = (index) => {
    let soonest = Infinity;
    for (const swell of swells) {
      if (swell.height < RULES.crownHeight) continue;
      const gap = (bathers[index].x - swell.x) * swell.direction;
      if (gap < -30) continue;
      swell.seen[index] ??= perceive(swell, index, bathers[index], random);
      if (swell.seen[index].missed) continue;
      soonest = Math.min(soonest, gap / RULES.swellSpeed + swell.seen[index].error);
    }
    return soonest;
  };

  const wantsKeyDown = (index) => {
    const bather = bathers[index];
    const plan = plans[index];
    if (options.mutedPlayer === index && now >= options.muteFrom) return false;
    if (plan === 'never') return false;
    if (plan === 'mash') return Math.floor(now * 15) % 2 === 0; // 每秒 7.5 次
    const threat = nextThreat(index);
    const underThreat = threat < 0.38 && threat > -0.12;
    if (!bather.lifted) return underThreat || (plan !== 'answer' && now >= bather.nextPressAt);
    if (underThreat) return true;
    const wantedRise = { full: 1, quick: 0.35, answer: 0 }[plan];
    return riseOf(bather) < wantedRise;
  };

  for (let tick = 1; tick <= RULES.roundSeconds / STEP; tick += 1) {
    now = tick * STEP;
    if (result.scoresAtTen === null && now >= RULES.roundSeconds - 10) result.scoresAtTen = [...result.scores];
    bathers.forEach((bather, index) => {
      if (now < bather.tumbleUntil) {
        // 翻倒时按一次键：踢出一道低水，单独打不掉泡沫，只能与别的水相加
        const muted = options.mutedPlayer === index && now >= options.muteFrom;
        if (!bather.kicked && now >= bather.tumbleUntil - 0.5 && !muted && ['full', 'quick', 'mash'].includes(plans[index])) {
          bather.kicked = true;
          send(index, bather.x, RULES.kickHeight);
        }
        return;
      }
      const keyDown = wantsKeyDown(index);
      if (!bather.lifted) {
        const move = Math.sign(bather.targetX - bather.x) * Math.min(RULES.walkSpeed * STEP, Math.abs(bather.targetX - bather.x));
        bather.x += move;
        if (keyDown && now >= bather.restUntil) {
          bather.lifted = true;
          bather.liftedAt = now;
        }
      } else if (!keyDown || now - bather.liftedAt >= RULES.longestLiftSeconds) {
        send(index, bather.x, riseOf(bather));
        bather.lifted = false;
        bather.restUntil = now + RULES.restSeconds;
        bather.nextPressAt = bather.restUntil + random.between(...HUMAN.pressDelay);
        bather.targetX = random.between(...RULES.halves[index]);
      }
    });
    for (const swell of swells) {
      const before = swell.x;
      swell.x += swell.direction * RULES.swellSpeed * STEP;
      if (swell.x < 0 || swell.x > RULES.tubWidth) {
        swell.direction *= -1;
        swell.height *= RULES.keptAtObstacle;
        swell.passed.clear();
      }
      bathers.forEach((bather, index) => {
        if (swell.passed.has(index) || (before - bather.x) * (swell.x - bather.x) > 0) return;
        swell.passed.add(index);
        // 叠加：同一处 60 px 之内的水高相加
        const heightHere = swells.filter((other) => Math.abs(other.x - bather.x) <= 60).reduce((sum, other) => sum + other.height, 0);
        const full = swell.full && swell.owner !== index;
        swell.height *= RULES.keptAtObstacle;
        if (heightHere < RULES.crownHeight || riseOf(bather) >= RULES.dryRise || now < bather.protectedUntil) return;
        result.scores[1 - index] += 1;
        if (full) result.moments.push(now);
        bather.lifted = false;
        bather.kicked = false;
        bather.tumbleUntil = now + RULES.tumbleSeconds;
        bather.protectedUntil = now + RULES.protectedSeconds;
        bather.nextPressAt = bather.tumbleUntil + random.between(...HUMAN.pressDelay);
      });
    }
    swells = swells.filter((swell) => swell.height >= RULES.smallestSwell);
  }
  return result;
}

const pairs = [['full', 'full'], ['full', 'never'], ['full', 'answer'], ['full', 'quick'], ['never', 'never'], ['answer', 'answer']];
console.table(pairs.map(([first, second]) => comparePlans(playRound, first, second, 200)));
// Q6：每次翻倒有 1 秒，其中只有一次按键有作用
for (const plan of ['full', 'mash']) {
  let mostHits = 0;
  for (let seed = 1; seed <= 200; seed += 1) mostHits = Math.max(mostHits, playRound([plan, 'full'], seed).scores[1]);
  console.log(`Q6 ${plan}: most tumbles of one player in a round ${mostHits}`);
}
console.log('E2 turned:', countTurnedRounds(playRound, 'full', RULES.roundSeconds, 1000));
