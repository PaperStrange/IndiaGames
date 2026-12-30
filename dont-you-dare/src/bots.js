// 自动操作的玩家，纯函数，不依赖 Phaser。没有人的 seat 由它们操作，model/tables.mjs 用它们比较计划，浏览器检查用它们代替两个人。
// 每个计划是 (self, tuning) => (view) => { x, y, act }，每一步（见 steps.js）调用一次。view 是看到的一局，对手与远处的瓷器是 reactionSeconds 之前的样子。
import { isTouchable, slotX, takeRandom } from './rules.js';
import { STEPS_PER_SECOND } from './steps.js';

const STEP_SECONDS = 1 / STEPS_PER_SECOND;

// misreadPixels：看对手位置的最大误差；latestPressSeconds：按下与放开最多晚多久；slipShare：选错目标的份额；earlyReleaseShare：cat 放开得太早、china 又站回去的份额
export const COMPETENT = { reactionSeconds: 0.3, misreadPixels: 60, latestPressSeconds: 0.25, slipShare: 0.25, earlyReleaseShare: 0 };
export const BEGINNER = { reactionSeconds: 0.55, misreadPixels: 140, latestPressSeconds: 0.6, slipShare: 0.4, earlyReleaseShare: 0.3 };
const FORM_SPREAD = 0.8;

const NEAR_PIXELS = 100;
const ARRIVED_PIXELS = 14;
const REST = { x: 0, y: 0, act: false };
const HOLD = { x: 0, y: 0, act: true };
const toward = (from, to) => ({ x: Math.abs(to - from) <= ARRIVED_PIXELS ? 0 : Math.sign(to - from), y: 0, act: false });

const slotsWhere = ({ china }, isWanted) => china.flatMap((piece, slot) => (isWanted(piece) ? [slot] : []));
const best = (slots, value) => slots.reduce((chosen, slot) => (chosen === null || value(slot) > value(chosen) ? slot : chosen), null);
const isUpright = ({ state }) => state === 'standing' || state === 'pushed';
const isRocking = ({ state }) => state === 'rocking';

// ---- cat ----
// choose(view, x) 返回 { slot, isFull }：推哪一件，以及推到掉下去还是只推到摇晃
const catPlan = (choose) => (self, tuning) => {
  let job = null;
  return (view) => {
    const { cat, china } = view;
    const isDone = job !== null && !job.isFull && job.heldSeconds >= job.holdSeconds;
    if (isDone || (job !== null && !isTouchable(china[job.slot]))) {
      job = null;
      // 放开按键的这一刻
      if (isDone) return REST;
    }
    if (job === null) {
      const choice = choose(view, tuning);
      if (choice === null) return REST;
      const slips = takeRandom(self) < self.skill.slipShare;
      const slots = slotsWhere(view, isTouchable);
      const slot = slips ? slots[Math.floor(takeRandom(self) * slots.length)] : choice.slot;
      const late = takeRandom(self) * self.skill.latestPressSeconds;
      job = { ...choice, slot, waitSeconds: late, heldSeconds: 0, holdSeconds: tuning.push.rockSeconds + 0.02 + takeRandom(self) * self.skill.latestPressSeconds };
      if (takeRandom(self) < self.skill.earlyReleaseShare) Object.assign(job, { isFull: false, holdSeconds: tuning.push.rockSeconds * 0.6 });
    }
    const move = toward(cat.x, slotX(job.slot, tuning));
    if (move.x !== 0) return move;
    if (job.waitSeconds > 0) {
      job.waitSeconds -= STEP_SECONDS;
      return REST;
    }
    job.heldSeconds += STEP_SECONDS;
    return HOLD;
  };
};

const farFrom = (x, tuning) => (slot) => Math.abs(slotX(slot, tuning) - x);
const mattering = (view, tuning) => slotsWhere(view, isTouchable).filter((slot) => !tuning.cushionSlots.includes(slot));

const strikeFar = (view, tuning) => {
  const slot = best(mattering(view, tuning), farFrom(view.butler.x, tuning));
  return slot === null ? null : { slot, isFull: true };
};

const rockAll = (view, tuning) => {
  const slots = slotsWhere(view, isUpright).filter((slot) => !tuning.cushionSlots.includes(slot));
  const slot = best(slots, (candidate) => -farFrom(view.cat.x, tuning)(candidate) + 0.5 * Math.min(300, farFrom(view.butler.x, tuning)(candidate)));
  return slot === null ? null : { slot, isFull: false };
};

// 先让一件摇晃，把 butler 引过去，再推离它最远的那一件
const baitThenStrike = (view, tuning) => {
  const rocking = slotsWhere(view, isRocking);
  const upright = slotsWhere(view, isUpright).filter((slot) => !tuning.cushionSlots.includes(slot));
  if (upright.length === 0) return strikeFar(view, tuning);
  if (rocking.length === 0) return { slot: best(upright, (slot) => -Math.abs(farFrom(view.butler.x, tuning)(slot) - 200)), isFull: false };
  const baitX = slotX(rocking[0], tuning);
  return { slot: best(upright, (slot) => farFrom(baitX, tuning)(slot) + 0.5 * farFrom(view.butler.x, tuning)(slot)), isFull: true };
};

// butler 在身边时只推到摇晃再走开，不在身边时把离它最远的一件推下去
const readHim = (view, tuning) => (Math.abs(view.cat.x - view.butler.x) < 150 ? rockAll(view, tuning) : null) ?? strikeFar(view, tuning);

const pushNearest = (view, tuning) => {
  const slot = best(slotsWhere(view, isTouchable), (candidate) => -farFrom(view.cat.x, tuning)(candidate));
  return slot === null ? null : { slot, isFull: true };
};

// ---- butler ----
const arrivalSeconds = (view, slot, tuning) => Math.max(0, farFrom(view.butler.x, tuning)(slot) - tuning.butler.trayReach + ARRIVED_PIXELS) / tuning.butler.speed;

// 每个计划都会去接还来得及的 china；wander(view) 决定其余时间站在哪里、扶不扶
const butlerPlan = (wander) => (self, tuning) => {
  let waitSeconds = 0;
  let decision = REST;
  let decideInSeconds = 0;
  return (view) => {
    decideInSeconds -= STEP_SECONDS;
    if (decideInSeconds > 0 && !decision.act) return decision;
    decideInSeconds = 0.08;
    const falling = slotsWhere(view, ({ state }) => state === 'falling').filter(
      (slot) => !tuning.cushionSlots.includes(slot) && arrivalSeconds(view, slot, tuning) <= view.china[slot].secondsLeft,
    );
    const urgent = best(falling, (slot) => -view.china[slot].secondsLeft);
    const next = urgent === null ? wander(view, tuning) : toward(view.butler.x, slotX(urgent, tuning));
    if (next.act && !decision.act) {
      // 按下之前晚一点；这段时间里站着
      if (waitSeconds <= 0) waitSeconds = 0.01 + takeRandom(self) * self.skill.latestPressSeconds;
      waitSeconds -= STEP_SECONDS;
      decideInSeconds = 0;
      if (waitSeconds > 0) return REST;
    }
    if (!next.act && !decision.act && next.x !== 0 && takeRandom(self) < self.skill.slipShare * 0.5) {
      // 走错一小段
      decideInSeconds = 0.2;
      decision = { ...next, x: -next.x };
      return decision;
    }
    decision = next;
    return next;
  };
};

const middleX = ({ shelf }) => shelf.left + ((shelf.count - 1) * shelf.gap) / 2;

function putBackNearest(view, tuning, isWanted = () => true) {
  const slots = slotsWhere(view, isRocking).filter((slot) => !tuning.cushionSlots.includes(slot) && isWanted(slot) && arrivalSeconds(view, slot, tuning) < view.china[slot].secondsLeft + tuning.fallingSeconds);
  const slot = best(slots, (candidate) => -farFrom(view.butler.x, tuning)(candidate));
  if (slot === null) return null;
  const move = toward(view.butler.x, slotX(slot, tuning));
  return Math.abs(slotX(slot, tuning) - view.butler.x) <= tuning.butler.trayReach - 10 ? HOLD : move;
}

const atHand = (view, tuning) => (slot) => farFrom(view.butler.x, tuning)(slot) <= tuning.butler.trayReach;
const nearMiddle = (tuning) => (slot) => farFrom(middleX(tuning), tuning)(slot) <= 1.6 * tuning.shelf.gap;

// 跟着 cat 走，站到它下面之后才扶手边摇晃的那一件
const followCat = (view, tuning) =>
  (Math.abs(view.cat.x - view.butler.x) < 80 ? putBackNearest(view, tuning, atHand(view, tuning)) : null) ?? toward(view.butler.x, view.cat.x);
const tidyUp = (view, tuning) => putBackNearest(view, tuning) ?? REST;
// 站在中间，只扶中间四件
const holdMiddle = (view, tuning) => putBackNearest(view, tuning, nearMiddle(tuning)) ?? toward(view.butler.x, middleX(tuning));

// 有东西摇晃就去扶，否则跟着 cat 走
const shadowAndTidy = (view, tuning) => putBackNearest(view, tuning) ?? toward(view.butler.x, view.cat.x);

export const CAT_PLANS = {
  strikeFar: catPlan(strikeFar),
  rockAll: catPlan(rockAll),
  baitThenStrike: catPlan(baitThenStrike),
  readHim: catPlan(readHim),
  // 只按动作键
  oneKey: () => () => HOLD,
};
export const BUTLER_PLANS = {
  followCat: butlerPlan(followCat),
  tidyUp: butlerPlan(tidyUp),
  holdMiddle: butlerPlan(holdMiddle),
  shadowAndTidy: butlerPlan(shadowAndTidy),
  oneKey: () => () => HOLD,
};
// 新手：去推最近的一件；去最近的一件摇晃的 china 那里
export const BEGINNER_CAT = catPlan(pushNearest);
export const BEGINNER_BUTLER = butlerPlan(tidyUp);

// role 是 'cat' 或 'butler'。每一步调用一次 decide(round)
export function createComputer(role, plan, skill, tuning, randomSeed) {
  const self = { randomSeed: randomSeed >>> 0, skill };
  // 同一个人每一局的手感不同：失误的大小在平均值的 1 - FORM_SPREAD 到 1 + FORM_SPREAD 倍之间
  const form = 1 + (takeRandom(self) * 2 - 1) * FORM_SPREAD;
  self.skill = { ...skill, latestPressSeconds: skill.latestPressSeconds * form, slipShare: skill.slipShare * form };
  const act = plan(self, tuning);
  const history = [];
  const delaySteps = Math.round(skill.reactionSeconds / STEP_SECONDS);
  const rival = role === 'cat' ? 'butler' : 'cat';
  let misread = 0;
  let stepNumber = 0;
  return (round) => {
    if (round.introSecondsLeft > 0) return REST;
    history.push(round);
    if (history.length > delaySteps + 1) history.shift();
    if (stepNumber % 30 === 0) misread = (takeRandom(self) * 2 - 1) * skill.misreadPixels;
    stepNumber += 1;
    const old = history[0];
    const isNear = (slot) => role === 'cat' || Math.abs(slotX(slot, tuning) - round.butler.x) <= NEAR_PIXELS;
    const seenChina = round.china.map((piece, slot) => (isNear(slot) ? piece : old.china[slot]));
    return act({ ...round, china: seenChina, [rival]: { ...old[rival], x: old[rival].x + misread } });
  };
}

// 没有人的 seat：两个角色都是新手
export const createSeatComputer = (role, tuning, randomSeed) =>
  createComputer(role, role === 'cat' ? BEGINNER_CAT : BEGINNER_BUTLER, BEGINNER, tuning, randomSeed);
