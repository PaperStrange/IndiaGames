// 代替玩家操作的 bot，用于检查与测量。"Act" 是 pitches.md 里 Pitch C 写出的那一种玩法，
// 数值与 docs/ggj-2027/practice-7-2026-12-27/pitch-step/models/check-C/lawn-check.mjs 的 farPlan 相同。
//
// 一个 bot 是 (round, index) => { x, y, act }：x 与 y 是移动向量，act 表示这一刻按下动作键。
// round 是 { stepCount, owner, open, holes, players }，形状见 src/rules.js，浏览器检查从页面里读出同样的形状。
// bot 可以每一步决定一次，也可以隔几步决定一次。
import { cellCount, clamp, closeHole, holeCentre, holeSteps, openHole, roundSteps } from './rules.js';
import { STEPS_PER_SECOND } from './steps.js';
import { TUNING } from './tuning.js';

// 对方与草坪的任何变化，bot 在 0.3 秒之后才看见；它自己撕的洞立刻就知道
const REACTION_STEPS = 18;
const STEPS_BETWEEN_PLANS = 18;
const STEPS_BETWEEN_PRESS_CHECKS = 3;
// 每次计划比较这么多个地方，它们离 bot 最近 NEAREST_PLACE，最远 NEAREST_PLACE + PLACE_RANGE 个 world 像素
const PLACE_COUNT = 26;
const NEAREST_PLACE = 40;
const PLACE_RANGE = 330;
// 洞的中心可以在草坪外面这么远的地方
const PLACE_OUTSIDE = 60;
// 甩出对方算作这么多格子
const TOSS_WORTH = 2;
const SMALLEST_GAIN = 3;
// 现在按下能赢得的格子达到计划的这个比例时才按
const SHARE_OF_PLAN = 0.7;
// 还没有撕开的洞使用的 id，比一局里任何一个洞的 id 都大
const PLANNED_HOLE_ID = 10000000;

const { field, hole: HOLE, gardener } = TUNING;
const RIGHT = field.left + field.columns * field.cellSize;
const BOTTOM = field.top + field.rows * field.cellSize;
const HOLE_STEPS = holeSteps(TUNING);
const ROUND_STEPS = roundSteps(TUNING);

// seed 相同的随机序列相同，每个数在 0 与 1 之间
function createRandom(seed) {
  let state = seed >>> 0;
  return () => {
    state = (state + 0x6d2b79f5) >>> 0;
    let mixed = Math.imul(state ^ (state >>> 15), state | 1);
    mixed ^= mixed + Math.imul(mixed ^ (mixed >>> 7), mixed | 61);
    return ((mixed ^ (mixed >>> 14)) >>> 0) / 4294967296;
  };
}
const gaussian = (random) => Math.sqrt(-2 * Math.log(1 - random())) * Math.cos(2 * Math.PI * random());

// 八个方向里离 (dx, dy) 最近的一个
function eightWay(dx, dy) {
  if (Math.abs(dx) < 3 && Math.abs(dy) < 3) return { x: 0, y: 0 };
  const angle = Math.round(Math.atan2(dy, dx) / (Math.PI / 4)) * (Math.PI / 4);
  return { x: Math.cos(angle), y: Math.sin(angle) };
}

// 全部已知的洞与计划中的洞按时间次序打开、闭合，直到最后一个闭合或者一局结束。
// 返回那时玩家 1 比玩家 2 多几个格子。newHoles 是 known.holes 之外的洞，按撕开的先后排列。
// 一次决定要预见许多次，所以 known 是 typed array 写的草坪，每次决定复制一次；scratch 是推演时改变的那一份
const createLawn = () => ({ owner: new Int8Array(cellCount(TUNING)), open: new Int32Array(cellCount(TUNING)) });
const known = { ...createLawn(), holes: [] };
const scratch = createLawn();
function rememberLawn({ owner, open, holes }) {
  known.owner.set(owner);
  known.open.set(open);
  known.holes = holes;
}
function foresee(newHoles) {
  scratch.owner.set(known.owner);
  scratch.open.set(known.open);
  const waiting = known.holes.slice();
  const coming = newHoles.slice();
  while (waiting.length > 0 || coming.length > 0) {
    const closesAtStep = waiting.length > 0 ? waiting[0].bornAtStep + HOLE_STEPS : Infinity;
    if (coming.length > 0 && coming[0].bornAtStep <= closesAtStep) {
      const hole = coming.shift();
      if (hole.bornAtStep >= ROUND_STEPS) continue;
      openHole(scratch, hole, waiting, TUNING);
      waiting.push(hole);
      continue;
    }
    if (closesAtStep > ROUND_STEPS) break;
    closeHole(scratch, waiting.shift(), TUNING);
  }
  let lead = 0;
  for (const player of scratch.owner) lead += player === 0 ? 1 : -1;
  return lead;
}

// 每一局创建一个新的 bot。seed 决定它比较哪些地方
export function createActBot(seed) {
  const random = createRandom(seed);
  const seen = [];
  let nextPlanStep = 0;
  let nextPressStep = 0;
  let place = null;
  let plannedGain = 0;

  return (round, index) => {
    const { stepCount } = round;
    seen.push(round);
    while (seen.length > 1 && seen[1].stepCount <= stepCount - REACTION_STEPS) seen.shift();
    const [lawn] = seen;
    const me = round.players[index];
    const rivalSeen = lawn.players[1 - index];
    const rival = {
      x: clamp(rivalSeen.x + rivalSeen.velocityX * 0.3, 100, 1180),
      y: clamp(rivalSeen.y + rivalSeen.velocityY * 0.3, 200, 560),
    };
    const ownHoles = round.holes.filter(({ player, bornAtStep }) => player === index && bornAtStep > lawn.stepCount);
    const sign = index === 0 ? 1 : -1;
    const isPlanning = stepCount >= nextPlanStep;
    const isCheckingPress = stepCount >= nextPressStep;
    const isReady = stepCount >= me.readyAtStep;
    let leadWithout = null;
    if (isPlanning || (isCheckingPress && isReady)) {
      rememberLawn(lawn);
      leadWithout = foresee(ownHoles);
    }
    const worthOf = (centre, bornAtStep) => {
      const hole = { ...centre, id: PLANNED_HOLE_ID, player: index, bornAtStep };
      const gain = (sign * (foresee([...ownHoles, hole]) - leadWithout)) / 2;
      return Math.hypot(rival.x - centre.x, rival.y - centre.y) < HOLE.radius ? gain + TOSS_WORTH : gain;
    };

    if (isPlanning) {
      nextPlanStep = stepCount + STEPS_BETWEEN_PLANS;
      let bestValue = -Infinity;
      for (let count = 0; count < PLACE_COUNT; count += 1) {
        const angle = random() * 2 * Math.PI;
        const distance = NEAREST_PLACE + random() * PLACE_RANGE;
        const candidate = {
          x: clamp(me.x + Math.cos(angle) * distance, field.left - PLACE_OUTSIDE, RIGHT + PLACE_OUTSIDE),
          y: clamp(me.y + Math.sin(angle) * distance, field.top - PLACE_OUTSIDE, BOTTOM + PLACE_OUTSIDE),
        };
        const walkSteps = (Math.max(0, Math.hypot(candidate.x - me.x, candidate.y - me.y) - HOLE.reach) / gardener.speed) * STEPS_PER_SECOND;
        const bornAtStep = Math.ceil(stepCount + Math.max(walkSteps, me.readyAtStep - stepCount, 1));
        const gain = worthOf(candidate, bornAtStep);
        const value = (gain + gaussian(random)) / ((bornAtStep - stepCount) / STEPS_PER_SECOND + 0.5 * HOLE.restSeconds + 0.2);
        if (value <= bestValue) continue;
        bestValue = value;
        place = candidate;
        plannedGain = gain;
      }
    }

    let act = false;
    if (isCheckingPress) {
      nextPressStep = stepCount + STEPS_BETWEEN_PRESS_CHECKS;
      if (isReady) {
        const gain = worthOf(holeCentre(me, TUNING), stepCount);
        act = gain >= SMALLEST_GAIN && gain >= SHARE_OF_PLAN * plannedGain;
      }
    }
    const dx = place.x - me.x;
    const dy = place.y - me.y;
    const isThere = Math.hypot(dx, dy) < HOLE.reach * 0.6;
    return { ...(isThere ? { x: 0, y: 0 } : eightWay(dx, dy)), act };
  };
}
