import assert from 'node:assert/strict';
import { test } from 'node:test';
import { createTally, nextRoundOf, recordRound, roundsOf } from '../src/tally.js';

const play = (leaders) => leaders.reduce(recordRound, createTally());

test('a win counts for its player, and a tie counts as a round', () => {
  const tally = play([0, 1, null, 0]);
  assert.deepEqual(tally.wins, [2, 1]);
  assert.equal(tally.draws, 1);
  assert.equal(roundsOf(tally), 4);
});

test('recording a round leaves the count before it as it was', () => {
  const before = play([1]);
  recordRound(before, 1);
  assert.deepEqual(before, play([1]));
});

test('the loser hunts first in the next round, and chance decides after a tie and in the first round', () => {
  assert.deepEqual(nextRoundOf(createTally()), { roundNumber: 1, firstHunter: null });
  assert.deepEqual(nextRoundOf(play([0])), { roundNumber: 2, firstHunter: 1 });
  assert.deepEqual(nextRoundOf(play([0, 1])), { roundNumber: 3, firstHunter: 0 });
  assert.deepEqual(nextRoundOf(play([0, null])), { roundNumber: 3, firstHunter: null });
});
