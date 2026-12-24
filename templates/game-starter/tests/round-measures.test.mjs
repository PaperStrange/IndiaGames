import assert from 'node:assert/strict';
import test from 'node:test';
import { findFirstAct, findLeadChanges } from './round-measures.mjs';

// 一局里的几个时刻，相隔一秒。每一项是两个玩家的得分
const momentsOf = (scores) =>
  scores.map((pair, index) => ({ elapsedSeconds: index, secondsLeft: scores.length - index, players: pair.map((score) => ({ score })) }));

const secondsOf = (changes) => changes.map(({ secondsLeft, leader }) => [secondsLeft, leader]);

test('the lead changes when the other player alone has the most points', () => {
  assert.deepEqual(secondsOf(findLeadChanges(momentsOf([[0, 0], [10, 0], [10, 20], [30, 20]]))), [[2, 1], [1, 0]]);
});

test('the first leader and a draw are no change, and after a draw the same leader goes on', () => {
  assert.deepEqual(findLeadChanges(momentsOf([[0, 0], [0, 10], [10, 10], [10, 20]])), []);
  assert.deepEqual(secondsOf(findLeadChanges(momentsOf([[0, 0], [0, 10], [10, 10], [20, 10]]))), [[1, 0]]);
});

test('a round without points has no change of the lead', () => {
  assert.deepEqual(findLeadChanges(momentsOf([[0, 0], [0, 0]])), []);
});

test('the first act is the first change between two moments that the game names as one', () => {
  const moments = momentsOf([[0, 0], [10, 0], [10, 20], [30, 20]]);
  const isGainOfSecondPlayer = (before, now) => now.players[1].score > before.players[1].score;
  assert.equal(findFirstAct(moments, isGainOfSecondPlayer), 2);
  assert.equal(findFirstAct(moments.slice(0, 2), isGainOfSecondPlayer), null);
});
