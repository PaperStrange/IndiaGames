import assert from 'node:assert/strict';
import test from 'node:test';
import { isActBetweenPlayers, nameGain } from './game.mjs';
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

const player = (x, counts = {}) => ({ x, y: 0, isIn: true, gainCount: 0, smashCount: 0, ...counts });

test('the first act between the players is a smash beside the other player', () => {
  const moments = [
    { elapsedSeconds: 1, players: [player(0), player(400)] },
    { elapsedSeconds: 2, players: [player(0, { smashCount: 1 }), player(400)] },
    { elapsedSeconds: 3, players: [player(0, { smashCount: 1 }), player(100)] },
    { elapsedSeconds: 4, players: [player(0, { smashCount: 1 }), player(100, { smashCount: 1 })] },
  ];
  assert.equal(findFirstAct(moments, isActBetweenPlayers), 4);
  assert.equal(findFirstAct(moments.slice(0, 3), isActBetweenPlayers), null);
});

test('a gain of points is named after what the player did', () => {
  const before = { players: [player(0), player(9)] };
  assert.equal(nameGain(before, { players: [player(0, { smashCount: 1 }), player(9)] }, 0), 'a smash');
  assert.equal(nameGain(before, { players: [player(0), player(9, { gainCount: 1 })] }, 1), 'a mote');
});
