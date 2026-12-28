import assert from 'node:assert/strict';
import { readdirSync, readFileSync } from 'node:fs';
import test from 'node:test';
import { EVENTS } from '../src/events.js';
import { EFFECTS, IMPACTS, MOTION_ONLY_EFFECTS } from '../src/feel.js';
import { SOUNDS } from '../src/sounds.js';
import { readAssets } from './asset-files.mjs';

const events = Object.entries(EVENTS);

test('every event has a sound, from sounds.js or from a recording in src/assets/', () => {
  const recordings = readAssets().filter(({ kind }) => kind === 'recording').map(({ name }) => name);
  const sounds = [...Object.keys(SOUNDS), ...recordings];
  for (const [id, { sound }] of events) assert.ok(sounds.includes(sound), `event "${id}" has no sound: "${sound}"`);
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

test('each impact is stronger than the one before it, and the strongest belongs to the end of a round and to one act', () => {
  const strengths = Object.entries(IMPACTS);
  for (const [position, [name, { count, shake }]] of strengths.entries()) {
    if (position === 0) continue;
    const [weakerName, weaker] = strengths[position - 1];
    const isStronger = count > weaker.count && shake.milliseconds > weaker.shake.milliseconds && shake.strength > weaker.shake.strength;
    assert.ok(isStronger, `"${name}" is stronger than "${weakerName}"`);
  }
  const [strongest] = strengths.at(-1);
  const strongestEvents = events.filter(([, { effects }]) => effects.impact?.strength === strongest).map(([id]) => id);
  assert.ok(strongestEvents.includes('over'), 'the end of a round has the strongest impact');
  assert.ok(strongestEvents.length <= 2, `the strongest impact belongs to the end and to the decisive act alone: ${strongestEvents.join(', ')}`);
});

test('the scenes and the controls name every event, and leave its sound and its effects to feel.js', () => {
  const folder = new URL('../src/', import.meta.url);
  const files = ['controls.js', ...readdirSync(new URL('scenes/', folder)).map((file) => `scenes/${file}`)];
  const source = files.map((file) => readFileSync(new URL(file, folder), 'utf8')).join('\n');
  for (const [id] of events) assert.ok(source.includes(`'${id}'`), `no scene and no control names the event "${id}"`);
  for (const call of ['playSound(', '.explode(', '.shake(', '.flash(']) {
    assert.ok(!source.includes(call), `a scene or a control calls ${call}`);
  }
});
