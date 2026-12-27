import assert from 'node:assert/strict';
import test from 'node:test';
import { createActBot } from '../src/bots.js';
import { createRoundState, gainAt } from '../src/rules.js';
import { TUNING } from '../src/tuning.js';
import { measureRound, playRound } from './measure-rounds.mjs';

// 一局刚刚开始的样子，玩家 1 换上 changes
function roundWith(changes, rest = {}) {
  const round = createRoundState('duo', TUNING);
  return { ...round, ...rest, players: round.players.with(0, { ...round.players[0], ...changes }) };
}
const goodPlace = { x: 540, y: 280 };

test('the same seed gives the same round, and another seed another one', () => {
  assert.deepEqual(measureRound(3), measureRound(3));
  assert.notDeepEqual(playRound(3), playRound(4));
});

test('a bot rips where its hole wins cells, and keeps its key in the middle of its own lawn', () => {
  assert.ok(gainAt(roundWith(goodPlace), 0, TUNING) >= 8);
  assert.equal(createActBot(1)(roundWith(goodPlace), 0).act, true);
  assert.equal(createActBot(1)(roundWith({ x: 200 }), 0).act, false);
});

test('a bot waits while its key rests', () => {
  assert.equal(createActBot(1)(roundWith({ ...goodPlace, readyAtStep: 1 }), 0).act, false);
});

test('a bot sees a change of the lawn 0.3 seconds late', () => {
  const bot = createActBot(1);
  const ownLawn = createRoundState('duo', TUNING).owner.map(() => 0);
  assert.equal(bot(roundWith(goodPlace, { owner: ownLawn }), 0).act, false, 'a hole wins nothing in a lawn of one colour');
  for (let stepCount = 3; stepCount <= 18; stepCount += 3) {
    assert.equal(bot(roundWith(goodPlace, { stepCount }), 0).act, false, `${stepCount - 3} steps after the change`);
  }
  assert.equal(bot(roundWith(goodPlace, { stepCount: 21 }), 0).act, true, '18 steps after the change');
});

test('a round is left as it was by the bots', () => {
  const round = createRoundState('duo', TUNING);
  const before = structuredClone(round);
  createActBot(1)(round, 0);
  createActBot(2)(round, 1);
  assert.deepEqual(round, before);
});
