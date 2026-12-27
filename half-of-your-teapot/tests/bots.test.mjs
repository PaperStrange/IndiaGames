import assert from 'node:assert/strict';
import { test } from 'node:test';
import { createActBot, gatherHoney } from '../src/bots.js';

const player = (changes = {}) => ({
  x: 600,
  y: 380,
  velocityX: 0,
  velocityY: 0,
  isBumping: false,
  drops: 0,
  rattleSecondsLeft: 0,
  restSecondsLeft: 0,
  safeSecondsLeft: 0,
  score: 12,
  ...changes,
});
const honey = (x, y, changes = {}) => ({ x, y, waitSeconds: 0, taker: null, ...changes });
const field = (changes = {}) => ({ stepCount: 0, players: [player(), player({ x: 1100 })], honey: [], ...changes });
const isNear = (decision, x, y) => Math.abs(decision.x - x) < 1e-9 && Math.abs(decision.y - y) < 1e-9;

test('gatherHoney goes to the nearest drop that lies on the field, and rests when it is full', () => {
  const drops = [honey(100, 380), honey(650, 200), honey(610, 380, { waitSeconds: 0.5 })];
  assert.deepEqual(gatherHoney(field({ honey: drops }), 0), { x: 1, y: -1, act: false });
  assert.deepEqual(gatherHoney(field({ honey: drops, players: [player({ drops: 3 }), player()] }), 0), { x: 0, y: 0, act: false });
  assert.deepEqual(gatherHoney(field({ honey: drops, players: [player(), player({ x: 95 })] }), 1), { x: 0, y: 0, act: false });
});

test('the Act bot gathers first: it walks to honey while it has fewer than three drops', () => {
  const decision = createActBot(1)(field({ players: [player({ drops: 1 }), player({ x: 700, drops: 1 })], honey: [honey(480, 380)] }), 0);
  assert.equal(decision.act, false);
  assert.ok(isNear(decision, -1, 0));
});

test('the Act bot bumps at a rival in reach once its three drops work, and waits while the lid rattles', () => {
  const rival = player({ x: 800 });
  const ready = createActBot(1)(field({ players: [player({ drops: 3 }), rival] }), 0);
  assert.equal(ready.act, true);
  assert.ok(isNear(ready, 1, 0));
  const rattling = createActBot(1)(field({ players: [player({ drops: 3, rattleSecondsLeft: 1 }), rival] }), 0);
  assert.equal(rattling.act, false);
  const resting = createActBot(1)(field({ players: [player({ drops: 3, restSecondsLeft: 0.4 }), rival] }), 0);
  assert.equal(resting.act, false);
});

test('the Act bot bumps early at a rival with more honey, and leaves a rival alone who cannot be hit yet', () => {
  const act = (rival) => createActBot(1)(field({ players: [player({ drops: 1 }), player({ x: 750, ...rival })], honey: [honey(100, 380)] }), 0).act;
  assert.equal(act({ drops: 2 }), true);
  assert.equal(act({ drops: 1 }), false);
  assert.equal(act({ drops: 2, safeSecondsLeft: 1.2 }), false);
});

test('the Act bot sees the rival 0.3 seconds late', () => {
  const bot = createActBot(1);
  const at = (stepCount, x) => field({ stepCount, players: [player({ drops: 3 }), player({ x })] });
  assert.equal(bot(at(0, 1100), 0).act, false);
  assert.equal(bot(at(6, 780), 0).act, false, 'the rival has just come near');
  assert.equal(bot(at(18, 780), 0).act, false);
  assert.equal(bot(at(24, 780), 0).act, true, '18 steps after the rival came near');
});
