// 自动操作的玩家，不依赖 Phaser：看到一局的状态，返回这一刻的操作。浏览器检查与 tests/measure-rounds.mjs 用它们玩一局。
//
// 每个 createXxxBot 返回一个新的 bot，它只玩一局，并且记得这一局里看到的内容。
// bot 是 (round, index) => { x, y, act }：round 的 players、openings 与 elapsedSeconds 与 rules.js 里的相同；
// x 与 y 是 -1、0 或 1，表示按住的方向；act 为 true 时动作键按着。
import { isWithinWalls, moveOnFoot } from './rules.js';
import { TUNING } from './tuning.js';

// bot 像人一样看得慢、看得不准：对手的状态晚 REACTION_SECONDS 才看到，对手的位置在每个轴上最多相差 EYE_ERROR_PIXELS
const REACTION_SECONDS = 0.3;
const EYE_ERROR_PIXELS = 25;
const EYE_ERROR_CHANGE_SECONDS = 0.2;
// 蓄力达到 PATIENT_RUN_UP_SECONDS 之后松开；脸已经红了，并且看起来比对手蓄力更久的时候，提前松开。
// 对手在 HOLD_DISTANCE 以内、还在雪里但剩下的时间不多时已经开始蓄力
const PATIENT_RUN_UP_SECONDS = 1.4;
const HOLD_DISTANCE = 460;
const HOLD_SNOW_SECONDS_LEFT = 0.5;
// 预演的冲撞离对手这么近时算作撞到，比规则的距离小一点
const AIMED_DISTANCE = 44;
const AIM_STEP_SECONDS = 1 / 30;
// 两次瞄准之间平均的时间
const LOOK_SECONDS = 0.05;
// 从想要按下或松开动作键到真的按下或松开最多经过的时间。两只手很少在同一步做同样的事，所以两个 bot 的蓄力很少一样长
const LATEST_PRESS_SECONDS = 0.1;
// 雪里每DIG_PERIOD_SECONDS 秒按一次动作键
const DIG_PERIOD_SECONDS = 0.2;
const ARRIVED_PIXELS = 8;

const REST = { x: 0, y: 0 };
const DIRECTIONS = [-1, 0, 1].flatMap((x) => [-1, 0, 1].map((y) => ({ x, y }))).filter(({ x, y }) => x !== 0 || y !== 0);
const isUntouchable = (state) => state === 'flying' || state === 'snow';
const distanceBetween = (first, second) => Math.hypot(first.x - second.x, first.y - second.y);

// 从 from 到 to 的八个方向之一，已经到达时不动
function toward(from, to) {
  if (distanceBetween(from, to) < ARRIVED_PIXELS) return REST;
  const eighth = Math.round(Math.atan2(to.y - from.y, to.x - from.x) / (Math.PI / 4));
  const angle = (eighth * Math.PI) / 4;
  return { x: Math.round(Math.cos(angle)), y: Math.round(Math.sin(angle)) };
}

// 0 到 1 的随机数，由 seed 与三个编号决定，所以同样的一局可以重新玩一次
function noise(seed, ...numbers) {
  let hash = seed ^ 0x9e3779b9;
  for (const number of numbers) {
    hash = Math.imul(hash ^ (number + 101), 0x85ebca6b);
    hash = Math.imul(hash ^ (hash >>> 15), 0x2c1b3c6d);
    hash = Math.imul(hash ^ (hash >>> 12), 0x297a2d39);
  }
  return ((hash ^ (hash >>> 15)) >>> 0) / 4294967296;
}

// ---- 走到火旁边的路：绕过墙，走到一个开口的外面，再从开口进去 ----

const { walls, fire } = TUNING;
const CORNER_MARGIN = 30;
const WALL_MARGIN = 10;
const OPENING_MARGIN = 34;
const CORNERS = [
  { x: walls.left - CORNER_MARGIN, y: walls.top - CORNER_MARGIN },
  { x: walls.right + CORNER_MARGIN, y: walls.top - CORNER_MARGIN },
  { x: walls.right + CORNER_MARGIN, y: walls.bottom + CORNER_MARGIN },
  { x: walls.left - CORNER_MARGIN, y: walls.bottom + CORNER_MARGIN },
];
const OUTWARD = { left: { x: -1, y: 0 }, right: { x: 1, y: 0 }, top: { x: 0, y: -1 }, bottom: { x: 0, y: 1 } };

// 从 from 到 to 的直线有没有经过四面墙围住的地方
function isBlocked(from, to) {
  const dx = to.x - from.x || 1e-9;
  const dy = to.y - from.y || 1e-9;
  const acrossX = [walls.left - WALL_MARGIN - from.x, walls.right + WALL_MARGIN - from.x].map((gap) => gap / dx);
  const acrossY = [walls.top - WALL_MARGIN - from.y, walls.bottom + WALL_MARGIN - from.y].map((gap) => gap / dy);
  return Math.max(0, Math.min(...acrossX), Math.min(...acrossY)) < Math.min(1, Math.max(...acrossX), Math.max(...acrossY));
}

// 在墙的外面从 from 走到 to，最多经过 cornersLeft 个墙角。返回 { length, next }，next 是下一个要走到的点
function pathOutside(from, to, cornersLeft) {
  if (!isBlocked(from, to)) return { length: distanceBetween(from, to), next: to };
  let best = { length: Infinity, next: to };
  if (cornersLeft === 0) return best;
  for (const corner of CORNERS) {
    if (distanceBetween(from, corner) < ARRIVED_PIXELS || isBlocked(from, corner)) continue;
    const length = distanceBetween(from, corner) + pathOutside(corner, to, cornersLeft - 1).length;
    if (length < best.length) best = { length, next: corner };
  }
  return best;
}

// 从外面走到火旁边时下一个要走到的点
function nextPointToFire(player, openings) {
  let best = { length: Infinity, next: fire };
  for (const opening of openings) {
    const outward = OUTWARD[opening.side];
    const outer = { x: opening.x + outward.x * OPENING_MARGIN, y: opening.y + outward.y * OPENING_MARGIN };
    const inner = { x: opening.x - outward.x * OPENING_MARGIN, y: opening.y - outward.y * OPENING_MARGIN };
    const lengthInside = distanceBetween(inner, fire);
    // 直线距离已经更长的开口不再计算路径
    if (distanceBetween(player, outer) + lengthInside >= best.length) continue;
    const isSideWall = outward.x !== 0;
    const beside = Math.abs(isSideWall ? player.y - opening.y : player.x - opening.x);
    const depth = Math.abs(isSideWall ? player.x - opening.x : player.y - opening.y);
    const path = pathOutside(player, outer, 2);
    const isInLine = beside < 22 && depth < 70;
    if (path.length + lengthInside < best.length) best = { length: path.length + lengthInside, next: isInLine ? inner : path.next };
  }
  return best.next;
}

// ---- 瞄准：在八个方向上预演一次冲撞，返回最早撞到对手的方向，都撞不到时返回 null ----

function findAim(player, seenRival, velocity, openings) {
  const seconds = player.runUpSeconds >= TUNING.runUp.fullSeconds ? TUNING.dash.fullSeconds : TUNING.dash.smallSeconds;
  let best = null;
  for (const direction of DIRECTIONS) {
    const length = Math.hypot(direction.x, direction.y);
    const travel = (TUNING.dash.speed * AIM_STEP_SECONDS) / length;
    let place = player;
    for (let time = 0; time <= seconds; time += AIM_STEP_SECONDS) {
      const rivalPlace = { x: seenRival.x + velocity.x * time, y: seenRival.y + velocity.y * time };
      if (distanceBetween(place, rivalPlace) < AIMED_DISTANCE) {
        if (best === null || time < best.time) best = { time, direction };
        break;
      }
      place = moveOnFoot(place, direction.x * travel, direction.y * travel, openings, TUNING);
      if (place.isStopped) break;
    }
  }
  return best?.direction ?? null;
}

// "Act"：对手快要站起来的时候开始蓄力，蓄力看起来比对手更久，或者达到 PATIENT_RUN_UP_SECONDS 之后，等到八条线中的一条能撞到移动中的对手时松开。
// 对手不在的时候走到火旁边，自己在雪里的时候快速按键。lateSeconds 是手慢的玩家每一次开始蓄力晚多少秒
export function createActBot(seed, { lateSeconds = 0 } = {}) {
  // 看到过的对手，按时间排列，只留下最近 REACTION_SECONDS 的内容
  const sightings = [];
  let nextLookSeconds = 0;
  let lookCount = 0;
  let pressAtSeconds = null;
  let pressCount = 0;

  return ({ players, openings, elapsedSeconds }, index) => {
    const player = players[index];
    const rival = players[1 - index];
    const last = sightings.at(-1);
    const passed = last === undefined ? 0 : elapsedSeconds - last.at;
    const velocity = passed > 0 ? { x: (rival.x - last.x) / passed, y: (rival.y - last.y) / passed } : REST;
    sightings.push({ at: elapsedSeconds, x: rival.x, y: rival.y, state: rival.state, safeSecondsLeft: rival.safeSecondsLeft, runUpSeconds: rival.runUpSeconds });
    while (sightings.length > 1 && sightings[1].at <= elapsedSeconds - REACTION_SECONDS + 1e-6) sightings.shift();
    const [past] = sightings;

    if (player.state === 'snow') {
      const digSeconds = elapsedSeconds + DIG_PERIOD_SECONDS * noise(seed, index, 4);
      return { ...REST, act: digSeconds % DIG_PERIOD_SECONDS < DIG_PERIOD_SECONDS / 2 };
    }

    const slot = Math.floor(elapsedSeconds / EYE_ERROR_CHANGE_SECONDS + 1e-6);
    const errorOf = (axis) => (noise(seed, index, axis, slot) - 0.5) * 2 * EYE_ERROR_PIXELS;
    const seenRival = { x: rival.x + errorOf(1), y: rival.y + errorOf(2) };
    const gap = distanceBetween(player, seenRival);
    const isPlayerInside = isWithinWalls(player, TUNING);
    const isRivalInside = isWithinWalls(rival, TUNING);
    let steering = toward(player, fire);
    if (!isPlayerInside) steering = toward(player, nextPointToFire(player, openings));
    else if (isRivalInside) steering = toward(player, seenRival);

    if (player.runUpSeconds > 0) {
      const canHit = !isUntouchable(past.state) && !isUntouchable(rival.state) && past.safeSecondsLeft <= REACTION_SECONDS;
      const patienceSeconds = PATIENT_RUN_UP_SECONDS + LATEST_PRESS_SECONDS * noise(seed, index, 6, pressCount);
      // 看到的蓄力晚了 REACTION_SECONDS，所以对手此刻的蓄力看起来是看到的数值加上这段时间
      const rivalRunUpSeconds = past.runUpSeconds > 0 ? past.runUpSeconds + REACTION_SECONDS : 0;
      const seemsLonger = player.runUpSeconds >= TUNING.runUp.fullSeconds && player.runUpSeconds > rivalRunUpSeconds;
      if (player.state === 'foot' && (seemsLonger || player.runUpSeconds >= patienceSeconds) && canHit && elapsedSeconds >= nextLookSeconds - 1e-6) {
        lookCount += 1;
        nextLookSeconds = elapsedSeconds + LOOK_SECONDS * (0.5 + noise(seed, index, 3, lookCount));
        const aim = findAim(player, seenRival, velocity, openings);
        if (aim !== null) return { ...aim, act: false };
      }
      const isTooClose = isPlayerInside && isRivalInside && gap < 80 && player.runUpSeconds < PATIENT_RUN_UP_SECONDS;
      return { ...(isTooClose ? toward(seenRival, player) : steering), act: true };
    }
    const isRivalAway = rival.state === 'flying' || (rival.state === 'snow' && rival.stateSecondsLeft > HOLD_SNOW_SECONDS_LEFT);
    const wantsRunUp = player.state === 'foot' && gap < HOLD_DISTANCE && !isRivalAway;
    if (!wantsRunUp) {
      pressAtSeconds = null;
      return { ...steering, act: false };
    }
    if (pressAtSeconds === null) {
      pressCount += 1;
      pressAtSeconds = elapsedSeconds + lateSeconds + LATEST_PRESS_SECONDS * noise(seed, index, 5, pressCount);
    }
    return { ...steering, act: elapsedSeconds >= pressAtSeconds - 1e-6 };
  };
}

// "Aside"：对手的脸开始变红的时候，自己走着、没有蓄力，就在 STEP_ASIDE_AFTER_SECONDS 之后向旁边让开，
// 等对手冲空之后再蓄力。从雪里站起来、看到对手已经在蓄力的时候也这样做。其余的时间与 "Act" 相同，options 见 createActBot
const STEP_ASIDE_AFTER_SECONDS = 0.3;
const JUST_STARTED_SECONDS = 0.05;
export function createAsideBot(seed, options) {
  const act = createActBot(seed, options);
  // 这一次危险开始的时间，没有危险时是 null
  let dangerSince = null;
  let wasInSnow = false;

  return (round, index) => {
    const player = round.players[index];
    const rival = round.players[1 - index];
    const decision = act(round, index);
    const isOver = rival.state === 'standing' || isUntouchable(rival.state) || player.state === 'pushed' || isUntouchable(player.state);
    const isWalking = player.state === 'foot' && player.runUpSeconds === 0;
    const isNewlySeen = rival.runUpSeconds > 0 && (rival.runUpSeconds < JUST_STARTED_SECONDS || wasInSnow);
    wasInSnow = player.state === 'snow';
    if (dangerSince !== null && isOver) dangerSince = null;
    else if (dangerSince === null && isWalking && isNewlySeen) dangerSince = round.elapsedSeconds;
    if (dangerSince === null) return decision;

    if (round.elapsedSeconds - dangerSince < STEP_ASIDE_AFTER_SECONDS - 1e-6) {
      return { ...toward(player, isWithinWalls(player, TUNING) ? fire : nextPointToFire(player, round.openings)), act: false };
    }
    if (!isWalking || rival.state !== 'foot') return decision;
    // 与对手的方向垂直的两个方向里，选择离火更近的那一个
    const toRival = { x: rival.x - player.x, y: rival.y - player.y };
    const side = (player.x - fire.x) * toRival.y - (player.y - fire.y) * toRival.x >= 0 ? 1 : -1;
    return { ...toward(REST, { x: -toRival.y * side, y: toRival.x * side }), act: false };
  };
}

// 站在一局开始的地方，从不转向，不停地按动作键：检查用它看一个新来的人按键之后得到什么
const NEWCOMER_PRESS_SECONDS = 2 / 15;
export function createStandAndPressBot() {
  return ({ elapsedSeconds }) => ({ ...REST, act: (elapsedSeconds + 1e-6) % NEWCOMER_PRESS_SECONDS < NEWCOMER_PRESS_SECONDS / 2 });
}

// 站着什么也不做
export function createStillBot() {
  return () => ({ ...REST, act: false });
}
