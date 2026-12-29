import assert from 'node:assert/strict';
import test from 'node:test';
import { ATTACK_SECONDS, createCutPlanner, FRUITS, JUICE_END_SHARE, SKIN } from '../src/sound-plans.js';

const PRESS_COUNT = 1000;

// 固定的随机序列，每次运行得到同样的数
function createRandom(seed) {
  let state = seed;
  return () => {
    state = (state * 48271) % 2147483647;
    return state / 2147483647;
  };
}

// 交替切一件 wild 与一件 sealed
function planCuts() {
  const plan = createCutPlanner(createRandom(7));
  const cuts = [];
  while (cuts.length < PRESS_COUNT) {
    cuts.push({ way: 'wild', cutNumber: 1, ...plan({ way: 'wild', cutNumber: 1 }) });
    for (const cutNumber of [1, 2, 3]) cuts.push({ way: 'sealed', cutNumber, ...plan({ way: 'sealed', cutNumber }) });
  }
  return cuts;
}

const cuts = planCuts();
const neighbours = cuts.slice(1).map((cut, index) => [cuts[index], cut]);

test('the same fruit never comes twice in a row, and every fruit comes', () => {
  assert.ok(neighbours.every(([before, after]) => before.fruit !== after.fruit));
  assert.equal(new Set(cuts.map(({ fruit }) => fruit)).size, FRUITS.length);
});

test('no two cuts in a row are equal in their pitch', () => {
  assert.ok(neighbours.every(([before, after]) => before.semitones !== after.semitones));
});

test('every noise rises within 5 milliseconds, and the juice slides down to less than half', () => {
  assert.ok(ATTACK_SECONDS <= 0.005);
  assert.ok(JUICE_END_SHARE < 0.5);
  assert.ok(SKIN.lowestHertz >= 3800);
});

test('wild lies above every sealed cut', () => {
  const pitches = (way) => cuts.filter((cut) => cut.way === way).map(({ semitones }) => semitones);
  assert.ok(Math.min(...pitches('wild')) > Math.max(...pitches('sealed')));
});

test('the second and the third cut of a sealed piece rise by one semitone each', () => {
  for (const [before, after] of neighbours) {
    if (after.cutNumber > 1) assert.ok(Math.abs(after.semitones - before.semitones - 1) < 1e-9);
  }
});

test('one cut ends within 0.3 seconds', () => {
  for (const { juiceStartSeconds, juiceSeconds, boardStartSeconds } of cuts) {
    assert.ok(juiceStartSeconds + juiceSeconds < 0.3);
    assert.ok(boardStartSeconds + 0.12 < 0.3);
  }
});
