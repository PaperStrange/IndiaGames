import assert from 'node:assert/strict';
import { test } from 'node:test';
import { createBot, PLANS } from '../src/bots.js';
import { playDuel } from './bot-duels.mjs';

const player = (position, changes = {}) => ({ position, place: 'line', canAct: true, acts: 0, ...changes });
const field = (changes = {}) => ({ elapsedSeconds: 5, players: [player(300), player(700)], bumps: [], ...changes });

// 许多个 seed 里，bot 第一次看见这个场地就按动作键的比例
function shareOfActs(plan, ownField) {
  const count = 400;
  let acts = 0;
  for (let seed = 0; seed < count; seed += 1) if (createBot(plan, seed)(ownField, 0).act) acts += 1;
  return acts / count;
}

test('"act" hops over a bump that is about to arrive, more often over one from the front', () => {
  const fromFront = { id: 1, owner: 1, position: 330, direction: -1, hasTurned: false };
  const fromBehind = { id: 1, owner: 1, position: 270, direction: 1, hasTurned: true };
  // 自己的 bump 还在远处，所以没有看见另一个 bump 的 bot 也不会送出新的
  const own = { id: 2, owner: 0, position: 800, direction: 1, hasTurned: false };
  assert.ok(Math.abs(shareOfActs(PLANS.act, field({ bumps: [fromFront, own] })) - 0.92) < 0.06);
  assert.ok(Math.abs(shareOfActs(PLANS.act, field({ bumps: [fromBehind, own] })) - 0.8) < 0.06);
  assert.equal(shareOfActs(PLANS.act, field({ bumps: [fromFront], players: [player(300, { canAct: false }), player(700)] })), 0);
});

test('"act" walks up to the other one, and attacks when the line is quiet', () => {
  assert.deepEqual(createBot(PLANS.act, 1)(field(), 0), { x: 1, act: true });
  assert.deepEqual(createBot(PLANS.act, 1)(field(), 1), { x: -1, act: true });
  assert.equal(createBot(PLANS.act, 1)(field({ players: [player(460), player(700)] }), 0).x, 0);
  assert.equal(createBot(PLANS.act, 1)(field({ players: [player(300), player(700, { place: 'hang' })] }), 0).act, false);
});

test('"wait" stays quiet on its own, and answers each press of the other one with at most one hop', () => {
  const bot = createBot(PLANS.wait, 3);
  assert.equal(bot(field(), 0).act, false);
  const near = (id) => ({ id, owner: 1, position: 330, direction: -1, hasTurned: false });
  assert.equal(shareOfActs(PLANS.wait, field({ bumps: [near(1)] })), 0, 'no press of the other one, no answer');
  let answers = 0;
  for (let id = 1; id <= 12; id += 1) if (bot(field({ elapsedSeconds: 5 + id, players: [player(300), player(700, { acts: 3 })], bumps: [near(id)] }), 0).act) answers += 1;
  assert.equal(answers, 3);
});

test('a hanging cat swings up as soon as its key works, except for "never"', () => {
  const hanging = field({ players: [player(300, { place: 'hang' }), player(700)] });
  assert.equal(createBot(PLANS.act, 1)(hanging, 0).act, true);
  assert.equal(createBot(PLANS.wait, 1)(hanging, 0).act, true);
  assert.deepEqual(createBot(PLANS.never, 1)(hanging, 0), { x: 0, act: false });
});

test('the same seeds give the same round, two waiting players make a draw, and "act" beats a player who presses nothing', () => {
  assert.deepEqual(playDuel(['act', 'act'], 3), playDuel(['act', 'act'], 3));
  assert.equal(playDuel(['wait', 'wait'], 1).winner, null);
  assert.equal(playDuel(['act', 'never'], 1).winner, 0);
  assert.equal(playDuel(['never', 'act'], 1).winner, 1);
});
