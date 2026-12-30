import assert from 'node:assert/strict';
import { test } from 'node:test';
import { createRandomBot, pullInput } from '../src/bots.js';
import { createRoundState, NO_INPUT, step } from '../src/rules.js';
import { strainPoses } from '../src/sign-figures.js';
import { afterRound, createSitting, startsClosedIn } from '../src/sitting.js';
import { ROUND_ORDER, TUNING, tuningForRound } from '../src/tuning.js';
import { scriptRound } from './game.mjs';

const STEP_SECONDS = 1 / 60;
const { fieldRight, pullDistances, longestSeconds, tugRate, openingSeconds } = TUNING.closedLane;
const walk = (x, y = 0, lift = false) => ({ x, y, lift });
const closedRound = (seed = 1) => createRoundState('plainStreet', seed, [], 0, true);
const LANE_EVENTS = ['pulled', 'laneOpens'];

// readInputs(round) 给出每一步的按键，直到 isDone(round, events) 或者过了 seconds 秒
function run(start, seconds, readInputs, isDone = () => false) {
  let round = start;
  const events = [];
  // 每一步之后玻璃中心的 x
  const places = [];
  for (let count = 0; count < Math.round(seconds / STEP_SECONDS) && !isDone(round, events); count += 1) {
    const result = step(round, readInputs(round), STEP_SECONDS);
    round = result.round;
    places.push(round.pose.x);
    events.push(...result.events.map((event) => ({ ...event, atSeconds: round.elapsedSeconds })));
  }
  return { round, events: events.filter(({ type }) => LANE_EVENTS.includes(type)), allEvents: events, places };
}

const isOpen = (round) => round.closedLane === null;
const near = (actual, expected, room, message) => assert.ok(Math.abs(actual - expected) <= room, `${message}: ${actual} is within ${room} of ${expected}`);

test('nobody presses: the clock and the first lane stand still, and after the longest time the lane opens by itself', () => {
  const waiting = run(closedRound(), longestSeconds - 0.1, () => [NO_INPUT, NO_INPUT]);
  assert.equal(waiting.round.secondsLeft, TUNING.roundSeconds);
  assert.equal(waiting.round.closedLane.puller, 1);
  assert.ok(waiting.round.vehicles.length > 0 && waiting.round.vehicles.every(({ lane }) => lane !== 0));
  const opened = run(closedRound(), longestSeconds + 1, () => [NO_INPUT, NO_INPUT], isOpen);
  assert.deepEqual(opened.events.map(({ type }) => type), ['laneOpens']);
  near(opened.round.elapsedSeconds, longestSeconds, STEP_SECONDS * 1.5, 'the lane opens');
  assert.equal(opened.round.secondsLeft, TUNING.roundSeconds);
  assert.ok(step(opened.round, [NO_INPUT, NO_INPUT], STEP_SECONDS).round.secondsLeft < TUNING.roundSeconds);
});

test('player 2 pulls, then player 1 pulls back, and the lane opens in the step of the second pull', () => {
  const first = run(closedRound(), 5, () => [NO_INPUT, walk(1)], (round) => round.closedLane.puller === 0);
  assert.deepEqual(first.events.map(({ type, player }) => [type, player]), [['pulled', 0]]);
  const second = run(first.round, 5, () => [walk(-1), NO_INPUT], isOpen);
  assert.deepEqual(second.events.map(({ type, player }) => [type, player]), [['pulled', 1], ['laneOpens', undefined]]);
  assert.equal(second.events[0].atSeconds, second.events[1].atSeconds);
});

test('player 2 pulls the partner 60 pixels, player 1 pulls 40', () => {
  const start = closedRound();
  const first = run(start, 5, () => [NO_INPUT, walk(1)], (round) => round.closedLane.puller === 0).round;
  near(first.pose.x - start.pose.x, pullDistances[1], 5, 'the first pull');
  const second = run(first, 5, () => [walk(-1), NO_INPUT], isOpen);
  const turned = Math.max(first.pose.x, ...second.places);
  near(turned - second.round.pose.x, pullDistances[0], 5, 'the second pull');
});

test('the other order opens the lane as well, and the task stays with player 2 until that pull is done', () => {
  const first = run(closedRound(), 1, () => [walk(1), NO_INPUT]);
  assert.deepEqual(first.events.map(({ player }) => player), [1]);
  assert.equal(first.round.closedLane.puller, 1);
  const second = run(first.round, 5, () => [NO_INPUT, walk(1)], isOpen);
  assert.deepEqual(second.events.map(({ type }) => type), ['pulled', 'laneOpens']);
});

test('a pull that the partner takes back in between leaves room for both pulls', () => {
  let round = closedRound();
  for (const [inputs, seconds] of [[[NO_INPUT, walk(1)], 0.3], [[walk(-1), NO_INPUT], 0.4], [[NO_INPUT, walk(1)], 0.6]]) ({ round } = run(round, seconds, () => inputs, isOpen));
  assert.ok(run(round, 2, () => [walk(-1), NO_INPUT], isOpen).round.closedLane === null);
});

test('both the same way pull nobody, and both apart open the lane sooner than the longest time', () => {
  const together = run(closedRound(), 3, () => [walk(1), walk(1)]);
  assert.deepEqual(together.round.closedLane.pulledDistances, [0, 0]);
  const apart = run(closedRound(), 1, () => [walk(-1), walk(1)]);
  assert.deepEqual(apart.round.closedLane.pulledDistances, [0, 0]);
  const tug = run(closedRound(), longestSeconds, () => [walk(-1), walk(1)], isOpen);
  near(tug.round.elapsedSeconds, longestSeconds / tugRate, 2 * STEP_SECONDS, 'two who pull at the same time');
});

test('keys held down from the start never keep the lane closed beyond the longest time', () => {
  const choices = [-1, 0, 1].flatMap((x) => [-1, 0, 1].flatMap((y) => [walk(x, y), walk(x, y, true)]));
  for (const first of choices) {
    for (const second of choices) {
      const { round, allEvents } = run(closedRound(), longestSeconds + 0.1, () => [first, second], isOpen);
      assert.equal(round.closedLane, null, JSON.stringify([first, second]));
      assert.equal(allEvents.filter(({ type }) => type === 'smash' || type === 'creak').length, 0);
      // 按着同样的键不放，围栏留着的时间里没有人被车碰到，玻璃也没有滑落
      const after = run(round, openingSeconds, () => [first, second]);
      assert.equal(after.allEvents.filter(({ type }) => type === 'smash').length, 0, JSON.stringify([first, second]));
    }
  }
});

test('with random keys nobody passes the fence and nothing breaks before the lane has opened', () => {
  for (let seed = 0; seed < 1000; seed += 1) {
    const bots = [createRandomBot(seed * 2 + 1), createRandomBot(seed * 2 + 2)];
    const { round, allEvents } = run(closedRound(seed), longestSeconds + 0.1, (now) => {
      assert.ok(now.workers.every(({ x }) => x <= fieldRight - TUNING.worker.radius + 1e-6));
      return bots.map((decide) => decide());
    }, isOpen);
    assert.equal(round.closedLane, null);
    assert.equal(allEvents.filter(({ type }) => type === 'smash').length, 0, `seed ${seed}`);
  }
});

test('the first car reaches the glass 4 seconds after the lane has opened', () => {
  for (const seed of [1, 7, 99]) {
    const { startY } = TUNING.pane;
    const opened = run(closedRound(seed), longestSeconds, (now) => [0, 1].map((player) => pullInput(now, player)), isOpen).round;
    const hasArrived = ({ vehicles, tuning }) => vehicles.some(({ lane, y, kind }) => lane === 0 && y + tuning.vehicles[kind].length / 2 >= startY);
    const arrived = run(opened, 6, () => [NO_INPUT, NO_INPUT], hasArrived).round;
    near(arrived.elapsedSeconds - opened.elapsedSeconds, TUNING.traffic.firstAtGlassSeconds, 2.5 * STEP_SECONDS, `seed ${seed}`);
  }
});

test('two bots pull once each, and then carry the pane', () => {
  const { round, events } = scriptRound({ seed: 3 });
  const laneEvents = events.filter(({ type }) => LANE_EVENTS.includes(type));
  assert.deepEqual(laneEvents.map(({ type }) => type), ['pulled', 'pulled', 'laneOpens']);
  assert.ok(laneEvents[2].step * STEP_SECONDS < 3, `the lane opens after ${laneEvents[2].step} steps`);
  assert.ok(round.delivered > 0);
});

test('only the first round of two people starts closed', () => {
  const sitting = createSitting();
  const later = afterRound(sitting, { won: true, delivered: 3, learned: [[], []] });
  assert.equal(startsClosedIn(sitting, 'person'), true);
  assert.equal(startsClosedIn(sitting, 'computer'), false);
  assert.equal(startsClosedIn(later, 'person'), false);
  for (const roundName of ROUND_ORDER) assert.equal(createRoundState(roundName, 1).closedLane, null);
});

test('the three lines before Truck Street stay for 3 seconds, the lines of the other streets for 2', () => {
  assert.deepEqual(ROUND_ORDER.map((roundName) => tuningForRound(roundName, []).intro.seconds), [2, 2, 3]);
});

test('the trucks of Truck Street drive 450, those of the other streets 260', () => {
  assert.deepEqual(ROUND_ORDER.map((roundName) => tuningForRound(roundName, []).vehicles.truck.speed), [260, 260, 450]);
});

test('the poses name who pulls whom, which the arrow on the ground follows', () => {
  const { workers } = closedRound();
  assert.deepEqual(strainPoses(workers, [NO_INPUT, walk(1)]), ['pull', 'tow']);
  assert.deepEqual(strainPoses(workers, [walk(-1), NO_INPUT]), ['tow', 'pull']);
  assert.deepEqual(strainPoses(workers, [walk(-1), walk(1)]), ['pull', 'pull']);
  assert.deepEqual(strainPoses(workers, [walk(1), walk(1)]), [null, null]);
});
