// 纯规则函数：只做计算，不依赖 Phaser，可以直接在 Node 里测试。
// 一局的状态是一个对象（round），advanceRound 返回新的 round，传入的 round 保持不变。
// 一局的每一步是 1 / STEPS_PER_SECOND 秒，同样的 seed 与同样的操作得到同样的一局。
import { MODE_PLAYER_COUNTS } from './modes.js';
import { STEPS_PER_SECOND } from './steps.js';

const STEP_SECONDS = 1 / STEPS_PER_SECOND;
// 剩余时间一步一步减少，小于这个值的余数是浮点误差
const TIME_ERROR_SECONDS = 1e-9;
const isRunning = (seconds) => seconds > TIME_ERROR_SECONDS;

const clamp = (value, lowest, highest) => Math.min(highest, Math.max(lowest, value));
export const distanceBetween = (first, second) => Math.sqrt((first.x - second.x) ** 2 + (first.y - second.y) ** 2);

// 从四个整数得到 0 到 1 之间的一个数。蜜滴的位置只由 seed、蜜滴的编号与它出现的次数决定，与玩家在此之前做了什么无关
function chance(seed, first, second = 0, third = 0) {
  let mixed = (seed * 374761393 + first * 668265263 + second * 2147483647 + third * 1274126177) | 0;
  mixed = Math.imul(mixed ^ (mixed >>> 13), 1274126177);
  mixed ^= mixed >>> 16;
  mixed = Math.imul(mixed ^ (mixed >>> 15), 2246822519);
  return ((mixed ^ (mixed >>> 13)) >>> 0) / 4294967296;
}
// 两个玩家与同一滴蜜的距离相同时使用的编号，它与蜜滴的编号没有重复
const TIE_CHANCE_ID = 77;

// 身体的中心留在 field 里面
export const keepInField = ({ x, y }, { field, pot }) => ({
  x: clamp(x, field.left + pot.radius, field.right - pot.radius),
  y: clamp(y, field.top + pot.radius, field.bottom - pot.radius),
});

// 一滴新的蜜。appearances 是它连同这一次出现过的次数；taker 是上一次取走它的玩家
function placeHoney(seed, id, appearances, players, { field, honey }) {
  const width = field.right - field.left - 2 * honey.edgeMargin;
  const height = field.bottom - field.top - 2 * honey.edgeMargin;
  for (let attempt = 0; ; attempt += 1) {
    const place = {
      x: field.left + honey.edgeMargin + chance(seed, id, appearances, 2 * attempt) * width,
      y: field.top + honey.edgeMargin + chance(seed, id, appearances, 2 * attempt + 1) * height,
    };
    if (players.every((player) => distanceBetween(player, place) >= honey.potDistance)) {
      return { ...place, appearances, waitSeconds: 0, taker: null };
    }
  }
}

// slots 是茶壶身上放碎片的位置：null 是一个缺口，数值是这块碎片原来属于哪个玩家
function createPlayerState(index, { pot }) {
  return {
    x: pot.startX[index],
    y: pot.startY,
    velocityX: 0,
    velocityY: 0,
    facing: { x: index === 0 ? 1 : -1, y: 0 },
    slots: Array.from({ length: pot.allPieces }, (unused, slot) => (slot % 2 === 0 && slot < pot.startPieces * 2 ? index : null)),
    drops: pot.startDrops,
    rattleSecondsLeft: 0,
    bumpSecondsLeft: 0,
    // 这一次 bump 在按键时起作用的蜜滴
    bumpDrops: 0,
    restSecondsLeft: 0,
    slowSecondsLeft: 0,
    wobbleSecondsLeft: 0,
    safeSecondsLeft: 0,
    gathered: 0,
    filled: 0,
    bumps: 0,
    bigBumps: 0,
    lostPieces: 0,
  };
}

// mode 是 MODE_PLAYER_COUNTS 里的 id，seed 是一个整数；players 按玩家编号排列，第 0 项是玩家 1
export function createRoundState(mode, seed, tuning) {
  const playerCount = MODE_PLAYER_COUNTS[mode];
  if (playerCount === undefined) throw new Error(`Unknown mode "${mode}"`);
  if (!Number.isInteger(seed)) throw new Error(`The seed is ${seed}, expected an integer`);
  const players = Array.from({ length: playerCount }, (unused, index) => createPlayerState(index, tuning));
  return {
    mode,
    seed,
    stepCount: 0,
    players,
    honey: Array.from({ length: tuning.honey.count }, (unused, id) => placeHoney(seed, id, 1, players, tuning)),
    finished: false,
  };
}

export const elapsedSeconds = (round) => round.stepCount / STEPS_PER_SECOND;
export const secondsLeft = (round, tuning) => Math.max(0, tuning.roundSeconds - elapsedSeconds(round));

export const pieceCount = (player) => player.slots.filter((origin) => origin !== null).length;
export const foreignPieceCount = (player, index) => player.slots.filter((origin) => origin !== null && origin !== index).length;

export const isRattling = (player) => isRunning(player.rattleSecondsLeft);
export const isReady = (player, tuning) => player.drops === tuning.honey.fullDrops && !isRattling(player);
export const isBumping = (player) => player.bumpSecondsLeft > 0;
// 盖子还在响的时候，第三滴蜜还不起作用
export const workingDrops = (player) => player.drops - (isRattling(player) ? 1 : 0);

const isOpening = (round, tuning) => elapsedSeconds(round) < tuning.opening.safeSeconds - TIME_ERROR_SECONDS;

// 现在按下动作键，在下一步里有作用。下一步先减去它自己的时间，然后才读取按键
export const canBump = (round, index, tuning) =>
  !round.finished && !isOpening(round, tuning) && !isRunning(round.players[index].restSecondsLeft - STEP_SECONDS);

// 碎片最多的玩家编号，碎片一样多时是 null
export function leaderOf(round) {
  const [first, second] = round.players.map(pieceCount);
  if (first === second) return null;
  return first > second ? 0 : 1;
}

// count 块碎片从 loser 移到 winner，两个都是可以改变的玩家。loser 自己的碎片先离开。返回每一块碎片原来属于哪个玩家
function movePieces(loser, winner, loserIndex, count) {
  const filled = loser.slots.flatMap((origin, slot) => (origin === null ? [] : [{ origin, slot }]));
  const isOwn = ({ origin }) => origin === loserIndex;
  const leaving = [...filled.filter(isOwn), ...filled.filter((piece) => !isOwn(piece))].slice(0, count);
  for (const { origin, slot } of leaving) {
    loser.slots[slot] = null;
    winner.slots[winner.slots.indexOf(null)] = origin;
  }
  return leaving.map(({ origin }) => origin);
}

// 一个玩家的计时、按键与移动。order 说明见 advanceRound
function movePlayer(player, index, order, isOpen, happenings, tuning) {
  const { pot, bump } = tuning;
  const wasBumping = isBumping(player);
  for (const name of ['restSecondsLeft', 'slowSecondsLeft', 'wobbleSecondsLeft', 'safeSecondsLeft', 'bumpSecondsLeft']) player[name] -= STEP_SECONDS;

  if (wasBumping && !isRunning(player.bumpSecondsLeft)) {
    player.bumpSecondsLeft = 0;
    player.slowSecondsLeft = bump.missSlowSeconds;
    player.drops = Math.max(0, player.drops - 1);
    player.rattleSecondsLeft = 0;
    happenings.push({ id: 'miss', player: index, drops: player.drops });
  }

  const isSteered = order.x !== 0 || order.y !== 0;
  if (!isBumping(player) && isSteered) {
    const length = Math.hypot(order.x, order.y);
    player.facing = { x: order.x / length, y: order.y / length };
  }
  if (order.press) {
    if (isOpen && !isRunning(player.restSecondsLeft)) {
      if (order.aim) player.facing = order.aim;
      player.bumpDrops = workingDrops(player);
      player.bumpSecondsLeft = bump.secondsByDrops[player.bumpDrops];
      player.restSecondsLeft = bump.restSeconds;
      player.bumps += 1;
      happenings.push({ id: 'bump', player: index, drops: player.bumpDrops });
    } else {
      happenings.push({ id: 'refused', player: index });
    }
  }

  const isSlow = isRunning(player.slowSecondsLeft) || isRunning(player.wobbleSecondsLeft);
  const speed = isBumping(player) ? bump.speed : pot.speed * (isSlow ? pot.slowFactor : 1);
  const direction = isBumping(player) ? player.facing : order;
  player.velocityX = direction.x * speed;
  player.velocityY = direction.y * speed;
  Object.assign(player, keepInField({ x: player.x + player.velocityX * STEP_SECONDS, y: player.y + player.velocityY * STEP_SECONDS }, tuning));
}

// 两个茶壶碰在一起。同一步里两个都在 bump 时，两次撞击都算，各自按照撞击之前的碎片与按键时的蜜滴计算
function resolveTouch(players, happenings, { bump, hit, honey }) {
  const [first, second] = players;
  if (distanceBetween(first, second) >= bump.touchDistance) return;
  const hitters = [0, 1].filter((index) => isBumping(players[index]) && !isRunning(players[1 - index].safeSecondsLeft));
  if (hitters.length === 0) return;

  const before = players.map((player) => ({ pieces: pieceCount(player), drops: player.drops, bumpDrops: player.bumpDrops }));
  const apart = { x: second.x - first.x, y: second.y - first.y };
  const length = Math.hypot(apart.x, apart.y) || 1;
  const owed = hitters.map((index) => ({ index, count: Math.min(bump.piecesByDrops[before[index].bumpDrops], before[1 - index].pieces) }));

  // 每个茶壶的位置与全部碎片一样多，所以一个茶壶还有碎片可以失去的时候，另一个一定有缺口
  for (const { index, count } of owed) {
    const [player, other] = [players[index], players[1 - index]];
    const { bumpDrops } = before[index];
    const origins = movePieces(other, player, 1 - index, count);
    other.lostPieces += count;
    if (bumpDrops === honey.fullDrops) player.bigBumps += 1;
    player.bumpSecondsLeft = 0;
    player.drops = 0;
    player.rattleSecondsLeft = 0;
    // 三滴蜜的茶壶只在被三滴蜜撞到时才失去蜜
    if (!hitters.includes(1 - index) && (before[1 - index].drops < honey.fullDrops || bumpDrops === honey.fullDrops)) {
      other.drops = Math.max(0, other.drops - bumpDrops);
      other.rattleSecondsLeft = 0;
    }
    other.bumpSecondsLeft = 0;
    other.wobbleSecondsLeft = hit.wobbleSeconds;
    other.safeSecondsLeft = hit.safeSeconds;
    happenings.push({ id: 'hit', player: index, other: 1 - index, drops: bumpDrops, origins, from: { x: other.x, y: other.y } });
  }
  for (const { index } of owed) {
    const side = index === 0 ? 1 : -1;
    const other = players[1 - index];
    other.x += ((side * apart.x) / length) * hit.throwDistance;
    other.y += ((side * apart.y) / length) * hit.throwDistance;
  }
}

function gatherHoney(round, players, happenings, tuning) {
  const { honey: settings, rattleSeconds } = tuning;
  return round.honey.map((drop, id) => {
    if (drop.waitSeconds > 0) {
      const waitSeconds = drop.waitSeconds - STEP_SECONDS;
      return isRunning(waitSeconds) ? { ...drop, waitSeconds } : placeHoney(round.seed, id, drop.appearances + 1, players, tuning);
    }
    const distances = players.map((player) => (player.drops < settings.fullDrops && !isBumping(player) ? distanceBetween(player, drop) : Infinity));
    const isTie = distances[0] === distances[1];
    const taker = isTie ? Number(chance(round.seed, TIE_CHANCE_ID, round.stepCount, id) >= 0.5) : Number(distances[1] < distances[0]);
    if (distances[taker] >= settings.reach) return drop;

    const player = players[taker];
    player.drops += 1;
    player.gathered += 1;
    happenings.push({ id: 'gather', player: taker, drops: player.drops, x: drop.x, y: drop.y });
    if (player.drops === settings.fullDrops) {
      player.filled += 1;
      player.rattleSecondsLeft = rattleSeconds;
    }
    return { ...drop, waitSeconds: settings.respawnSeconds, taker };
  });
}

// 一局前进一步。orders[index] 是玩家 index 这一步的操作：{ x, y, press, aim }。
// (x, y) 是移动的方向，长度不超过 1；press 表示这一步按下了动作键；aim 是 bump 的方向，长度是 1，省略时沿玩家朝着的方向。
// 返回 { round, happenings }，happenings 按发生的次序写出这一步里的事，每一项的 id 与内容见上面的 push
export function advanceRound(round, orders, tuning) {
  if (round.finished) throw new Error('The round is finished');
  const happenings = [];
  const isOpen = !isOpening(round, tuning);
  const players = round.players.map((player) => ({ ...player, slots: [...player.slots] }));
  players.forEach((player, index) => movePlayer(player, index, orders[index], isOpen, happenings, tuning));
  resolveTouch(players, happenings, tuning);
  for (const player of players) Object.assign(player, keepInField(player, tuning));
  const honey = gatherHoney(round, players, happenings, tuning);

  players.forEach((player, index) => {
    if (!isRattling(player)) return;
    player.rattleSecondsLeft -= STEP_SECONDS;
    if (isRattling(player)) return;
    player.rattleSecondsLeft = 0;
    happenings.push({ id: 'glow', player: index });
  });

  const stepCount = round.stepCount + 1;
  const next = { ...round, players, honey, stepCount, finished: stepCount >= Math.round(tuning.roundSeconds * STEPS_PER_SECOND) };
  if (leaderOf(next) !== leaderOf(round)) happenings.push({ id: 'lead', leader: leaderOf(next) });
  return { round: next, happenings };
}

// 结算：每个玩家的成绩，以及碎片最多的玩家编号（从 0 开始）；碎片一样多时 leader 为 null
export function roundResult(round, reason) {
  return {
    reason,
    mode: round.mode,
    players: round.players.map((player, index) => ({
      score: pieceCount(player),
      foreign: foreignPieceCount(player, index),
      gathered: player.gathered,
      bigBumps: player.bigBumps,
    })),
    leader: leaderOf(round),
  };
}

// 一次点按是否算作 tap：按下时间短，并且手指几乎没有移动
export function isTap(durationMilliseconds, travel, tuning) {
  return durationMilliseconds <= tuning.input.tapMilliseconds && travel <= tuning.input.tapTravel;
}
