import assert from 'node:assert/strict';
import test from 'node:test';
import { BOARD_LESSONS, LESSONS, nextLesson } from '../src/lessons.js';
import { LOCALES, resources } from '../src/locales.js';

const ids = LESSONS.map(({ id }) => id);

test('a player learns the lessons in their order, one at a time', () => {
  ids.forEach((id, position) => assert.equal(nextLesson(new Set(ids.slice(0, position))).id, id));
  assert.equal(nextLesson(new Set(ids)), undefined);
});

test('a lesson a player already did on the way is left out', () => {
  assert.equal(nextLesson(new Set(ids.slice(1))).id, ids[0]);
  assert.equal(new Set(ids).size, ids.length, 'every lesson has its own id');
});

test('every lesson names the control of the player in every language', () => {
  for (const locale of LOCALES) {
    for (const { id, textKey } of [...LESSONS, ...BOARD_LESSONS]) {
      assert.ok(resources[locale].translation[textKey]?.includes('{{control}}'), `${locale}: the text of "${id}" holds {{control}}`);
    }
  }
});
