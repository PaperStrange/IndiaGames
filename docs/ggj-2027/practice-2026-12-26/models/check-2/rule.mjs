// "Who Put Me in Reverse?" 的独立 model：规则、司机与各种打法
export const RULE = {
  roundSeconds: 75, islandRadius: 280, speed: 260, turnRadiansPerSecond: 3.6,
  startOffset: 130, startDucks: 3, roofDucks: 3, pondDucks: 1, restSeconds: 0.5,
  duckNearest: 0.55, duckFarthest: 0.85, duckReach: 44, duckRestSeconds: 1.5,
  glowSeconds: 1.5, splashSeconds: 1.2, carGap: 44, openingSeconds: 0.7,
  // 以下各项是修改用的，这里的值表示原文的规则
  creakSeconds: 0, emptyRefillSeconds: 0, isTieByPulls: true, isEverySplashPoint: false, isRestShared: false,
};
export const HAND = {
  replanSeconds: 0.12, lookSeconds: 0.9, answerLow: 0.28, answerHigh: 0.48, pressLow: 0.05, pressHigh: 0.2,
  tailRoom: 110, ownRoom: 130, fullRoofSeconds: 3, cautionRoom: 130, caution: 1.5,
};
const STEP = 1 / 60;
const LOOK_STEP = 0.06;
const CENTER = { x: 0, y: 0 };

function randomStream(seed) {
  let state = seed >>> 0;
  return (low, high) => {
    state = (state + 0x9e3779b9) >>> 0;
    let value = Math.imul(state ^ (state >>> 16), 0x21f0aaad);
    value = Math.imul(value ^ (value >>> 15), 0x735a2d97);
    return low + ((high - low) * ((value ^ (value >>> 15)) >>> 0)) / 4294967296;
  };
}

function drive(car, steer, gear, seconds) {
  car.heading += steer * RULE.turnRadiansPerSecond * seconds;
  car.x += Math.cos(car.heading) * gear * RULE.speed * seconds;
  car.y += Math.sin(car.heading) * gear * RULE.speed * seconds;
}
const poseOf = ({ x, y, heading }) => ({ x, y, heading });
const isInWater = (pose) => Math.hypot(pose.x, pose.y) > RULE.islandRadius;

// 沿 gear 的反方向到水边的距离
function roomBehind(pose, gear) {
  const directionX = -Math.cos(pose.heading) * gear;
  const directionY = -Math.sin(pose.heading) * gear;
  const along = pose.x * directionX + pose.y * directionY;
  return -along + Math.sqrt(Math.max(0, along ** 2 + RULE.islandRadius ** 2 - pose.x ** 2 - pose.y ** 2));
}

function canStayDry(pose, gear) {
  return [0, -1, 1].some((steer) => {
    const probe = poseOf(pose);
    for (let time = 0; time < HAND.lookSeconds; time += LOOK_STEP) {
      drive(probe, steer, gear, LOOK_STEP);
      if (isInWater(probe)) return false;
    }
    return true;
  });
}

// 对手先照旧方向开过按键的延迟，然后在换挡后按旧想法转向，最后才能补救
function isRivalLost(rival, isSure) {
  const probe = poseOf(rival);
  drive(probe, rival.steer, rival.gear, (HAND.pressLow + HAND.pressHigh) / 2 + RULE.creakSeconds);
  const blindSeconds = Math.max(0, (HAND.answerLow + HAND.answerHigh) / 2 - RULE.creakSeconds);
  for (let time = 0; time < blindSeconds; time += LOOK_STEP) {
    drive(probe, rival.steer, -rival.gear, LOOK_STEP);
    if (isInWater(probe)) return true;
  }
  // sure：对手还能拉回去的时候，只算在他回答之前就落水的情况
  if (isSure && rival.ducks > 0) return false;
  return !canStayDry(probe, -rival.gear);
}

// 自己换挡之后，对手又拉回去，这时仍然能留在岛上
function survivesAnswer(car) {
  const probe = poseOf(car);
  drive(probe, car.steer, -car.gear, (HAND.answerLow + HAND.answerHigh) / 2);
  drive(probe, car.steer, car.gear, (HAND.answerLow + HAND.answerHigh) / 2);
  return !isInWater(probe) && canStayDry(probe, car.gear);
}

function chooseSteer(car, target, isCareful, isDiving) {
  let best = 0;
  let bestValue = Infinity;
  for (const steer of [0, -1, 1]) {
    const probe = poseOf(car);
    let nearest = Infinity;
    let value = 0;
    for (let time = 0; time < HAND.lookSeconds; time += LOOK_STEP) {
      drive(probe, steer, car.gear, LOOK_STEP);
      if (!isDiving && Math.hypot(probe.x, probe.y) > RULE.islandRadius - 14) { value += 5000 - time * 1000; break; }
      nearest = Math.min(nearest, Math.hypot(target.x - probe.x, target.y - probe.y));
      if (isCareful && time < 0.4) value += (HAND.caution * Math.max(0, HAND.cautionRoom - roomBehind(probe, car.gear))) / 7;
    }
    value += nearest;
    if (value < bestValue) { bestValue = value; best = steer; }
  }
  return best;
}

// 每种打法 = 转向 (hunt / center / careful / dive) + 按键 (never / edge / look / answer / clock / all)
function wantsPress(car, rival, now, plan, score, index) {
  if (plan.isBehind && now < RULE.roundSeconds - 15 && score[index] + 1 >= score[1 - index]) return false;
  if (car.ducks < (plan.savedDucks ?? 1)) return false;
  const isSelfSafe = car.isSplashed || (plan.press === "look"
    ? canStayDry(car, -car.gear) && (!plan.isSure || rival.ducks === 0 || survivesAnswer(car))
    : roomBehind(car, car.gear) > HAND.ownRoom);
  if (plan.press === "look" && !car.isSplashed && !canStayDry(car, car.gear) && canStayDry(car, -car.gear)) return true;
  const isFull = car.ducks === RULE.roofDucks;
  const isSpare = isFull && now >= Math.max(car.readyAt, car.fullAt) + HAND.fullRoofSeconds;
  const isBeat = plan.beat && isFull && now >= car.lastPullAt + plan.beat;
  const isHit = !rival.isSplashed && (plan.press === "look" ? isRivalLost(rival, plan.isSure) : roomBehind(rival, rival.gear) < HAND.tailRoom);
  return isSelfSafe && (isHit || (!rival.isSplashed && isSpare) || Boolean(isBeat));
}

export function playRound(plans, seed, muted = null) {
  const duckRandom = randomStream(seed * 7919 + 1);
  const backRandom = [randomStream(seed * 7919 + 2), randomStream(seed * 7919 + 3)];
  const handRandom = [randomStream(seed * 7919 + 4), randomStream(seed * 7919 + 5)];
  const cars = [1, -1].map((gear, index) => ({
    x: -RULE.startOffset * gear, y: 0, heading: (-Math.PI / 2) * gear, gear, steer: 0, replanAt: 0, blindUntil: 0,
    readyAt: RULE.openingSeconds, pressAt: Infinity, nextBeatAt: 0, lastPullAt: 0, fullAt: 0, thinkAt: 0, emptyAt: 0,
    ducks: RULE.startDucks, isSplashed: false, backAt: 0, pulls: 0, plan: plans[index],
  }));
  const placeDuck = (freeAt) => {
    const angle = duckRandom(0, Math.PI * 2);
    const distance = RULE.islandRadius * duckRandom(RULE.duckNearest, RULE.duckFarthest);
    return { x: Math.cos(angle) * distance, y: Math.sin(angle) * distance, freeAt };
  };
  const score = [0, 0];
  const idle = [0, 0];
  const idleRun = [0, 0];
  const longestIdle = [0, 0];
  const moments = [];
  const modePulls = { forward: 0, reverse: 0, water: 0 };
  const turns = [];
  const stat = { selfSplashes: 0, accidents: 0, ducksTaken: 0, answerable: 0 };
  let glowUntil = 0;
  let duck = placeDuck(0);
  let leaderBeforeEnd = null;
  const winnerNow = () => {
    const pair = score[0] === score[1] && RULE.isTieByPulls ? cars.map((car) => car.pulls) : score;
    return pair[0] === pair[1] ? null : Number(pair[1] > pair[0]);
  };
  const steps = Math.round(RULE.roundSeconds / STEP);
  for (let step = 0; step < steps; step += 1) {
    const now = step * STEP;
    if (step === steps - 600) leaderBeforeEnd = winnerNow();
    cars.forEach((car, index) => {
      const rival = cars[1 - index];
      const { plan } = car;
      if (RULE.emptyRefillSeconds > 0 && car.ducks === 0 && now >= car.emptyAt + RULE.emptyRefillSeconds) car.ducks = 1;
      const isKeyAlive = now >= car.readyAt && car.ducks > 0;
      if (isKeyAlive) idleRun[index] = 0;
      else { idle[index] += STEP; idleRun[index] += STEP; longestIdle[index] = Math.max(longestIdle[index], idleRun[index]); }
      if ((plan.press === "edge" || plan.press === "look") && isKeyAlive && car.pressAt === Infinity && now >= car.thinkAt) {
        car.thinkAt = now + 0.05;
        if (wantsPress(car, rival, now, plan, score, index)) car.pressAt = now + handRandom[index](HAND.pressLow, HAND.pressHigh);
      }
      if (plan.press === "clock" && now >= car.nextBeatAt) { car.pressAt = now; car.nextBeatAt = now + plan.interval; }
      if (now < car.pressAt) return;
      car.pressAt = Infinity;
      if (!isKeyAlive || (muted?.index === index && step >= steps - 600)) return;
      car.ducks -= 1;
      if (car.ducks === 0) car.emptyAt = now;
      car.pulls += 1;
      car.lastPullAt = now;
      car.readyAt = now + RULE.restSeconds;
      modePulls[car.isSplashed ? "water" : car.gear === 1 ? "forward" : "reverse"] += 1;
      turns.push({ at: now + RULE.creakSeconds, by: index });
      const answerDelay = handRandom[1 - index](HAND.answerLow, HAND.answerHigh);
      rival.blindUntil = now + Math.max(RULE.creakSeconds, answerDelay);
      if (RULE.isRestShared) rival.readyAt = Math.max(rival.readyAt, car.readyAt);
      if (rival.plan.press === "answer") rival.pressAt = Math.max(rival.readyAt, now + (rival.plan.isQuick ? HAND.answerLow : answerDelay));
    });
    while (turns.length > 0 && now >= turns[0].at) {
      const { by } = turns.shift();
      for (const car of cars) { car.gear = -car.gear; car.replanAt = 0; }
      cars[1 - by].flippedAt = now;
      glowUntil = now + RULE.glowSeconds;
    }
    cars.forEach((car, index) => {
      if (car.isSplashed) {
        if (now < car.backAt) return;
        if (car.ducks === 0) car.ducks = RULE.pondDucks;
        Object.assign(car, { isSplashed: false, x: 0, y: 0, heading: backRandom[index](0, Math.PI * 2), replanAt: 0, blindUntil: 0 });
      }
      if (now >= car.replanAt && now >= car.blindUntil) {
        car.replanAt = now + HAND.replanSeconds;
        const isDiving = car.plan.steer === "dive" && car.ducks === 0 && now > glowUntil - 0.4;
        const distance = Math.max(1, Math.hypot(car.x, car.y));
        const water = { x: (car.x / distance) * 400, y: (car.y / distance) * 400 };
        car.steer = chooseSteer(car, isDiving ? water : car.plan.steer === "center" ? CENTER : duck, car.plan.steer === "careful", isDiving);
      }
      drive(car, car.steer, car.gear, STEP);
      if (now >= duck.freeAt && Math.hypot(duck.x - car.x, duck.y - car.y) < RULE.duckReach) {
        if (car.ducks === RULE.roofDucks - 1) car.fullAt = now;
        car.ducks = Math.min(RULE.roofDucks, car.ducks + 1);
        stat.ducksTaken += 1;
        duck = placeDuck(now + RULE.duckRestSeconds);
      }
    });
    const [left, right] = cars;
    const distance = Math.hypot(right.x - left.x, right.y - left.y);
    if (!left.isSplashed && !right.isSplashed && distance > 0 && distance < RULE.carGap) {
      const share = (RULE.carGap - distance) / 2 / distance;
      const [pushX, pushY] = [(right.x - left.x) * share, (right.y - left.y) * share];
      left.x -= pushX; left.y -= pushY; right.x += pushX; right.y += pushY;
    }
    cars.forEach((car, index) => {
      if (car.isSplashed || !isInWater(car)) return;
      car.isSplashed = true;
      car.backAt = now + RULE.splashSeconds;
      const isByRival = now - (car.flippedAt ?? -9) < 1.5;
      if (now >= glowUntil) stat.accidents += 1;
      else if (!isByRival) stat.selfSplashes += 1;
      if (now < glowUntil || RULE.isEverySplashPoint) score[1 - index] += 1;
      if (isByRival) moments.push(now);
    });
  }
  return { winner: winnerNow(), leaderBeforeEnd, score, idle, longestIdle, moments, modePulls, stat, pulls: cars.map((car) => car.pulls), endSecond: steps * STEP };
}
