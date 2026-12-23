import assert from 'node:assert/strict';
import test from 'node:test';
import { LESSONS, nextLesson } from '../src/lessons.js';
import { LOCALES, resources } from '../src/locales.js';

const ids = LESSONS.map(({ id }) => id);

for (const [isDay, own] of [[true, ['receive', 'hang']], [false, ['snatch', 'catch']]]) {
  const phase = isDay ? 'day' : 'night';

  test(`by ${phase} a player learns the lessons of the ${phase} in their order, one at a time`, () => {
    own.forEach((id, position) => assert.equal(nextLesson(new Set(own.slice(0, position)), isDay).id, id));
    assert.equal(nextLesson(new Set(own), isDay), undefined, `after them no lesson of the other phase shows by ${phase}`);
  });

  test(`by ${phase} a lesson a player already did on the way is left out`, () => {
    assert.equal(nextLesson(new Set(own.slice(1)), isDay).id, own[0]);
  });
}

test('every lesson has its own id', () => {
  assert.equal(new Set(ids).size, ids.length);
});

test('every lesson names the control of the player in every language', () => {
  for (const locale of LOCALES) {
    for (const { id, textKey } of LESSONS) {
      assert.ok(resources[locale].translation[textKey]?.includes('{{control}}'), `${locale}: the text of "${id}" holds {{control}}`);
    }
  }
});
