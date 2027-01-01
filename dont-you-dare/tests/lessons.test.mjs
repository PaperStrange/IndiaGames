import assert from 'node:assert/strict';
import test from 'node:test';
import { LESSONS, nextLesson } from '../src/lessons.js';
import { LOCALES, resources } from '../src/locales.js';
import { PLAYER_ROLES } from '../src/modes.js';

const nextId = (learned, role, mode = 'duo') => nextLesson(new Set(learned), role, mode)?.id;

test('each role has its own lessons, one after the other, until all of them are learned', () => {
  assert.equal(nextId([], 'cat'), 'push');
  assert.equal(nextId(['push'], 'cat'), 'rock');
  assert.equal(nextId([], 'butler'), 'putBack');
  assert.equal(nextId(['putBack'], 'butler'), 'catch');
  const ids = LESSONS.map(({ id }) => id);
  for (const role of PLAYER_ROLES) assert.equal(nextId(ids, role), undefined);
  assert.equal(new Set(ids).size, ids.length, 'every lesson has its own id');
});

test('against the computer the butler reads how to catch for the whole round, and the cat learns as with two players', () => {
  for (const learned of [[], ['catch'], ['putBack', 'catch']]) assert.equal(nextId(learned, 'butler', 'solo'), 'catch');
  assert.equal(nextId([], 'cat', 'solo'), 'push');
  assert.equal(nextId(['push'], 'cat', 'solo'), 'rock');
});

test('every lesson names the control of the player in every language', () => {
  for (const locale of LOCALES) {
    for (const { id, textKey } of LESSONS) {
      assert.ok(resources[locale].translation[textKey]?.includes('{{control}}'), `${locale}: the text of "${id}" holds {{control}}`);
    }
  }
});
