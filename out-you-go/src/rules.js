// 纯规则函数：只做计算，不依赖 Phaser，可以直接在 Node 里测试。
// 一局的状态是一个对象（round），改变状态的函数都返回新的 round，传入的 round 保持不变。
// 两个玩家的每一步都从同一个状态计算：先各自移动，再一起判断撞击，所以玩家的次序不影响结果。
import { MODE_PLAYER_COUNTS } from './modes.js';

// 玩家的状态 state：
//   foot       站着或走着，按住动作键蓄力，松开就冲撞
//   pushed     被推开，已经开始的蓄力在按住的时候继续增加，没有蓄力的时候动作键没有作用
//   dashing    冲撞中
//   standing   冲撞之后或者喘不过气的时候站住
//   flying     被扔出去，正在飞
//   snow       头朝下插在雪里，每按一次动作键就挖一下
// 动作键在这一刻有没有作用
const canUseAct = ({ state, runUpSeconds }) => state === 'foot' || state === 'snow' || (state === 'pushed' && runUpSeconds > 0);
// 不会被撞到的状态
const UNTOUCHABLE_STATES = ['flying', 'snow'];

// 蓄力时间的差小于这个值时算作一样长。时间每一步增加 1/60 秒，累加的误差远小于它
const SAME_SECONDS = 1e-6;

const EIGHTH_TURN = Math.PI / 4;

// 把一个向量换成八个方向之一，长度为 1；没有方向时返回 null
export function toEightDirections({ x, y }) {
  if (x === 0 && y === 0) return null;
  const angle = Math.round(Math.atan2(y, x) / EIGHTH_TURN) * EIGHTH_TURN;
  // 去掉三角函数的误差，水平与竖直的方向因此正好是 0 与 1
  const clean = (value) => Math.round(value * 1e12) / 1e12;
  return { x: clean(Math.cos(angle)), y: clean(Math.sin(angle)) };
}

const distanceBetween = (first, second) => Math.hypot(first.x - second.x, first.y - second.y);

// 站在墙的线上算作外面。加减留下的误差小于 WALL_LINE_PIXELS，所以左右两边的线上得到同样的回答
const WALL_LINE_PIXELS = 1e-6;
export function isWithinWalls({ x, y }, { walls }) {
  return (
    x > walls.left + WALL_LINE_PIXELS && x < walls.right - WALL_LINE_PIXELS && y > walls.top + WALL_LINE_PIXELS && y < walls.bottom - WALL_LINE_PIXELS
  );
}

function createPlayerState({ x, y, facing }) {
  return {
    x,
    y,
    facing,
    state: 'foot',
    // 现在的状态还剩多少秒；foot 没有时限
    stateSecondsLeft: 0,
    // 从按下动作键算起的蓄力时间，0 表示没有蓄力
    runUpSeconds: 0,
    safeSecondsLeft: 0,
    // 从雪里站起来之后，按下还会算作挖雪的剩余时间，以及最近一次按下是否在雪里或者在这段时间里开始：
    // 这样的一次按下没有蓄满就松开时，没有冲撞
    noHopSecondsLeft: 0,
    pressGivesNoHop: false,
    // 这一次在雪里待了多久，以及其中动作键一直按着的时间
    snowSeconds: 0,
    heldInSnowSeconds: 0,
    // dashing、pushed 与 flying 时移动的方向
    direction: null,
    // 最近一次冲撞：{ isFull, runUpSeconds, from, hasHit, isStoppedByWall, passed, hasMissed }，
    // passed 是它穿过的、不会被撞到的对手的情况：'safe'、'down' 或 null；hasMissed 表示事件 miss 已经发出
    dash: null,
    // 朝着一面没有开口的墙走、停在原处的时间，以及再过多少秒才能再次说明
    blockedSeconds: 0,
    wallHintSecondsLeft: 0,
    warmSeconds: 0,
    dashes: 0,
    fullDashes: 0,
    // 只有对手一个人飞出去才算一次。allThrows 是全部的次数，throws 是对手被撞到时站在四面墙里面的次数，结算写出 throws
    allThrows: 0,
    throws: 0,
    // 自己上一次扔出对手之后，输掉的两张红脸的相撞的次数
    clashesLostInARow: 0,
    // 两张脸都红而自己蓄力较短时的那项教学：还要显示多少秒，以及这一局里是否已经显示过
    redFacesLessonSecondsLeft: 0,
    hasReadRedFacesLesson: false,
    digs: 0,
  };
}

// mode 是 MODE_PLAYER_COUNTS 里的 id；players 按玩家编号排列，第 0 项是玩家 1
export function createRoundState(mode, tuning) {
  if (MODE_PLAYER_COUNTS[mode] === undefined) throw new Error(`Unknown mode "${mode}"`);
  return {
    mode,
    players: tuning.starts.map(createPlayerState),
    // 墙上的全部开口，每一项是 { x, y, side }；前面的几项是 tuning.doorways，后面是撞出来的洞
    openings: [...tuning.doorways],
    secondsLeft: tuning.roundSeconds,
    elapsedSeconds: 0,
    finished: false,
  };
}

// 从 from 到 to 的直线穿过的全部的墙，每一项是 { x, y, side }，side 是墙的名称
function crossedWalls(from, to, { walls }) {
  const crossings = [];
  for (const side of ['left', 'right']) {
    const x = walls[side];
    if (from.x > x === to.x > x) continue;
    const y = from.y + ((to.y - from.y) * (x - from.x)) / (to.x - from.x);
    if (y >= walls.top && y <= walls.bottom) crossings.push({ x, y, side });
  }
  for (const side of ['top', 'bottom']) {
    const y = walls[side];
    if (from.y > y === to.y > y) continue;
    const x = from.x + ((to.x - from.x) * (y - from.y)) / (to.y - from.y);
    if (x >= walls.left && x <= walls.right) crossings.push({ x, y, side });
  }
  return crossings;
}

const isNearOpening = (openings, place, distance) =>
  openings.some((opening) => opening.side === place.side && distanceBetween(opening, place) <= distance);

// 两个位置之间的直线有没有经过一面墙上没有开口的地方
function isWallBetween(first, second, openings, tuning) {
  return crossedWalls(first, second, tuning).some((crossing) => !isNearOpening(openings, crossing, tuning.opening.halfWidth));
}

function keepInField({ x, y }, { field, player: { radius } }) {
  return {
    x: Math.min(field.right - radius, Math.max(field.left + radius, x)),
    y: Math.min(field.bottom - radius, Math.max(field.top + radius, y)),
  };
}

// 从 from 移动 (dx, dy)，返回 { x, y, isStopped }。墙在开口以外的地方挡住移动
export function moveOnFoot(from, dx, dy, openings, tuning) {
  const to = keepInField({ x: from.x + dx, y: from.y + dy }, tuning);
  if (isWallBetween(from, to, openings, tuning)) return { x: from.x, y: from.y, isStopped: true };
  return { ...to, isStopped: false };
}

// 飞行穿过每一面墙，返回 { x, y, hole }：hole 是身体在墙上留下的新的洞，没有新的洞时是 null
function flyThroughWalls(from, dx, dy, openings, tuning) {
  const to = keepInField({ x: from.x + dx, y: from.y + dy }, tuning);
  const [crossing] = crossedWalls(from, to, tuning);
  const makesHole = crossing !== undefined && !isNearOpening(openings, crossing, tuning.opening.newHoleDistance);
  return { ...to, hole: makesHole ? crossing : null };
}

// 一次没有撞到对手的冲撞为什么没有结果，返回一个原因的 id，画面上的说明见 src/scenes/play-scene.js 的 MISS_TEXT_KEYS。
// 几个原因同时成立时，返回写在前面的那一个：
//   down    对手正在飞或者插在雪里，冲撞从他上面经过
//   safe    对手刚刚站起来，冲撞穿过了他
//   small   蓄力没有满，所以冲撞太短
//   wall    墙挡住了蓄满的冲撞
//   nobody  蓄满的冲撞经过的地方没有人
export function missReason({ passed, isFull, isStoppedByWall }) {
  if (passed !== null) return passed;
  if (!isFull) return 'small';
  return isStoppedByWall ? 'wall' : 'nobody';
}

const stand = (player, seconds) => ({ ...player, state: 'standing', stateSecondsLeft: seconds, direction: null });

const isFullRunUp = (runUpSeconds, { runUp }) => runUpSeconds >= runUp.fullSeconds - SAME_SECONDS;

// 蓄力再增加 seconds，返回新的蓄力时间。蓄满与喘不过气之前的最后一段时间各发出一次事件
function growRunUp(runUpSeconds, seconds, tuning, addEvent) {
  const { fullSeconds, staysFullSeconds, lastBreathSeconds } = tuning.runUp;
  const grown = runUpSeconds + seconds;
  const passes = (moment) => grown >= moment - SAME_SECONDS && runUpSeconds < moment - SAME_SECONDS;
  if (passes(fullSeconds)) addEvent('full');
  if (passes(fullSeconds + staysFullSeconds - lastBreathSeconds)) addEvent('lastBreath');
  return grown;
}

function startDash(player, tuning) {
  const isFull = isFullRunUp(player.runUpSeconds, tuning);
  return {
    ...player,
    state: 'dashing',
    stateSecondsLeft: isFull ? tuning.dash.fullSeconds : tuning.dash.smallSeconds,
    direction: player.facing,
    dash: {
      isFull,
      runUpSeconds: player.runUpSeconds,
      from: { x: player.x, y: player.y },
      hasHit: false,
      isStoppedByWall: false,
      passed: null,
      hasMissed: false,
    },
    runUpSeconds: 0,
    dashes: player.dashes + 1,
    fullDashes: player.fullDashes + (isFull ? 1 : 0),
  };
}

// 玩家是否正朝着墙走、停在原处，并且时间已经够长，画面要说明走开口
export const isHeldByWall = ({ state, blockedSeconds }, { player }) => state === 'foot' && blockedSeconds >= player.blockedSeconds - SAME_SECONDS;

// 在地上走一步，然后蓄力、喘不过气或者松开动作键
function stepOnFoot(player, { x, y, isHeld, isPressed }, seconds, openings, tuning, addEvent) {
  const steering = toEightDirections({ x, y });
  const wantsRunUp = isHeld || isPressed;
  let next = { ...player, facing: steering ?? player.facing, blockedSeconds: 0 };
  if (steering !== null) {
    const travel = (wantsRunUp ? tuning.player.runUpWalkSpeed : tuning.player.walkSpeed) * seconds;
    // 两个轴分开移动，所以图形沿着墙滑动
    const beside = moveOnFoot(next, steering.x * travel, 0, openings, tuning);
    const walked = moveOnFoot(beside, 0, steering.y * travel, openings, tuning);
    const isBlocked = (beside.isStopped || walked.isStopped) && distanceBetween(player, walked) < WALL_LINE_PIXELS;
    next = { ...next, x: walked.x, y: walked.y, blockedSeconds: isBlocked ? player.blockedSeconds + seconds : 0 };
    if (isHeldByWall(next, tuning) && next.wallHintSecondsLeft === 0) {
      addEvent('blocked');
      next = { ...next, wallHintSecondsLeft: tuning.player.wallHintPauseSeconds };
    }
  }
  if (wantsRunUp) {
    if (player.runUpSeconds === 0) addEvent('runUp');
    next = { ...next, runUpSeconds: growRunUp(player.runUpSeconds, seconds, tuning, addEvent) };
  }
  if (next.runUpSeconds > tuning.runUp.fullSeconds + tuning.runUp.staysFullSeconds + SAME_SECONDS) {
    addEvent('breathless');
    return stand({ ...next, runUpSeconds: 0 }, tuning.runUp.breathlessSeconds);
  }
  if (!isHeld && next.runUpSeconds > 0) {
    if (next.pressGivesNoHop && !isFullRunUp(next.runUpSeconds, tuning)) {
      addEvent('refused');
      return { ...next, runUpSeconds: 0 };
    }
    next = startDash(next, tuning);
    addEvent(next.dash.isFull ? 'bigDash' : 'dash');
  }
  return next;
}

// 在雪里待了 snowSeconds 之后，露在外面的两条腿踢过的次数
export const kickCount = (snowSeconds, { snow }) => Math.floor(snowSeconds / snow.kickSeconds + SAME_SECONDS);

// 有时限的状态走一步。hole 由飞行的身体留下
function stepTimedState(player, input, seconds, openings, tuning, addEvent) {
  let next = { ...player, stateSecondsLeft: player.stateSecondsLeft - seconds };
  let hole = null;
  const { direction } = player;
  if (player.state === 'pushed') {
    if (input.isHeld && player.runUpSeconds > 0) next.runUpSeconds = growRunUp(player.runUpSeconds, seconds, tuning, addEvent);
    const { x, y } = moveOnFoot(player, direction.x * tuning.push.speed * seconds, direction.y * tuning.push.speed * seconds, openings, tuning);
    next = { ...next, x, y };
  } else if (player.state === 'dashing') {
    const travel = tuning.dash.speed * seconds;
    const { x, y, isStopped } = moveOnFoot(player, direction.x * travel, direction.y * travel, openings, tuning);
    next = { ...next, x, y, dash: { ...player.dash, isStoppedByWall: player.dash.isStoppedByWall || isStopped } };
  } else if (player.state === 'flying') {
    const flight = flyThroughWalls(player, direction.x * tuning.throw.speed * seconds, direction.y * tuning.throw.speed * seconds, openings, tuning);
    hole = flight.hole;
    next = { ...next, x: flight.x, y: flight.y };
  } else if (player.state === 'snow') {
    const snowSeconds = player.snowSeconds + seconds;
    if (kickCount(snowSeconds, tuning) > kickCount(player.snowSeconds, tuning)) addEvent('kick');
    const heldSeconds = input.isHeld && !input.isPressed ? player.heldInSnowSeconds + seconds : 0;
    const isLong = (value) => value >= tuning.snow.holdHintSeconds - SAME_SECONDS;
    if (isLong(heldSeconds) && !isLong(player.heldInSnowSeconds)) addEvent('holdInSnow');
    next = { ...next, snowSeconds, heldInSnowSeconds: heldSeconds };
    if (input.isPressed) {
      addEvent('dig');
      next = { ...next, stateSecondsLeft: next.stateSecondsLeft - tuning.snow.digSeconds, digs: player.digs + 1 };
    }
  }
  if (input.isPressed && !canUseAct(player)) addEvent('refused');
  if (next.stateSecondsLeft <= SAME_SECONDS) next = leaveState(next, tuning, addEvent);
  return { player: next, hole };
}

// 一个状态的时间用完之后的下一个状态
function leaveState(player, tuning, addEvent) {
  if (player.state === 'flying') {
    addEvent('land');
    return { ...player, state: 'snow', stateSecondsLeft: tuning.snow.seconds, snowSeconds: 0, heldInSnowSeconds: 0, direction: null };
  }
  if (player.state === 'dashing') return stand(player, tuning.dash.standSeconds);
  const onFoot = { ...player, state: 'foot', stateSecondsLeft: 0, direction: null };
  if (player.state !== 'snow') return onFoot;
  addEvent('standUp');
  const toFire = toEightDirections({ x: tuning.fire.x - player.x, y: tuning.fire.y - player.y });
  return { ...onFoot, facing: toFire ?? player.facing, safeSecondsLeft: tuning.snow.safeSeconds, noHopSecondsLeft: tuning.snow.noHopSeconds };
}

const isDashing = ({ state }) => state === 'dashing';
const isTouchable = ({ state, safeSecondsLeft }) => !UNTOUCHABLE_STATES.includes(state) && safeSecondsLeft <= 0;

// 这一刻的蓄力时间：冲撞的玩家是松开时的时间，还按着动作键的玩家是到现在为止的时间
export const holdOf = (player) => (isDashing(player) ? player.dash.runUpSeconds : player.runUpSeconds);

// 蓄满之后脸的每一边有几团蒸汽，没有蓄满时返回 -1，所以每一个数字是一张不同的脸
const MOST_STEAM = 3;
export function steamOf(player, tuning) {
  const { fullSeconds, steamSeconds } = tuning.runUp;
  const hold = holdOf(player);
  return isFullRunUp(hold, tuning) ? Math.min(MOST_STEAM, Math.floor((hold - fullSeconds + SAME_SECONDS) / steamSeconds)) : -1;
}

// 两个玩家碰到了彼此，谁撞到对手。返回 { strikes, clash }：strikes[index] 表示玩家 index 撞到对手，
// clash 是两份蓄力互相比较的结果，没有比较时是 null：
//   winner       赢的玩家的编号，一样长时是 null
//   isFullClash  两张脸都是红的
//   holds        两个玩家的蓄力时间
//   dashers      两个玩家有没有在冲撞
function decideHits(players, tuning) {
  const strikes = players.map((player, index) => isDashing(player) && isTouchable(players[1 - index]));
  if (!strikes.includes(true)) return { strikes, clash: null };
  const holds = players.map(holdOf);
  const areFull = holds.map((hold) => isFullRunUp(hold, tuning));
  const dashers = players.map(isDashing);
  const isSame = Math.abs(holds[0] - holds[1]) <= SAME_SECONDS;
  const longer = holds[0] > holds[1] ? 0 : 1;
  const wonBy = (winner, isFullClash) => ({ strikes: [winner === 0, winner === 1], clash: { winner, isFullClash, holds, dashers } });

  if (strikes[0] && strikes[1]) {
    if (areFull[0] !== areFull[1]) return wonBy(areFull.indexOf(true), false);
    if (areFull[0] && !isSame) return wonBy(longer, true);
    return { strikes, clash: { winner: null, isFullClash: areFull[0], holds, dashers } };
  }
  // 蓄满的冲撞碰到一张还按着动作键的红脸：蓄力更久的玩家把对方扔出去
  const isBothRed = areFull[0] && areFull[1] && players.every(isTouchable);
  return isBothRed && !isSame ? wonBy(longer, true) : { strikes, clash: null };
}

// 两个玩家移动之后，判断冲撞有没有撞到。没有开口的墙保护它后面的玩家。返回新的两个玩家
function resolveHits(players, openings, tuning, addEvent) {
  if (distanceBetween(...players) >= tuning.dash.hitDistance || isWallBetween(...players, openings, tuning)) return players;
  const { strikes, clash } = decideHits(players, tuning);
  if (clash !== null) addEvent('clash', null, clash);
  const throwsRival = players.map((player, index) => strikes[index] && isFullRunUp(holdOf(player), tuning));

  return players.map((player, index) => {
    const rival = players[1 - index];
    const passes = isDashing(player) && !isTouchable(rival);
    let next = passes ? { ...player, dash: { ...player.dash, passed: rival.safeSecondsLeft > 0 ? 'safe' : 'down' } } : player;
    if (strikes[index]) {
      addEvent(throwsRival[index] ? 'throw' : 'push', index, { inClash: clash !== null });
      if (isDashing(player)) next = { ...next, dash: { ...next.dash, hasHit: true } };
      if (!strikes[1 - index]) next = stand({ ...next, runUpSeconds: 0 }, tuning.dash.standAfterHitSeconds);
      if (throwsRival[index] && !strikes[1 - index]) {
        const throws = next.throws + (isWithinWalls(rival, tuning) ? 1 : 0);
        next = { ...next, allThrows: next.allThrows + 1, throws, clashesLostInARow: 0 };
      }
    }
    if (!strikes[1 - index]) return next;
    if (!throwsRival[1 - index]) return { ...next, state: 'pushed', stateSecondsLeft: tuning.push.seconds, direction: rival.direction };
    const hasLostClash = clash !== null && clash.isFullClash && clash.winner !== null;
    return {
      ...next,
      state: 'flying',
      stateSecondsLeft: tuning.throw.seconds,
      // 撞上还按着动作键的红脸的玩家，沿着自己来的方向飞回去
      direction: isDashing(rival) ? rival.direction : { x: -player.direction.x, y: -player.direction.y },
      runUpSeconds: 0,
      clashesLostInARow: next.clashesLostInARow + (hasLostClash ? 1 : 0),
    };
  });
}

const areBothRed = (players, tuning) => players.every((player) => isFullRunUp(holdOf(player), tuning));

// 两张脸在这一步里变成都红时，蓄力较短的玩家（一样长时是两个人）开始读那项教学，每个玩家一局一次
function startRedFacesLesson(before, players, tuning) {
  if (areBothRed(before, tuning) || !areBothRed(players, tuning)) return players;
  const holds = players.map(holdOf);
  return players.map((player, index) => {
    const isShorterOrSame = holds[index] <= holds[1 - index] + SAME_SECONDS;
    if (!isShorterOrSame || player.hasReadRedFacesLesson) return player;
    return { ...player, redFacesLessonSecondsLeft: tuning.lessons.redFacesSeconds, hasReadRedFacesLesson: true };
  });
}

// 现在独自在里面的玩家的编号，没有时返回 -1。正在飞的玩家算作在外面
export function aloneInside(players, tuning) {
  const inside = players.map((player) => player.state !== 'flying' && isWithinWalls(player, tuning));
  return inside[0] === inside[1] ? -1 : inside.indexOf(true);
}

export const isFinale = (round, tuning) => round.secondsLeft <= tuning.finale.seconds + SAME_SECONDS;

// 时间前进一步，seconds 秒。inputs 按玩家编号排列，每一项是 { x, y, isHeld, isPressed }：
//   x, y        转向，任意长度，规则换成八个方向之一
//   isHeld      动作键按着
//   isPressed   上一步之后按下过动作键；在一步之内按下又松开时，isHeld 是 false
// 返回 { round, events }，events 是这一步里发生的事，每一项是 { id, player, ... }，player 是它属于的玩家，属于两个人时是 null
export function stepRound(round, inputs, seconds, tuning) {
  const events = [];
  const addEvent = (id, player, details = {}) => events.push({ id, player, ...details });
  const holes = [];

  const moved = round.players.map((player, index) => {
    const add = (id) => addEvent(id, index);
    const { isPressed } = inputs[index];
    const current = {
      ...player,
      pressGivesNoHop: isPressed ? player.state === 'snow' || player.noHopSecondsLeft > SAME_SECONDS : player.pressGivesNoHop,
      noHopSecondsLeft: Math.max(0, player.noHopSecondsLeft - seconds),
      safeSecondsLeft: Math.max(0, player.safeSecondsLeft - seconds),
      wallHintSecondsLeft: Math.max(0, player.wallHintSecondsLeft - seconds),
      redFacesLessonSecondsLeft: Math.max(0, player.redFacesLessonSecondsLeft - seconds),
    };
    if (current.state === 'foot') return stepOnFoot(current, inputs[index], seconds, round.openings, tuning, add);
    const { player: next, hole } = stepTimedState(current, inputs[index], seconds, round.openings, tuning, add);
    if (hole !== null) {
      holes.push(hole);
      addEvent('hole', index, hole);
    }
    return next;
  });

  // 一次冲撞没有结果的时候说明原因：蓄满的冲撞被墙挡住的那一刻就说，其余的在冲撞结束的时候说
  const taught = startRedFacesLesson(round.players, moved, tuning);
  const players = resolveHits(taught, round.openings, tuning, addEvent).map((player, index) => {
    if (round.players[index].state !== 'dashing' || player.dash.hasHit || player.dash.hasMissed) return player;
    const reason = missReason(player.dash);
    const isOver = player.state === 'standing' || (player.state === 'dashing' && reason === 'wall');
    if (!isOver) return player;
    addEvent('miss', index, { reason });
    return { ...player, dash: { ...player.dash, hasMissed: true } };
  });

  const warm = aloneInside(players, tuning);
  if (warm !== -1) {
    const player = players[warm];
    const warmSeconds = player.warmSeconds + seconds * (isFinale(round, tuning) ? tuning.finale.factor : 1);
    if (Math.floor(warmSeconds + SAME_SECONDS) > Math.floor(player.warmSeconds + SAME_SECONDS)) addEvent('warm', warm);
    players[warm] = { ...player, warmSeconds };
  }

  // 剩余的时间不到半步时一局结束，累加的误差因此不会多出一步
  const rest = round.secondsLeft - seconds;
  const secondsLeft = rest < seconds / 2 ? 0 : rest;
  const next = { ...round, players, openings: [...round.openings, ...holes], secondsLeft, elapsedSeconds: round.elapsedSeconds + seconds };
  if (isFinale(next, tuning) && !isFinale(round, tuning)) addEvent('finale', null);
  return { round: next, events };
}

// 两个玩家放下正在进行的蓄力，没有冲撞。一局暂停或者窗口失去焦点的时候，按住的键全部松开
export function dropRunUps(round) {
  return { ...round, players: round.players.map((player) => ({ ...player, runUpSeconds: 0 })) };
}

// 画面上写出的十分之一秒的数量，只舍不入
const countTenths = (seconds) => Math.floor(seconds * 10 + SAME_SECONDS);

// 领先的玩家的编号；领先不到 winningLeadSeconds 时返回 null，一局在这时结束就是平局。
// 比较的是画面上写出的十分之一秒，所以玩家读到的两个数字与结果一致
export function leaderOf(players, tuning) {
  const [first, second] = players.map(({ warmSeconds }) => countTenths(warmSeconds));
  if (Math.abs(first - second) < countTenths(tuning.winningLeadSeconds)) return null;
  return first > second ? 0 : 1;
}

// 一局还在进行时返回 null，时间用完是 'timeUp'
export function roundEndReason(round) {
  return round.secondsLeft === 0 ? 'timeUp' : null;
}

// 画面上的温暖的时间，精确到十分之一秒
export const tenthsOf = (seconds) => (countTenths(seconds) / 10).toFixed(1);

// 结算：每个玩家的成绩，这一局里撞出来的洞的数量，以及赢的玩家的编号（从 0 开始），平局时 leader 为 null
export function roundResult(round, reason, tuning) {
  return {
    reason,
    mode: round.mode,
    players: round.players.map(({ warmSeconds, throws }) => ({ warmSeconds, throws })),
    newHoles: round.openings.length - tuning.doorways.length,
    leader: leaderOf(round.players, tuning),
  };
}

// 一次点按是否算作 tap：按下时间短，并且手指几乎没有移动
export function isTap(durationMilliseconds, travel, tuning) {
  return durationMilliseconds <= tuning.input.tapMilliseconds && travel <= tuning.input.tapTravel;
}
