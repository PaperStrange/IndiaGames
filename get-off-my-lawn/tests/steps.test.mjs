import assert from 'node:assert/strict';
import { test } from 'node:test';
import { countSteps, FIRST_REST_MILLISECONDS, STEP_MILLISECONDS, STEPS_PER_SECOND } from '../src/steps.js';

// 依次经过每一帧，返回每一帧走的步数
function stepsOfFrames(frames) {
  let restMilliseconds = FIRST_REST_MILLISECONDS;
  return frames.map((frameMilliseconds) => {
    const counted = countSteps(restMilliseconds, frameMilliseconds);
    ({ restMilliseconds } = counted);
    assert.ok(restMilliseconds >= 0 && restMilliseconds < STEP_MILLISECONDS, `less than one step is left for the next frame (${restMilliseconds} ms)`);
    return counted.stepCount;
  });
}

const sum = (counts) => counts.reduce((total, count) => total + count, 0);

test('one minute on every screen holds the same number of steps', () => {
  for (const framesPerSecond of [24, 30, 50, 60, 75, 90, 120, 144, 165, 240]) {
    const frames = Array(framesPerSecond * 60).fill(1000 / framesPerSecond);
    assert.equal(sum(stepsOfFrames(frames)), STEPS_PER_SECOND * 60, `${framesPerSecond} frames a second`);
  }
});

test('frames of 60 a second take one step each, although their lengths differ a little', () => {
  const frames = Array.from({ length: 600 }, (unused, index) => STEP_MILLISECONDS + (index % 2 === 0 ? 1 : -1));
  assert.deepEqual(new Set(stepsOfFrames(frames)), new Set([1]));
});

test('a long frame is made up for by several steps, and a short one waits', () => {
  assert.deepEqual(stepsOfFrames([STEP_MILLISECONDS * 6, STEP_MILLISECONDS / 2, STEP_MILLISECONDS / 2]), [6, 0, 1]);
});
