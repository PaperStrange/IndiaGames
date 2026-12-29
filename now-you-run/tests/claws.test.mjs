import assert from 'node:assert/strict';
import test from 'node:test';
import { CLAWS, CLICK_DETUNE_SEMITONES, planPounce } from '../src/claws.js';
import { ANIMALS } from '../src/rules.js';
import { SECOND_VERSIONS, tuneRound, TUNING } from '../src/tuning.js';

const PRESSES = 1000;
const SEMITONE = 1;
const LONGEST_RUN_SECONDS = 0.3;
const SHORTEST_COOLDOWN_SECONDS = Math.min(...Object.keys(SECOND_VERSIONS).map((id) => tuneRound('plain', id).pounce.cooldownSeconds), TUNING.pounce.cooldownSeconds);
const CLAW_COUNTS = { mouse: 5, cat: 3, elephant: 2 };
const LOWEST_PITCHES = { mouse: 100, cat: 88, elephant: 64 };

// 固定的一列随机数（mulberry32），所以每一次测试都相同
function fixedRandom(seed) {
  let state = seed;
  return () => {
    state = (state + 0x6d2b79f5) | 0;
    let value = Math.imul(state ^ (state >>> 15), 1 | state);
    value = (value + Math.imul(value ^ (value >>> 7), 61 | value)) ^ value;
    return ((value ^ (value >>> 14)) >>> 0) / 4294967296;
  };
}

function press(animal, count = PRESSES) {
  const random = fixedRandom(7);
  const plans = [];
  for (let index = 0; index < count; index += 1) plans.push(planPounce(animal, plans.at(-1)?.variation ?? null, random));
  return plans;
}

const claws = ({ grains }) => grains.filter(({ layer }) => layer === 'claw');

test('every animal of the rules has a plan', () => {
  assert.deepEqual(Object.keys(CLAWS).toSorted(), ANIMALS.toSorted());
});

for (const animal of ANIMALS) {
  const plans = press(animal);

  test(`${animal}: at least four variations, each in at least 10% of the presses, and never twice in a row`, () => {
    const counts = Map.groupBy(plans, ({ variation }) => variation);
    assert.ok(counts.size >= 4, `${counts.size} variations`);
    for (const [variation, list] of counts) assert.ok(list.length >= PRESSES / 10, `${variation} comes ${list.length} times`);
    plans.slice(1).forEach((plan, index) => assert.notEqual(plan.variation, plans[index].variation));
  });

  test(`${animal}: neighbouring presses differ by a semitone or more, and no two presses are equal`, () => {
    plans.slice(1).forEach((plan, index) => {
      const before = claws(plans[index]);
      const differences = claws(plan).map(({ pitch }, grain) => Math.abs(pitch - before[grain].pitch));
      assert.ok(Math.max(...differences) >= SEMITONE, `press ${index + 2} differs by ${Math.max(...differences)} semitones`);
    });
    assert.equal(new Set(plans.map((plan) => JSON.stringify(plan))).size, PRESSES);
  });

  test(`${animal}: ${CLAW_COUNTS[animal]} claws with a tick each, the first on the press and the last before the next press counts`, () => {
    const [shortestGap, longestGap] = CLAWS[animal].gapSeconds;
    for (const plan of plans) {
      const starts = claws(plan).map(({ start }) => start);
      assert.equal(starts.length, CLAW_COUNTS[animal]);
      assert.deepEqual(plan.grains.filter(({ layer }) => layer === 'tick').map(({ start }) => start), starts);
      assert.deepEqual(plan.grains.filter(({ layer }) => layer === 'knock').map(({ start }) => start), animal === 'elephant' ? starts : []);
      assert.equal(starts[0], 0);
      starts.slice(1).forEach((start, index) => {
        const gap = start - starts[index];
        assert.ok(gap >= shortestGap - 1e-9 && gap <= longestGap + 1e-9, `a gap of ${gap} s`);
      });
      assert.ok(starts.at(-1) <= LONGEST_RUN_SECONDS && starts.at(-1) < SHORTEST_COOLDOWN_SECONDS);
      for (const { pitch } of claws(plan)) assert.ok(pitch >= LOWEST_PITCHES[animal] - CLICK_DETUNE_SEMITONES);
    }
  });

  test(`${animal}: each pitch moves by up to ${CLICK_DETUNE_SEMITONES} semitone from its run`, () => {
    for (const plan of plans) {
      const run = CLAWS[animal].runs[Number(plan.variation.split('-')[1]) - 1];
      claws(plan).forEach(({ pitch }, index) => assert.ok(Math.abs(pitch - run[index]) <= CLICK_DETUNE_SEMITONES));
    }
  });
}
