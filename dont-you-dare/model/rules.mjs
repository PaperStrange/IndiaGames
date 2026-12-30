// 纯规则：一局是一个状态（round），step 返回下一个状态，传入的状态保持不变。
// round.randomSeed 是全部随机的来源，所以同样的 round 与 inputs 总是得到同样的结果。
export const STEP_SECONDS = 1 / 60;

// 架子上每个位置的 china 的状态；empty 表示位置空着，等新的 china
export const CHINA_STATES = ['standing', 'pushed', 'rocking', 'falling', 'caught', 'empty'];

export const TUNING = {
  roundSeconds: 57,
  goalBroken: 10,
  shelf: { left: 160, gap: 192, count: 6 },
  cat: { startX: 160, speed: 360, reach: 60 },
  butler: { startX: 640, speed: 440, trayReach: 88 },
  push: { rockSeconds: 0.9, fallSeconds: 1.75 },
  rockingSeconds: 2.6,
  fallingSeconds: 0.8,
  putBackSeconds: 0.8,
  caughtSeconds: 1,
  restockSeconds: 4,
  // 下面有 cushion 的位置：掉下来的 china 不会碎
  cushionSlots: [],
  // 大于 0 时，一件 china 开始掉落会让相隔这么多位置的那一件摇晃
  threadOffset: 0,
};

export const slotX = (slot, { shelf }) => shelf.left + slot * shelf.gap;
export const isTouchable = ({ state }) => state === 'standing' || state === 'pushed' || state === 'rocking';

// mulberry32 走一步，改变 holder.randomSeed，返回 0 到 1 之间的小数
export function takeRandom(holder) {
  holder.randomSeed = (holder.randomSeed + 0x6d2b79f5) >>> 0;
  const seed = holder.randomSeed;
  let mixed = Math.imul(seed ^ (seed >>> 15), 1 | seed);
  mixed = (mixed + Math.imul(mixed ^ (mixed >>> 7), 61 | mixed)) ^ mixed;
  return ((mixed ^ (mixed >>> 14)) >>> 0) / 2 ** 32;
}

export function createRoundState(tuning, randomSeed) {
  if (!Number.isInteger(randomSeed)) throw new Error(`randomSeed is ${randomSeed}, expected an integer`);
  return {
    randomSeed: randomSeed >>> 0,
    elapsedSeconds: 0,
    cat: { x: tuning.cat.startX, slot: null },
    butler: { x: tuning.butler.startX, slot: null },
    // pushSeconds 是已经推了多久，putBackSeconds 是已经扶了多久，secondsLeft 是当前状态还剩多久
    china: Array.from({ length: tuning.shelf.count }, () => ({ state: 'standing', pushSeconds: 0, putBackSeconds: 0, secondsLeft: 0 })),
    broken: 0,
    saved: 0,
    // 'cat'、'butler'，进行期间是 null
    winner: null,
  };
}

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

const setState = (piece, state, secondsLeft = 0) => Object.assign(piece, { state, secondsLeft, putBackSeconds: 0 });

// inputs 是 { cat, butler }，每一项是 { x, y, act }，act 表示动作键正按住。按住并且手边有 china 的人站着不走
export function step(previous, inputs, seconds, tuning) {
  if (previous.winner !== null) return { round: previous, events: [] };
  const round = { ...previous, cat: { ...previous.cat }, butler: { ...previous.butler }, china: previous.china.map((piece) => ({ ...piece })) };
  const { cat, butler, china } = round;
  const events = [];
  const report = (id, slot) => events.push({ id, slot });
  round.elapsedSeconds += seconds;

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
  // 放开之前推得不够久，china 自己站回去
  if (cat.slot !== null && cat.slot !== pushedSlot && china[cat.slot].state === 'pushed') {
    setState(china[cat.slot], 'standing');
    china[cat.slot].pushSeconds = 0;
  }
  cat.slot = pushedSlot;
  if (pushedSlot === null) walk(cat, inputs.cat.x, tuning.cat.speed, seconds, tuning);
  else {
    const piece = china[pushedSlot];
    if (piece.state === 'standing') setState(piece, 'pushed');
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
    if (piece.secondsLeft === 0) return;
    piece.secondsLeft = Math.max(0, piece.secondsLeft - seconds);
    if (piece.secondsLeft > 0) return;
    if (piece.state === 'rocking') startFalling(piece, slot);
    else if (piece.state !== 'falling') setState(piece, 'standing');
    else if (Math.abs(butler.x - slotX(slot, tuning)) <= tuning.butler.trayReach) {
      setState(piece, 'caught', tuning.caughtSeconds);
      round.saved += 1;
      report('catch', slot);
    } else if (tuning.cushionSlots.includes(slot)) {
      setState(piece, 'caught', tuning.caughtSeconds);
      report('cushion', slot);
    } else {
      round.broken += 1;
      setState(piece, 'empty', tuning.restockSeconds);
      report('break', slot);
    }
  });

  if (round.broken >= tuning.goalBroken) round.winner = 'cat';
  else if (round.elapsedSeconds >= tuning.roundSeconds) round.winner = 'butler';
  return { round, events };
}
