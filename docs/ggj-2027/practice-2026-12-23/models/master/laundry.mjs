// Pitch B：白天把袜子晾在自己的院子里，夜里去邻居的院子里拿袜子
import { clamp, makeRandom, printTable } from './common.mjs';

export const RULE = {
  width: 1280,
  height: 720,
  top: 110,
  cycles: 4,
  daySeconds: 8,
  nightSeconds: 12,
  walkSpeed: 340,
  slowPerSock: 0.1,
  armsHold: 3,
  cart: { x: 640, y: 400, radius: 60, socksPerDay: 16, secondsPerSock: 0.3 },
  // 离栅栏越远的一排，每只袜子在天亮时的分数越高：0–200 是 1 分，200–400 是 2 分，400 以上是 3 分
  rowWidth: 200,
  poleSpacing: 70,
  takeReach: 70,
  catchReach: 80,
  // 按键时够不到任何东西就向前扑出去，用 seconds 秒。距离上一次扑出越久，扑得越远，fullAfterSeconds 秒之后最远。
  // 扑出的途中再按一次，就从那一刻开始新的一次
  hop: { distance: 110, seconds: 0.12, fullAfterSeconds: 1.2 },
};
const STEP = 1 / 30;
const SEEN_DELAY_STEPS = 6;
const FENCE_X = 640;
const HOME_X = [60, 1220];

const distanceBetween = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
const yardOf = (point) => (point.x < FENCE_X ? 0 : 1);
const pointsAt = (point) => Math.min(3, 1 + Math.floor(Math.abs(point.x - FENCE_X) / RULE.rowWidth));
const pointsOf = (yard) => yard.reduce((sum, pole) => sum + pointsAt(pole), 0);

export function playRound(plans, seed) {
  const random = makeRandom(seed);
  const bodies = [0, 1].map((index) => ({ x: index === 0 ? 540 : 740, y: 400, socks: 0, hop: 0, hopSpeed: 0, rested: RULE.hop.fullAfterSeconds, hopX: 0, hopY: 0, load: 0, presses: 0, answered: 0, spot: null }));
  const yards = [[], []];
  const scores = [0, 0];
  const stats = [0, 1].map(() => ({ presses: 0, planted: 0, taken: 0, caught: 0, hops: 0, firstTake: 0, firstCatch: 0 }));
  const history = [];
  let cartSocks = 0;
  let tenBefore = null;
  let countedTenBefore = null;

  const pressKey = (index, isDay) => {
    const me = bodies[index];
    const rival = bodies[1 - index];
    me.presses += 1;
    me.answered = rival.presses;
    stats[index].presses += 1;
    const inOwnYard = yardOf(me) === index;
    if (!isDay && inOwnYard && yardOf(rival) === index && distanceBetween(me, rival) <= RULE.catchReach) {
      stats[index].caught += 1;
      const room = RULE.armsHold - me.socks;
      const kept = Math.min(room, rival.socks);
      me.socks += kept;
      for (let extra = kept; extra < rival.socks; extra += 1) yards[index].push({ x: rival.x, y: rival.y });
      rival.socks = 0;
      rival.x = HOME_X[1 - index];
      rival.hop = 0;
      if (stats[index].firstCatch === 0) stats[index].firstCatch = history.length * STEP;
      return;
    }
    if (inOwnYard && me.socks > 0 && yards[index].every((pole) => distanceBetween(pole, me) >= RULE.poleSpacing)) {
      yards[index].push({ x: me.x, y: me.y });
      me.socks -= 1;
      stats[index].planted += 1;
      return;
    }
    if (!isDay && !inOwnYard && me.socks < RULE.armsHold) {
      const near = yards[1 - index].filter((pole) => distanceBetween(pole, me) <= RULE.takeReach).sort((a, b) => distanceBetween(a, me) - distanceBetween(b, me))[0];
      if (near) {
        yards[1 - index].splice(yards[1 - index].indexOf(near), 1);
        me.socks += 1;
        stats[index].taken += 1;
        if (stats[index].firstTake === 0) stats[index].firstTake = history.length * STEP;
        return;
      }
    }
    me.hop = RULE.hop.seconds;
    me.hopSpeed = (RULE.hop.distance * Math.min(1, me.rested / RULE.hop.fullAfterSeconds)) / RULE.hop.seconds;
    me.rested = 0;
    stats[index].hops += 1;
  };

  // 晾袜子的位置：分数与路程的比值最高的空地；row 限定只用某一排（1、2、3），0 表示不限定
  const choosePole = (index, row, phaseLeft) => {
    const me = bodies[index];
    let best = null;
    for (let attempt = 0; attempt < 40; attempt += 1) {
      const away = 30 + random() * 580;
      const spot = { x: index === 0 ? FENCE_X - away : FENCE_X + away, y: RULE.top + 20 + random() * (RULE.height - RULE.top - 40) };
      if (row !== 0 && pointsAt(spot) !== row) continue;
      if (yards[index].some((pole) => distanceBetween(pole, spot) < RULE.poleSpacing + 12)) continue;
      const seconds = distanceBetween(spot, me) / 270;
      if (seconds > phaseLeft - 0.2) continue;
      const worth = pointsAt(spot) / (0.7 + seconds);
      if (best === null || worth > best.worth) best = { ...spot, worth };
    }
    return best;
  };

  const decide = (index, isDay, phaseLeft, isLastCycle) => {
    const plan = plans[index];
    const option = typeof plan === 'object' ? plan : {};
    const me = bodies[index];
    const seen = history[Math.max(0, history.length - 1 - SEEN_DELAY_STEPS)][1 - index];
    const total = pointsOf(yards[index]) + 2;
    const rivalTotal = pointsOf(yards[1 - index]);
    const mayAnswer = seen.presses > me.answered;
    let allowed = true;
    if (plan === 'never') allowed = false;
    if (plan === 'wait' || plan === 'waitGuard') allowed = mayAnswer;
    if (plan === 'behind' && !isLastCycle) allowed = scores[index] + total < scores[1 - index] + rivalTotal;
    const row = option.row ?? 0;
    // 当前是第几轮由 scores 之外的时间推出；lastCycles 是最后按 Act 打的轮数
    const cycleNumber = Math.min(RULE.cycles - 1, Math.floor(((history.length - 1) * STEP) / (RULE.daySeconds + RULE.nightSeconds)));
    if (option.lastCycles && cycleNumber < RULE.cycles - option.lastCycles) allowed = scores[index] + total < scores[1 - index] + rivalTotal + option.margin;
    const armsWanted = option.armsWanted ?? RULE.armsHold;

    if (isDay) {
      if (me.socks < RULE.armsHold && cartSocks > 0 && (me.socks === 0 || distanceBetween(me, RULE.cart) < RULE.cart.radius + 10)) {
        me.spot = null;
        return { goal: RULE.cart, press: plan === 'mash' };
      }
      if (me.socks === 0) return { goal: { x: index === 0 ? 590 : 690, y: 400 }, press: plan === 'mash' };
      if (me.spot === null || yards[index].some((pole) => distanceBetween(pole, me.spot) < RULE.poleSpacing)) me.spot = choosePole(index, row, phaseLeft);
      if (me.spot === null) return { goal: me, press: false };
      const arrived = distanceBetween(me, me.spot) < 14;
      const goal = me.spot;
      if (arrived && allowed) me.spot = null;
      return { goal, press: plan === 'mash' || (arrived && allowed) };
    }

    const thiefHere = yardOf(seen) === index;
    const toThief = distanceBetween(me, seen);
    const atHome = yardOf(me) === index;
    const catching = atHome && thiefHere && toThief <= RULE.catchReach - 8;
    if (catching && allowed) return { goal: seen, press: true };
    const lateRobber = option.robFrom !== undefined && phaseLeft > option.robFrom && atHome;
    const homeAfterRob = option.guardAfter && cycleNumber === RULE.cycles - 1 && atHome && phaseLeft < option.guardAfter;
    const guards = plan === 'guard' || plan === 'waitGuard' || ((lateRobber || homeAfterRob) && me.socks === 0);
    if (thiefHere && atHome && (guards || toThief < (option.catchWithin ?? 230))) return { goal: seen, press: plan === 'mash' };
    if (guards) {
      const poles = yards[index];
      const centre = poles.length > 0 ? { x: poles.reduce((sum, pole) => sum + pole.x, 0) / poles.length, y: poles.reduce((sum, pole) => sum + pole.y, 0) / poles.length } : me;
      const watchX = clamp((centre.x + seen.x) / 2, index === 0 ? 60 : FENCE_X + 40, index === 0 ? FENCE_X - 40 : 1220);
      return { goal: { x: watchX, y: (centre.y + seen.y) / 2 }, press: false };
    }
    const homeX = index === 0 ? FENCE_X - 90 : FENCE_X + 90;
    const secondsHome = Math.abs(me.x - homeX) / (RULE.walkSpeed * (1 - RULE.slowPerSock * me.socks));
    if (atHome && me.socks > 0) {
      if (me.spot === null || yards[index].some((pole) => distanceBetween(pole, me.spot) < RULE.poleSpacing)) me.spot = choosePole(index, row, phaseLeft);
      if (me.spot !== null) {
        const arrived = distanceBetween(me, me.spot) < 14;
        const goal = me.spot;
        if (arrived && allowed) me.spot = null;
        return { goal, press: plan === 'mash' || (arrived && allowed) };
      }
    }
    const rivalClose = !atHome && yardOf(seen) !== index && toThief < 150;
    if (!atHome && (me.socks >= armsWanted || phaseLeft < secondsHome + 0.4 || (rivalClose && me.socks > 0))) {
      me.spot = null;
      return { goal: { x: homeX, y: me.y + (me.y > seen.y ? 80 : -80) * (rivalClose ? 1 : 0) }, press: allowed && plan !== 'never' && rivalClose && toThief < 120 };
    }
    let target = null;
    for (const pole of yards[1 - index]) {
      const guardCost = yardOf(seen) !== index ? Math.max(0, 260 - distanceBetween(pole, seen)) * 2 : 0;
      const cost = (150 + distanceBetween(pole, me) + guardCost) / (1 + pointsAt(pole));
      if (target === null || cost < target.cost) target = { x: pole.x, y: pole.y, cost };
    }
    if (target === null || (atHome && phaseLeft < 2)) return { goal: { x: homeX, y: 400 }, press: false };
    return { goal: target, press: plan === 'mash' || (allowed && !atHome && distanceBetween(me, target) < RULE.takeReach - 10) };
  };

  for (let cycle = 0; cycle < RULE.cycles; cycle += 1) {
    for (const isDay of [true, false]) {
      let phaseLeft = isDay ? RULE.daySeconds : RULE.nightSeconds;
      if (isDay) cartSocks = RULE.cart.socksPerDay;
      for (const body of bodies) body.spot = null;
      while (phaseLeft > 0) {
        history.push(bodies.map((body) => ({ x: body.x, y: body.y, socks: body.socks, presses: body.presses })));
        const order = random() < 0.5 ? [0, 1] : [1, 0];
        for (const index of order) {
          const me = bodies[index];
          let { goal, press } = decide(index, isDay, phaseLeft, cycle === RULE.cycles - 1);
          const dx = goal.x - me.x;
          const dy = goal.y - me.y;
          const distance = Math.hypot(dx, dy);
          // plans[index].lunge：走路途中按固定间隔扑出去，只在这次按键不会晾、拿或抓的时候
          if (plans[index].lunge && !press && distance > 120 && me.rested >= plans[index].lunge) {
            const atHome = yardOf(me) === index;
            const nearSock = !isDay && !atHome && me.socks < RULE.armsHold && yards[1 - index].some((pole) => distanceBetween(pole, me) <= RULE.takeReach);
            press = !(atHome && me.socks > 0) && !nearSock;
          }
          if (press && random() < (plans[index] === 'mash' ? 0.25 : RULE.pressChance ?? 0.6)) {
            me.hopX = distance > 0 ? dx / distance : 1;
            me.hopY = distance > 0 ? dy / distance : 0;
            pressKey(index, isDay);
          }
          if (me.hop > 0) {
            const seconds = Math.min(STEP, me.hop);
            me.x += me.hopX * me.hopSpeed * seconds;
            me.y += me.hopY * me.hopSpeed * seconds;
            me.hop -= STEP;
          } else if (distance > 0) {
            const travel = Math.min(distance, RULE.walkSpeed * (1 - RULE.slowPerSock * me.socks) * STEP);
            me.x += (dx / distance) * travel;
            me.y += (dy / distance) * travel;
          }
          me.rested += STEP;
          me.y = clamp(me.y, RULE.top, RULE.height - 20);
          me.x = isDay ? clamp(me.x, index === 0 ? 20 : FENCE_X, index === 0 ? FENCE_X - 1 : RULE.width - 20) : clamp(me.x, 20, RULE.width - 20);
          if (isDay && cartSocks > 0 && me.socks < RULE.armsHold && distanceBetween(me, RULE.cart) <= RULE.cart.radius) {
            me.load += STEP;
            if (me.load >= RULE.cart.secondsPerSock) { me.load = 0; me.socks += 1; cartSocks -= 1; }
          }
        }
        // 最后 10 秒开始时：已经数过的分数，以及加上此刻挂着的袜子之后的分数
        if (tenBefore === null && cycle === RULE.cycles - 1 && !isDay && phaseLeft <= 10) {
          countedTenBefore = [...scores];
          tenBefore = [0, 1].map((index) => scores[index] + pointsOf(yards[index]));
        }
        phaseLeft -= STEP;
      }
      if (isDay) continue;
      // 天亮：还在邻居院子里的人被送回家，手里的袜子留在那个院子
      bodies.forEach((body, index) => {
        if (yardOf(body) === index) return;
        for (let sock = 0; sock < body.socks; sock += 1) yards[1 - index].push({ x: body.x, y: body.y });
        body.socks = 0;
        body.x = index === 0 ? 540 : 740;
      });
      [0, 1].forEach((index) => { scores[index] += pointsOf(yards[index]); });
    }
  }
  // 一局里最早的一次拿走，不分是谁
  const takes = stats.map((entry) => entry.firstTake).filter((seconds) => seconds > 0);
  for (const entry of stats) entry.firstTakeOfEither = takes.length > 0 ? Math.min(...takes) : 0;
  return { scores, stats, tenBefore, countedTenBefore, endedEarly: false };
}

