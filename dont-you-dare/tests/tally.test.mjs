import assert from 'node:assert/strict';
import { test } from 'node:test';
import { createTally, nextRoundOf, recordRound, roundsOf } from '../src/tally.js';

const play = (leaders) => leaders.reduce(recordRound, createTally());

test('a win counts for its player', () => {
  const tally = play([0, 1, 0]);
  assert.deepEqual(tally.wins, [2, 1]);
  assert.equal(roundsOf(tally), 3);
});

test('recording a round leaves the count before it as it was', () => {
  const before = play([1]);
  recordRound(before, 1);
  assert.deepEqual(before, play([1]));
});

test('player 1 is the cat first, and the two players change roles after every round', () => {
  assert.deepEqual(nextRoundOf(createTally()), { roundNumber: 1, catIndex: 0 });
  assert.deepEqual(nextRoundOf(play([0])), { roundNumber: 2, catIndex: 1 });
  assert.deepEqual(nextRoundOf(play([1, 1])), { roundNumber: 3, catIndex: 0 });
});
