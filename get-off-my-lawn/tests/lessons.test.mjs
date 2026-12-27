import assert from 'node:assert/strict';
import test from 'node:test';
import { LESSONS, lessonNow } from '../src/lessons.js';
import { LOCALES, resources } from '../src/locales.js';
import { createRoundState, gainAt } from '../src/rules.js';
import { TUNING } from '../src/tuning.js';

// 一局刚刚开始的样子，玩家 1 换上 changes
function roundWith(changes) {
  const round = createRoundState('duo', TUNING);
  return { ...round, players: round.players.with(0, { ...round.players[0], ...changes }) };
}

// 玩家 1 在第三行，那里的边界在 x 560；他向右撕洞能够赢得很多格子
const goodPlace = { x: 540, y: 280, faceX: 1, faceY: 0 };

test('every round starts with the lesson about the border for both players', () => {
  const round = createRoundState('duo', TUNING);
  for (const index of [0, 1]) assert.equal(lessonNow(round, index).id, 'border');
});

test('the lesson asks for a press while a press wins enough cells, and at no other moment', () => {
  const good = roundWith(goodPlace);
  assert.ok(gainAt(good, 0, TUNING) >= TUNING.lesson.smallestGain);
  assert.equal(lessonNow(good, 0).id, 'rip');
  assert.equal(lessonNow(roundWith({ ...goodPlace, readyAtStep: 1 }), 0).id, 'border', 'the key rests');
  assert.equal(lessonNow(roundWith({ ...goodPlace, x: 200 }), 0).id, 'border', 'a hole in the own lawn');
  assert.equal(lessonNow(roundWith({ ...goodPlace, x: 1000 }), 0).id, 'border', 'the edge belongs to the other one');
});

test('the lessons of a player end with a good hole of that player alone', () => {
  const learned = roundWith({ ...goodPlace, goodRips: 1 });
  assert.equal(lessonNow(learned, 0), null);
  assert.equal(lessonNow(learned, 1).id, 'border');
});

test('every lesson names the control of the player in every language', () => {
  for (const locale of LOCALES) {
    for (const { id, textKey } of LESSONS) {
      assert.ok(resources[locale].translation[textKey]?.includes('{{control}}'), `${locale}: the text of "${id}" holds {{control}}`);
    }
  }
});
