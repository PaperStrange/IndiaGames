// 自动操作的玩家：看到场地，返回这一刻的操作，不依赖 Phaser。tests/quick.mjs 用它们玩一局，tests/bot-duels.mjs 用它们玩许多局。
// 数值与打法来自 DESIGN.md 的 "Hands for the bots" 与 docs/ggj-2027/practice-2026-12-26/check-3.md。
//
// createBot(plan, seed) 返回一个 bot，它是 (field, index) => { x, act }。bot 记住它看见过的 bump，所以每一局都要创建新的 bot。
// field 是某一刻的场地：
//   { elapsedSeconds, players: [{ position, place, canAct, acts }], bumps: [{ id, owner, position, direction, hasTurned }] }
// players 与 bumps 的内容说明见 src/rules.js；canAct 表示这个玩家的动作键现在有作用。
// 返回的 x 是 -1、0 或 1，表示按住的方向；act 为 true 时按一次动作键
import { TUNING } from './tuning.js';

// 跳跃在 bump 到达之前 leadLow 到 leadHigh 秒开始。noticedInFront 与 noticedBehind 是看见一个 bump 的机会，
// 对手按下动作键之后 noticeSeconds 秒，他送出的 bump 才看得见
const HANDS = { leadLow: 0.13, leadHigh: 0.27, noticedInFront: 0.92, noticedBehind: 0.8, noticeSeconds: 0.25 };
// clearSeconds 之内没有 bump 到达的时候才送出自己的 bump；它在另一个 bump 之后 followLow 到 followHigh 秒到达对手。
// 决定送出之后，下一次考虑至少等待 pauseLow 到 pauseHigh 秒
const ATTACK = { clearSeconds: 1, followLow: 0.28, followHigh: 0.7, pauseLow: 0.1, pauseHigh: 0.3 };
// 与目标的距离小于这个值时不再走动
const ARRIVED_WORLD_PIXELS = 3;

// attacks 表示绳子上安全的时候自己送出 bump；answersOnly 表示对手每按一次，自己最多跳一次；
// fromMiddle 是要站的地方离绳子中央的距离，null 表示总是走向对手
export const PLANS = {
  act: { presses: true, attacks: true, answersOnly: false, fromMiddle: null },
  wait: { presses: true, attacks: false, answersOnly: true, fromMiddle: 110 },
  never: { presses: false },
};

const REST = { x: 0, act: false };

// 有 seed 的随机数（mulberry32），返回 0 到 1 之间的数
function createRandom(seed) {
  let state = seed >>> 0;
  return () => {
    state = (state + 0x6d2b79f5) >>> 0;
    let mixed = Math.imul(state ^ (state >>> 15), state | 1);
    mixed ^= mixed + Math.imul(mixed ^ (mixed >>> 7), mixed | 61);
    return ((mixed ^ (mixed >>> 14)) >>> 0) / 4294967296;
  };
}

// 一个 bump 到达 position 的时间，折返之后的那一次也在里面。每一项是 { seconds, hasTurned }
function arrivalsAt({ position: from, direction, hasTurned }, position) {
  const { length } = TUNING.line;
  const { speed } = TUNING.bump;
  const direct = ((position - from) * direction) / speed;
  const arrivals = direct >= 0 ? [{ seconds: direct, hasTurned }] : [];
  if (!hasTurned) {
    const post = direction === 1 ? length : 0;
    arrivals.push({ seconds: (Math.abs(post - from) + Math.abs(post - position)) / speed, hasTurned: true });
  }
  return arrivals;
}

export function createBot(plan, seed) {
  const random = createRandom(seed);
  const between = (low, high) => low + (high - low) * random();
  // noticed 从 bump 的 id 与方向到看见它没有；shownAt 从 bump 的 id 到它能够看见的时刻
  const noticed = new Map();
  const shownAt = new Map();
  let leadSeconds = between(HANDS.leadLow, HANDS.leadHigh);
  let rivalActs = 0;
  let rivalActedAt = -Infinity;
  let answersLeft = 0;
  let attackAt = 0;

  // 自己看见的、会到达 position 的 bump 里最近的一个还有几秒到达，没有时是 Infinity
  const nextArrival = (field, index, position) => {
    let next = Infinity;
    for (const bump of field.bumps) {
      if (!shownAt.has(bump.id)) shownAt.set(bump.id, bump.owner === index ? 0 : rivalActedAt + HANDS.noticeSeconds);
      if (field.elapsedSeconds < shownAt.get(bump.id)) continue;
      for (const { seconds, hasTurned } of arrivalsAt(bump, position)) {
        const key = `${bump.id}:${hasTurned}`;
        // 对手送出的 bump 从前面来，折返之后从背后来；自己的相反
        const isInFront = (bump.owner === index) === hasTurned;
        if (!noticed.has(key)) noticed.set(key, random() < (isInFront ? HANDS.noticedInFront : HANDS.noticedBehind));
        if (noticed.get(key)) next = Math.min(next, seconds);
      }
    }
    return next;
  };

  // 现在跳起，落地送出的 bump 会不会紧跟着另一个 bump 到达对手；绳子上没有 bump 的时候总是送出
  const isGoodAttack = ({ bumps }, own, rival) => {
    if (bumps.length === 0) return true;
    const hitSeconds = TUNING.hop.seconds + Math.abs(rival.position - own.position) / TUNING.bump.speed;
    return bumps
      .flatMap((bump) => arrivalsAt(bump, rival.position))
      .some(({ seconds }) => hitSeconds - seconds > ATTACK.followLow && hitSeconds - seconds < ATTACK.followHigh);
  };

  const decideAct = (field, index, own, rival) => {
    if (!own.canAct) return false;
    if (own.place === 'hang') return true;
    const next = nextArrival(field, index, own.position);
    if (next <= leadSeconds) {
      if (!plan.answersOnly) return true;
      if (answersLeft === 0) return false;
      answersLeft -= 1;
      return true;
    }
    const isFree = plan.attacks && field.bumps.every(({ owner }) => owner !== index) && field.elapsedSeconds >= attackAt;
    if (!isFree || next <= ATTACK.clearSeconds || rival.place === 'hang' || !isGoodAttack(field, own, rival)) return false;
    attackAt = field.elapsedSeconds + between(ATTACK.pauseLow, ATTACK.pauseHigh);
    return true;
  };

  return (field, index) => {
    if (!plan.presses) return REST;
    const own = field.players[index];
    const rival = field.players[1 - index];
    if (rival.acts > rivalActs) {
      answersLeft += rival.acts - rivalActs;
      rivalActs = rival.acts;
      rivalActedAt = field.elapsedSeconds;
    }
    const act = decideAct(field, index, own, rival);
    if (act) leadSeconds = between(HANDS.leadLow, HANDS.leadHigh);

    const side = index === 0 ? -1 : 1;
    const goal = plan.fromMiddle === null ? rival.position + side * TUNING.cat.gap : TUNING.line.length / 2 + side * plan.fromMiddle;
    const distance = goal - own.position;
    return { x: Math.abs(distance) < ARRIVED_WORLD_PIXELS ? 0 : Math.sign(distance), act };
  };
}
