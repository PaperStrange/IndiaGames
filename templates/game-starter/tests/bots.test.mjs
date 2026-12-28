import assert from 'node:assert/strict';
import { test } from 'node:test';
import { collectMotes, DEMO_BOTS, huntShades, walkIntoShades } from '../src/bots.js';
import { DEFAULT_MODE, MODE_PLAYER_COUNTS } from '../src/modes.js';

const player = (changes = {}) => ({ x: 600, y: 300, isIn: true, canAct: true, ...changes });
const field = (changes = {}) => ({ players: [player()], motes: [], shades: [], ...changes });

for (const bot of [collectMotes, huntShades]) {
  test(`${bot.name} dashes at a shade that is near, and leaves it while the dash cools down`, () => {
    const shades = [{ x: 700, y: 300 }];
    assert.deepEqual(bot(field({ shades }), 0), { x: 1, y: 0, act: true });
    assert.deepEqual(bot(field({ shades, players: [player({ canAct: false })] }), 0), { x: -1, y: 0, act: false });
  });

  test(`${bot.name} goes to the nearest mote when no shade is on the field`, () => {
    const motes = [{ x: 100, y: 300 }, { x: 650, y: 200 }];
    assert.deepEqual(bot(field({ motes }), 0), { x: 1, y: -1, act: false });
  });

  test(`${bot.name} rests when the player is out or nothing is on the field`, () => {
    const motes = [{ x: 100, y: 300 }];
    assert.deepEqual(bot(field({ motes, players: [player({ isIn: false })] }), 0), { x: 0, y: 0, act: false });
    assert.deepEqual(bot(field(), 0), { x: 0, y: 0, act: false });
  });
}

test('a shade far away draws the hunter and leaves the collector at its motes', () => {
  const far = field({ motes: [{ x: 700, y: 300 }], shades: [{ x: 100, y: 300 }] });
  assert.deepEqual(collectMotes(far, 0), { x: 1, y: 0, act: false });
  assert.deepEqual(huntShades(far, 0), { x: -1, y: 0, act: false });
  assert.deepEqual(huntShades({ ...far, players: [player({ canAct: false })] }, 0), { x: 1, y: 0, act: false });
});

test('the losing bot walks into the nearest shade without a dash, and rests without one', () => {
  const near = field({ motes: [{ x: 500, y: 300 }], shades: [{ x: 100, y: 300 }, { x: 640, y: 200 }] });
  assert.deepEqual(walkIntoShades(near, 0), { x: 1, y: -1, act: false });
  assert.deepEqual(walkIntoShades({ ...near, shades: [] }, 0), { x: 0, y: 0, act: false });
  assert.deepEqual(walkIntoShades({ ...near, players: [player({ isIn: false })] }, 0), { x: 0, y: 0, act: false });
});

test('the demo behind the title has a bot for each of its players', () => {
  assert.ok(DEMO_BOTS.length >= MODE_PLAYER_COUNTS[DEFAULT_MODE]);
});

test('each bot plays the player whose number it is given', () => {
  const motes = [{ x: 600, y: 100 }];
  const players = [player({ isIn: false }), player({ x: 200, y: 100 })];
  assert.deepEqual(collectMotes(field({ motes, players }), 1), { x: 1, y: 0, act: false });
});
