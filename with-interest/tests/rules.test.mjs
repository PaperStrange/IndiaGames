import assert from 'node:assert/strict';
import { test } from 'node:test';
import {
  chooseLender,
  comboMultiplier,
  isTap,
  pickupScore,
  playerAcceleration,
  playerMaxSpeed,
  shadeSpawnDelay,
  shadeSpeed,
} from '../src/rules.js';
import { TUNING } from '../src/tuning.js';

test('combo multiplier rises every step and stops at the maximum', () => {
  assert.equal(comboMultiplier(0, TUNING), 1);
  assert.equal(comboMultiplier(TUNING.combo.step, TUNING), 2);
  assert.equal(comboMultiplier(TUNING.combo.step * 100, TUNING), TUNING.combo.maxMultiplier);
});

test('a mote scores with the combo multiplier, and a loan multiplies that score', () => {
  assert.equal(pickupScore(0, false, TUNING), TUNING.mote.score);
  assert.equal(pickupScore(TUNING.combo.step, false, TUNING), TUNING.mote.score * 2);
  assert.equal(pickupScore(0, true, TUNING), TUNING.mote.score * TUNING.loan.moteScoreMultiplier);
  assert.equal(pickupScore(TUNING.combo.step, true, TUNING), TUNING.mote.score * 2 * TUNING.loan.moteScoreMultiplier);
});

test('a loan raises the top speed and the acceleration of the player', () => {
  assert.equal(playerMaxSpeed(false, TUNING), TUNING.player.maxSpeed);
  assert.equal(playerMaxSpeed(true, TUNING), TUNING.player.maxSpeed * TUNING.loan.maxSpeedMultiplier);
  assert.equal(playerAcceleration(false, TUNING), TUNING.player.acceleration);
  assert.equal(playerAcceleration(true, TUNING), TUNING.player.acceleration * TUNING.loan.accelerationMultiplier);
});

test('the lender is the shade nearest to the borrower', () => {
  const borrower = { x: 100, y: 100 };
  const far = { x: 400, y: 100 };
  const near = { x: 100, y: 180 };
  const farther = { x: 700, y: 600 };
  assert.equal(chooseLender(borrower, [far, near, farther]), near);
  assert.equal(chooseLender(borrower, [far]), far);
});

test('there is no lender when the round has no shade', () => {
  assert.equal(chooseLender({ x: 100, y: 100 }, []), null);
});

test('a shade keeps the base speed until it lends, gains one interest step per loan and stops at the maximum', () => {
  const { baseSpeed, interestSpeedPerLoan, maxSpeed } = TUNING.shade;
  assert.equal(shadeSpeed(0, TUNING), baseSpeed);
  assert.equal(shadeSpeed(1, TUNING), baseSpeed + interestSpeedPerLoan);
  assert.equal(shadeSpeed(2, TUNING), baseSpeed + interestSpeedPerLoan * 2);
  assert.equal(shadeSpeed(100000, TUNING), maxSpeed);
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

test('a round can be finished: the tuning leaves time, lives and motes to play with', () => {
  assert.ok(TUNING.roundSeconds > 0);
  assert.ok(TUNING.player.lives > 0);
  assert.ok(TUNING.mote.count > 0);
});

test('a loan can be taken and repaid inside a round, and interest has room to grow', () => {
  assert.ok(TUNING.loan.seconds > 0 && TUNING.loan.seconds < TUNING.roundSeconds);
  assert.ok(playerMaxSpeed(true, TUNING) > playerMaxSpeed(false, TUNING));
  assert.ok(TUNING.shade.interestSpeedPerLoan > 0);
  assert.ok(TUNING.shade.maxSpeed > TUNING.shade.baseSpeed);
});
