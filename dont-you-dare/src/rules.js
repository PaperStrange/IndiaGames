// 一局的全部规则，纯函数，不依赖 Phaser。一局是一个状态（round），step 返回下一个状态，传入的状态保持不变。
// 数值来自 tuning.js；round.randomSeed 是全部随机的来源，所以同样的 round 与同样的操作总是得到同样的结果。
//
// 猫推架子上的瓷器，推得够久它就摇晃，再推就掉下去；没有人扶，摇晃的瓷器也会自己掉下去。
// 管家扶住摇晃的瓷器，或者站在掉落的瓷器下面，用托盘接住它。猫打碎 goalBroken 件就赢，时钟先走完管家赢。
import { KINDS } from './china.js';

// 瓷器的状态。empty 表示位置空着，正在等新的瓷器
export const CHINA_STATES = ['standing', 'pushed', 'rocking', 'falling', 'caught', 'empty'];

export const slotX = (slot, { shelf }) => shelf.left + slot * shelf.gap;
export const kindOf = (slot) => KINDS[slot % KINDS.length];
export const isTouchable = ({ state }) => state === 'standing' || state === 'pushed' || state === 'rocking';

// mulberry32 走一步，改变 holder.randomSeed，返回 0 到 1 之间的小数
export function takeRandom(holder) {
  holder.randomSeed = (holder.randomSeed + 0x6d2b79f5) >>> 0;
  const seed = holder.randomSeed;
  let mixed = Math.imul(seed ^ (seed >>> 15), 1 | seed);
  mixed = (mixed + Math.imul(mixed ^ (mixed >>> 7), 61 | mixed)) ^ mixed;
  return ((mixed ^ (mixed >>> 14)) >>> 0) / 2 ** 32;
}

// cat.slot 是猫正在推的位置，butler.slot 是管家正在扶的位置，没有时是 null。china 按位置排列，每一项是
//   state           CHINA_STATES 之一
//   pushSeconds     已经推了多久
//   putBackSeconds  已经扶了多久
//   secondsLeft     这个状态还剩多久，没有期限的状态是 0
//   slideSeconds    放开得太早的瓷器正在滑回去，这是它离原来的位置还有多远，用推的时间表示。它只用来画图
//   holder          接住它的是 'tray' 还是 'cushion'，其余时间是 null
export function createRoundState(tuning, randomSeed) {
  if (!Number.isInteger(randomSeed)) throw new Error(`randomSeed is ${randomSeed}, expected an integer`);
  return {
    randomSeed: randomSeed >>> 0,
    introSecondsLeft: tuning.introSeconds,
    secondsLeft: tuning.roundSeconds,
    cat: { x: tuning.cat.startX, slot: null },
    butler: { x: tuning.butler.startX, slot: null },
    china: Array.from({ length: tuning.shelf.count }, () => ({
      state: 'standing',
      pushSeconds: 0,
      putBackSeconds: 0,
      secondsLeft: 0,
      slideSeconds: 0,
      holder: null,
    })),
    broken: 0,
    saved: 0,
    // 'cat' 或 'butler'，进行期间是 null
    winner: null,
  };
}

// 离 x 最近并且符合 isWanted 的瓷器的位置，reach 以内没有时返回 null
function findSlot(china, x, reach, isWanted, tuning) {
  let chosen = null;
  let chosenDistance = reach;
  china.forEach((piece, slot) => {
    const distance = Math.abs(slotX(slot, tuning) - x);
    if (distance <= chosenDistance && isWanted(piece)) {
      chosen = slot;
      chosenDistance = distance;
    }
  });
  return chosen;
}

function walk(person, direction, speed, seconds, { shelf }) {
  const right = shelf.left + (shelf.count - 1) * shelf.gap;
  person.x = Math.min(right, Math.max(shelf.left, person.x + Math.sign(direction) * speed * seconds));
}

const setState = (piece, state, secondsLeft = 0) => Object.assign(piece, { state, secondsLeft, putBackSeconds: 0, holder: null });

// inputs 是 { cat, butler }，每一项是 { x, act }：x 是 -1、0 或 1，act 表示动作键正按住。按住并且手边有瓷器的人站着不走。
// 返回 { round, events }，events 的每一项是 { id, slot }：
//   go       时钟开始走，没有 slot
//   push     猫开始推一件站着的瓷器；rock 它开始摇晃；fall 它离开架子
//   break    它碎了；catch 管家接住它；cushion 它掉在垫子上；putBack 管家把摇晃的瓷器扶稳
export function step(previous, inputs, seconds, tuning) {
  if (previous.winner !== null) return { round: previous, events: [] };
  const round = { ...previous, cat: { ...previous.cat }, butler: { ...previous.butler }, china: previous.china.map((piece) => ({ ...piece })) };
  const { cat, butler, china } = round;
  const events = [];
  const report = (id, slot) => events.push({ id, slot });
  if (round.introSecondsLeft > 0) {
    round.introSecondsLeft = Math.max(0, round.introSecondsLeft - seconds);
    if (round.introSecondsLeft === 0) report('go', null);
    return { round, events };
  }
  round.secondsLeft = Math.max(0, round.secondsLeft - seconds);

  const startRocking = (piece, slot) => {
    setState(piece, 'rocking', tuning.rockingSeconds);
    piece.pushSeconds = tuning.push.rockSeconds;
    report('rock', slot);
  };
  const startFalling = (piece, slot) => {
    setState(piece, 'falling', tuning.fallingSeconds);
    piece.pushSeconds = 0;
    report('fall', slot);
    if (tuning.threadOffset === 0) return;
    const tied = (slot + tuning.threadOffset) % china.length;
    if (china[tied].state === 'standing' || china[tied].state === 'pushed') startRocking(china[tied], tied);
  };

  const pushedSlot = inputs.cat.act ? findSlot(china, cat.x, tuning.cat.reach, isTouchable, tuning) : null;
  if (cat.slot !== null && cat.slot !== pushedSlot && china[cat.slot].state === 'pushed') {
    const left = china[cat.slot];
    setState(left, 'standing');
    left.slideSeconds = left.pushSeconds;
    left.pushSeconds = 0;
  }
  cat.slot = pushedSlot;
  if (pushedSlot === null) walk(cat, inputs.cat.x, tuning.cat.speed, seconds, tuning);
  else {
    const piece = china[pushedSlot];
    if (piece.state === 'standing') {
      setState(piece, 'pushed');
      piece.slideSeconds = 0;
      report('push', pushedSlot);
    }
    piece.pushSeconds += seconds;
    if (piece.pushSeconds >= tuning.push.fallSeconds) startFalling(piece, pushedSlot);
    else if (piece.state === 'pushed' && piece.pushSeconds >= tuning.push.rockSeconds) startRocking(piece, pushedSlot);
  }

  const heldSlot = inputs.butler.act ? findSlot(china, butler.x, tuning.butler.trayReach, ({ state }) => state === 'rocking', tuning) : null;
  if (butler.slot !== null && butler.slot !== heldSlot) china[butler.slot].putBackSeconds = 0;
  butler.slot = heldSlot;
  if (heldSlot === null) walk(butler, inputs.butler.x, tuning.butler.speed, seconds, tuning);
  else {
    const piece = china[heldSlot];
    piece.putBackSeconds += seconds;
    if (piece.putBackSeconds >= tuning.putBackSeconds) {
      setState(piece, 'standing');
      piece.pushSeconds = 0;
      round.saved += 1;
      report('putBack', heldSlot);
    }
  }

  china.forEach((piece, slot) => {
    piece.slideSeconds = Math.max(0, piece.slideSeconds - seconds * tuning.push.slideBackSpeed);
    if (piece.secondsLeft === 0) return;
    piece.secondsLeft = Math.max(0, piece.secondsLeft - seconds);
    if (piece.secondsLeft > 0) return;
    if (piece.state === 'rocking') startFalling(piece, slot);
    else if (piece.state !== 'falling') setState(piece, 'standing');
    else if (Math.abs(butler.x - slotX(slot, tuning)) <= tuning.butler.trayReach) {
      setState(piece, 'caught', tuning.caughtSeconds);
      piece.holder = 'tray';
      round.saved += 1;
      report('catch', slot);
    } else if (tuning.cushionSlots.includes(slot)) {
      setState(piece, 'caught', tuning.caughtSeconds);
      piece.holder = 'cushion';
      report('cushion', slot);
    } else {
      round.broken += 1;
      setState(piece, 'empty', tuning.restockSeconds);
      report('break', slot);
    }
  });

  if (round.broken >= tuning.goalBroken) round.winner = 'cat';
  else if (round.secondsLeft === 0) round.winner = 'butler';
  return { round, events };
}

// 结算画面需要的内容，在 round.winner 有值之后使用。catIndex 是做猫的玩家编号，leader 是赢的玩家编号
export function roundResult({ winner, broken, saved }, catIndex) {
  const isCat = winner === 'cat';
  return { reason: isCat ? 'allBroken' : 'timeUp', leader: isCat ? catIndex : 1 - catIndex, winnerRole: winner, broken, saved };
}
