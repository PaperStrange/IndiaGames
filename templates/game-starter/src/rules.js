// 纯规则函数：只做计算，不依赖 Phaser，可以直接在 Node 里测试。
// 一局的状态是一个对象（round），改变状态的函数都返回新的 round，传入的 round 保持不变。
import { MODE_PLAYER_COUNTS } from './modes.js';

export function createPlayerState(tuning) {
  return {
    score: 0,
    lives: tuning.player.lives,
    combo: 0,
    comboSecondsLeft: 0,
    collected: 0,
    smashed: 0,
    dashes: 0,
    dashSecondsLeft: 0,
    dashCooldownSecondsLeft: 0,
    safeSecondsLeft: 0,
  };
}

// mode 是 MODE_PLAYER_COUNTS 里的 id；players 按玩家编号排列，第 0 项是玩家 1
export function createRoundState(mode, tuning) {
  const playerCount = MODE_PLAYER_COUNTS[mode];
  if (playerCount === undefined) throw new Error(`Unknown mode "${mode}"`);
  return {
    mode,
    players: Array.from({ length: playerCount }, () => createPlayerState(tuning)),
    // 最近一个独自领先的玩家的编号，还没有人领先过时是 null。得分相同的时候，它还是上一个领先的玩家
    lastLeader: null,
    secondsLeft: tuning.roundSeconds,
    openingSecondsLeft: tuning.opening.safeSeconds,
    elapsedSeconds: 0,
    spawnSecondsLeft: tuning.shade.firstSpawnSeconds,
    finished: false,
  };
}

// 生命为 0 的玩家出局，离开场地，其他玩家继续
export function isIn(player) {
  return player.lives > 0;
}

function replacePlayer(round, index, player) {
  return { ...round, players: round.players.map((current, position) => (position === index ? player : current)) };
}

// 得分唯一最高的玩家的编号；最高分相同时返回 null
function soleLeader(players) {
  const best = Math.max(...players.map(({ score }) => score));
  const leaders = players.flatMap(({ score }, index) => (score === best ? [index] : []));
  return leaders.length === 1 ? leaders[0] : null;
}

// 按现在的得分决定谁领先。play scene 在每一步的得分全部算完之后执行一次，所以同一步里两个玩家都得分时，只看它们合起来的结果
export function settleLead(round) {
  return { ...round, lastLeader: soleLeader(round.players) ?? round.lastLeader };
}

// 时间前进 seconds 秒。spawnShade 为 true 表示这一步要放出一个 shade，下一次的倒计时已经重新开始
export function advanceRound(round, seconds, tuning) {
  const players = round.players.map((player) => {
    const comboSecondsLeft = player.combo > 0 ? player.comboSecondsLeft - seconds : player.comboSecondsLeft;
    return {
      ...player,
      dashSecondsLeft: Math.max(0, player.dashSecondsLeft - seconds),
      dashCooldownSecondsLeft: Math.max(0, player.dashCooldownSecondsLeft - seconds),
      safeSecondsLeft: Math.max(0, player.safeSecondsLeft - seconds),
      combo: player.combo > 0 && comboSecondsLeft <= 0 ? 0 : player.combo,
      comboSecondsLeft,
    };
  });
  const elapsedSeconds = round.elapsedSeconds + seconds;
  const spawnShade = round.spawnSecondsLeft - seconds <= 0;
  return {
    spawnShade,
    round: {
      ...round,
      players,
      elapsedSeconds,
      secondsLeft: Math.max(0, round.secondsLeft - seconds),
      openingSecondsLeft: Math.max(0, round.openingSecondsLeft - seconds),
      spawnSecondsLeft: spawnShade ? shadeSpawnDelay(elapsedSeconds, tuning) : round.spawnSecondsLeft - seconds,
    },
  };
}

// 玩家 index 有机会 dash：他还在场上，这一局还没有结束
const hasDash = (round, index) => !round.finished && isIn(round.players[index]);
// 一局刚刚开始时，以及玩家自己的冷却中，dash 还不能用
const isDashWaiting = (round, index) => round.openingSecondsLeft > 0 || round.players[index].dashCooldownSecondsLeft > 0;

// 现在按下 dash 有作用
export function canDash(round, index) {
  return hasDash(round, index) && !isDashWaiting(round, index);
}

// dash 期间玩家无敌，碰到的 shade 被撞碎。dash 现在没有作用时返回 null
export function startDash(round, index, tuning) {
  if (!canDash(round, index)) return null;
  const player = round.players[index];
  return replacePlayer(round, index, {
    ...player,
    dashSecondsLeft: tuning.dash.seconds,
    dashCooldownSecondsLeft: tuning.dash.cooldownSeconds,
    dashes: player.dashes + 1,
  });
}

// 还在场上的玩家在一局刚刚开始时或冷却中按下 dash，这次按下被拒绝，画面与声音给出回答
export function isDashRefused(round, index) {
  return hasDash(round, index) && isDashWaiting(round, index);
}

// mote 的分数归碰到它的玩家
export function pickupMote(round, index, tuning) {
  const player = round.players[index];
  const combo = player.combo + 1;
  const gained = pickupScore(combo, tuning);
  const next = {
    ...player,
    combo,
    comboSecondsLeft: tuning.combo.windowSeconds,
    collected: player.collected + 1,
    score: player.score + gained,
  };
  return { round: replacePlayer(round, index, next), gained };
}

// 玩家 index 碰到一个 shade。outcome：'smash' 撞碎 shade 并得分，'hit' 失去一条生命，
// 'out' 失去最后一条生命而出局，'none' 什么也不发生（无敌时间里，或者玩家已经出局）
export function touchShade(round, index, tuning) {
  const player = round.players[index];
  if (round.finished || !isIn(player)) return { round, outcome: 'none', gained: 0 };
  if (player.dashSecondsLeft > 0) {
    const gained = smashScore(player.combo, tuning);
    const next = { ...player, smashed: player.smashed + 1, score: player.score + gained };
    return { round: replacePlayer(round, index, next), outcome: 'smash', gained };
  }
  if (player.safeSecondsLeft > 0) return { round, outcome: 'none', gained: 0 };
  const next = { ...player, lives: player.lives - 1, combo: 0, safeSecondsLeft: tuning.player.safeSeconds };
  return { round: replacePlayer(round, index, next), outcome: isIn(next) ? 'hit' : 'out', gained: 0 };
}

// 每个 shade 追向离它最近、还没有出局的玩家。points 与 round.players 按同样的顺序排列。
// 没有玩家留在场上时返回 -1
export function chasedPlayerIndex(shade, points, players) {
  let chosen = -1;
  let chosenDistance = Infinity;
  points.forEach((point, index) => {
    if (!isIn(players[index])) return;
    const distance = Math.hypot(point.x - shade.x, point.y - shade.y);
    if (distance < chosenDistance) {
      chosen = index;
      chosenDistance = distance;
    }
  });
  return chosen;
}

// 一局的阶段，按先后排列：opening 里 dash 还不能用，ending 是最后的 tuning.ending.seconds 秒，playing 在它们之间。
// play scene 用这个名称告诉背景一局到了哪里。规则有自己的阶段的游戏，在这里写它自己的名称，变化快要发生的那段时间也是一个阶段
export const ROUND_PHASES = ['opening', 'playing', 'ending'];
export function roundPhase(round, tuning) {
  if (round.openingSecondsLeft > 0) return 'opening';
  return round.secondsLeft > tuning.ending.seconds ? 'playing' : 'ending';
}

// ending 已经过去的部分，从 0 到 1；ending 之前是 null。音乐随着它上升
export function endingProgress(round, tuning) {
  return roundPhase(round, tuning) === 'ending' ? 1 - round.secondsLeft / tuning.ending.seconds : null;
}

// before 与 after 是 settleLead 前后的 round。在 ending 里，一步的得分让领先从一个玩家转到另一个玩家，它就是决定胜负的动作，
// 做到它的玩家是 after.lastLeader。新游戏在这里写它自己的决定胜负的动作
export function isDecisive(before, after, tuning) {
  const hasNewLeader = before.lastLeader !== null && after.lastLeader !== before.lastLeader;
  return hasNewLeader && roundPhase(after, tuning) === 'ending';
}

// 一局还在进行时返回 null。全部玩家出局是 'caught'，时间用完是 'timeUp'
export function roundEndReason(round) {
  if (!round.players.some(isIn)) return 'caught';
  if (round.secondsLeft === 0) return 'timeUp';
  return null;
}

// 结算：每个玩家的成绩、全部玩家的总分，以及得分最高的玩家编号（从 0 开始）；最高分相同时 leader 为 null
export function roundResult(round, reason) {
  const players = round.players.map(({ score, collected, smashed }) => ({ score, collected, smashed }));
  return {
    reason,
    mode: round.mode,
    players,
    total: players.reduce((sum, { score }) => sum + score, 0),
    leader: soleLeader(players),
  };
}

export function comboMultiplier(combo, tuning) {
  return Math.min(tuning.combo.maxMultiplier, 1 + Math.floor(combo / tuning.combo.step));
}

export function pickupScore(combo, tuning) {
  return tuning.mote.score * comboMultiplier(combo, tuning);
}

export function smashScore(combo, tuning) {
  return tuning.shade.smashScore * comboMultiplier(combo, tuning);
}

export function shadeSpeed(elapsedSeconds, tuning) {
  return Math.min(tuning.shade.maxSpeed, tuning.shade.speed + tuning.shade.speedGain * elapsedSeconds);
}

export function shadeSpawnDelay(elapsedSeconds, tuning) {
  return Math.max(tuning.shade.minSpawnSeconds, tuning.shade.spawnSeconds - tuning.shade.spawnSpeedup * elapsedSeconds);
}

// 一次点按是否算作 tap：按下时间短，并且手指几乎没有移动
export function isTap(durationMilliseconds, travel, tuning) {
  return durationMilliseconds <= tuning.input.tapMilliseconds && travel <= tuning.input.tapTravel;
}
