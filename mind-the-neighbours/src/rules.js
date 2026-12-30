// 纯规则函数：只做计算，不依赖 Phaser，可以直接在 Node 里测试。
// 一局是一天。它的状态是一个对象（round），改变状态的函数返回 { round, happenings }，传入的 round 保持不变。
// happenings 按发生的次序写出这一步里的事，每一项是 { id, ... }，scene 按照它们播放声音与画面。
//
// 角度向右为正。side 是 -1（左边）或 1（右边）。
// phase 是墙的五个阶段：'stand' 立着，'swing' 锤子正在落下，'fall' 墙自己倒向屋顶，'dust' 灰尘，'walk' 走向下一面墙。
import { DAYS } from './days.js';

// 一面还没有凿过的墙。它立着不动，直到第一次凿
function createWall(day, number, isTobit, tuning, random) {
  const { least, most } = tuning.wall.startLean;
  const side = random() < 0.5 ? -1 : 1;
  return {
    number,
    height: day.wallHeight,
    isTobit,
    lean: side * (least + random() * (most - least)),
    speed: 0,
    // 每一侧凿掉的砖的数目，两个数的和是松动的砖
    chips: { left: 0, right: 0 },
  };
}

export const looseCount = ({ chips }) => chips.left + chips.right;

// dayNumber 从 1 开始，bricks 是早上的砖，hasKeepsake 表示这一天的纪念物已经在架子上
export function createRoundState({ mode, dayNumber, bricks, hasKeepsake }, tuning, random) {
  const day = DAYS[dayNumber - 1];
  return {
    mode,
    dayNumber,
    day,
    bricks,
    morningBricks: bricks,
    hasKeepsake,
    foundKeepsake: false,
    wallCount: 0,
    fullCount: 0,
    roofCount: 0,
    isStarted: false,
    newsSecondsLeft: tuning.newsSeconds,
    secondsLeft: tuning.roundSeconds,
    elapsedSeconds: 0,
    phase: 'stand',
    phaseSecondsLeft: 0,
    chipSecondsLeft: 0,
    gust: 0,
    gustSecondsLeft: 0,
    wall: createWall(day, 1, false, tuning, random),
    // 刚刚过去的一面墙的结局，灰尘与走路的时候画面需要它：null 或 { isRoof, side, gained, isFull }
    outcome: null,
    finished: false,
  };
}

// 凿一下现在有作用：'ok'；没有作用的原因：'early' 离上一次太近，'full' 八块都松了；墙不在的时候是 null，这次按下什么也不是
export function chipAnswer(round, tuning) {
  if (round.finished || round.phase !== 'stand') return null;
  if (looseCount(round.wall) >= tuning.chip.mostLoose) return 'full';
  return round.chipSecondsLeft > 0 ? 'early' : 'ok';
}

// 在 side 那一侧凿一下：一块砖松动，墙向那一侧去
export function chip(round, side, tuning, random) {
  const answer = chipAnswer(round, tuning);
  if (answer === null) return { round, happenings: [] };
  if (answer !== 'ok') return { round, happenings: [{ id: 'refused', act: 'chip', side, reason: answer }] };
  const strength = tuning.chip.push * (1 + (random() * 2 - 1) * tuning.chip.spread);
  const { wall } = round;
  const chips = side < 0 ? { ...wall.chips, left: wall.chips.left + 1 } : { ...wall.chips, right: wall.chips.right + 1 };
  const next = { ...wall, chips, speed: wall.speed + side * strength };
  return {
    round: { ...round, isStarted: true, wall: next, chipSecondsLeft: tuning.chip.pauseSeconds },
    happenings: [{ id: 'chip', side, loose: looseCount(next), isAgainstLean: Math.sign(wall.lean) !== side, strength }],
  };
}

export const canSwing = (round, tuning) => !round.finished && round.phase === 'stand' && looseCount(round.wall) >= tuning.hammer.leastLoose;

// 锤子落下需要 swingSeconds，这段时间里墙还在动
export function swingHammer(round, tuning) {
  if (round.finished || round.phase !== 'stand') return { round, happenings: [] };
  if (!canSwing(round, tuning)) return { round, happenings: [{ id: 'refused', act: 'hammer', side: 0, reason: 'few' }] };
  return { round: { ...round, phase: 'swing', phaseSecondsLeft: tuning.hammer.swingSeconds }, happenings: [{ id: 'swing' }] };
}

// 现在打倒这面墙得到的砖
export function bricksOfWall({ wall, day }, tuning) {
  const loose = looseCount(wall);
  return 1 + loose + day.wallPay + (loose === tuning.chip.mostLoose ? day.fullPay : 0);
}

// 锤子打到墙：墙落在自己的脚下
function bringDown(round, tuning) {
  const gained = bricksOfWall(round, tuning);
  const isFull = looseCount(round.wall) === tuning.chip.mostLoose;
  const findsKeepsake = isFull && !round.hasKeepsake && !round.foundKeepsake;
  return {
    round: {
      ...round,
      bricks: round.bricks + gained,
      wallCount: round.wallCount + 1,
      fullCount: round.fullCount + (isFull ? 1 : 0),
      foundKeepsake: round.foundKeepsake || findsKeepsake,
      phase: 'dust',
      phaseSecondsLeft: tuning.dustSeconds,
      outcome: { isRoof: false, side: 0, gained, isFull, findsKeepsake },
    },
    happenings: [{ id: isFull ? 'fullEight' : 'down', gained, isTobit: round.wall.isTobit }, ...(findsKeepsake ? [{ id: 'keepsake', keepsake: round.day.keepsake }] : [])],
  };
}

// 墙自己倒下：先走完 fallSeconds，然后砸坏那一侧的屋顶。砖不会少于 0
function breakRoof(round, tuning) {
  const cost = Math.min(round.bricks, round.day.roofCost);
  return {
    round: {
      ...round,
      bricks: round.bricks - cost,
      roofCount: round.roofCount + 1,
      phase: 'dust',
      phaseSecondsLeft: tuning.dustSeconds,
      outcome: { ...round.outcome, gained: -cost },
    },
    happenings: [{ id: 'roof', side: round.outcome.side, cost }],
  };
}

// 墙的角度与速度前进 seconds 秒。第一次凿之前它立着不动
function moveWall(wall, gust, seconds, tuning) {
  const loose = looseCount(wall);
  if (loose === 0) return wall;
  const speed = wall.speed + (tuning.wall.tiltGain[wall.height] * loose * wall.lean + gust) * seconds;
  return { ...wall, speed, lean: wall.lean + speed * seconds };
}

function advanceWall(round, seconds, tuning, random) {
  let { gust, gustSecondsLeft } = round;
  if (round.day.gustPush > 0) {
    gustSecondsLeft -= seconds;
    if (gustSecondsLeft <= 0) {
      gust = (random() * 2 - 1) * round.day.gustPush;
      gustSecondsLeft += tuning.gustSeconds;
    }
  }
  const wall = moveWall(round.wall, gust, seconds, tuning);
  const next = { ...round, gust, gustSecondsLeft, wall, chipSecondsLeft: Math.max(0, round.chipSecondsLeft - seconds) };
  if (Math.abs(wall.lean) < tuning.wall.fallLean) return { round: next, happenings: [] };
  const side = Math.sign(wall.lean);
  return {
    round: { ...next, phase: 'fall', phaseSecondsLeft: tuning.fallSeconds, outcome: { isRoof: true, side, gained: 0, isFull: false, findsKeepsake: false } },
    happenings: [{ id: 'tip', side }],
  };
}

// 灰尘落下之后走向下一面墙。新的墙这时已经站在街上，outcome 留着，画面用它画出离开的那一面
function walkOn(round, tuning, random) {
  const { walkSeconds } = round.day;
  const isTobit = round.day.id === 'tobit' && round.secondsLeft - walkSeconds <= tuning.tobitWallSeconds;
  return { ...round, phase: 'walk', phaseSecondsLeft: walkSeconds, chipSecondsLeft: 0, wall: createWall(round.day, round.wall.number + 1, isTobit, tuning, random) };
}

// 时间前进 seconds 秒。random 返回 0 到 1 之间的数
export function advanceRound(round, seconds, tuning, random) {
  if (round.finished) return { round, happenings: [] };
  const newsSecondsLeft = Math.max(0, round.newsSecondsLeft - seconds);
  if (!round.isStarted && newsSecondsLeft > 0) return { round: { ...round, newsSecondsLeft }, happenings: [] };
  let next = {
    ...round,
    isStarted: true,
    newsSecondsLeft,
    secondsLeft: Math.max(0, round.secondsLeft - seconds),
    elapsedSeconds: round.elapsedSeconds + seconds,
    phaseSecondsLeft: Math.max(0, round.phaseSecondsLeft - seconds),
  };
  let happenings = [];
  const apply = (result) => {
    next = result.round;
    happenings = [...happenings, ...result.happenings];
  };

  if (next.phase === 'stand' || next.phase === 'swing') apply(advanceWall(next, seconds, tuning, random));
  if (next.phaseSecondsLeft === 0) {
    if (next.phase === 'swing') apply(bringDown(next, tuning));
    else if (next.phase === 'fall') apply(breakRoof(next, tuning));
    // Tobit 的房子是第七天的最后一面墙，这一天在它的灰尘之后结束
    else if (next.phase === 'dust' && next.wall.isTobit) next = { ...next, secondsLeft: 0 };
    else if (next.phase === 'dust') next = walkOn(next, tuning, random);
    else if (next.phase === 'walk') {
      next = { ...next, phase: 'stand', outcome: null };
      happenings = [...happenings, { id: next.wall.isTobit ? 'tobitWall' : 'arrive' }];
    }
  }
  return { round: next, happenings };
}

// 时钟走完，这一天就结束；还立着的墙不计砖。正在倒向屋顶的墙先倒完
export const isDayOver = (round) => round.secondsLeft === 0 && round.phase !== 'fall';
