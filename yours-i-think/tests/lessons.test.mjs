import assert from 'node:assert/strict';
import test from 'node:test';
import { learnedLessons, LESSONS, nextLesson } from '../src/lessons.js';
import { LOCALES, resources } from '../src/locales.js';
import { createRoundState } from '../src/rules.js';
import { TUNING } from '../src/tuning.js';

const ids = LESSONS.map(({ id }) => id);
// 每种语言里表示靠近与影子的词
const CLOSE_WORDS = { en: /close/, ja: /近づ/, 'zh-Hans': /靠近/ };
const SHADOW_WORDS = { en: /shadow/i, ja: /影/, 'zh-Hans': /影子/ };

test('a player who stands still meets the slap lesson after a few seconds', () => {
  const [still] = createRoundState('duo', () => 0, TUNING).players;
  const { walkDistance, runSeconds } = TUNING.lesson;
  assert.ok(runSeconds < TUNING.rock.gapSeconds, 'the slap lesson shows before the first rock lands');
  assert.deepEqual(learnedLessons(still, runSeconds - 0.1, TUNING), []);
  assert.deepEqual(learnedLessons(still, runSeconds, TUNING), ['run']);
  assert.deepEqual(learnedLessons({ ...still, walkedDistance: walkDistance }, 1, TUNING), ['run']);
  assert.deepEqual(learnedLessons({ ...still, passes: 1, escapes: 1 }, 1, TUNING), ['slap', 'away']);
});

test('the slap lesson and the tagline name the closeness and the shadow in every language', () => {
  for (const locale of LOCALES) {
    for (const key of ['lessonSlap', 'tagline']) {
      const text = resources[locale].translation[key];
      assert.match(text, CLOSE_WORDS[locale], `${locale}: ${key}`);
      assert.match(text, SHADOW_WORDS[locale], `${locale}: ${key}`);
    }
  }
});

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
    for (const { id, textKey } of LESSONS) {
      assert.ok(resources[locale].translation[textKey]?.includes('{{control}}'), `${locale}: the text of "${id}" holds {{control}}`);
    }
  }
});
