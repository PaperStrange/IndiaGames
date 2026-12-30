import assert from 'node:assert/strict';
import test from 'node:test';
import { BRICKS, createChipPlanner, FIRST_CREAK_LOOSE, GRAIN_SECONDS, GRAIN_WINDOW_SECONDS, TICK_SECONDS } from '../src/sound-plans.js';
import { createRandom } from './week-model.mjs';

const WALL_COUNT = 125;
const LOOSE_COUNTS = [1, 2, 3, 4, 5, 6, 7, 8];

const plan = createChipPlanner(createRandom(7));
const walls = Array.from({ length: WALL_COUNT }, () => LOOSE_COUNTS.map((loose) => ({ loose, ...plan({ loose }) })));
const chips = walls.flat();
const pairs = chips.slice(1).map((chip, index) => [chips[index], chip]);

test('the same brick never comes twice in a row, and every brick comes', () => {
  assert.ok(pairs.every(([before, after]) => before.brick !== after.brick));
  assert.equal(new Set(chips.map(({ brick }) => brick)).size, BRICKS.length);
});

test('no two chips in a row are equal in their pitch, and the shift stays within 1.5 semitones', () => {
  assert.ok(pairs.every(([before, after]) => before.shift !== after.shift));
  assert.ok(chips.every(({ shift }) => Math.abs(shift) <= 1.5));
});

test('the knock sinks with each loose brick of a wall', () => {
  for (const wall of walls) {
    for (let index = 1; index < wall.length; index += 1) assert.ok(wall[index].knockHertz < wall[index - 1].knockHertz);
  }
});

test('a chip has two to five grains, one after another, all within the window', () => {
  for (const { grains } of chips) {
    assert.ok(grains.length >= 2 && grains.length <= 5);
    grains.forEach(({ atSeconds, seconds }, index) => {
      assert.ok(atSeconds > TICK_SECONDS && atSeconds < GRAIN_WINDOW_SECONDS);
      assert.ok(seconds >= GRAIN_SECONDS.least && seconds <= GRAIN_SECONDS.most);
      if (index > 0) assert.ok(atSeconds > grains[index - 1].atSeconds);
    });
  }
});

test('the wall creaks from the fifth loose brick on', () => {
  for (const { loose, hasCreak } of chips) assert.equal(hasCreak, loose >= FIRST_CREAK_LOOSE);
});
