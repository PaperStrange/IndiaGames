import assert from 'node:assert/strict';
import { readdirSync, readFileSync } from 'node:fs';
import test from 'node:test';
import { EVENTS } from '../src/events.js';
import { EFFECTS, MOTION_ONLY_EFFECTS } from '../src/feel.js';
import { createActBot, createStandAndPressBot } from '../src/bots.js';
import { SOUNDS } from '../src/sounds.js';
import { playRound } from './simulate.mjs';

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

test('everything the rules report in a round is an event', () => {
  const reported = new Set();
  for (const seed of [1, 2, 3]) {
    playRound([createActBot(seed), createStandAndPressBot()], { onStep: (step) => step.events.forEach(({ id }) => reported.add(id)) });
    playRound([createActBot(seed), createActBot(seed)], { onStep: (step) => step.events.forEach(({ id }) => reported.add(id)) });
  }
  assert.ok(reported.size > 10, [...reported].join(', '));
  assert.deepEqual([...reported].filter((id) => !Object.hasOwn(EVENTS, id)), []);
});

test('every sound and every effect belongs to an event', () => {
  const usedSounds = events.map(([, { sound }]) => sound);
  assert.deepEqual(Object.keys(SOUNDS).filter((name) => !usedSounds.includes(name)), []);
  const usedEffects = events.flatMap(([, { effects }]) => Object.keys(effects));
  assert.deepEqual(Object.keys(EFFECTS).filter((name) => !usedEffects.includes(name)), []);
});

test('the rules, the scenes and the controls name every event, and the scenes leave its sound and its effects to feel.js', () => {
  const folder = new URL('../src/', import.meta.url);
  const files = ['controls.js', ...readdirSync(new URL('scenes/', folder)).map((file) => `scenes/${file}`)];
  const source = files.map((file) => readFileSync(new URL(file, folder), 'utf8')).join('\n');
  const rules = readFileSync(new URL('rules.js', folder), 'utf8');
  for (const [id] of events) assert.ok(`${source}\n${rules}`.includes(`'${id}'`), `no rule, no scene and no control names the event "${id}"`);
  for (const call of ['playSound(', '.explode(', '.shake(', '.flash(']) {
    assert.ok(!source.includes(call), `a scene or a control calls ${call}`);
  }
});
