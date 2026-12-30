import assert from 'node:assert/strict';
import test from 'node:test';
import { CHINA, DETUNE_SEMITONES, KINDS, planCatch, planFall, planPush, planPutBack, planRock, planSmash } from '../src/china.js';

const PRESSES = 1000;
const STRENGTHS = [1, 2, 3];
const LATEST_GRAIN_SECONDS = 0.3;
const LONGEST_FALL_SECONDS = 0.5;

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

function press(plan, kind, strength) {
  const random = fixedRandom(7);
  const plans = [];
  for (let index = 0; index < PRESSES; index += 1) plans.push(plan(kind, plans.at(-1)?.variation ?? null, strength, random));
  return plans;
}

const clinks = ({ grains }) => grains.filter(({ layer }) => layer === 'clink');

test('the six kinds have their own pitch and ring', () => {
  assert.deepEqual(KINDS.toSorted(), ['bowl', 'cup', 'jug', 'plate', 'teapot', 'vase']);
  assert.equal(new Set(KINDS.map((kind) => CHINA[kind].pitch)).size, KINDS.length);
  assert.equal(new Set(KINDS.map((kind) => CHINA[kind].ringSeconds)).size, KINDS.length);
});

for (const kind of KINDS) {
  for (const strength of STRENGTHS) {
    const plans = press(planPush, kind, strength);

    test(`push ${kind} ${strength}: R2 and R3, three variations or more, each often, never twice in a row`, () => {
      const counts = Map.groupBy(plans, ({ variation }) => variation);
      assert.ok(counts.size >= 3);
      for (const list of counts.values()) assert.ok(list.length >= PRESSES / 10);
      plans.slice(1).forEach((plan, index) => assert.notEqual(plan.variation, plans[index].variation));
    });

    test(`push ${kind} ${strength}: R4 and R5, neighbours differ by a semitone, all presses differ`, () => {
      plans.slice(1).forEach((plan, index) => {
        const before = clinks(plans[index]);
        assert.ok(Math.max(...clinks(plan).map(({ pitch }, grain) => Math.abs(pitch - before[grain].pitch))) >= 1);
      });
      assert.equal(new Set(plans.map((plan) => JSON.stringify(plan))).size, PRESSES);
    });

    test(`push ${kind} ${strength}: R6 to R9, clicks that quicken, start at once and end soon`, () => {
      for (const plan of plans) {
        const starts = clinks(plan).map(({ start }) => start);
        assert.equal(starts.length, strength + 1);
        assert.ok(plan.grains.some(({ layer }) => layer === 'scrape'));
        assert.equal(starts[0], 0);
        assert.equal(plan.grains[0].start, 0);
        assert.ok(starts.at(-1) <= LATEST_GRAIN_SECONDS);
        const gaps = starts.slice(1).map((start, index) => start - starts[index]);
        gaps.slice(1).forEach((gap, index) => assert.ok(gap < gaps[index]));
        for (const { pitch } of clinks(plan)) assert.ok(pitch >= CHINA[kind].pitch - DETUNE_SEMITONES);
      }
    });

    test(`smash ${kind} ${strength}: a crack, a knock and five to nine shards, every one different`, () => {
      const smashes = press(planSmash, kind, strength);
      assert.equal(new Set(smashes.map((plan) => JSON.stringify(plan.grains))).size, PRESSES);
      for (const { grains } of smashes) {
        const shards = grains.filter(({ layer }) => layer === 'shard');
        assert.ok(shards.length >= 5 && shards.length <= 9);
        assert.deepEqual(grains.slice(0, 2).map(({ layer }) => layer), ['crack', 'knock']);
        assert.equal(new Set(shards.map(({ pitch }) => pitch)).size, shards.length);
      }
    });
  }

  test(`${kind}: rock swings for about 0.6 s, fall is short, catch rises, putBack is two clicks and a note`, () => {
    const random = fixedRandom(3);
    const rock = planRock(kind, null, 2, random).grains;
    assert.ok(rock.at(-1).start + rock.at(-1).seconds >= 0.5 && rock.at(-1).start + rock.at(-1).seconds <= 0.7);
    for (const { seconds } of planFall(kind, null, 2, random).grains) assert.ok(seconds <= LONGEST_FALL_SECONDS);
    const [first, second] = planCatch(kind, null, 2, random).grains.filter(({ layer }) => layer === 'ring');
    assert.ok(second.start > first.start && second.pitch > first.pitch);
    assert.deepEqual(planPutBack(kind, null, 2, random).grains.map(({ layer }) => layer), ['clink', 'clink', 'ring']);
  });
}

test('every plan changes its variation from one call to the next', () => {
  for (const plan of [planPush, planRock, planFall, planSmash, planCatch, planPutBack]) {
    const plans = press(plan, 'teapot', 2);
    plans.slice(1).forEach((each, index) => assert.notEqual(each.variation, plans[index].variation));
  }
});
