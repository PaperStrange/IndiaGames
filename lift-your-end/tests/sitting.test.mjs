import assert from 'node:assert/strict';
import { test } from 'node:test';
import { createPractice, stepPractice } from '../src/practice.js';
import { createRoundState, NO_INPUT } from '../src/rules.js';
import { afterRound, createSitting, createSittings, panesGivenIn, roundNameAt, seedAfter } from '../src/sitting.js';
import { countStep, createTally, togetherShare } from '../src/tally.js';
import { ROUND_ORDER } from '../src/tuning.js';

const LIFT = { ...NO_INPUT, lift: true };

test('the streets come in their order, and after the last one the list starts again with the second', () => {
  const names = [0, 1, 2, 3, 4, 5].map((roundNumber) => roundNameAt(roundNumber, ROUND_ORDER));
  assert.deepEqual(names, ['plainStreet', 'rushHour', 'truckStreet', 'rushHour', 'truckStreet', 'rushHour']);
  assert.deepEqual([0, 1, 2].map((roundNumber) => roundNameAt(roundNumber, ['plainStreet'])), ['plainStreet', 'plainStreet', 'plainStreet']);
});

test('a sitting counts the rounds of the street and of the pair, and keeps what each player learned', () => {
  const learned = [['walk'], ['walk', 'lift']];
  const first = afterRound(createSitting(), { won: true, delivered: 3, learned: [[], []] });
  const sitting = afterRound(first, { won: false, delivered: 1, learned });
  assert.deepEqual(sitting, { roundNumber: 2, streetWins: 1, pairWins: 1, lossesInRow: 1, panesDelivered: 4, learned });
});

test('after two rounds lost in a row the street asks for one pane fewer until the pair wins, and never for less than one', () => {
  let sitting = createSitting();
  const given = [false, false, false, true, false].map((won) => {
    sitting = afterRound(sitting, { won, delivered: 0, learned: [[], []] });
    return panesGivenIn(sitting);
  });
  assert.deepEqual(given, [0, 1, 1, 0, 0]);
  assert.equal(createRoundState('plainStreet', 1, [], 1).panesNeeded, 2);
  assert.equal(createRoundState('truckStreet', 1, [], 1).panesNeeded, 1);
  assert.equal(createRoundState('truckStreet', 1, [], 5).panesNeeded, 1);
  assert.equal(createRoundState('plainStreet', 1, ['onePaneMore'], 1).panesNeeded, 3);
});

test('a new sitting starts both counts from zero, and a round changes one of them only', () => {
  const sittings = createSittings();
  const played = { ...sittings, person: afterRound(sittings.person, { won: false, delivered: 0, learned: [['walk'], []] }) };
  assert.deepEqual(played.computer, createSitting());
  assert.equal(played.person.streetWins, 1);
  assert.deepEqual(createSittings(), { person: createSitting(), computer: createSitting() });
});

test('each round has its own seed, and the same first seed gives the same ones', () => {
  const seeds = [7];
  for (let count = 0; count < 20; count += 1) seeds.push(seedAfter(seeds.at(-1)));
  assert.equal(new Set(seeds).size, seeds.length);
  assert.ok(seeds.every((seed) => Number.isInteger(seed) && seed >= 0 && seed < 2 ** 32));
  assert.equal(seedAfter(7), seeds[1]);
});

test('on the title the practice pane has no traffic, no clock and nothing to lose', () => {
  let practice = createPractice();
  const { x } = practice.workers[1];
  for (let count = 0; count < 600; count += 1) practice = stepPractice(practice, [NO_INPUT, { ...LIFT, x: 1 }], 1 / 60);
  assert.ok(practice.workers[1].x > x);
  assert.equal(practice.smashed, 0);
  assert.equal(practice.vehicles.length, 0);
  assert.equal(practice.secondsLeft, createPractice().secondsLeft);
  assert.equal(practice.finished, false);
});

test('the tally counts lifts, smashes, the first passed car and the time of pulling against each other', () => {
  const before = { phase: 'carry', workers: [{ x: 0, y: 0 }, { x: 260, y: 0 }] };
  const after = { elapsedSeconds: 3 };
  const pull = (first, second) => [{ x: first, y: 0, lift: false }, { x: second, y: 0, lift: false }];
  const count = (tally, inputs, events = []) => countStep(tally, before, after, inputs, events, 0.5);
  let tally = count(createTally(), pull(-1, 1));
  tally = count(tally, pull(1, 1));
  tally = count(tally, pull(0, 1), [
    { type: 'lift', together: false },
    { type: 'lift', together: true },
    { type: 'passedUnder' },
    { type: 'smash', cause: 'slide', player: 1 },
  ]);
  tally = countStep(tally, before, { elapsedSeconds: 9 }, pull(0, 0), [{ type: 'passedUnder' }], 0.5);
  assert.deepEqual(tally, { smashes: [{ cause: 'slide', player: 1, atSeconds: 3 }], lifts: 2, togetherLifts: 1, firstPassedSeconds: 3, dragSeconds: 0.5 });
  assert.equal(togetherShare(tally), 1);
  assert.equal(togetherShare(createTally()), null);
});
