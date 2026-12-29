import assert from 'node:assert/strict';
import test from 'node:test';
import { LESSONS, nextLesson } from '../src/lessons.js';
import { LOCALES, resources } from '../src/locales.js';
import { createRoundState, stepRound } from '../src/rules.js';
import { TUNING } from '../src/tuning.js';
import { STEP_SECONDS } from './simulate.mjs';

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
  assert.deepEqual(doneBy({ allThrows: 1 }), ['hold'], 'a throw outside the walls counts here as well');
  assert.deepEqual(doneBy({ warmSeconds: 3 }), ['warm']);
  assert.deepEqual(doneBy({ digs: 3 }), ['dig']);
});

const REST = { x: 0, y: 0, isHeld: false, isPressed: false };
const HOLD = { ...REST, isHeld: true };
const stepsIn = (seconds) => Math.round(seconds / STEP_SECONDS);
const FULL_STEPS = stepsIn(TUNING.runUp.fullSeconds) + 1;
const SHOWN_STEPS = stepsIn(TUNING.lessons.redFacesSeconds);

// 走 count 步；两个玩家一局开始时离得很远，除非 places 另有安排
function run(round, inputs, count) {
  let current = round;
  for (let step = 0; step < count; step += 1) current = stepRound(current, inputs, STEP_SECONDS, TUNING).round;
  return current;
}

const lessonsOf = (round) => round.players.map((each) => nextLesson(new Set(), each)?.id);

// 玩家 firstIndex 先蓄力 leadSteps 步，然后两个人一起蓄力到两张脸都红
function bothRed(round, firstIndex, leadSteps) {
  const alone = [REST, REST];
  alone[firstIndex] = HOLD;
  return run(run(round, alone, leadSteps), [HOLD, HOLD], FULL_STEPS);
}

test('when both faces are red, the shorter holder reads "longer" before any clash and the longer holder does not', () => {
  for (const longer of [0, 1]) {
    const round = bothRed(createRoundState('duo', TUNING), longer, 12);
    const expected = ['longer', 'longer'];
    expected[longer] = 'hold';
    assert.deepEqual(lessonsOf(round), expected);
    assert.deepEqual(round.players.map(({ clashesLostInARow }) => clashesLostInARow), [0, 0]);
  }
});

test('two equal holds show "longer" to both', () => {
  assert.deepEqual(lessonsOf(bothRed(createRoundState('duo', TUNING), 0, 0)), ['longer', 'longer']);
});

test('the lesson of the red faces stays its seconds, also after the keys are let go, and comes once in a round', () => {
  const red = bothRed(createRoundState('duo', TUNING), 0, 12);
  // 从脸变红的那一步算起
  const shown = run(red, [REST, REST], SHOWN_STEPS - 3);
  assert.equal(lessonsOf(shown)[1], 'longer');
  const gone = run(shown, [REST, REST], 6);
  assert.equal(lessonsOf(gone)[1], 'hold');
  // 第二次两张脸都红：看过的玩家不再看到
  assert.equal(lessonsOf(bothRed(gone, 0, 12))[1], 'hold');
});

test('a lost clash brings "longer" back after the red faces showed it', () => {
  const { x, y } = TUNING.fire;
  const round = createRoundState('duo', TUNING);
  const spent = run(bothRed(round, 0, 12), [REST, REST], SHOWN_STEPS + 6);
  assert.equal(lessonsOf(spent)[1], 'hold');
  const faceToFace = {
    ...spent,
    players: spent.players.map((each, index) => ({
      ...each,
      x: x + (index === 0 ? -40 : 40),
      y,
      facing: { x: index === 0 ? 1 : -1, y: 0 },
      state: 'foot',
      runUpSeconds: TUNING.runUp.fullSeconds + (index === 0 ? 0.3 : 0),
    })),
  };
  const lost = run(faceToFace, [REST, REST], 12);
  assert.equal(lost.players[1].clashesLostInARow, 1);
  assert.equal(nextLesson(new Set(['dig']), lost.players[1])?.id, 'longer');
  // 赢的玩家没有这项教学
  assert.equal(lost.players[0].clashesLostInARow, 0);
  assert.equal(nextLesson(new Set(['dig']), lost.players[0])?.id, 'hold');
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
