import assert from 'node:assert/strict';
import test from 'node:test';
import { LESSONS, nextLesson } from '../src/lessons.js';
import { LOCALES, resources } from '../src/locales.js';

const ids = LESSONS.map(({ id }) => id);

const nextId = (learned, isHunter) => nextLesson(new Set(learned), isHunter)?.id;

test('each role has its own lesson first, and the pounce after it', () => {
  assert.equal(nextId([], true), 'catch');
  assert.equal(nextId([], false), 'turn');
  assert.equal(nextId(['catch'], true), 'pounce');
  assert.equal(nextId(['turn'], false), 'pounce');
  for (const isHunter of [true, false]) assert.equal(nextId(ids, isHunter), undefined);
});

test('the hunter never reads the lesson about the picture with the ring', () => {
  for (const learned of [[], ['catch'], ['pounce'], ['catch', 'pounce']]) assert.notEqual(nextId(learned, true), 'turn');
  assert.equal(new Set(ids).size, ids.length, 'every lesson has its own id');
});

test('every lesson names the control of the player in every language', () => {
  for (const locale of LOCALES) {
    for (const { id, textKey } of LESSONS) {
      assert.ok(resources[locale].translation[textKey]?.includes('{{control}}'), `${locale}: the text of "${id}" holds {{control}}`);
    }
  }
});
