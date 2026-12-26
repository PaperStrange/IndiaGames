// 自动操作的玩家，不依赖 Phaser。规则写在 DESIGN.md 的 "Hands for the bots"。tests/quick.mjs 用它们玩一局。
//
// createBot(plan, seed) 返回一个 bot：bot(field, index) => { x, y, act }。它记住对手过去的样子，所以每个玩家每一局使用一个新的 bot。
// field 是某一刻的场地：
//   { elapsedSeconds, players: [{ x, y, facing, breathSeconds, canAct, safeSecondsLeft }] }
// players 按玩家编号排列；breathSeconds 没有吸气时是 null，canAct 表示现在按下动作键能开始吸气，safeSecondsLeft 是保护剩下的时间。
// 返回的 x 与 y 是 -1、0 或 1，表示按住的方向；act 表示动作键是否按着。
import { sneezeReach } from './rules.js';
import { TUNING } from './tuning.js';

// 三种打法的数值，长度单位是 world 像素：
//   keepAway      自己还没有吸满时想保持的距离
//   dodges        对手快要吸满时躲开
//   breathes      什么时候开始吸气：'always' 每一次机会；'apart' 对手没有吸气或者离得远；'answer' 对手每吸一次就吸一次
export const PLANS = {
  act: { keepAway: 320, dodges: true, breathes: 'apart' },
  walkIn: { keepAway: 0, dodges: false, breathes: 'always' },
  wait: { keepAway: 380, dodges: true, breathes: 'answer' },
};

const FAR_DISTANCE = 420;
const DANGER_DISTANCE = 340;
const DANGER_SECONDS_BEFORE_FULL = 0.6;
const RELEASE_REACH_SHARE = 0.9;
const SEEING_SECONDS = { from: 0.2, to: 0.35 };
const DECIDING_SECONDS = { from: 0.07, to: 0.15 };
const LOOK_AHEAD_SECONDS = 0.4;
// 离墙不到这么远的位置，对躲开的人来说不太好
const WALL_DISTANCE = 150;
const WALL_WEIGHT = 0.45;
const EIGHTH_TURN = Math.PI / 4;
const REST = { x: 0, y: 0, act: false };

// 由 seed 决定的随机数列，从 0 到 1（mulberry32）
function createRandom(seed) {
  let state = Math.imul(seed, 2654435761) >>> 0;
  return () => {
    state = (state + 0x6d2b79f5) >>> 0;
    let value = Math.imul(state ^ (state >>> 15), 1 | state);
    value = (value + Math.imul(value ^ (value >>> 7), 61 | value)) ^ value;
    return ((value ^ (value >>> 14)) >>> 0) / 4294967296;
  };
}

// 八个方向，编号从 0 到 7，每个相差 45 度，0 朝右
const directionOf = (eighth) => ({ x: Math.round(Math.cos(eighth * EIGHTH_TURN)), y: Math.round(Math.sin(eighth * EIGHTH_TURN)) });
const eighthToward = (from, to) => Math.round(Math.atan2(to.y - from.y, to.x - from.x) / EIGHTH_TURN);
const angleBetween = (one, other) => Math.abs(Math.atan2(Math.sin(one - other), Math.cos(one - other)));

export function createBot(plan, seed) {
  const random = createRandom(seed);
  const between = ({ from, to }) => from + (to - from) * random();
  const past = [];
  let decision = REST;
  let decidesAt = 0;
  let wasRivalBreathing = false;
  let hasBreathToAnswer = false;

  // 0.4 秒之后离对手最远的方向，空旷的地方更好
  const eighthAway = (player, rival) => {
    const { left, top, width, height } = TUNING.field;
    const speed = player.breathSeconds === null ? TUNING.walk.speed : TUNING.walk.breathSpeed;
    let best = 0;
    let bestValue = -Infinity;
    for (let eighth = 0; eighth < 8; eighth += 1) {
      const angle = eighth * EIGHTH_TURN;
      const x = Math.min(left + width, Math.max(left, player.x + Math.cos(angle) * speed * LOOK_AHEAD_SECONDS));
      const y = Math.min(top + height, Math.max(top, player.y + Math.sin(angle) * speed * LOOK_AHEAD_SECONDS));
      const openFloor = Math.min(x - left, left + width - x, WALL_DISTANCE) + Math.min(y - top, top + height - y, WALL_DISTANCE);
      const value = Math.hypot(x - rival.x, y - rival.y) + WALL_WEIGHT * openFloor + 8 * random();
      if (value > bestValue) {
        best = eighth;
        bestValue = value;
      }
    }
    return best;
  };

  const wantsBreath = (rival, distance) => {
    if (plan.breathes === 'apart') return rival.breathSeconds === null || distance > FAR_DISTANCE;
    if (plan.breathes === 'answer') return hasBreathToAnswer;
    return true;
  };

  const decide = (player, rival) => {
    const { fullSeconds } = TUNING.breath;
    const distance = Math.hypot(rival.x - player.x, rival.y - player.y);
    const toward = eighthToward(player, rival);
    const isBreathing = player.breathSeconds !== null;
    const isFull = isBreathing && player.breathSeconds >= fullSeconds;
    const facesRival = angleBetween(toward * EIGHTH_TURN, player.facing) < 0.1;
    if (isFull && !rival.isSafe && facesRival && distance < sneezeReach(player.breathSeconds, TUNING) * RELEASE_REACH_SHARE) {
      return { ...directionOf(toward), act: false };
    }

    const isRivalNearlyFull = rival.breathSeconds !== null && rival.breathSeconds > fullSeconds - DANGER_SECONDS_BEFORE_FULL;
    const isInDanger = plan.dodges && isRivalNearlyFull && distance < DANGER_DISTANCE;
    const movesAway = !isFull && (isInDanger || distance < plan.keepAway);
    const act = isBreathing || (player.canAct && wantsBreath(rival, distance));
    if (act && !isBreathing) hasBreathToAnswer = false;
    return { ...directionOf(movesAway ? eighthAway(player, rival) : toward), act };
  };

  return ({ elapsedSeconds, players }, index) => {
    past.push({ seenAt: elapsedSeconds, ...players[1 - index] });
    while (past.length > 1 && past[1].seenAt <= elapsedSeconds - SEEING_SECONDS.to) past.shift();
    if (elapsedSeconds < decidesAt) return decision;
    decidesAt = elapsedSeconds + between(DECIDING_SECONDS);

    const latestSeenAt = elapsedSeconds - between(SEEING_SECONDS);
    const seen = past.findLast(({ seenAt }) => seenAt <= latestSeenAt) ?? past[0];
    // 位置与动作是晚看见的；看见过的呼吸与保护从那时起过了多久，bot 自己数得出来
    const lateSeconds = elapsedSeconds - seen.seenAt;
    const rival = {
      ...seen,
      breathSeconds: seen.breathSeconds === null ? null : seen.breathSeconds + lateSeconds,
      isSafe: seen.safeSecondsLeft > lateSeconds,
    };
    const isRivalBreathing = rival.breathSeconds !== null;
    if (isRivalBreathing && !wasRivalBreathing) hasBreathToAnswer = true;
    wasRivalBreathing = isRivalBreathing;
    decision = decide(players[index], rival);
    return decision;
  };
}
