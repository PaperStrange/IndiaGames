// Fast checks with no browser: run with `npm test`.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { createRng, clamp, circlesOverlap, rectsOverlap, ease } from '../src/engine/util.js';
import { KEYS, LOCALES, table } from '../src/game/strings.js';
import { SOUNDS, MUSIC } from '../src/game/sounds.js';

const gameDir = fileURLToPath(new URL('../src/game/', import.meta.url));
const gameSource = readdirSync(gameDir).map((f) => readFileSync(gameDir + f, 'utf8')).join('\n');

test('seeded rng repeats exactly', () => {
  const a = createRng(42);
  const b = createRng(42);
  for (let i = 0; i < 100; i++) assert.equal(a.next(), b.next());
  const n = createRng(7).int(1, 6);
  assert.ok(n >= 1 && n <= 6);
});

test('geometry helpers', () => {
  assert.equal(clamp(5, 0, 3), 3);
  assert.ok(circlesOverlap({ x: 0, y: 0, r: 5 }, { x: 8, y: 0, r: 4 }));
  assert.ok(!circlesOverlap({ x: 0, y: 0, r: 5 }, { x: 10, y: 0, r: 4 }));
  assert.ok(rectsOverlap({ x: 0, y: 0, w: 4, h: 4 }, { x: 3, y: 3, w: 4, h: 4 }));
  for (const fn of Object.values(ease)) assert.ok(Math.abs(fn(1) - 1) < 1e-9);
});

test('every locale has every string, with the same placeholders', () => {
  const holes = (s) => (s.match(/\{\w+\}/g) || []).sort().join();
  for (const lang of LOCALES) {
    for (const key of KEYS) {
      assert.ok(table(lang)[key], `${lang} is missing "${key}"`);
      assert.equal(holes(table(lang)[key]), holes(table('en')[key]), `${lang}.${key} placeholders differ`);
    }
    assert.deepEqual(Object.keys(table(lang)).sort(), [...KEYS].sort(), `${lang} has extra keys`);
  }
});

test('every string key and sound used by the game exists', () => {
  for (const [, key] of gameSource.matchAll(/\bg\.t\('(\w+)'/g)) assert.ok(KEYS.includes(key), `string "${key}" is not defined`);
  for (const [, name] of gameSource.matchAll(/\bg\.sfx\('(\w+)'/g)) assert.ok(SOUNDS[name], `sound "${name}" is not defined`);
  for (const [, name] of gameSource.matchAll(/MUSIC\.(\w+)/g)) assert.ok(MUSIC[name], `music "${name}" is not defined`);
});
