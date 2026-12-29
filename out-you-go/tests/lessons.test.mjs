import assert from 'node:assert/strict';
import test from 'node:test';
import { LESSONS, nextLesson } from '../src/lessons.js';
import { LOCALES, resources } from '../src/locales.js';
import { createRoundState } from '../src/rules.js';
import { TUNING } from '../src/tuning.js';

const [player] = createRoundState('duo', TUNING).players;
const idAt = (learned, changes = {}) => nextLesson(new Set(learned), { ...player, ...changes })?.id;

test('the lessons stand in the order of the design', () => {
  assert.deepEqual(LESSONS.map(({ id }) => id), ['dig', 'aside', 'longer', 'hold', 'warm']);
});

test('the first lesson is "hold", then "warm", then none', () => {
  assert.equal(idAt([]), 'hold');
  assert.equal(idAt(['hold']), 'warm');
  assert.equal(idAt(['warm']), 'hold');
  assert.equal(idAt(['hold', 'warm']), undefined);
});

test('a player who never wins a clash reads "longer" after the first loss and "aside" after the second, without any warmth', () => {
  assert.equal(idAt([], { clashesLostInARow: 1 }), 'longer');
  assert.equal(idAt([], { clashesLostInARow: 2 }), 'aside');
  assert.equal(idAt([], { clashesLostInARow: 5 }), 'aside');
  assert.equal(idAt(['hold', 'warm', 'dig'], { clashesLostInARow: 1 }), 'longer', 'it comes back with a later loss');
});

test('in the snow the lesson on digging comes first, until the player did it', () => {
  assert.equal(idAt([], { state: 'snow', clashesLostInARow: 2 }), 'dig');
  assert.equal(idAt(['dig'], { state: 'snow' }), 'hold');
});

test('a player at the start of a round has learned nothing, and each lesson is done by playing', () => {
  const doneBy = (changes) => LESSONS.filter(({ isDone }) => isDone?.({ ...player, ...changes })).map(({ id }) => id);
  assert.deepEqual(doneBy({}), []);
  assert.deepEqual(doneBy({ fullDashes: 1 }), [], 'a full dash that hits nobody teaches nothing yet');
  assert.deepEqual(doneBy({ throws: 1 }), ['hold']);
  assert.deepEqual(doneBy({ warmSeconds: 3 }), ['warm']);
  assert.deepEqual(doneBy({ digs: 3 }), ['dig']);
});

test('every lesson has its text in every language, and it names the control of the player where the lesson has one', () => {
  for (const locale of LOCALES) {
    for (const { id, textKey, control } of LESSONS) {
      const text = resources[locale].translation[textKey];
      assert.ok(text !== undefined, `${locale}: "${id}" has a text`);
      assert.equal(text.includes('{{control}}'), control !== undefined, `${locale}: the text of "${id}" and its control`);
    }
  }
});
