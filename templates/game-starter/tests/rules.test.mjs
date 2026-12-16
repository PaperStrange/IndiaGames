import assert from 'node:assert/strict';
import { test } from 'node:test';
import { comboMultiplier, isTap, pickupScore, shadeSpawnDelay, shadeSpeed, smashScore } from '../src/rules.js';
import { TUNING } from '../src/tuning.js';

test('combo multiplier rises every step and stops at the maximum', () => {
  assert.equal(comboMultiplier(0, TUNING), 1);
  assert.equal(comboMultiplier(TUNING.combo.step, TUNING), 2);
  assert.equal(comboMultiplier(TUNING.combo.step * 100, TUNING), TUNING.combo.maxMultiplier);
});

test('scores scale with the combo multiplier', () => {
  assert.equal(pickupScore(0, TUNING), TUNING.mote.score);
  assert.equal(pickupScore(TUNING.combo.step, TUNING), TUNING.mote.score * 2);
  assert.equal(smashScore(TUNING.combo.step, TUNING), TUNING.shade.smashScore * 2);
});

test('shades speed up over the round and stop at the maximum speed', () => {
  assert.equal(shadeSpeed(0, TUNING), TUNING.shade.speed);
  assert.ok(shadeSpeed(10, TUNING) > shadeSpeed(0, TUNING));
  assert.equal(shadeSpeed(100000, TUNING), TUNING.shade.maxSpeed);
});

test('shades spawn faster over the round and stop at the minimum delay', () => {
  assert.equal(shadeSpawnDelay(0, TUNING), TUNING.shade.spawnSeconds);
  assert.ok(shadeSpawnDelay(10, TUNING) < shadeSpawnDelay(0, TUNING));
  assert.equal(shadeSpawnDelay(100000, TUNING), TUNING.shade.minSpawnSeconds);
});

test('a tap is short and nearly still', () => {
  assert.equal(isTap(TUNING.input.tapMilliseconds, TUNING.input.tapTravel, TUNING), true);
  assert.equal(isTap(TUNING.input.tapMilliseconds + 1, 0, TUNING), false);
  assert.equal(isTap(0, TUNING.input.tapTravel + 1, TUNING), false);
});

test('the tuning gives a round time, lives and motes, and a dash faster than the fastest shade', () => {
  assert.ok(TUNING.roundSeconds > 0);
  assert.ok(TUNING.player.lives > 0);
  assert.ok(TUNING.mote.count > 0);
  assert.ok(TUNING.dash.speed > TUNING.shade.maxSpeed);
});
