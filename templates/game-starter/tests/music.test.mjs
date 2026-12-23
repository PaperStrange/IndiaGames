import assert from 'node:assert/strict';
import test from 'node:test';
import * as Tone from 'tone';
import { musicStep } from '../src/sounds.js';

const STEPS_PER_BAR = 16;
const bar = (endingProgress) => Array.from({ length: STEPS_PER_BAR }, (unused, step) => musicStep(step, endingProgress));
const lowestHertz = (steps) => Math.min(...steps.filter(({ bass }) => bass !== null).map(({ bass }) => Tone.Frequency(bass).toFrequency()));

test('the music rises through the ending of a round in pitch and in speed, and keeps its rhythm in the bass', () => {
  const usual = bar(null);
  const ending = [0, 0.25, 0.5, 0.75].map(bar);
  for (const [position, steps] of ending.entries()) {
    const before = position === 0 ? usual : ending[position - 1];
    assert.ok(lowestHertz(steps) > lowestHertz(before), `quarter ${position + 1} of the ending is higher than the music before it`);
    assert.deepEqual(steps.map(({ bass }) => bass === null), usual.map(({ bass }) => bass === null), 'the bass plays on the same steps');
  }
  const speeds = [null, 0.25, 0.5, 0.75, 1].map((progress) => musicStep(0, progress).bpm);
  assert.deepEqual(speeds, speeds.toSorted((first, second) => first - second));
  assert.equal(new Set(speeds).size, speeds.length);
  assert.equal(musicStep(0, 0).bpm, usual[0].bpm, 'the ending starts at the usual speed');
});
