// 纯规则函数：只做计算，不依赖 Phaser，可以直接在 Node 里测试。
// 一局的状态是一个对象（round），stepRound 返回新的 round，传入的 round 保持不变。
import { MODE_PLAYER_COUNTS } from './modes.js';

// 许多步的秒数相加之后有很小的误差，差距在这个范围以内的两个时刻算作同一刻
const CLOCK_TOLERANCE_SECONDS = 1e-6;
const RIGHT = { x: 1, y: 0 };

const createPlayerState = ({ x, y }, tuning) => ({
  x,
  y,
  // 上一步里每秒移动的 world 像素
  velocityX: 0,
  velocityY: 0,
  eggs: tuning.player.eggs,
  restSecondsLeft: 0,
  swingSecondsLeft: 0,
  slideSecondsLeft: 0,
  slideWay: RIGHT,
  slowSecondsLeft: 0,
  // 被打中之后还能还手的时间；还手让对手滑向 answerWay，carriedWhenHit 是被打中的那一刻影子在不在他身上
  answerSecondsLeft: 0,
  answerWay: RIGHT,
  carriedWhenHit: false,
  // 计数：甩尾巴的次数、把影子传出去的次数、躲开石头的次数、自己走过的距离
  slaps: 0,
  passes: 0,
  escapes: 0,
  walkedDistance: 0,
  walkedSinceRock: 0,
  // 只影响画面：最近一次甩尾巴与最近一次从蛋里出来的时刻
  swungAtSeconds: -Infinity,
  hatchedAtSeconds: -Infinity,
});

// mode 是 MODE_PLAYER_COUNTS 里的 id；players 按玩家编号排列，第 0 项是玩家 1。
// random 每次返回 0 到 1 之间的一个数。shadowOwner 是影子下面的玩家，最后一块石头之后是 null
export function createRoundState(mode, random, tuning) {
  const playerCount = MODE_PLAYER_COUNTS[mode];
  if (playerCount === undefined) throw new Error(`Unknown mode "${mode}"`);
  const chance = { firstShadow: random() };
  return {
    mode,
    chance,
    players: tuning.player.startPlaces.slice(0, playerCount).map((place) => createPlayerState(place, tuning)),
    shadowOwner: chance.firstShadow < 0.5 ? 0 : 1,
    // 已经落下的石头的数量，也是下一块石头的编号，从 0 开始
    rockIndex: 0,
    isRockWarned: false,
    craters: [],
    secondsLeft: tuning.roundSeconds,
    openingSecondsLeft: tuning.opening.safeSeconds,
    elapsedSeconds: 0,
    finished: false,
  };
}

const countDown = (secondsLeft, seconds) => (secondsLeft - seconds > CLOCK_TOLERANCE_SECONDS ? secondsLeft - seconds : 0);
const clamp = (value, lowest, highest) => Math.min(highest, Math.max(lowest, value));

export const distanceBetween = (first, second) => Math.hypot(first.x - second.x, first.y - second.y);

function directionBetween(from, to) {
  const distance = distanceBetween(from, to);
  return distance === 0 ? RIGHT : { x: (to.x - from.x) / distance, y: (to.y - from.y) / distance };
}

export const secondsToRock = (round, tuning) => (round.rockIndex + 1) * tuning.rock.gapSeconds - round.elapsedSeconds;
export const isLastRock = (rockIndex, tuning) => rockIndex === tuning.rock.count - 1;

const canAnswer = ({ answerSecondsLeft, restSecondsLeft }) => answerSecondsLeft > 0 && restSecondsLeft === 0;

// 现在按下动作键有作用。滑动的时候动作键只能用来还手
export function canSlap(round, index) {
  const player = round.players[index];
  if (round.finished || round.openingSecondsLeft > 0 || player.restSecondsLeft > 0) return false;
  return player.slideSecondsLeft === 0 || canAnswer(player);
}

// 一个玩家前进一步。滑动的时候他不能转向；场地的边缘只挡住朝向它的那一部分。
// 滑动的速度取这一步中间那一刻的值，所以滑动的总距离与每一步的长短无关
function movePlayer(player, isOwner, input, seconds, tuning) {
  const { player: walk, slap, field } = tuning;
  const isSliding = player.slideSecondsLeft > 0;
  let way = input;
  let speed = (isOwner ? walk.shadowSpeed : walk.speed) * (player.slowSecondsLeft > 0 ? slap.missSpeedShare : 1);
  if (isSliding) {
    way = player.slideWay;
    speed = (slap.slideSpeed * Math.max(0, player.slideSecondsLeft - seconds / 2)) / slap.slideSeconds;
  }
  const x = clamp(player.x + way.x * speed * seconds, field.left, field.right);
  const y = clamp(player.y + way.y * speed * seconds, field.top, field.bottom);
  const walked = isSliding ? 0 : distanceBetween({ x, y }, player);
  return {
    ...player,
    x,
    y,
    velocityX: (x - player.x) / seconds,
    velocityY: (y - player.y) / seconds,
    walkedDistance: player.walkedDistance + walked,
    walkedSinceRock: player.walkedSinceRock + walked,
    slideSecondsLeft: countDown(player.slideSecondsLeft, seconds),
    slowSecondsLeft: countDown(player.slowSecondsLeft, seconds),
    restSecondsLeft: countDown(player.restSecondsLeft, seconds),
    answerSecondsLeft: countDown(player.answerSecondsLeft, seconds),
  };
}

const startSlide = (player, slideWay, tuning) => ({
  ...player,
  slideWay,
  slideSecondsLeft: tuning.slap.slideSeconds,
  swingSecondsLeft: 0,
  answerSecondsLeft: 0,
});

// 这一步里按下的动作键：还手立刻打中，平常的一次按下开始一次摆动，其余的按下没有作用
function applyPresses(round, inputs, seconds, tuning) {
  const { slap } = tuning;
  const players = [...round.players];
  const happenings = [];
  let { shadowOwner } = round;
  inputs.forEach(({ act }, index) => {
    if (!act) return;
    const player = players[index];
    const rivalIndex = 1 - index;
    const { x, y } = player;
    if (!canSlap({ ...round, players }, index)) {
      happenings.push({ id: 'refused', player: index, x, y });
      return;
    }
    const pressed = { ...player, slaps: player.slaps + 1, restSecondsLeft: slap.restSeconds, swungAtSeconds: round.elapsedSeconds };
    if (!canAnswer(player)) {
      players[index] = { ...pressed, swingSecondsLeft: slap.swingSeconds + seconds };
      happenings.push({ id: 'swing', player: index, x, y });
      return;
    }
    const isPass = player.carriedWhenHit && shadowOwner === index;
    players[index] = { ...pressed, answerSecondsLeft: 0, passes: pressed.passes + (isPass ? 1 : 0) };
    players[rivalIndex] = startSlide(players[rivalIndex], player.answerWay, tuning);
    if (isPass) shadowOwner = rivalIndex;
    happenings.push({ id: 'answer', player: index, x: (x + players[rivalIndex].x) / 2, y: (y + players[rivalIndex].y) / 2 });
    if (isPass) happenings.push({ id: 'pass', player: index, x: players[rivalIndex].x, y: players[rivalIndex].y });
  });
  return { players, shadowOwner, happenings };
}

// 正在摆动的尾巴：第一次够得着对手的那一步打中。两个玩家在同一步里都打中时，两次都算，影子只换一次
function applyStrikes(before, shadowOwner, seconds, tuning) {
  const { slap } = tuning;
  const happenings = [];
  const isNear = distanceBetween(...before) <= slap.range;
  const strikes = before.map((player) => player.swingSecondsLeft > 0 && isNear);
  const swung = before.map((player, index) => {
    if (player.swingSecondsLeft === 0) return player;
    if (strikes[index]) return { ...player, swingSecondsLeft: 0 };
    const swingSecondsLeft = countDown(player.swingSecondsLeft, seconds);
    if (swingSecondsLeft > 0) return { ...player, swingSecondsLeft };
    happenings.push({ id: 'miss', player: index, x: player.x, y: player.y });
    return { ...player, swingSecondsLeft, slowSecondsLeft: slap.missSlowSeconds };
  });
  const players = swung.map((player, index) => {
    const rivalIndex = 1 - index;
    const isPass = strikes[index] && shadowOwner === index;
    const counted = isPass ? { ...player, passes: player.passes + 1 } : player;
    if (strikes[index]) happenings.push({ id: isPass ? 'pass' : 'shove', player: index, x: before[rivalIndex].x, y: before[rivalIndex].y });
    if (!strikes[rivalIndex]) return counted;
    const slideWay = directionBetween(before[rivalIndex], before[index]);
    const hit = startSlide(counted, slideWay, tuning);
    if (strikes[index]) return hit;
    return {
      ...hit,
      answerSecondsLeft: slap.answerSeconds,
      answerWay: { x: -slideWay.x, y: -slideWay.y },
      carriedWhenHit: shadowOwner === index,
    };
  });
  return { players, shadowOwner: strikes[shadowOwner] ? 1 - shadowOwner : shadowOwner, happenings };
}

// 石头砸在影子下面的玩家身上。被砸到的玩家少几个蛋，下一个在原地从蛋里出来，摆动、停顿、滑动与慢走同时结束。
// 下一个影子属于没有这个影子的玩家
function landRock(round, tuning) {
  const { rock } = tuning;
  const { shadowOwner, rockIndex, elapsedSeconds } = round;
  const isLast = isLastRock(rockIndex, tuning);
  const place = round.players[shadowOwner];
  const loss = isLast ? rock.lastEggs : rock.eggs;
  const hits = round.players.map((player) => distanceBetween(player, place) <= rock.range);
  const { x, y } = place;
  const happenings = [{ id: isLast ? 'lastRock' : 'rock', player: shadowOwner, x, y, hits }];
  const players = round.players.map((player, index) => {
    const isEscape = !hits[index] && player.walkedSinceRock >= tuning.lesson.walkDistance;
    const kept = { ...player, answerSecondsLeft: 0, walkedSinceRock: 0, escapes: player.escapes + (isEscape ? 1 : 0) };
    if (!hits[index]) return kept;
    happenings.push({ id: 'crack', player: index, x: player.x, y: player.y, loss });
    return {
      ...kept,
      eggs: player.eggs - loss,
      swingSecondsLeft: 0,
      restSecondsLeft: 0,
      slideSecondsLeft: 0,
      slowSecondsLeft: 0,
      swungAtSeconds: -Infinity,
      hatchedAtSeconds: elapsedSeconds,
    };
  });
  return {
    round: {
      ...round,
      players,
      shadowOwner: isLast ? null : 1 - shadowOwner,
      rockIndex: rockIndex + 1,
      isRockWarned: false,
      craters: [...round.craters, { x, y, isLast }],
    },
    happenings,
  };
}

// 时间前进一步。inputs 按玩家编号排列，每一项是 { x, y, act }：x 与 y 是长度不超过 1 的移动向量，act 表示这一步里按下了动作键。
// 一步里依次是移动、按下动作键、打中、石头落下，所以石头落下的那一步里打中先算。
// 返回 { round, happenings }：happenings 是这一步里发生的事，每一项是 { id, player, x, y, ... }，id 是 src/events.js 里的名称
export function stepRound(before, seconds, inputs, tuning) {
  const elapsedSeconds = before.elapsedSeconds + seconds;
  const moved = {
    ...before,
    elapsedSeconds,
    secondsLeft: countDown(before.secondsLeft, seconds),
    openingSecondsLeft: countDown(before.openingSecondsLeft, seconds),
    players: before.players.map((player, index) => movePlayer(player, before.shadowOwner === index, inputs[index], seconds, tuning)),
  };
  if (before.shadowOwner === null) return { round: moved, happenings: [] };

  const pressed = applyPresses(moved, inputs, seconds, tuning);
  const struck = applyStrikes(pressed.players, pressed.shadowOwner, seconds, tuning);
  const round = { ...moved, players: struck.players, shadowOwner: struck.shadowOwner };
  const happenings = [...pressed.happenings, ...struck.happenings];

  const secondsLeft = secondsToRock(round, tuning);
  if (secondsLeft <= CLOCK_TOLERANCE_SECONDS) {
    const landed = landRock(round, tuning);
    return { round: landed.round, happenings: [...happenings, ...landed.happenings] };
  }
  if (!round.isRockWarned && secondsLeft <= tuning.rock.warnSeconds + CLOCK_TOLERANCE_SECONDS) {
    const { x, y } = round.players[round.shadowOwner];
    return { round: { ...round, isRockWarned: true }, happenings: [...happenings, { id: 'warn', player: round.shadowOwner, x, y }] };
  }
  return { round, happenings };
}

// 蛋更多的玩家的编号（从 0 开始），一样多的时候是 null
export function leaderOf({ players: [first, second] }) {
  if (first.eggs === second.eggs) return null;
  return first.eggs > second.eggs ? 0 : 1;
}

// 一局还在进行时返回 null，时间用完是 'timeUp'
export const roundEndReason = (round) => (round.secondsLeft === 0 ? 'timeUp' : null);

// 结算：每个玩家剩下的蛋与两个计数，以及获胜的玩家编号
export function roundResult(round, reason) {
  return {
    reason,
    mode: round.mode,
    players: round.players.map(({ eggs, slaps, passes }) => ({ eggs, slaps, passes })),
    leader: leaderOf(round),
  };
}

// 一次点按是否算作 tap：按下时间短，并且手指几乎没有移动
export function isTap(durationMilliseconds, travel, tuning) {
  return durationMilliseconds <= tuning.input.tapMilliseconds && travel <= tuning.input.tapTravel;
}
