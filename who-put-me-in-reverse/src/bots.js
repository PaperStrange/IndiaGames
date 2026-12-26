// 自动操作的司机，不依赖 Phaser。浏览器检查用它们玩一局，tests/bot-duels.mjs 用它们比较打法。
// 打法来自 DESIGN.md 的 "Hands for the bots"，数值来自 docs/ggj-2027/practice-2026-12-26/models/check-2/rule.mjs。
//
// bot 是 (field, index) => { x, y, act }：x 是 -1、0 或 1，表示按住的左右方向键，y 总是 0；act 为 true 时按一次动作键。
// field 是某一刻的场地：
//   { elapsedSeconds, duck: { x, y }, players: [{ x, y, heading, steer, gear, ducks, pulls, isInWater, isKeyAwake }] }
// 坐标与 rules.js 相同，以岛的中心为原点；isKeyAwake 表示开场与按键的休息都已经过去。
// 每个 bot 记住自己的打算，所以一局用一个新的 bot
import { drive, isOffIsland } from './rules.js';
import { TUNING } from './tuning.js';

const HAND = {
  replanSeconds: 0.12,
  thinkSeconds: 0.05,
  answerSeconds: { low: 0.28, high: 0.48 },
  pressSeconds: { low: 0.05, high: 0.2 },
  // 车顶满了这么久之后，多出来的一只鸭子可以随便用掉
  fullRoofSeconds: 3,
};
const LOOK_SECONDS = 0.9;
const LOOK_STEP_SECONDS = 0.06;
const SHORE_MARGIN = 14;
const CAUTION = { room: 130, seconds: 0.4, weight: 1.5 / 7 };
const STEERS = [0, -1, 1];
const MIDDLE = { x: 0, y: 0 };

// 打法：steer 是开向哪里，press 是什么时候拉动拉杆
export const PLANS = {
  act: { steer: 'duck', press: 'sure' },
  wait: { steer: 'middle', press: 'answer' },
  never: { steer: 'duck', press: 'never' },
};

// 可以重现的随机数，0 到 1。bot 的手与游戏使用不同的序列，所以 bot 的快慢不改变鸭子的位置
export function createRandom(seed) {
  let state = (seed * 2654435761) >>> 0;
  return () => {
    state = (state + 0x6d2b79f5) >>> 0;
    let value = Math.imul(state ^ (state >>> 15), 1 | state);
    value = (value + Math.imul(value ^ (value >>> 7), 61 | value)) ^ value;
    return ((value ^ (value >>> 14)) >>> 0) / 4294967296;
  };
}

const middleOf = ({ low, high }) => (low + high) / 2;

// 沿着 steer 开 seconds 秒，途中的每一个位置。每一项是 { pose, time }
function* follow(pose, steer, gear, seconds) {
  let next = pose;
  for (let time = 0; time < seconds; time += LOOK_STEP_SECONDS) {
    next = drive(next, steer, gear, LOOK_STEP_SECONDS, TUNING);
    yield { pose: next, time };
  }
}

const staysDry = (path) => path.every(({ pose }) => !isOffIsland(pose, TUNING));

// 至少有一种转向让车在 LOOK_SECONDS 里留在岛上
const canStayDry = (pose, gear) => STEERS.some((steer) => staysDry(follow(pose, steer, gear, LOOK_SECONDS)));

// 车的后面到水边的距离
function roomBehind({ x, y, heading }, gear) {
  const along = -(x * Math.cos(heading) + y * Math.sin(heading)) * gear;
  return -along + Math.sqrt(Math.max(0, along ** 2 + TUNING.island.radius ** 2 - x ** 2 - y ** 2));
}

// 手按下去之前对手照旧开；换了方向之后，他在回答之前仍然按原来的想法转向。
// 他还有鸭子时，只有在回答之前就落水才算落水；没有鸭子时，回答之后怎么转都留不在岛上也算
function isRivalLost(rival) {
  const atPull = drive(rival, rival.steer, rival.gear, middleOf(HAND.pressSeconds), TUNING);
  const blindPath = [...follow(atPull, rival.steer, -rival.gear, middleOf(HAND.answerSeconds))];
  if (!staysDry(blindPath)) return true;
  return rival.ducks === 0 && !canStayDry(blindPath.at(-1).pose, -rival.gear);
}

// 自己换了方向之后对手又拉回来，车仍然能留在岛上
function survivesAnswer(car) {
  const seconds = middleOf(HAND.answerSeconds);
  const turned = drive(car, car.steer, -car.gear, seconds, TUNING);
  const answered = drive(turned, car.steer, car.gear, seconds, TUNING);
  return !isOffIsland(answered, TUNING) && canStayDry(answered, car.gear);
}

// 三种转向里最好的一种：离目标近，不下水，isCareful 时也在车的后面留出空间
function chooseSteer(car, goal, isCareful) {
  const costOf = (steer) => {
    let nearest = Infinity;
    let cost = 0;
    for (const { pose, time } of follow(car, steer, car.gear, LOOK_SECONDS)) {
      if (Math.hypot(pose.x, pose.y) > TUNING.island.radius - SHORE_MARGIN) {
        cost += 5000 - time * 1000;
        break;
      }
      nearest = Math.min(nearest, Math.hypot(goal.x - pose.x, goal.y - pose.y));
      if (isCareful && time < CAUTION.seconds) cost += CAUTION.weight * Math.max(0, CAUTION.room - roomBehind(pose, car.gear));
    }
    return cost + nearest;
  };
  const costs = STEERS.map(costOf);
  return STEERS[costs.indexOf(Math.min(...costs))];
}

// plan 是 PLANS 的一项，random 返回 0 到 1 之间的数
export function createBot(plan, random) {
  const secondsIn = ({ low, high }) => low + (high - low) * random();
  const memory = { steer: 0, replanAt: 0, blindUntil: 0, thinkAt: 0, pressAt: Infinity, fullAt: 0, rivalPulls: 0, ownPulls: 0, wasFull: true };

  // Act：对手会落水而自己不会，或者自己不换方向就会落水。后一种情况里车顶没有鸭子的司机也按下去，车只会叫一声
  const wantsPull = (car, rival, now) => {
    const isLost = !car.isInWater && !canStayDry(car, car.gear) && canStayDry(car, -car.gear);
    if (isLost) return true;
    if (car.ducks === 0 || rival.isInWater) return false;
    const isSafe = car.isInWater || (canStayDry(car, -car.gear) && (rival.ducks === 0 || survivesAnswer(car)));
    const hasSpareDuck = car.ducks === TUNING.duck.roofLimit && now >= memory.fullAt + HAND.fullRoofSeconds;
    return isSafe && (isRivalLost(rival) || hasSpareDuck);
  };

  return ({ elapsedSeconds: now, duck, players }, index) => {
    const car = players[index];
    const rival = players[1 - index];

    // 任何一方拉动之后都要重新打算；对手拉动之后，手要过一会儿才能回答
    if (rival.pulls !== memory.rivalPulls) {
      const answerSeconds = secondsIn(HAND.answerSeconds);
      memory.blindUntil = now + answerSeconds;
      if (plan.press === 'answer') memory.pressAt = now + answerSeconds;
    }
    if (rival.pulls !== memory.rivalPulls || car.pulls !== memory.ownPulls) memory.replanAt = 0;
    memory.rivalPulls = rival.pulls;
    memory.ownPulls = car.pulls;
    const isFull = car.ducks === TUNING.duck.roofLimit;
    if (isFull && !memory.wasFull) memory.fullAt = now;
    memory.wasFull = isFull;

    if (plan.press === 'sure' && car.isKeyAwake && memory.pressAt === Infinity && now >= memory.thinkAt) {
      memory.thinkAt = now + HAND.thinkSeconds;
      if (wantsPull(car, rival, now)) memory.pressAt = now + secondsIn(HAND.pressSeconds);
    }
    const act = car.isKeyAwake && now >= memory.pressAt;
    if (act) memory.pressAt = Infinity;

    if (now >= memory.replanAt && now >= memory.blindUntil) {
      memory.replanAt = now + HAND.replanSeconds;
      memory.steer = chooseSteer(car, plan.steer === 'middle' ? MIDDLE : duck, plan.press === 'sure');
    }
    return { x: memory.steer, y: 0, act };
  };
}
