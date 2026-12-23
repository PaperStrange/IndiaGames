// 自动操作的玩家，纯函数：看到一局，返回这一刻的操作，不依赖 Phaser。打法来自 DESIGN.md 的 Plans for the bots。
//
//   plan(round, index, memory, random, tuning) => { goal: { x, y }, act, memory }
//
// round 的形状见 src/rules.js。goal 是要走向的位置，act 为 true 时按一次动作键。
// memory 是这个玩家记住的事，由调用方保存，下一次原样交回来；一局开始时用 createMemory()。
// random 是返回 0 到 1 的函数，用来挑选晾袜子的位置；同样的输入与同样的 random 得到同样的操作。
import { pointsAt, walkSpeed, yardAt } from './rules.js';

// bot 看到的对手是这么久以前的样子
const SEEN_DELAY_SECONDS = 0.2;
const CHASE_DISTANCE = 400;
// 比规则里的距离小一些，因为看到的对手已经移动过了
const CATCH_MARGIN = 8;
const SNATCH_MARGIN = 10;
const HANG_MARGIN = 12;
// 与挂袜子的位置相距小于这个值就算到了
const ARRIVED_DISTANCE = 14;
const SPOT_ATTEMPTS = 40;
const RIVAL_NEAR_DISTANCE = 150;
const RIVAL_ESCAPE_DISTANCE = 120;
const GUARDED_DISTANCE = 260;
const DOOR_DISTANCE = 90;
// Stay behind 落后超过这么多分才按键
const BEHIND_MARGIN = 2;
const CLOCK_INTERVAL_SECONDS = 1.2;
// elapsedSeconds 是逐步累加的浮点数
const CLOCK_TOLERANCE_SECONDS = 1e-6;

// clockTick 与 pressesWhenDue 只有 actOnClock 使用：下一次定时按键的序号；等待按下的定时按键出现时自己的 presses
export const createMemory = () => ({ seen: [], spot: null, isDay: null, clockTick: 1, pressesWhenDue: null });

const distanceBetween = (from, to) => Math.hypot(from.x - to.x, from.y - to.y);
const outward = (index) => (index === 0 ? -1 : 1);

// 分数与花费的时间的比值最高的空地，找不到时返回 null
function chooseSpot(round, index, random, tuning) {
  const player = round.players[index];
  const { fence, walkingArea, hang } = tuning;
  let best = null;
  for (let attempt = 0; attempt < SPOT_ATTEMPTS; attempt += 1) {
    const spot = {
      x: fence.x + outward(index) * (30 + random() * 580),
      y: walkingArea.top + 20 + random() * (walkingArea.bottom - walkingArea.top - 20),
    };
    if (round.yards[index].some((sock) => distanceBetween(sock, spot) < hang.spacing + HANG_MARGIN)) continue;
    const seconds = distanceBetween(spot, player) / 270;
    if (seconds > round.phaseSecondsLeft - 0.2) continue;
    const worth = pointsAt(spot, tuning) / (0.7 + seconds);
    if (best === null || worth > best.worth) best = { x: spot.x, y: spot.y, worth };
  }
  return best;
}

// 带着袜子走到选好的位置再挂上。没有合适的位置时返回 null
function hangAtSpot(round, index, memory, random, tuning) {
  const player = round.players[index];
  const isTaken = memory.spot !== null && round.yards[index].some((sock) => distanceBetween(sock, memory.spot) <= tuning.hang.spacing);
  const spot = memory.spot === null || isTaken ? chooseSpot(round, index, random, tuning) : memory.spot;
  if (spot === null) return null;
  const act = distanceBetween(player, spot) < ARRIVED_DISTANCE;
  return { goal: spot, act, memory: { ...memory, spot } };
}

function actByDay(round, index, memory, random, tuning) {
  const player = round.players[index];
  const { cart, armsHold } = tuning;
  const isAtCart = distanceBetween(player, cart) < cart.reach + 10;
  if (player.socks < armsHold && round.cartSocks > 0 && (player.socks === 0 || isAtCart)) return { goal: cart, act: false, memory: { ...memory, spot: null } };
  if (player.socks === 0) return { goal: { x: cart.x + outward(index) * 50, y: cart.y }, act: false, memory };
  return hangAtSpot(round, index, memory, random, tuning) ?? { goal: player, act: false, memory: { ...memory, spot: null } };
}

function actByNight(round, index, seen, memory, random, tuning) {
  const player = round.players[index];
  const { armsHold, catch: catching, fence, snatch } = tuning;
  const isHome = yardAt(player, tuning) === index;
  const isThiefHere = yardAt(seen, tuning) === index;
  const rivalDistance = distanceBetween(player, seen);
  if (isHome && isThiefHere && rivalDistance < CHASE_DISTANCE) return { goal: seen, act: rivalDistance <= catching.reach - CATCH_MARGIN, memory };
  if (isHome && player.socks > 0) {
    const hanging = hangAtSpot(round, index, memory, random, tuning);
    if (hanging !== null) return hanging;
  }

  const door = { x: fence.x + outward(index) * DOOR_DISTANCE, y: player.y };
  const secondsHome = Math.abs(player.x - door.x) / walkSpeed(player, tuning);
  const isRivalClose = !isHome && !isThiefHere && rivalDistance < RIVAL_NEAR_DISTANCE;
  if (!isHome && (player.socks === armsHold || round.phaseSecondsLeft < secondsHome + 0.4 || (isRivalClose && player.socks > 0))) {
    const dodge = isRivalClose ? (player.y > seen.y ? 80 : -80) : 0;
    return { goal: { x: door.x, y: player.y + dodge }, act: isRivalClose && rivalDistance < RIVAL_ESCAPE_DISTANCE, memory: { ...memory, spot: null } };
  }

  let target = null;
  for (const sock of round.yards[1 - index]) {
    const guardCost = isThiefHere ? 0 : Math.max(0, GUARDED_DISTANCE - distanceBetween(sock, seen)) * 2;
    const cost = (150 + distanceBetween(sock, player) + guardCost) / (1 + pointsAt(sock, tuning));
    if (target === null || cost < target.cost) target = { x: sock.x, y: sock.y, cost };
  }
  if (target === null || (isHome && round.phaseSecondsLeft < 2)) return { goal: { x: door.x, y: tuning.cart.y }, act: false, memory };
  return { goal: target, act: !isHome && player.socks < armsHold && distanceBetween(player, target) < snatch.reach - SNATCH_MARGIN, memory };
}

// Act：白天拿满袜子再挂上，夜晚抓小偷、去对手的院子里拿袜子，带着袜子回家
export function act(round, index, memory, random, tuning) {
  const { x, y, presses } = round.players[1 - index];
  const now = round.elapsedSeconds;
  const oldEnough = memory.seen.findLastIndex(({ at }) => at <= now - SEEN_DELAY_SECONDS);
  const seen = [...memory.seen.slice(Math.max(0, oldEnough)), { at: now, x, y, presses }];
  // 白天与夜晚交替的时候，重新选择位置
  const current = { seen, isDay: round.isDay, spot: memory.isDay === round.isDay ? memory.spot : null };
  return round.isDay ? actByDay(round, index, current, random, tuning) : actByNight(round, index, seen[0], current, random, tuning);
}

// Never：与 Act 走同样的路，从不按动作键
export const neverPress = (...view) => ({ ...act(...view), act: false });

// 下面三种打法只用于测量：不靠打得好能赢多少。它们与 Act 走同样的路，只改变按键的时机

// Wait：从不先按。看到对手（0.2 s 前）按了几次，自己就最多按几次
export function wait(round, index, memory, random, tuning) {
  const decision = act(round, index, memory, random, tuning);
  return { ...decision, act: round.players[index].presses < decision.memory.seen[0].presses };
}

// 已经得到的分数加上挂着的袜子下一个黎明的分数
const expectedScore = ({ players, yards }, index, tuning) => yards[index].reduce((sum, sock) => sum + pointsAt(sock, tuning), players[index].score);

// Stay behind：最后一组白天与夜晚之前，只在落后时按 Act 想按的键；最后一组与 Act 相同
export function stayBehind(round, index, memory, random, tuning) {
  const decision = act(round, index, memory, random, tuning);
  const isLastCycle = round.cycle === tuning.cycles - 1;
  const isBehind = expectedScore(round, index, tuning) + BEHIND_MARGIN < expectedScore(round, 1 - index, tuning);
  return { ...decision, act: decision.act && (isLastCycle || isBehind) };
}

// Act 之外，每 1.2 s 不看场上情况按一次。到时间以后一直想按，直到自己的 presses 增加
export function actOnClock(round, index, memory, random, tuning) {
  const decision = act(round, index, memory, random, tuning);
  const { presses } = round.players[index];
  let { clockTick, pressesWhenDue } = memory;
  if (pressesWhenDue !== null && presses > pressesWhenDue) pressesWhenDue = null;
  if (pressesWhenDue === null && round.elapsedSeconds >= clockTick * CLOCK_INTERVAL_SECONDS - CLOCK_TOLERANCE_SECONDS) {
    pressesWhenDue = presses;
    clockTick += 1;
  }
  return { ...decision, act: decision.act || pressesWhenDue !== null, memory: { ...decision.memory, clockTick, pressesWhenDue } };
}
