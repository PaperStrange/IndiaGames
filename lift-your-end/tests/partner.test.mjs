import assert from 'node:assert/strict';
import { test } from 'node:test';
import { createPartner, createPracticePartner } from '../src/partner.js';
import { createRoundState, NO_INPUT, step } from '../src/rules.js';
import { playMany } from '../model/play.js';

const STEP_SECONDS = 1 / 60;
const FORWARD = { ...NO_INPUT, x: 1 };
const LIFT = { ...NO_INPUT, lift: true };

// 玩家 1 一直按着 input，返回经过 seconds 秒的全部 { round, decision }
function playWith(input, seconds) {
  const partner = createPartner({ roundName: 'plainStreet', seed: 5 });
  let round = createRoundState('plainStreet', 5);
  const moments = [];
  for (let count = 0; count < seconds / STEP_SECONDS; count += 1) {
    const decision = partner(round);
    moments.push({ round, decision });
    round = step(round, [input, decision], STEP_SECONDS).round;
  }
  return moments;
}

test('the partner waits at the kerb until the person walks forward', () => {
  assert.ok(playWith(NO_INPUT, 5).every(({ decision }) => decision.x <= 0));
  assert.ok(playWith(FORWARD, 3).some(({ decision }) => decision.x > 0));
});

test('the partner lifts with the person, after the time a person needs to see it', () => {
  const lifts = playWith(LIFT, 1).map(({ decision }) => decision.lift);
  assert.equal(lifts[0], false);
  assert.ok(lifts.some((lift) => lift));
});

test('on the title the partner repeats the keys of the person', () => {
  const partner = createPracticePartner();
  const heard = Array.from({ length: 40 }, (unused, count) => partner(count === 0 ? FORWARD : NO_INPUT));
  assert.equal(heard.filter((input) => input === FORWARD).length, 1);
  assert.notEqual(heard[0], FORWARD);
});

test('a person who leads wins most rounds of each street with the partner', () => {
  for (const roundName of ['plainStreet', 'rushHour', 'truckStreet']) {
    const { wins } = playMany({ roundName, plan: 'withPartner', people: 'practised', rounds: 40, seed: 1 });
    assert.ok(wins >= 24, `${roundName}: ${wins} of 40`);
  }
});
