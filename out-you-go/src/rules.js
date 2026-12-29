// 纯规则函数：只做计算，不依赖 Phaser，可以直接在 Node 里测试。
// 一局的状态是一个对象（round），改变状态的函数都返回新的 round，传入的 round 保持不变。
// 两个玩家的每一步都从同一个状态计算：先各自移动，再一起判断撞击，所以玩家的次序不影响结果。
import { MODE_PLAYER_COUNTS } from './modes.js';

// 玩家的状态 state：
//   foot       站着或走着，按住动作键蓄力，松开就冲撞
//   pushed     被推开，按住的蓄力继续增加
//   dashing    冲撞中
//   standing   冲撞之后或者喘不过气的时候站住
//   flying     被扔出去，正在飞
//   snow       头朝下插在雪里，每按一次动作键就挖一下
// 动作键在 WORKING_STATES 里有作用，在其余的状态里没有作用
export const WORKING_STATES = ['foot', 'pushed', 'snow'];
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

// 站在墙的线上算作外面
export function isWithinWalls({ x, y }, { walls }) {
  return x > walls.left && x < walls.right && y > walls.top && y < walls.bottom;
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
    // 这一次在雪里待了多久，以及其中动作键一直按着的时间
    snowSeconds: 0,
    heldInSnowSeconds: 0,
    // dashing、pushed 与 flying 时移动的方向
    direction: null,
    // 最近一次冲撞：{ isFull, runUpSeconds, from, hasHit, isStoppedByWall, passed }，
    // passed 是它穿过的、不会被撞到的对手的情况：'safe'、'down' 或 null
    dash: null,
    warmSeconds: 0,
    dashes: 0,
    fullDashes: 0,
    throws: 0,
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

// 从 from 直线移动到 to 时先穿过的那面墙，返回 { x, y, side }；没有穿过墙时返回 null
function crossedWall(from, to, { walls }) {
  for (const side of ['left', 'right']) {
    const x = walls[side];
    if (from.x > x === to.x > x) continue;
    const y = from.y + ((to.y - from.y) * (x - from.x)) / (to.x - from.x);
    if (y >= walls.top && y <= walls.bottom) return { x, y, side };
  }
  for (const side of ['top', 'bottom']) {
    const y = walls[side];
    if (from.y > y === to.y > y) continue;
    const x = from.x + ((to.x - from.x) * (y - from.y)) / (to.y - from.y);
    if (x >= walls.left && x <= walls.right) return { x, y, side };
  }
  return null;
}

const isNearOpening = (openings, place, distance) =>
  openings.some((opening) => opening.side === place.side && distanceBetween(opening, place) <= distance);

function keepInField({ x, y }, { field, player: { radius } }) {
  return {
    x: Math.min(field.right - radius, Math.max(field.left + radius, x)),
    y: Math.min(field.bottom - radius, Math.max(field.top + radius, y)),
  };
}

// 从 from 移动 (dx, dy)，返回 { x, y, isStopped }。墙在开口以外的地方挡住移动
export function moveOnFoot(from, dx, dy, openings, tuning) {
  const to = keepInField({ x: from.x + dx, y: from.y + dy }, tuning);
  const crossing = crossedWall(from, to, tuning);
  if (crossing !== null && !isNearOpening(openings, crossing, tuning.opening.halfWidth)) return { x: from.x, y: from.y, isStopped: true };
  return { ...to, isStopped: false };
}

// 飞行穿过每一面墙，返回 { x, y, hole }：hole 是身体在墙上留下的新的洞，没有新的洞时是 null
function flyThroughWalls(from, dx, dy, openings, tuning) {
  const to = keepInField({ x: from.x + dx, y: from.y + dy }, tuning);
  const crossing = crossedWall(from, to, tuning);
  const makesHole = crossing !== null && !isNearOpening(openings, crossing, tuning.opening.newHoleDistance);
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

function startDash(player, tuning) {
  const isFull = player.runUpSeconds >= tuning.runUp.fullSeconds - SAME_SECONDS;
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
    },
    runUpSeconds: 0,
    dashes: player.dashes + 1,
    fullDashes: player.fullDashes + (isFull ? 1 : 0),
  };
}

// 在地上走一步，然后蓄力、喘不过气或者松开动作键
function stepOnFoot(player, { x, y, isHeld, isPressed }, seconds, openings, tuning, addEvent) {
  const steering = toEightDirections({ x, y });
  const wantsRunUp = isHeld || isPressed;
  let next = { ...player, facing: steering ?? player.facing };
  if (steering !== null) {
    const travel = (wantsRunUp ? tuning.player.runUpWalkSpeed : tuning.player.walkSpeed) * seconds;
    // 两个轴分开移动，所以图形沿着墙滑动
    const beside = moveOnFoot(next, steering.x * travel, 0, openings, tuning);
    const { x: walkedX, y: walkedY } = moveOnFoot(beside, 0, steering.y * travel, openings, tuning);
    next = { ...next, x: walkedX, y: walkedY };
  }
  if (wantsRunUp) {
    const runUpSeconds = player.runUpSeconds + seconds;
    const isFull = (value) => value >= tuning.runUp.fullSeconds - SAME_SECONDS;
    if (player.runUpSeconds === 0) addEvent('runUp');
    if (isFull(runUpSeconds) && !isFull(player.runUpSeconds)) addEvent('full');
    next = { ...next, runUpSeconds };
  }
  if (next.runUpSeconds > tuning.runUp.fullSeconds + tuning.runUp.staysFullSeconds + SAME_SECONDS) {
    addEvent('breathless');
    return stand({ ...next, runUpSeconds: 0 }, tuning.runUp.breathlessSeconds);
  }
  if (!isHeld && next.runUpSeconds > 0) {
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
    if (input.isHeld && player.runUpSeconds > 0) next.runUpSeconds += seconds;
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
  if (input.isPressed && !WORKING_STATES.includes(player.state)) addEvent('refused');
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
  return { ...onFoot, facing: toFire ?? player.facing, safeSecondsLeft: tuning.snow.safeSeconds };
}

// 两个玩家移动之后，判断冲撞有没有撞到。返回新的两个玩家
function resolveHits(players, tuning, addEvent) {
  if (distanceBetween(...players) >= tuning.dash.hitDistance) return players;
  const rivalOf = (index) => players[1 - index];
  const isDashing = ({ state }) => state === 'dashing';
  const isTouchable = ({ state, safeSecondsLeft }) => !UNTOUCHABLE_STATES.includes(state) && safeSecondsLeft <= 0;
  let strikes = players.map((player, index) => isDashing(player) && isTouchable(rivalOf(index)));
  if (strikes[0] && strikes[1]) {
    // 蓄满的胜过没有蓄满的；都蓄满时，蓄力更久的玩家留下；其余的情况两个人都被撞到
    const [first, second] = players.map(({ dash }) => dash);
    if (first.isFull !== second.isFull) strikes = [first.isFull, second.isFull];
    else if (first.isFull && Math.abs(first.runUpSeconds - second.runUpSeconds) > SAME_SECONDS) {
      strikes = [first.runUpSeconds > second.runUpSeconds, second.runUpSeconds > first.runUpSeconds];
    }
    addEvent('clash', null, { winner: strikes[0] === strikes[1] ? null : strikes.indexOf(true), isFullClash: first.isFull && second.isFull });
  }
  const inClash = players.every(isDashing) && strikes.includes(true);
  return players.map((player, index) => {
    const rival = rivalOf(index);
    const passes = isDashing(player) && !isTouchable(rival);
    let next = passes ? { ...player, dash: { ...player.dash, passed: rival.safeSecondsLeft > 0 ? 'safe' : 'down' } } : player;
    if (strikes[index]) {
      addEvent(player.dash.isFull ? 'throw' : 'push', index, { inClash });
      next = { ...next, throws: next.throws + (player.dash.isFull ? 1 : 0), dash: { ...next.dash, hasHit: true } };
      if (!strikes[1 - index]) next = stand(next, tuning.dash.standAfterHitSeconds);
    }
    if (!strikes[1 - index]) return next;
    const { isFull } = rival.dash;
    return {
      ...next,
      state: isFull ? 'flying' : 'pushed',
      stateSecondsLeft: isFull ? tuning.throw.seconds : tuning.push.seconds,
      direction: rival.direction,
      runUpSeconds: isFull ? 0 : next.runUpSeconds,
    };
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
    const current = { ...player, safeSecondsLeft: Math.max(0, player.safeSecondsLeft - seconds) };
    if (current.state === 'foot') return stepOnFoot(current, inputs[index], seconds, round.openings, tuning, add);
    const { player: next, hole } = stepTimedState(current, inputs[index], seconds, round.openings, tuning, add);
    if (hole !== null) {
      holes.push(hole);
      addEvent('hole', index, { x: hole.x, y: hole.y });
    }
    return next;
  });

  const players = resolveHits(moved, tuning, addEvent);
  players.forEach((player, index) => {
    const hasEnded = round.players[index].state === 'dashing' && player.state === 'standing';
    if (hasEnded && !player.dash.hasHit) addEvent('miss', index, { reason: missReason(player.dash) });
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

// 领先的玩家的编号；领先不到 winningLeadSeconds 时返回 null，一局在这时结束就是平局
export function leaderOf(players, tuning) {
  const lead = players[0].warmSeconds - players[1].warmSeconds;
  if (Math.abs(lead) < tuning.winningLeadSeconds - SAME_SECONDS) return null;
  return lead > 0 ? 0 : 1;
}

// 一局还在进行时返回 null，时间用完是 'timeUp'
export function roundEndReason(round) {
  return round.secondsLeft === 0 ? 'timeUp' : null;
}

// 画面上的温暖的时间，精确到十分之一秒，只舍不入
export const tenthsOf = (seconds) => (Math.floor(seconds * 10 + SAME_SECONDS) / 10).toFixed(1);

// 结算：每个玩家的成绩，以及赢的玩家的编号（从 0 开始），平局时 leader 为 null
export function roundResult(round, reason, tuning) {
  return {
    reason,
    mode: round.mode,
    players: round.players.map(({ warmSeconds, throws }) => ({ warmSeconds, throws })),
    leader: leaderOf(round.players, tuning),
  };
}

// 一次点按是否算作 tap：按下时间短，并且手指几乎没有移动
export function isTap(durationMilliseconds, travel, tuning) {
  return durationMilliseconds <= tuning.input.tapMilliseconds && travel <= tuning.input.tapTravel;
}
