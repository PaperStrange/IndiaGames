// 自动操作的玩家，纯函数：看到 rules.js 的 round，返回这一刻的操作，不依赖 Phaser。
// 返回的操作是 { x, y, act }：x 与 y 是 -1、0 或 1，表示按住的方向；act 为 true 时按一次动作键。
// 同一个 round 总是得到同样的操作，每个玩家与每块石头的差别来自 round.chance
import { canSlap, distanceBetween, secondsToRock } from './rules.js';
import { TUNING } from './tuning.js';

// 影子在身上时，与对手保持的最远距离，以及石头落下之前多久冲过去
const NEAR_WORLD_PIXELS = 190;
const RUN_IN_SECONDS = 0.8;
// 玩家提前这么久看见两人要碰到，再过 reactSeconds 之后按下
const SEEN_AHEAD_SECONDS = 0.3;
const REACT_SECONDS = [0.1, 0.3];
// 看到的距离比够得着的距离小这么多才算碰到
const TOUCH_MARGIN_WORLD_PIXELS = 5;

// 躲开时向前看 FLEE_SLICES 段，每段 FLEE_SLICE_SECONDS 秒；离墙的距离最多算 WALL_WORTH
const FLEE_SLICES = 4;
const FLEE_SLICE_SECONDS = 0.3;
const WALL_WORTH = 150;
// 每隔这么久换一次对方向的偏好，分数最多相差 FLEE_WHIM
const WHIM_SECONDS = 0.5;
const FLEE_WHIM = 160;

const DIRECTIONS = [-1, 0, 1].flatMap((x) => [-1, 0, 1].map((y) => ({ x, y }))).filter(({ x, y }) => x !== 0 || y !== 0);

const clamp = (value, lowest, highest) => Math.min(highest, Math.max(lowest, value));

// 把几个数混合成 0 到 1 之间的一个数，同样的数总是得到同样的结果
function mix(...values) {
  let state = 0x9e3779b9;
  for (const value of values) {
    state = Math.imul(state ^ Math.floor(value * 1048576), 0x85ebca6b);
    state = Math.imul(state ^ (state >>> 13), 0xc2b2ae35);
    state ^= state >>> 16;
  }
  return (state >>> 0) / 4294967296;
}

// 八个方向里最接近 from 到 to 的一个
function stepToward(from, to) {
  const eighth = Math.round(Math.atan2(to.y - from.y, to.x - from.x) / (Math.PI / 4)) * (Math.PI / 4);
  return { x: Math.round(Math.cos(eighth)), y: Math.round(Math.sin(eighth)) };
}

const moveInside = ({ x, y }, { left, right, top, bottom }) => ({ x: clamp(x, left, right), y: clamp(y, top, bottom) });

// 接下来 1.2 秒里让自己离对手最远的方向，对手一直追过来
function fleeStep(round, index) {
  const { players, chance, elapsedSeconds } = round;
  const { field, player: walk } = TUNING;
  const slot = Math.floor(elapsedSeconds / WHIM_SECONDS);
  let best = null;
  let bestScore = -Infinity;
  for (const [number, direction] of DIRECTIONS.entries()) {
    const stride = (walk.speed * FLEE_SLICE_SECONDS) / Math.hypot(direction.x, direction.y);
    let self = players[index];
    let chaser = players[1 - index];
    let score = mix(chance.firstShadow, slot, index, number) * FLEE_WHIM;
    for (let slice = 0; slice < FLEE_SLICES; slice += 1) {
      self = moveInside({ x: self.x + direction.x * stride, y: self.y + direction.y * stride }, field);
      const gap = distanceBetween(self, chaser);
      const share = gap === 0 ? 0 : Math.min(1, (walk.shadowSpeed * FLEE_SLICE_SECONDS) / gap);
      chaser = { x: chaser.x + (self.x - chaser.x) * share, y: chaser.y + (self.y - chaser.y) * share };
      score += distanceBetween(self, chaser);
    }
    score += Math.min(self.x - field.left, field.right - self.x, self.y - field.top, field.bottom - self.y, WALL_WORTH);
    if (score > bestScore) {
      best = direction;
      bestScore = score;
    }
  }
  return best;
}

// 两人之间的距离每秒缩短多少
function closingSpeed(self, rival) {
  const gap = distanceBetween(self, rival);
  if (gap === 0) return 0;
  const [x, y] = [(rival.x - self.x) / gap, (rival.y - self.y) / gap];
  return (self.velocityX - rival.velocityX) * x + (self.velocityY - rival.velocityY) * y;
}

// "Act"：影子在身上时，留在对手附近，石头落下之前冲过去甩尾巴；影子不在身上时，往最远的方向跑，不甩尾巴
export function playAct(round, index) {
  const self = round.players[index];
  const rival = round.players[1 - index];
  if (round.shadowOwner !== index) return { ...fleeStep(round, index), act: false };

  const gap = distanceBetween(self, rival);
  if (secondsToRock(round, TUNING) > RUN_IN_SECONDS) {
    const direction = gap < NEAR_WORLD_PIXELS ? stepToward(rival, self) : stepToward(self, rival);
    return { ...direction, act: false };
  }
  const [shortest, longest] = REACT_SECONDS;
  const reactSeconds = shortest + mix(round.chance.firstShadow, round.rockIndex, index) * (longest - shortest);
  const seenGap = gap - Math.max(0, closingSpeed(self, rival)) * (SEEN_AHEAD_SECONDS - reactSeconds);
  return { ...stepToward(self, rival), act: canSlap(round, index) && seenGap <= TUNING.slap.range - TOUCH_MARGIN_WORLD_PIXELS };
}

// 一直追着对手，影子在身上就甩尾巴，影子不在身上就留在附近。录制与检查用它让影子来回跳
export function playChase(round, index) {
  const self = round.players[index];
  const rival = round.players[1 - index];
  const isOwner = round.shadowOwner === index;
  const gap = distanceBetween(self, rival);
  if (gap <= TUNING.slap.range) return { x: 0, y: 0, act: isOwner && canSlap(round, index) };
  return { ...stepToward(self, rival), act: false };
}
