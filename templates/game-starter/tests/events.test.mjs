import assert from 'node:assert/strict';
import { readdirSync, readFileSync } from 'node:fs';
import test from 'node:test';
import { EVENTS } from '../src/events.js';
import { EFFECTS, MOTION_ONLY_EFFECTS } from '../src/feel.js';
import { SOUNDS } from '../src/sounds.js';

const events = Object.entries(EVENTS);

test('every event has a sound', () => {
  for (const [id, { sound }] of events) assert.ok(Object.hasOwn(SOUNDS, sound), `event "${id}" has no sound: "${sound}"`);
});

test('every event has an effect on the screen, with reduced motion as well', () => {
  for (const [id, { effects = {} }] of events) {
    const names = Object.keys(effects);
    for (const name of names) assert.ok(Object.hasOwn(EFFECTS, name), `event "${id}" uses the unknown effect "${name}"`);
    const seenByEveryPlayer = names.filter((name) => !MOTION_ONLY_EFFECTS.includes(name));
    assert.ok(seenByEveryPlayer.length > 0, `event "${id}" has no effect that a player with reduced motion can see`);
  }
});

test('every sound and every effect belongs to an event', () => {
  const usedSounds = events.map(([, { sound }]) => sound);
  assert.deepEqual(Object.keys(SOUNDS).filter((name) => !usedSounds.includes(name)), []);
  const usedEffects = events.flatMap(([, { effects }]) => Object.keys(effects));
  assert.deepEqual(Object.keys(EFFECTS).filter((name) => !usedEffects.includes(name)), []);
});

test('the scenes name every event, and leave its sound and its effects to feel.js', () => {
  const folder = new URL('../src/scenes/', import.meta.url);
  const source = readdirSync(folder).map((file) => readFileSync(new URL(file, folder), 'utf8')).join('\n');
  for (const [id] of events) assert.ok(source.includes(`'${id}'`), `no scene names the event "${id}"`);
  for (const call of ['playSound(', '.explode(', '.shake(', '.flash(']) {
    assert.ok(!source.includes(call), `a scene calls ${call}`);
  }
});
