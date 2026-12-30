import assert from 'node:assert/strict';
import { test } from 'node:test';
import { DEFAULT_MODE, MODE_PLAYER_COUNTS, OFFERED_MODES } from '../src/modes.js';
import { CHINA_STATES, createRoundState, kindOf, roundResult, slotX, step } from '../src/rules.js';
import { STEPS_PER_SECOND } from '../src/steps.js';
import { roundNameOf, ROUNDS, SECOND_VERSIONS, tuneRound, TUNING } from '../src/tuning.js';

const SECONDS = 1 / STEPS_PER_SECOND;
const REST = { x: 0, act: false };
const HOLD = { x: 0, act: true };
const LEFT = { x: -1, act: false };
const RIGHT = { x: 1, act: false };
const FAR_SLOT = 0;
const CUSHIONS = tuneRound('cushions');

// 走 seconds 秒，每一步使用同样的操作。返回最后的 round 与途中的全部 events
function run(round, { cat = REST, butler = REST }, seconds, tuning = TUNING) {
  const events = [];
  let current = round;
  for (let count = Math.round(seconds * STEPS_PER_SECOND); count > 0; count -= 1) {
    const next = step(current, { cat, butler }, SECONDS, tuning);
    current = next.round;
    events.push(...next.events);
  }
  return { round: current, events };
}

// 名字的时间已经过去的一局。butlerSlot 是管家站在下面的位置
function openRound({ tuning = TUNING, butlerSlot = 3 } = {}) {
  const round = createRoundState(tuning, 1);
  return { ...round, introSecondsLeft: 0, butler: { ...round.butler, x: slotX(butlerSlot, tuning) } };
}
const idsOf = (events) => events.map(({ id }) => id);
const MOMENT = 0.05;
const { push, rockingSeconds, fallingSeconds, putBackSeconds, slideBackRate, caughtSeconds, restockSeconds } = TUNING;

test('every offered mode has a number of people, and the title opens with one of them', () => {
  for (const mode of OFFERED_MODES) assert.ok(MODE_PLAYER_COUNTS[mode] > 0);
  assert.ok(OFFERED_MODES.includes(DEFAULT_MODE));
});

test('nobody moves and the clock stands still while the name of the round shows', () => {
  const start = createRoundState(TUNING, 1);
  const { round, events } = run(start, { cat: { x: 1, act: true }, butler: LEFT }, TUNING.introSeconds - MOMENT);
  assert.deepEqual({ ...round, introSecondsLeft: 0 }, { ...start, introSecondsLeft: 0 });
  assert.deepEqual(events, []);
  assert.deepEqual(idsOf(run(round, {}, 2 * MOMENT).events), ['go']);
});

test('a step leaves the round before it as it was', () => {
  const before = openRound();
  const copy = structuredClone(before);
  step(before, { cat: HOLD, butler: RIGHT }, SECONDS, TUNING);
  assert.deepEqual(before, copy);
});

test('both walk at their own speed and stop at the ends of the shelf', () => {
  const { round } = run(openRound(), { cat: RIGHT, butler: LEFT }, 1);
  assert.ok(Math.abs(round.cat.x - (TUNING.cat.startX + TUNING.cat.speed)) < 0.001);
  assert.ok(Math.abs(round.butler.x - (slotX(3, TUNING) - TUNING.butler.speed)) < 0.001);
  const ends = run(openRound(), { cat: RIGHT, butler: LEFT }, 5).round;
  assert.equal(ends.cat.x, slotX(TUNING.shelf.count - 1, TUNING));
  assert.equal(ends.butler.x, slotX(0, TUNING));
});

test('a held push moves the china, rocks it, and sends it down', () => {
  const pushed = run(openRound(), { cat: HOLD }, push.rockSeconds - MOMENT);
  assert.equal(pushed.round.china[FAR_SLOT].state, 'pushed');
  const rocking = run(pushed.round, { cat: HOLD }, 2 * MOMENT);
  assert.equal(rocking.round.china[FAR_SLOT].state, 'rocking');
  const broken = run(rocking.round, { cat: HOLD }, push.fallSeconds - push.rockSeconds + fallingSeconds);
  assert.deepEqual(idsOf([...pushed.events, ...rocking.events, ...broken.events]), ['push', 'rock', 'fall', 'break']);
  assert.equal(broken.round.broken, 1);
});

test('china that is let go too early slides back slowly, so short presses add up', () => {
  const pushed = run(openRound(), { cat: HOLD }, push.rockSeconds / 2).round;
  const sliding = run(pushed, {}, MOMENT).round.china[FAR_SLOT];
  assert.equal(sliding.state, 'pushed');
  assert.ok(sliding.pushSeconds > 0 && sliding.pushSeconds < push.rockSeconds / 2);
  const back = run(pushed, {}, push.rockSeconds / 2 / slideBackRate + MOMENT).round.china[FAR_SLOT];
  assert.deepEqual([back.state, back.pushSeconds], ['standing', 0]);
  let round = openRound();
  for (let presses = 0; presses < 8; presses += 1) round = run(run(round, { cat: HOLD }, 0.15).round, {}, 0.15).round;
  assert.equal(round.china[FAR_SLOT].state, 'rocking');
});

test('rocking china falls by itself, breaks, and a new piece stands there after the wait', () => {
  const rocking = run(openRound(), { cat: HOLD }, push.rockSeconds + MOMENT).round;
  const broken = run(rocking, {}, rockingSeconds + fallingSeconds + MOMENT);
  assert.deepEqual(idsOf(broken.events), ['fall', 'break']);
  assert.equal(broken.round.china[FAR_SLOT].state, 'empty');
  assert.equal(run(broken.round, {}, restockSeconds + MOMENT).round.china[FAR_SLOT].state, 'standing');
});

test('the butler steadies rocking china that he holds long enough', () => {
  const rocking = run(openRound({ butlerSlot: FAR_SLOT }), { cat: HOLD }, push.rockSeconds + MOMENT).round;
  const letGo = run(rocking, { butler: HOLD }, putBackSeconds - MOMENT).round;
  const waited = run(letGo, {}, MOMENT).round.china[FAR_SLOT];
  assert.equal(waited.state, 'rocking');
  assert.ok(waited.putBackSeconds > 0 && waited.putBackSeconds < letGo.china[FAR_SLOT].putBackSeconds, 'to let go takes the work back slowly');
  const { round, events } = run(rocking, { butler: HOLD }, putBackSeconds + MOMENT);
  assert.deepEqual(idsOf(events), ['putBack']);
  assert.equal(round.china[FAR_SLOT].state, 'standing');
  assert.equal(round.saved, 1);
});

test('the tray catches what lands above it, without a key', () => {
  const { round, events } = run(openRound({ butlerSlot: FAR_SLOT }), { cat: HOLD }, push.fallSeconds + fallingSeconds + MOMENT);
  assert.deepEqual(idsOf(events), ['push', 'rock', 'fall', 'catch']);
  assert.equal(round.china[FAR_SLOT].holder, 'tray');
  assert.deepEqual([round.broken, round.saved], [0, 1]);
  const back = run(round, {}, caughtSeconds + MOMENT).round.china[FAR_SLOT];
  assert.deepEqual([back.state, back.holder], ['standing', null]);
});

test('in the changed round nothing breaks above a cushion', () => {
  const [slot] = CUSHIONS.cushionSlots;
  const start = openRound({ tuning: CUSHIONS });
  start.cat.x = slotX(slot, CUSHIONS);
  const { round, events } = run(start, { cat: HOLD }, push.fallSeconds + fallingSeconds + MOMENT, CUSHIONS);
  assert.equal(events.at(-1).id, 'cushion');
  assert.equal(round.china[slot].holder, 'cushion');
  assert.deepEqual([round.broken, round.saved], [0, 0]);
});

test('in the last seconds every break counts double, and the start of them is reported once', () => {
  const { seconds, breakValue } = TUNING.rush;
  const before = { ...openRound(), secondsLeft: seconds + MOMENT };
  const { round, events } = run(before, { cat: HOLD }, push.fallSeconds + fallingSeconds + MOMENT);
  assert.deepEqual(idsOf(events), ['push', 'rush', 'rock', 'fall', 'break']);
  assert.equal(round.broken, breakValue);
  const last = { ...before, broken: TUNING.goalBroken - 1 };
  assert.equal(run(last, { cat: HOLD }, push.fallSeconds + fallingSeconds + MOMENT).round.broken, TUNING.goalBroken, 'the count ends at the goal');
});

test('the last break ends the round for the cat, the end of the clock ends it for the butler', () => {
  const nearly = { ...openRound(), broken: TUNING.goalBroken - 1 };
  const byCat = run(nearly, { cat: HOLD }, push.fallSeconds + fallingSeconds + MOMENT).round;
  assert.deepEqual(roundResult(byCat, 1), { reason: 'allBroken', leader: 1, winnerRole: 'cat', broken: TUNING.goalBroken, saved: 0 });
  assert.deepEqual(step(byCat, { cat: HOLD, butler: HOLD }, SECONDS, TUNING), { round: byCat, events: [] });
  const byClock = run(openRound(), {}, TUNING.roundSeconds + MOMENT).round;
  assert.deepEqual(roundResult(byClock, 1), { reason: 'timeUp', leader: 0, winnerRole: 'butler', broken: 0, saved: 0 });
});

test('every round ends within 60 seconds, and every place has its own china', () => {
  for (const name of Object.keys(ROUNDS)) {
    const tuning = tuneRound(name);
    assert.ok(tuning.introSeconds + tuning.roundSeconds <= 60);
  }
  const slots = Array.from({ length: TUNING.shelf.count }, (unused, slot) => slot);
  assert.equal(new Set(slots.map(kindOf)).size, slots.length);
  for (const { state } of openRound().china) assert.ok(CHINA_STATES.includes(state));
});

test('the third round is the changed one, and every change for the evening reaches its number', () => {
  assert.deepEqual([1, 2, 3, 4].map(roundNameOf), ['plain', 'plain', 'cushions', 'plain']);
  assert.deepEqual(tuneRound('plain'), TUNING);
  const { changes } = ROUNDS.cushions;
  assert.deepEqual(CUSHIONS, { ...TUNING, ...changes, cat: { ...TUNING.cat, ...changes.cat } });
  assert.equal(Object.keys(SECOND_VERSIONS).length, 3);
  for (const [id, changes] of Object.entries(SECOND_VERSIONS)) {
    const tuned = tuneRound('plain', id);
    for (const [name, value] of Object.entries(changes)) {
      assert.equal(tuned[name], value);
      assert.notEqual(value, TUNING[name], `${id} changes ${name}`);
    }
  }
  assert.throws(() => tuneRound('plain', 'no-such-change'), /Unknown change/);
});
