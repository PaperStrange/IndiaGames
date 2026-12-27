import assert from 'node:assert/strict';
import test from 'node:test';
import { LESSONS, lessonNow } from '../src/lessons.js';
import { LOCALES, resources } from '../src/locales.js';
import { advanceRound, createRoundState, gainAt } from '../src/rules.js';
import { STEPS_PER_SECOND } from '../src/steps.js';
import { TUNING } from '../src/tuning.js';

// 一局刚刚开始的样子，玩家 1 换上 changes
function roundWith(changes) {
  const round = createRoundState('duo', TUNING);
  return { ...round, players: round.players.with(0, { ...round.players[0], ...changes }) };
}

// 玩家 1 在第三行，那里的边界在 x 560；他向右撕洞能够赢得很多格子
const goodPlace = { x: 540, y: 280, faceX: 1, faceY: 0 };

// 玩家 index 从自己的起点那一列、高度 y 朝对方的草坪直走，直到教学请他按下，然后停下 pauseSteps 步，再按一次动作键。
// 返回请他按下的那一行连续显示了几步，以及这个洞闭合时他赢得的格子；这一行从来没有出现时返回 null
function walkUntilAsked(index, y, pauseSteps) {
  const rest = { x: 0, y: 0, press: false };
  const steer = { ...rest, x: index === 0 ? 1 : -1 };
  let round = createRoundState('duo', TUNING);
  round = { ...round, players: round.players.with(index, { ...round.players[index], y }) };
  const advance = (order) => {
    const { round: next, happenings } = advanceRound(round, [rest, rest].with(index, order), TUNING);
    round = next;
    return happenings;
  };
  const isAsked = () => lessonNow(round, index).id === 'rip';
  const stepsToTheFarEdge = STEPS_PER_SECOND * 3;
  for (let step = 0; step < stepsToTheFarEdge && !isAsked(); step += 1) advance(steer);
  if (!isAsked()) return null;
  let askedSteps = 0;
  while (askedSteps < pauseSteps && isAsked()) {
    advance(rest);
    askedSteps += 1;
  }
  const happenings = advance({ ...rest, press: true });
  while (round.holes.length > 0) happenings.push(...advance(rest));
  const won = happenings.find(({ id, player }) => id === 'grow' && player === index);
  return { askedSteps, wonCells: won?.changedCells.length ?? 0 };
}

test('a player who walks straight ahead is asked for a press, has 0.8 seconds for it after a stop, and wins cells', () => {
  const pauseSteps = Math.ceil(STEPS_PER_SECOND * 0.8);
  const heights = Array.from({ length: 10 }, (unused, row) => 200 + row * 40);
  for (const pause of [0, pauseSteps]) {
    const walks = [0, 1].flatMap((index) => heights.map((y) => walkUntilAsked(index, y, pause)));
    const asked = walks.filter((walk) => walk !== null);
    assert.ok(asked.length >= 18, `the request appears in ${asked.length} of ${walks.length} walks`);
    for (const { askedSteps, wonCells } of asked) {
      assert.equal(askedSteps, pause);
      assert.ok(wonCells >= TUNING.lesson.smallestGain, `the press wins ${wonCells} cells`);
    }
  }
});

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
