import assert from 'node:assert/strict';
import test from 'node:test';
import { PAD_ACTIONS, padButtonName } from '../src/pad-buttons.js';
import { TEXT_SIZES } from '../src/text-size.js';

const BUTTON_NAMES = ['act', 'back', 'other', 'start'];
// 每个画面能够做的事
const SCREEN_ACTIONS = {
  title: ['ready'],
  play: ['act', 'pause'],
  pause: ['leave', 'resume'],
  over: ['again', 'leave'],
};

const actionsOf = (buttons) => [...new Set(Object.values(buttons))].filter((action) => action !== null).sort();

test('the buttons of the standard mapping have their names', () => {
  assert.deepEqual([0, 1, 9].map(padButtonName), ['act', 'back', 'start']);
  for (const button of [2, 3, 4, 5, 6, 7, 8, 10, 11, 12, 13, 14, 15, 16]) assert.equal(padButtonName(button), 'other');
});

test('every screen in every text size says what each button does', () => {
  assert.deepEqual(Object.keys(PAD_ACTIONS), TEXT_SIZES);
  for (const [size, screens] of Object.entries(PAD_ACTIONS)) {
    assert.deepEqual(Object.keys(screens).sort(), Object.keys(SCREEN_ACTIONS).sort());
    for (const [screen, buttons] of Object.entries(screens)) {
      assert.deepEqual(Object.keys(buttons).sort(), BUTTON_NAMES, `${screen}, ${size}`);
    }
  }
});

test('a gamepad alone can start, pause, resume and leave a round, and play the next one', () => {
  for (const [screen, actions] of Object.entries(SCREEN_ACTIONS)) assert.deepEqual(actionsOf(PAD_ACTIONS.usual[screen]), actions, screen);
});

test('in the large text size no button leaves the result screen, and the other screens stay the same', () => {
  assert.deepEqual(actionsOf(PAD_ACTIONS.large.over), []);
  for (const screen of ['title', 'play', 'pause']) assert.deepEqual(PAD_ACTIONS.large[screen], PAD_ACTIONS.usual[screen], screen);
});

test('the back button never starts or resumes anything', () => {
  for (const screens of Object.values(PAD_ACTIONS)) {
    for (const [screen, { back }] of Object.entries(screens)) assert.ok(back === null || back === 'leave', screen);
  }
});
