import assert from 'node:assert/strict';
import { test } from 'node:test';
import { PAD_ACT_BUTTON, playerOfPadButton } from '../src/pads.js';

// Gamepad API 的 standard gamepad 有 17 个按钮
const STANDARD_BUTTON_COUNT = 17;

test('button 0 of gamepad 1 belongs to player 1', () => {
  assert.equal(PAD_ACT_BUTTON, 0);
  assert.equal(playerOfPadButton(0, 0), 0);
});

test('button 0 of gamepad 2 belongs to player 2', () => {
  assert.equal(playerOfPadButton(1, 0), 1);
});

test('every other button of both gamepads belongs to nobody', () => {
  for (const pad of [0, 1]) {
    for (let button = 1; button < STANDARD_BUTTON_COUNT; button += 1) assert.equal(playerOfPadButton(pad, button), null, `button ${button} of gamepad ${pad + 1}`);
  }
});

test('a third and a fourth gamepad belong to nobody', () => {
  for (const pad of [2, 3]) assert.equal(playerOfPadButton(pad, 0), null, `gamepad ${pad + 1}`);
});
