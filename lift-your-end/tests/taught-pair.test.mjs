import assert from 'node:assert/strict';
import { test } from 'node:test';
import { playTaughtRound } from './taught-pair.mjs';

const SEEDS = Array.from({ length: 40 }, (_, index) => index + 1);
const countWins = (person) => SEEDS.filter((seed) => playTaughtRound({ roundName: 'truckStreet', seed, ...person }).won).length;

test('a pair that turns the pane once and walks across behind each vehicle wins Truck Street', () => {
  assert.equal(countWins({ reactionSeconds: 0.3, jitterSeconds: 0.1 }), SEEDS.length);
});

test('the same pair wins most rounds of Truck Street with a slower eye and starts further apart', () => {
  assert.ok(countWins({ reactionSeconds: 0.4, jitterSeconds: 0.2 }) >= 0.8 * SEEDS.length);
});
