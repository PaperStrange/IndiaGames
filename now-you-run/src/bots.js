// 自动操作的玩家，纯函数，不依赖 Phaser：看到一局，返回这一刻的操作。浏览器检查用它们代替两个人，tests/balance.mjs 用它们比较计划。
//
// view 是 bot 看到的一局，形状与 rules.js 的 round 相同，只有对手的部分是 REACTION_SECONDS 之前的样子（见 createViewer）。
// 返回的操作是 { x, y, act }：x 与 y 是 -1、0 或 1，表示按住的方向；act 为 true 时按一次动作键。
import { canPounce, HUNTER_OF, hunterIndex } from './rules.js';
import { TUNING } from './tuning.js';

export const REACTION_SECONDS = 0.3;
const REST = { x: 0, y: 0, act: false };
const DIRECTIONS = [-1, 0, 1].flatMap((x) => [-1, 0, 1].map((y) => ({ x, y }))).filter(({ x, y }) => x !== 0 || y !== 0);
// 与目标的距离在一个轴上小于这个值时，不再按这个轴的方向键
const ARRIVED_WORLD_PIXELS = 10;
const POUNCE_WORLD_PIXELS = TUNING.pounce.speed * TUNING.pounce.seconds;
// 逃跑的时候往前看这么远，选出离追的玩家最远的方向
const LOOK_AHEAD_WORLD_PIXELS = 130;

const distanceBetween = (from, to) => Math.hypot(to.x - from.x, to.y - from.y);
const axisToward = (from, to) => (Math.abs(to - from) <= ARRIVED_WORLD_PIXELS ? 0 : Math.sign(to - from));
const walkTo = (player, goal) => ({ x: axisToward(player.x, goal.x), y: axisToward(player.y, goal.y), act: false });

// 按住的方向与到目标的方向之间的 cos 值，1 表示正对着目标
function aim({ x, y }, from, to) {
  const length = Math.hypot(x, y) * distanceBetween(from, to);
  return length === 0 ? 0 : (x * (to.x - from.x) + y * (to.y - from.y)) / length;
}

// 离开 rival，同时尽量靠近 goal。goalShare 是靠近 goal 的比重，从 0 到 1
function walkAway(player, rival, goal, goalShare) {
  const { left, right, top, bottom } = TUNING.field;
  let chosen = REST;
  let chosenValue = -Infinity;
  for (const { x, y } of DIRECTIONS) {
    const share = LOOK_AHEAD_WORLD_PIXELS / Math.hypot(x, y);
    const next = { x: Math.min(right, Math.max(left, player.x + x * share)), y: Math.min(bottom, Math.max(top, player.y + y * share)) };
    const value = distanceBetween(next, rival) - (goal === null ? 0 : goalShare * distanceBetween(next, goal));
    if (value > chosenValue) {
      chosen = { x, y, act: false };
      chosenValue = value;
    }
  }
  return chosen;
}

// 离 player 最近的、踩上去就会成为 animal 的 pad
const findPad = (animal, player) =>
  TUNING.pads
    .filter((pad) => pad.animal === animal)
    .reduce((nearest, pad) => (distanceBetween(player, pad) < distanceBetween(player, nearest) ? pad : nearest));

// 最近的 cheese，离对手更近的那些算作更远。一块也没有的时候返回 null
function chooseCheese(view, player, rival) {
  let chosen = null;
  let chosenCost = Infinity;
  for (const cheese of view.cheeses) {
    if (cheese.restSecondsLeft > 0) continue;
    const own = distanceBetween(player, cheese);
    const cost = own + (distanceBetween(rival, cheese) < own ? 300 : 0);
    if (cost < chosenCost) {
      chosen = cheese;
      chosenCost = cost;
    }
  }
  return chosen;
}

// 一个计划由几个距离（world 像素）与一个选择组成：
//   chases  对手在这个距离以内时追他，更远的时候让两个人变成同样的动物，然后去吃 cheese
//   guards  追的时候站在对手与他需要的 pad 之间
//   flees   追的玩家在这个距离以内时离开他
//   turns   没有在追的时候，能让自己成为追的一方的 pad 在这个距离以内就走过去
//   leaps   对手在这个距离以内时扑过去或者扑开，0 表示从不 pounce
export const createPlan = ({ chases, guards, flees, turns, leaps }) => (view, index) => {
  const player = view.players[index];
  const rival = view.players[1 - index];
  const hunter = hunterIndex(view);
  const distance = distanceBetween(player, rival);
  const mayLeap = canPounce(view, index) && distance <= leaps;
  const cheese = chooseCheese(view, player, rival);

  if (hunter === index) {
    // 正在追的玩家不能吃 cheese，所以他踩上对手那种动物的 pad，两个人就谁也不追谁
    if (distance > chases) return walkTo(player, findPad(rival.animal, player));
    const escape = guards ? findPad(HUNTER_OF[player.animal], rival) : null;
    // 对手离他需要的 pad 比自己离对手更近时，站到两者之间
    const goal =
      escape !== null && distance > 200
        ? { x: rival.x + (escape.x - rival.x) * 0.45, y: rival.y + (escape.y - rival.y) * 0.45 }
        : { x: rival.x + rival.velocityX * REACTION_SECONDS, y: rival.y + rival.velocityY * REACTION_SECONDS };
    const move = walkTo(player, goal);
    return { ...move, act: mayLeap && aim(move, player, rival) > 0.8 };
  }

  const pad = findPad(HUNTER_OF[rival.animal], player);
  const padDistance = distanceBetween(player, pad);
  if (hunter !== null && distance <= flees) {
    // 离开的方向仍然偏向能让自己追他的 pad；对手挡在前面时先绕开他
    const move = walkAway(player, rival, padDistance <= turns ? pad : cheese, 0.7);
    return { ...move, act: mayLeap && aim(move, player, rival) < 0.2 };
  }
  if (padDistance <= turns) return walkTo(player, pad);
  return cheese === null ? REST : walkTo(player, cheese);
};

const FAR = 2000;
const LEAP_NEAR = POUNCE_WORLD_PIXELS + TUNING.catch.distance - 20;

const NEAR_PAD = 350;

// 每一项前面的一句是玩家会怎样描述这个计划
export const PLANS = {
  // 附近有 pad 就换成追的一方，然后一直追
  turnAndHunt: createPlan({ chases: FAR, guards: false, flees: 220, turns: NEAR_PAD, leaps: LEAP_NEAR }),
  // 一直逃，一直吃；轮到自己追的时候才追
  runAndEat: createPlan({ chases: FAR, guards: false, flees: 220, turns: 0, leaps: LEAP_NEAR }),
  // 变成与对手同样的动物，安安静静地吃
  makePeace: createPlan({ chases: 0, guards: false, flees: 220, turns: NEAR_PAD, leaps: LEAP_NEAR }),
  // 追的时候挡住对手需要的 pad
  guardThePad: createPlan({ chases: FAR, guards: true, flees: 220, turns: NEAR_PAD, leaps: LEAP_NEAR }),
  // 不管多远，先去 pad
  padFirst: createPlan({ chases: FAR, guards: false, flees: 220, turns: FAR, leaps: LEAP_NEAR }),
  // 从来不追：总是走向 cheese，被追的时候去踩有圆环的 pad
  neverHunt: (view, index) => {
    const player = view.players[index];
    const rival = view.players[1 - index];
    if (hunterIndex(view) === 1 - index) return walkTo(player, findPad(HUNTER_OF[rival.animal], player));
    const cheese = chooseCheese(view, player, rival);
    return cheese === null ? REST : walkTo(player, cheese);
  },
  // 只用动作键：站着不动，能扑就扑
  oneKey: (view, index) => ({ x: 0, y: 0, act: canPounce(view, index) }),
  stand: () => REST,
};

// bot 每过这么多步重新决定一次方向，人的手也不会每 1/60 秒换一次方向
const STEPS_PER_DECISION = 5;

// 按照 plan 操作玩家 index 的电脑。每一步调用一次 decide(round)，返回这一步的 { x, y, act }。
// 标题画面上的单人游戏与 tests/duel.mjs 使用它
export function createComputer(plan, index, stepsPerSecond) {
  const viewer = createViewer(stepsPerSecond);
  let input = REST;
  let stepNumber = 0;
  return {
    decide(round) {
      viewer.remember(round);
      // 按下是一瞬间的事，方向一直按住到下一次决定
      input = stepNumber % STEPS_PER_DECISION === 0 ? plan(viewer.see(round, index), index) : { ...input, act: false };
      stepNumber += 1;
      return input;
    },
  };
}

// 记住过去的一局。remember 每一步调用一次；see(round, index) 返回玩家 index 看到的样子，对手的位置与动物是 REACTION_SECONDS 之前的
export function createViewer(stepsPerSecond) {
  const delaySteps = Math.round(REACTION_SECONDS * stepsPerSecond);
  const history = [];
  return {
    remember({ players }) {
      history.push(players);
      if (history.length > delaySteps + 1) history.shift();
    },
    see: (round, index) => ({ ...round, players: round.players.map((player, position) => (position === index ? player : history[0][position])) }),
  };
}
