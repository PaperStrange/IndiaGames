import assert from 'node:assert/strict';
import { test } from 'node:test';
import { playMany } from '../model/play.js';
import { createEchoBot, createHoldingBot, createIdleBot, createRandomBot, createWorkerBot, PEOPLE } from '../src/bots.js';
import { createRoundState, NO_INPUT } from '../src/rules.js';

const ROUNDS = 40;
const shareWon = (options) => playMany({ roundName: 'plainStreet', plan: 'under', people: 'practised', rounds: ROUNDS, seed: 20261229, ...options }).wins / ROUNDS;

test('a worker bot answers with whole keys from the state alone', () => {
  const round = createRoundState('plainStreet', 3);
  for (const player of [0, 1]) {
    const decide = createWorkerBot({ plan: 'under', player, seed: 1, person: PEOPLE.practised });
    const { x, y, lift } = decide(round, round);
    assert.ok([-1, 0, 1].includes(x) && [-1, 0, 1].includes(y));
    assert.equal(typeof lift, 'boolean');
  }
});

test('a worker bot rests while no pane is in the hands', () => {
  const round = { ...createRoundState('plainStreet', 3), phase: 'smashed' };
  const decide = createWorkerBot({ plan: 'under', player: 0, seed: 1, person: PEOPLE.practised });
  assert.deepEqual(decide(round, round), NO_INPUT);
});

test('the idle bot presses nothing, the holding bot only lifts, the echo bot copies the steering later', () => {
  assert.deepEqual(createIdleBot()(), NO_INPUT);
  assert.deepEqual(createHoldingBot()(), { ...NO_INPUT, lift: true });
  const echo = createEchoBot(2 / 60);
  const right = { x: 1, y: 0, lift: true };
  assert.deepEqual([1, 2, 3].map(() => echo(null, null, right)), [NO_INPUT, NO_INPUT, { x: 1, y: 0, lift: false }]);
});

test('the random bot gives the same keys for the same seed', () => {
  const keysOf = (seed) => {
    const decide = createRandomBot(seed);
    return Array.from({ length: 300 }, () => decide());
  };
  assert.deepEqual(keysOf(4), keysOf(4));
  assert.notDeepEqual(keysOf(4), keysOf(5));
});

test('the practised pair wins most rounds, strangers fewer, and trucks ask for the turn', () => {
  const practised = shareWon({});
  assert.ok(practised >= 0.85, `practised ${practised}`);
  assert.ok(shareWon({ people: 'strangers' }) < practised);
  assert.ok(shareWon({ roundName: 'truckStreet', plan: 'choose' }) >= shareWon({ roundName: 'truckStreet' }) + 0.5);
});

test('on Truck Street strangers who turn the glass win far more rounds than strangers who wait for a gap', () => {
  const [turning, waiting] = ['choose', 'underWatch'].map((plan) => shareWon({ roundName: 'truckStreet', people: 'strangers', plan }));
  assert.ok(turning >= waiting + 0.35, `turning ${turning}, waiting ${waiting}`);
});
