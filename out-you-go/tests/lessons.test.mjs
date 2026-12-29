import assert from 'node:assert/strict';
import test from 'node:test';
import { LESSONS, nextLesson } from '../src/lessons.js';
import { LOCALES, resources } from '../src/locales.js';
import { createRoundState } from '../src/rules.js';
import { TUNING } from '../src/tuning.js';

const ids = LESSONS.map(({ id }) => id);
const orderedIds = LESSONS.filter(({ state }) => state === undefined).map(({ id }) => id);

test('the first lesson is "hold", and a player learns the others in their order, one at a time', () => {
  assert.equal(orderedIds[0], 'hold');
  orderedIds.forEach((id, position) => assert.equal(nextLesson(new Set(orderedIds.slice(0, position)), 'foot').id, id));
  assert.equal(nextLesson(new Set(orderedIds), 'foot'), undefined);
});

test('a lesson a player already did on the way is left out', () => {
  assert.equal(nextLesson(new Set(orderedIds.slice(1)), 'foot').id, orderedIds[0]);
  assert.equal(new Set(ids).size, ids.length, 'every lesson has its own id');
});

test('in the snow the lesson on digging comes first, until the player did it', () => {
  assert.equal(nextLesson(new Set(), 'snow').id, 'dig');
  assert.equal(nextLesson(new Set(['dig']), 'snow').id, orderedIds[0]);
});

test('a player at the start of a round has learned nothing, and each lesson is done by playing', () => {
  const [player] = createRoundState('duo', TUNING).players;
  const doneBy = (changes) => LESSONS.filter(({ isDone }) => isDone({ ...player, ...changes }, TUNING)).map(({ id }) => id);
  assert.deepEqual(doneBy({}), []);
  assert.deepEqual(doneBy({ fullDashes: 1, dash: { runUpSeconds: TUNING.runUp.fullSeconds } }), ['hold']);
  assert.deepEqual(doneBy({ warmSeconds: 3 }), ['warm']);
  assert.deepEqual(doneBy({ dash: { runUpSeconds: TUNING.runUp.fullSeconds + TUNING.runUp.staysFullSeconds / 2 } }), ['longer']);
  assert.deepEqual(doneBy({ digs: 3 }), ['dig']);
});

test('every lesson names the control of the player in every language', () => {
  for (const locale of LOCALES) {
    for (const { id, textKey } of LESSONS) {
      assert.ok(resources[locale].translation[textKey]?.includes('{{control}}'), `${locale}: the text of "${id}" holds {{control}}`);
    }
  }
});
