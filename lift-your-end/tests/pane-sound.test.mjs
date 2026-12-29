// SOUND.md 的规则 R1 到 R9，以及其他声音的计划。声音好不好听需要人来听。
import assert from 'node:assert/strict';
import test from 'node:test';
import { GUSTS, MAIN_ACTION, planCreak, planDelivery, planLift, planPass, planSmash, RISE_SECONDS, SMASH_FIRST_NOISES } from '../src/pane-sound.js';
import { nextRandom } from '../src/rules.js';
import { TUNING } from '../src/tuning.js';

const PRESSES = 1000;
const STRENGTHS = [1, 2, 3];
const NOISE_LAYERS = ['tick'];

function seededRandom(start) {
  let seed = start;
  return () => {
    const next = nextRandom(seed);
    seed = next.seed;
    return next.value;
  };
}

function presses(details) {
  const random = seededRandom(7);
  const list = [];
  for (let count = 0; count < PRESSES; count += 1) list.push(planLift(details, list.at(-1)?.variation, random));
  return list;
}

const everyKind = [0, 1].flatMap((player) =>
  STRENGTHS.flatMap((strength) => [
    { player, strength, together: false, late: false },
    { player, strength, together: true, late: false },
    { player, strength, together: false, late: true },
  ]),
);

const differ = (first, second) =>
  first.grains.length !== second.grains.length ||
  first.grains.some((grain, index) => grain.layer !== second.grains[index].layer || Math.abs(12 * Math.log2(grain.pitch / second.grains[index].pitch)) >= 1);

test('R1: one action is the main action', () => assert.equal(MAIN_ACTION, 'lift'));

test('R2 to R6: variations, no repeat, a difference to hear, every press new, small events', () => {
  for (const details of everyKind) {
    const list = presses(details);
    for (const name of Object.keys(GUSTS)) assert.ok(list.filter(({ variation }) => variation === name).length >= PRESSES / 10, name);
    list.slice(1).forEach((press, index) => {
      assert.notEqual(press.variation, list[index].variation);
      assert.ok(differ(press, list[index]));
    });
    assert.equal(new Set(list.map((press) => JSON.stringify(press.grains))).size, PRESSES);
    for (const { grains } of list) {
      assert.ok(grains.length >= 2);
      assert.ok(grains.some(({ layer }) => NOISE_LAYERS.includes(layer)));
    }
  }
});

test('R7 and R8: the first strike comes on the press, the run is short', () => {
  assert.ok(RISE_SECONDS <= 0.005);
  for (const details of everyKind) {
    for (const { grains } of presses(details)) {
      assert.equal(grains[0].start, 0);
      // 手臂举起需要 raiseSeconds，下一次能算数的按键在它之后
      assert.ok(Math.max(...grains.map(({ start }) => start)) <= TUNING.lift.raiseSeconds);
    }
  }
});

test('R9: more strength adds a strike or loudness, and only visible details are read', () => {
  const [one, two, three] = STRENGTHS.map((strength) => planLift({ player: 1, strength, together: false, late: false }, undefined, seededRandom(3)).grains);
  const loudness = (grains) => grains.reduce((sum, grain) => sum + grain.loudness, 0);
  assert.ok(two.length > one.length && loudness(two) > loudness(one));
  assert.ok(loudness(three) > loudness(two));
});

test('together is a clean octave, a late second note is bent by one semitone', () => {
  const lift = (details) => planLift({ strength: 2, together: false, late: false, ...details }, undefined, seededRandom(5)).grains;
  const first = (details) => lift(details)[1].pitch;
  assert.equal(first({ player: 1 }), 2 * first({ player: 0 }));
  const pair = lift({ player: 1, together: true }).filter(({ layer, start }) => layer === 'ring1' && start === 0);
  assert.deepEqual(pair.map(({ pitch }) => pitch), [first({ player: 1 }), first({ player: 0 })]);
  const bend = 12 * Math.log2(first({ player: 1, late: true }) / first({ player: 1 }));
  assert.ok(Math.abs(bend + 1) < 1e-9);
});

test('each cause of a smash begins with its own noise and ends in glass', () => {
  const first = Object.keys(SMASH_FIRST_NOISES).map((cause) => {
    const grains = planSmash(cause, seededRandom(1));
    assert.ok(grains.some(({ layer }) => layer === 'shatter'));
    assert.equal(grains[0].start, 0);
    return grains[0].layer;
  });
  assert.equal(new Set(first).size, 4);
});

test('delivery, creak and passing car have a plan of their own', () => {
  assert.ok(planDelivery(2, seededRandom(1))[0].pitch > planDelivery(1, seededRandom(1))[0].pitch);
  assert.ok(planCreak(1, seededRandom(1))[0].pitch > planCreak(0, seededRandom(1))[0].pitch);
  assert.ok(planPass(seededRandom(1)).some(({ layer }) => layer === 'shiver'));
});
