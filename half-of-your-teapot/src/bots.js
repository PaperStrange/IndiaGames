// 自动操作的玩家，不依赖 Phaser。tests/quick.mjs 与其他检查用它们玩一局，tests/measure-rounds.mjs 用它们量出规则的数值。
//
// 一个 bot 是函数 (field, index) => { x, y, act }：index 是它操作的玩家，x 与 y 是 -1 到 1，表示方向；act 为 true 时按一次动作键。
// field 是某一刻的场地：
//   stepCount  到这一刻为止走完的步数
//   players    [{ x, y, velocityX, velocityY, isBumping, drops, rattleSecondsLeft, restSecondsLeft, safeSecondsLeft, score }]
//   honey      [{ x, y, waitSeconds, taker }]，说明见 src/rules.js
import { distanceBetween, keepInField } from './rules.js';
import { STEPS_PER_SECOND } from './steps.js';
import { TUNING } from './tuning.js';

const { bump, honey: honeyTuning, rattleSeconds, roundSeconds } = TUNING;

// 键盘能够给出的八个方向
const DIRECTIONS = Array.from({ length: 8 }, (unused, index) => ({ x: Math.cos((index * Math.PI) / 4), y: Math.sin((index * Math.PI) / 4) }));
const REST = { x: 0, y: 0, act: false };

// 对画面上新出现的情况，反应需要这么长的时间
const REACTION_SECONDS = 0.3;
const REACTION_STEPS = REACTION_SECONDS * STEPS_PER_SECOND;
const STEPS_PER_STEERING = 6;
// 手的误差：每 0.3 秒换一次，单位是 world 像素
const HAND_ERROR_WORLD_PIXELS = 14;
const HAND_ERROR_COUNT = Math.ceil((roundSeconds * STEPS_PER_SECOND) / REACTION_STEPS) + 1;

// 预计的路线离对手的中心比这个更近时才 bump
const AIM_WORLD_PIXELS = 60;
// 最后这么多秒里，落后或者打平的玩家有一滴蜜就 bump
const LATE_SECONDS = 3;
// 对手离蜜滴更近时，这一滴的代价增加这么多
const RIVAL_NEARER_COST = 60;
// 对手快要发光的时候，对路线的顾虑的大小，以及离开路线多远才放心
const FEAR = 3;
const FEAR_DISTANCE = 110;
const RIVAL_HONEY_DISTANCE = 350;
const HOT_LEAD_SECONDS = 0.35;
// 没有蜜滴时，蜜在这么远以外就用 bump 赶路，并且这一次至少要靠近这么多
const HOP_DISTANCE = 150;
const HOP_GAIN = 110;
const WALK_AHEAD_WORLD_PIXELS = 45;

const direct = ({ x, y }, act) => ({ x, y, act });

// 从 from 沿 direction 前进 seconds 秒的 bump，与以 velocity 移动的 target 之间最近的距离
function missDistance(from, direction, seconds, target, velocityX = 0, velocityY = 0) {
  const apartX = target.x - from.x;
  const apartY = target.y - from.y;
  const closingX = velocityX - direction.x * bump.speed;
  const closingY = velocityY - direction.y * bump.speed;
  const nearestAt = Math.min(seconds, Math.max(0, -(apartX * closingX + apartY * closingY) / (closingX * closingX + closingY * closingY)));
  return Math.sqrt((apartX + closingX * nearestAt) ** 2 + (apartY + closingY * nearestAt) ** 2);
}

function createRandom(seed) {
  let state = seed >>> 0;
  return () => {
    state = (state + 0x6d2b79f5) >>> 0;
    let mixed = Math.imul(state ^ (state >>> 15), state | 1);
    mixed ^= mixed + Math.imul(mixed ^ (mixed >>> 7), mixed | 61);
    return ((mixed ^ (mixed >>> 14)) >>> 0) / 4294967296;
  };
}

function createHandErrors(seed) {
  const random = createRandom(seed);
  // 正态分布的随机数（Box–Muller）
  const spread = () => Math.sqrt(-2 * Math.log(1 - random())) * Math.cos(2 * Math.PI * random()) * HAND_ERROR_WORLD_PIXELS;
  return Array.from({ length: HAND_ERROR_COUNT }, () => ({ x: spread(), y: spread() }));
}

const isFull = (player) => player.drops === honeyTuning.fullDrops;
const workingDropsOf = (player) => player.drops - (player.rattleSecondsLeft > 0 ? 1 : 0);

// 收集者：走向最近的蜜滴，满了之后停下。它从不按动作键
export function gatherHoney(field, index) {
  const player = field.players[index];
  const drops = field.honey.filter(({ waitSeconds }) => waitSeconds === 0);
  if (isFull(player) || drops.length === 0) return REST;
  const nearest = drops.reduce((best, drop) => (distanceBetween(player, drop) < distanceBetween(player, best) ? drop : best));
  const axisToward = (from, to) => (Math.abs(to - from) <= 8 ? 0 : Math.sign(to - from));
  return { x: axisToward(player.x, nearest.x), y: axisToward(player.y, nearest.y), act: false };
}

// pitch 里的 "Act"：取三滴蜜，等到发光再 bump；对手的蜜更多时提早 bump；没有蜜滴时用 bump 赶往远处的蜜；
// 离开快要发光的茶壶的路线。对手与新的蜜滴，它都在 REACTION_SECONDS 之后才看到；自己的茶壶它立刻知道。
// 每一局创建一个新的 bot，因为它记得看到过的场地。seed 决定手的误差
export function createActBot(seed) {
  const handErrors = createHandErrors(seed);
  const seenFields = [];
  let steer = REST;
  let lastTurn = null;

  return (field, index) => {
    const { stepCount } = field;
    seenFields.push(field);
    // 第一项是最近的一次已经过了反应时间的场地；一局刚刚开始时是开始的样子
    while (seenFields.length > 1 && seenFields[1].stepCount <= stepCount - REACTION_STEPS) seenFields.shift();
    const [seen] = seenFields;
    // 每 STEPS_PER_STEERING 步选择一次方向，按键每一次都检查
    const turn = Math.floor(stepCount / STEPS_PER_STEERING);
    const isTurn = turn !== lastTurn;
    lastTurn = turn;

    const me = field.players[index];
    const rival = seen.players[1 - index];
    const rivalVelocity = rival.isBumping ? { x: 0, y: 0 } : { x: rival.velocityX, y: rival.velocityY };
    const missOf = (from, direction, drops) => missDistance(from, direction, bump.secondsByDrops[drops], target, rivalVelocity.x, rivalVelocity.y);
    const handError = handErrors[Math.floor(stepCount / REACTION_STEPS)];
    const target = keepInField(
      {
        x: rival.x + rivalVelocity.x * REACTION_SECONDS + handError.x,
        y: rival.y + rivalVelocity.y * REACTION_SECONDS + handError.y,
      },
      TUNING,
    );

    const secondsLeft = roundSeconds - stepCount / STEPS_PER_SECOND;
    const drops = workingDropsOf(me);
    const isLate = secondsLeft < LATE_SECONDS && me.score <= rival.score;
    const wantsBump = drops === honeyTuning.fullDrops || (isLate && drops > 0) || (drops > 0 && rival.drops > me.drops);
    const canAct = me.restSecondsLeft <= 0;
    if (wantsBump && canAct) {
      let nearestMiss = Infinity;
      let aim = null;
      for (const direction of DIRECTIONS) {
        const miss = missOf(me, direction, drops);
        if (miss < nearestMiss) {
          nearestMiss = miss;
          aim = direction;
        }
      }
      const flightSeconds = Math.max(0, distanceBetween(me, target) - bump.touchDistance) / bump.speed;
      if (nearestMiss < AIM_WORLD_PIXELS && rival.safeSecondsLeft - REACTION_SECONDS < flightSeconds) return direct(aim, true);
    }

    if (!isTurn) return direct(steer, false);

    const isRivalHot = isFull(rival) && REACTION_SECONDS - rival.rattleSecondsLeft > -HOT_LEAD_SECONDS;
    const isHunting = isFull(me) || isLate;
    let goal = isHunting ? target : null;
    if (!isHunting) {
      let lowestCost = Infinity;
      seen.honey.forEach((drop, id) => {
        const now = field.honey[id];
        if (drop.waitSeconds > 0 || (now.waitSeconds > 0 && now.taker === index)) return;
        const distance = distanceBetween(me, drop);
        const rivalDistance = distanceBetween(target, drop);
        const fearCost = isRivalHot ? FEAR * 0.5 * Math.max(0, RIVAL_HONEY_DISTANCE - rivalDistance) : 0;
        const cost = distance + (rivalDistance < distance ? RIVAL_NEARER_COST : 0) + fearCost;
        if (cost < lowestCost) {
          lowestCost = cost;
          goal = drop;
        }
      });
    }

    steer = REST;
    let lowestValue = Infinity;
    for (const direction of DIRECTIONS) {
      const next = keepInField({ x: me.x + direction.x * WALK_AHEAD_WORLD_PIXELS, y: me.y + direction.y * WALK_AHEAD_WORLD_PIXELS }, TUNING);
      let value;
      if (isHunting) value = Math.min(...DIRECTIONS.map((aim) => missOf(next, aim, drops)));
      else value = goal === null ? -0.3 * distanceBetween(next, target) : distanceBetween(next, goal);
      if (isRivalHot && !(isHunting && drops === honeyTuning.fullDrops)) {
        const danger = Math.min(...DIRECTIONS.map((aim) => missDistance(target, aim, bump.secondsByDrops[honeyTuning.fullDrops], next)));
        value += FEAR * Math.max(0, FEAR_DISTANCE - danger);
      }
      if (value < lowestValue) {
        lowestValue = value;
        steer = direction;
      }
    }

    if (me.drops === 0 && canAct && !isHunting && goal !== null && distanceBetween(me, goal) > HOP_DISTANCE) {
      const hopLength = bump.secondsByDrops[0] * bump.speed;
      const end = { x: me.x + steer.x * hopLength, y: me.y + steer.y * hopLength };
      if (distanceBetween(end, goal) < distanceBetween(me, goal) - HOP_GAIN) return direct(steer, true);
    }
    return direct(steer, false);
  };
}
