import assert from 'node:assert/strict';
import { test } from 'node:test';
import { createRoundState, NO_INPUT, step } from '../src/rules.js';
import { smashTextKey } from '../src/smash-words.js';
import { HINTS } from '../src/tuning.js';
import { createWayWatch, isWaiting, showsWay, watchWay } from '../src/way-watch.js';

const STEP_SECONDS = 1 / 60;
// 没有车的街，一局由 readInputs(round) 给出的按键前进
function follow(seconds, readInputs, start = { round: { ...createRoundState('plainStreet', 1), vehicles: [] }, watch: createWayWatch() }) {
  let { round, watch } = start;
  round = { ...round, lanes: round.lanes.map((lane) => ({ ...lane, nextVehicleSeconds: Infinity })) };
  for (let count = 0; count < Math.round(seconds / STEP_SECONDS); count += 1) {
    const result = step(round, readInputs(round), STEP_SECONDS);
    round = result.round;
    watch = watchWay(watch, round, result.events, STEP_SECONDS);
  }
  return { round, watch };
}
const bothWalk = (x) => () => [{ ...NO_INPUT, x }, { ...NO_INPUT, x }];
const stand = bothWalk(0);

test('the arrow comes after four seconds without way, and leaves when the pane goes on', () => {
  const early = follow(HINTS.noWaySeconds - 0.1, stand);
  assert.equal(showsWay(early.watch), false);
  const late = follow(0.2, stand, early);
  assert.equal(showsWay(late.watch), true);
  assert.equal(showsWay(follow(0.5, bothWalk(1), late).watch), false);
});

test('a new pane shows the arrow until both are behind the first lane, also on the way back', () => {
  const across = follow(5, (round) => (round.delivered === 0 ? bothWalk(1)() : stand()));
  assert.equal(across.round.delivered, 1);
  const waiting = follow(1, stand, across);
  assert.equal(waiting.round.direction, -1);
  assert.equal(showsWay(waiting.watch), true);
  let back = waiting;
  while (back.round.workers.some(({ x }) => x > back.round.lanes[2].left)) {
    assert.equal(showsWay(back.watch), true);
    back = follow(STEP_SECONDS, bothWalk(-1), back);
  }
  assert.equal(showsWay(back.watch), false);
});

test('a pair that stands for five seconds waits, and one that turns the pane does not', () => {
  assert.equal(isWaiting(follow(HINTS.standSeconds + 0.1, stand).watch), true);
  assert.equal(isWaiting(follow(HINTS.standSeconds - 0.1, stand).watch), false);
  const turn = (round) => [{ ...NO_INPUT, y: Math.floor(round.elapsedSeconds) % 2 === 0 ? -1 : 1 }, NO_INPUT];
  assert.equal(isWaiting(follow(HINTS.standSeconds + 0.1, turn).watch), false);
});

test('the words of a smash name the tired arms of the low end', () => {
  const words = (cause, player, tired) => smashTextKey({ lastSmash: { cause, player }, workers: tired.map((tiredSecondsLeft) => ({ tiredSecondsLeft })) });
  assert.equal(words('low', null, [0, 0]), 'smashLow');
  assert.equal(words('low', null, [0, 0.8]), 'smashArms');
  assert.equal(words('low', 0, [0, 0.8]), 'smashLow');
  assert.equal(words('slide', 1, [0, 0.4]), 'smashArms');
  assert.equal(words('slide', 1, [0, 0]), 'smashSlide');
  assert.equal(words('worker', 1, [0, 0.4]), 'smashWorker');
  assert.equal(words('tall', null, [0.4, 0.4]), 'smashTall');
});
