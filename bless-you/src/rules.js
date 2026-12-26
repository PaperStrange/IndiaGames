// 纯规则函数：只做计算，不依赖 Phaser，可以直接在 Node 里测试。规则的每一行写在 DESIGN.md 的 Rule 表里。
// 一局的状态是一个对象（round），advanceRound 返回新的 round，传入的 round 保持不变。同样的输入总是得到同样的结果。
import { MODE_PLAYER_COUNTS } from './modes.js';

const ROUNDING_SECONDS = 1e-6;

const clamp = (value, low, high) => Math.min(high, Math.max(low, value));

// x 与 y 是图形的中心；facing 是最后一次走动的方向，弧度，0 朝右
function createPlayerState(index, tuning) {
  const { left, top, width, height } = tuning.field;
  const side = index === 0 ? -1 : 1;
  return {
    x: left + width / 2 + side * tuning.startOffset,
    y: top + height / 2,
    facing: index === 0 ? 0 : Math.PI,
    germs: tuning.germs.start,
    // 已经吸了多少秒的气，没有吸气时是 null
    breathSeconds: null,
    restSecondsLeft: 0,
    // 被吹走时飞行的速度，每秒 world 像素
    flight: { x: 0, y: 0 },
    flySecondsLeft: 0,
    tumbleSecondsLeft: 0,
    safeSecondsLeft: 0,
    walkedDistance: 0,
    sneezes: 0,
    fullSneezes: 0,
    fullHits: 0,
  };
}

// mode 是 MODE_PLAYER_COUNTS 里的 id；players 按玩家编号排列，第 0 项是玩家 1（Red），第 1 项是玩家 2（Yellow）
export function createRoundState(mode, tuning) {
  const playerCount = MODE_PLAYER_COUNTS[mode];
  if (playerCount === undefined) throw new Error(`Unknown mode "${mode}"`);
  return {
    mode,
    players: Array.from({ length: playerCount }, (unused, index) => createPlayerState(index, tuning)),
    secondsLeft: tuning.roundSeconds,
    openingSecondsLeft: tuning.opening.safeSeconds,
    elapsedSeconds: 0,
    growthCount: 0,
    // 最后一次打中对手的玩家编号；还没有人打中，或者最后两次打中在同一步里，是 null
    lastHitter: null,
    finished: false,
  };
}

export const isFull = ({ breathSeconds }, tuning) => breathSeconds !== null && breathSeconds >= tuning.breath.fullSeconds;

// 现在按下动作键能不能开始吸气
export const canBreathe = (round, index) =>
  !round.finished && round.openingSecondsLeft === 0 && round.players[index].breathSeconds === null && round.players[index].restSecondsLeft === 0;

// 吸了这么久的气，喷嚏能到多远：从中心到中心
export function sneezeReach(breathSeconds, tuning) {
  const { shortestReach, longestReach } = tuning.sneeze;
  return shortestReach + (longestReach - shortestReach) * Math.min(1, breathSeconds / tuning.breath.fullSeconds);
}

// 脸有多紫，从 0（粉色）到 1（完全是紫色）
export function purpleShare(breathSeconds, tuning) {
  const { purpleSeconds, fullSeconds } = tuning.breath;
  return clamp(((breathSeconds ?? 0) - purpleSeconds) / (fullSeconds - purpleSeconds), 0, 1);
}

// 判断一次喷嚏。sneezer 与 target 都是这一步之前的样子。返回对手飞走的方向（弧度），没有打中时返回 null
function hitAngle(sneezer, target, tuning) {
  if (target.safeSecondsLeft > 0) return null;
  const [dx, dy] = [target.x - sneezer.x, target.y - sneezer.y];
  const distance = Math.hypot(dx, dy);
  if (distance === 0) return sneezer.facing;
  const angle = Math.atan2(dy, dx);
  const turn = Math.abs(Math.atan2(Math.sin(angle - sneezer.facing), Math.cos(angle - sneezer.facing)));
  // 30 度的边上也算打中，允许计算的误差
  const isInside = distance <= sneezeReach(sneezer.breathSeconds, tuning) && turn <= tuning.sneeze.halfAngle + 1e-9;
  return isInside ? angle : null;
}

const dropInterruptedBreaths = (round, inputs) => ({
  ...round,
  players: round.players.map((player, index) => (inputs[index].interrupted ? { ...player, breathSeconds: null } : player)),
});

// 这一步里打喷嚏的玩家：放开了键的，与忍不住的
const isSneezing = (player, { held, released }, tuning) =>
  player.breathSeconds !== null && (!held || released || player.breathSeconds >= tuning.breath.fullSeconds + tuning.breath.holdSeconds);

// 全部喷嚏同时发生：每一次都按照 before 里的位置、germ 与保护来判断
function applySneezes(before, inputs, tuning, events) {
  const players = before.players.map((player) => ({ ...player }));
  const hitters = [];
  before.players.forEach((sneezer, index) => {
    if (!isSneezing(sneezer, inputs[index], tuning)) return;
    const other = 1 - index;
    const full = isFull(sneezer, tuning);
    const angle = hitAngle(sneezer, before.players[other], tuning);
    const reach = sneezeReach(sneezer.breathSeconds, tuning);
    const moved = angle === null ? 0 : Math.min(sneezer.germs, full ? tuning.germs.full : tuning.germs.early);

    const own = players[index];
    own.breathSeconds = null;
    own.restSecondsLeft = tuning.sneeze.restSeconds;
    own.sneezes += 1;
    if (full) own.fullSneezes += 1;
    events.push({ type: 'sneeze', player: index, full, reach, facing: sneezer.facing, x: sneezer.x, y: sneezer.y, hit: angle !== null });
    if (angle === null) return;

    const { flyDistance, flySeconds, tumbleSeconds, safeSeconds } = tuning.hit;
    const speed = flyDistance / flySeconds;
    own.germs -= moved;
    if (full) own.fullHits += 1;
    const target = players[other];
    target.germs += moved;
    target.flight = { x: Math.cos(angle) * speed, y: Math.sin(angle) * speed };
    target.flySecondsLeft = flySeconds;
    target.tumbleSecondsLeft = tumbleSeconds;
    target.safeSecondsLeft = safeSeconds;
    hitters.push(index);
    events.push({ type: 'hit', player: index, target: other, full, moved });
  });
  const lastHitter = hitters.length === 0 ? before.lastHitter : hitters.length === 1 ? hitters[0] : null;
  return { ...before, players, lastHitter };
}

// 飞行：碰到墙就停在碰到的那一点，不沿着墙滑动
function fly(player, seconds, { left, top, width, height }) {
  const flownSeconds = Math.min(seconds, player.flySecondsLeft);
  // Math.sin(Math.PI) 这样的结果只是计算的误差，这个方向上算作没有飞行
  const secondsToWall = (position, speed, low, high) => (Math.abs(speed) < 1e-6 ? Infinity : ((speed > 0 ? high : low) - position) / speed);
  const wallSeconds = Math.min(
    secondsToWall(player.x, player.flight.x, left, left + width),
    secondsToWall(player.y, player.flight.y, top, top + height),
  );
  const movedSeconds = Math.min(flownSeconds, wallSeconds);
  return {
    x: clamp(player.x + player.flight.x * movedSeconds, left, left + width),
    y: clamp(player.y + player.flight.y * movedSeconds, top, top + height),
    flySecondsLeft: wallSeconds <= flownSeconds ? 0 : Math.max(0, player.flySecondsLeft - seconds),
  };
}

function walk(player, { x, y }, seconds, tuning) {
  const length = Math.hypot(x, y);
  if (length === 0 || player.tumbleSecondsLeft > 0) return {};
  const { left, top, width, height } = tuning.field;
  const distance = (player.breathSeconds === null ? tuning.walk.speed : tuning.walk.breathSpeed) * seconds;
  const place = {
    x: clamp(player.x + (x / length) * distance, left, left + width),
    y: clamp(player.y + (y / length) * distance, top, top + height),
  };
  return { ...place, facing: Math.atan2(y, x), walkedDistance: player.walkedDistance + Math.hypot(place.x - player.x, place.y - player.y) };
}

// 时间前进 seconds 秒。inputs[index] 是玩家 index 的操作：
//   x, y      走动的方向，只有方向起作用，两个都是 0 表示站着
//   held      这一刻动作键按着
//   pressed   从上一步到现在按下过动作键，released 放开过。两步之间的一次快速点按因此也算数
//   interrupted  从上一步到现在一局暂停过，或者页面失去过焦点：正在吸的气消失，没有喷嚏，也没有休息的时间
// 返回 { round, events }，events 按发生的顺序排列，每一项的 type 是：
//   breath    { player } 开始吸气
//   refused   { player } 动作键按下的时候还没有作用
//   full      { player } 这口气满了
//   sneeze    { player, full, reach, facing, x, y, hit }
//   hit       { player, target, full, moved }，moved 是换了主人的 germ 的数量
//   grow      每个玩家多长出一个 germ
export function advanceRound(before, inputs, seconds, tuning) {
  const events = [];
  const round = applySneezes(dropInterruptedBreaths(before, inputs), inputs, tuning, events);
  const elapsedSeconds = round.elapsedSeconds + seconds;
  // 许多步加起来的时间带有计算的误差，相差不到 ROUNDING_SECONDS 就算已经到了那一刻。一局结束的那一刻不再长出 germ
  const remainingSeconds = tuning.roundSeconds - elapsedSeconds;
  const secondsLeft = remainingSeconds < ROUNDING_SECONDS ? 0 : remainingSeconds;
  const growthCount = secondsLeft > 0 ? Math.floor((elapsedSeconds + ROUNDING_SECONDS) / tuning.germs.growSeconds) : round.growthCount;
  const growth = growthCount - round.growthCount;

  const players = round.players.map((current, index) => {
    const { held, pressed, x, y } = inputs[index];
    const player = { ...current, germs: current.germs + growth };
    if ((held || pressed) && canBreathe(round, index)) {
      player.breathSeconds = 0;
      events.push({ type: 'breath', player: index });
    } else if (pressed && player.breathSeconds === null) events.push({ type: 'refused', player: index });

    const move = player.flySecondsLeft > 0 ? fly(player, seconds, tuning.field) : walk(player, { x, y }, seconds, tuning);
    const next = {
      ...player,
      ...move,
      breathSeconds: player.breathSeconds === null ? null : player.breathSeconds + seconds,
      restSecondsLeft: Math.max(0, player.restSecondsLeft - seconds),
      tumbleSecondsLeft: Math.max(0, player.tumbleSecondsLeft - seconds),
      safeSecondsLeft: Math.max(0, player.safeSecondsLeft - seconds),
    };
    if (isFull(next, tuning) && !isFull(player, tuning)) events.push({ type: 'full', player: index });
    return next;
  });
  if (growth > 0) events.push({ type: 'grow' });

  return {
    round: { ...round, players, elapsedSeconds, secondsLeft, growthCount, openingSecondsLeft: Math.max(0, round.openingSecondsLeft - seconds) },
    events,
  };
}

// 只有时钟结束一局。一局还在进行时返回 null
export const roundEndReason = (round) => (round.secondsLeft === 0 ? 'timeUp' : null);

// germ 少的玩家获胜；一样多时，最后一次打中对手的玩家获胜；没有这样的玩家时是平局，返回 null
export function roundWinner({ players: [first, second], lastHitter }) {
  if (first.germs === second.germs) return lastHitter;
  return first.germs < second.germs ? 0 : 1;
}

// 结算：每个玩家的成绩，以及获胜的玩家编号（从 0 开始），平局时是 null
export function roundResult(round, reason) {
  return {
    reason,
    mode: round.mode,
    players: round.players.map(({ germs, sneezes, fullSneezes, fullHits }) => ({ germs, sneezes, fullSneezes, fullHits })),
    winner: roundWinner(round),
  };
}

// 一次点按是否算作 tap：按下时间短，并且手指几乎没有移动
export function isTap(durationMilliseconds, travel, tuning) {
  return durationMilliseconds <= tuning.input.tapMilliseconds && travel <= tuning.input.tapTravel;
}
