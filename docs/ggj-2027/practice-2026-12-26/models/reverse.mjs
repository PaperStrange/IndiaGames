// "Who Put Me in Reverse?"：两辆不会停的车，每个玩家的动作键切换对手的方向
import { STEP_SECONDS, between, createRandom, reportCell, reportIdle, reportMoment, reportScores, runCell } from "./lib.mjs";

const RULE = {
  roundSeconds: 75,
  islandRadius: 280,
  speed: 260,
  turnRadiansPerSecond: 3.6,
  clunkSeconds: 0,
  startDucks: 3,
  roofDucks: 3,
  pondDucks: 1,
  leverRestSeconds: 0.5,
  splashSeconds: 1.2,
  splashPoints: 1,
  glowSeconds: 1.5,
  duckReach: 44,
  duckRestSeconds: 1.5,
  duckNearest: 0.55,
  duckFarthest: 0.85,
  carGap: 44,
  startOffset: 130,
  openingSeconds: 0.7,
};
const HAND = { replanSeconds: 0.12, answerLow: 0.28, answerHigh: 0.48, pressLow: 0.05, pressHigh: 0.2, tailRoom: 110, ownRoom: 130, fullRoofSeconds: 3,lookSeconds: 0.9 };

const radiusOf = (x, y) => Math.hypot(x, y);

function placeDuck(random) {
  const angle = between(random, 0, Math.PI * 2);
  const distance = RULE.islandRadius * between(random, RULE.duckNearest, RULE.duckFarthest);
  return { x: Math.cos(angle) * distance, y: Math.sin(angle) * distance, restSeconds: 0 };
}

// 司机按他所相信的 gear 预看三种转向，留在岛上的转向里选离目标最近的一个
function chooseSteer(car, target) {
  let best = 0;
  let bestValue = Infinity;
  for (const steer of [0, -1, 1]) {
    let { x, y, heading } = car;
    let nearest = Infinity;
    let penalty = 0;
    for (let time = 0; time < HAND.lookSeconds; time += 0.06) {
      heading += steer * RULE.turnRadiansPerSecond * 0.06;
      x += Math.cos(heading) * car.believedGear * RULE.speed * 0.06;
      y += Math.sin(heading) * car.believedGear * RULE.speed * 0.06;
      if (radiusOf(x, y) > RULE.islandRadius - 14) { penalty = 5000 - time * 1000; break; }
      nearest = Math.min(nearest, Math.hypot(target.x - x, target.y - y));
    }
    const value = penalty + nearest;
    if (value < bestValue) { bestValue = value; best = steer; }
  }
  return best;
}

// 按下之后对手会朝现在的反方向走：那个方向离水的距离
function roomBehind(car) {
  const directionX = -Math.cos(car.heading) * car.gear;
  const directionY = -Math.sin(car.heading) * car.gear;
  const along = car.x * directionX + car.y * directionY;
  return -along + Math.sqrt(along * along + RULE.islandRadius ** 2 - car.x ** 2 - car.y ** 2);
}

function playRound(plans, seed) {
  const random = createRandom(seed);
  const cars = plans.map((plan, index) => ({
    plan, x: index === 0 ? -RULE.startOffset : RULE.startOffset, y: 0,
    heading: index === 0 ? -Math.PI / 2 : Math.PI / 2, gear: index === 0 ? 1 : -1, believedGear: index === 0 ? 1 : -1, believeAt: 0,
    steer: 0, replanAt: 0, leverReadyAt: RULE.openingSeconds, pressAt: Infinity, splashUntil: 0, isSplashed: false,
    nextMashAt: 0, ducks: RULE.startDucks, pulls: 0,
  }));
  const score = [0, 0];
  const idle = [0, 0];
  const moments = [];
  const changes = [];
  let glowUntil = 0;
  let duck = placeDuck(random);
  for (let now = 0; now < RULE.roundSeconds; now += STEP_SECONDS) {
    cars.forEach((car, index) => {
      const rival = cars[1 - index];
      if (now < car.leverReadyAt || car.ducks === 0) idle[index] += STEP_SECONDS;
      if (car.plan === "act" && now >= car.leverReadyAt && car.ducks > 0 && car.pressAt === Infinity && !rival.isSplashed
        && (roomBehind(rival) < HAND.tailRoom || (car.ducks === RULE.roofDucks && now >= car.leverReadyAt + HAND.fullRoofSeconds)) && (car.isSplashed || roomBehind(car) > HAND.ownRoom)) car.pressAt = now + between(random, HAND.pressLow, HAND.pressHigh);
      if (car.plan === "mash" && now >= car.nextMashAt) { car.pressAt = now; car.nextMashAt = now + 1 / 7.5; }
      if (now >= car.pressAt) {
        car.pressAt = Infinity;
        if (now >= car.leverReadyAt && car.ducks > 0) {
          car.ducks -= 1;
          car.pulls += 1;
          glowUntil = now + RULE.glowSeconds;
          car.leverReadyAt = now + RULE.leverRestSeconds;
          // 杆先响一声再换：clunkSeconds 之后两辆车一起换方向，一个朝前，一个朝后
          changes.push({ at: now + RULE.clunkSeconds, by: index });
          rival.believeAt = now + Math.max(RULE.clunkSeconds, between(random, HAND.answerLow, HAND.answerHigh));
          car.believeAt = now + RULE.clunkSeconds;
          if (rival.plan === "answer") rival.pressAt = now + between(random, HAND.answerLow, HAND.answerHigh);
        }
      }
    });
    while (changes.length > 0 && now >= changes[0].at) {
      const { by } = changes.shift();
      for (const car of cars) car.gear = -car.gear;
      cars[1 - by].flippedAt = now;
    }
    cars.forEach((car, index) => {
      if (car.isSplashed) {
        if (now < car.splashUntil) return;
        Object.assign(car, { isSplashed: false, ducks: Math.max(car.ducks, RULE.pondDucks), x: 0, y: 0, heading: between(random, 0, Math.PI * 2), believedGear: car.gear, believeAt: now });
      }
      if (now >= car.believeAt) car.believedGear = car.gear;
      if (now >= car.replanAt && car.believedGear === car.gear) {
        car.replanAt = now + HAND.replanSeconds;
        car.steer = chooseSteer(car, car.plan === "center" ? { x: 0, y: 0 } : duck);
      }
      car.heading += car.steer * RULE.turnRadiansPerSecond * STEP_SECONDS;
      car.x += Math.cos(car.heading) * car.gear * RULE.speed * STEP_SECONDS;
      car.y += Math.sin(car.heading) * car.gear * RULE.speed * STEP_SECONDS;
      if (now >= duck.restSeconds && Math.hypot(duck.x - car.x, duck.y - car.y) < RULE.duckReach) {
        car.ducks = Math.min(RULE.roofDucks, car.ducks + 1);
        duck = placeDuck(random);
        duck.restSeconds = now + RULE.duckRestSeconds;
      }
    });
    if (!cars[0].isSplashed && !cars[1].isSplashed) {
      const [left, right] = cars;
      const distance = Math.hypot(right.x - left.x, right.y - left.y);
      if (distance > 0 && distance < RULE.carGap) {
        const push = (RULE.carGap - distance) / 2 / distance;
        const pushX = (right.x - left.x) * push;
        const pushY = (right.y - left.y) * push;
        left.x -= pushX; left.y -= pushY; right.x += pushX; right.y += pushY;
      }
    }
    cars.forEach((car, index) => {
      if (car.isSplashed || radiusOf(car.x, car.y) <= RULE.islandRadius) return;
      car.isSplashed = true;
      car.splashUntil = now + RULE.splashSeconds;
      // 杆在拉动之后亮 glowSeconds；只有亮着的时候落水才给对手分
      if (now < glowUntil) score[1 - index] += RULE.splashPoints;
      if (now - (car.flippedAt ?? -9) < 1.5) moments.push(now);
    });
  }
  // splash 一样多时，拉杆次数多的人赢；次数也一样多就是平局
  const [first, second] = score[0] === score[1] ? cars.map((car) => car.pulls) : score;
  return { score, idle, moments, winner: first === second ? null : Number(second > first) };
}

Object.assign(RULE, JSON.parse(process.argv[2] ?? "{}"));
Object.assign(HAND, JSON.parse(process.argv[3] ?? "{}"));
console.log(JSON.stringify({ RULE, HAND }));
const cell = (row, column) => runCell(playRound, row, column, 200);
const acting = cell("act", "act");
reportCell("Act / Act", acting);
reportScores("Act / Act", acting);
for (const rival of ["never", "answer", "center", "mash"]) reportCell(`N1 Act / ${rival}`, cell("act", rival));
reportCell("never / never", cell("never", "never"));
reportMoment("N2 splash within 1.5 s of the rival's press", acting);
reportIdle("Q6 Act", acting, RULE.roundSeconds);
reportIdle("Q6 7.5 presses a second", cell("mash", "mash"), RULE.roundSeconds);
