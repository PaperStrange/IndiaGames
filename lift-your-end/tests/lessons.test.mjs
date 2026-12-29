import assert from 'node:assert/strict';
import test from 'node:test';
import { countSmash, GAP_LESSON, LESSONS, nextLesson } from '../src/lessons.js';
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
  const textKeys = [...LESSONS, GAP_LESSON].flatMap(({ textKey, second }) => (second === undefined ? [textKey] : [textKey, second.textKey]));
  for (const locale of LOCALES) {
    for (const textKey of textKeys) assert.ok(resources[locale].translation[textKey]?.includes('{{control}}'), `${locale}: "${textKey}" holds {{control}}`);
  }
});

test('every second smash of one kind brings the lesson back that prevents it', () => {
  let counts = {};
  const recalled = ['low', 'worker', 'slide', 'low', 'worker', 'tall', 'low', 'tall'].map((cause) => {
    const result = countSmash(counts, cause);
    counts = result.counts;
    return result.recalledId;
  });
  assert.deepEqual(recalled, [null, null, 'lift', null, 'gap', null, 'lift', 'turn']);
});
