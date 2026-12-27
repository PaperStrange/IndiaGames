// 规则表 "The rule in numbers" 的每一行都有一个 test
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { canSlap, createRoundState, distanceBetween, isTap, leaderOf, roundEndReason, roundResult, stepRound } from '../src/rules.js';
import { TUNING } from '../src/tuning.js';

const STEP = 1 / 60;
const REST = { x: 0, y: 0, act: false };
const PRESS = { ...REST, act: true };
const { slap, rock } = TUNING;

const stepsOf = (seconds) => Math.round(seconds * 60);
const isClose = (actual, expected, label) => assert.ok(Math.abs(actual - expected) < 1e-6, `${label}: ${actual}, expected ${expected}`);

// 前进 count 步，每一步使用同样的 inputs。返回 { round, happenings }
function run(round, count, inputs = [REST, REST]) {
  let current = round;
  const happenings = [];
  for (let index = 0; index < count; index += 1) {
    const step = stepRound(current, STEP, inputs, TUNING);
    current = step.round;
    happenings.push(...step.happenings);
  }
  return { round: current, happenings };
}

// 动作键已经有作用的一局。places 是两个玩家的位置，owner 是影子下面的玩家
function open(places, owner = 0) {
  const { round } = run(createRoundState('duo', () => 0, TUNING), stepsOf(TUNING.opening.safeSeconds));
  return { ...round, shadowOwner: owner, players: round.players.map((player, index) => ({ ...player, ...places[index] })) };
}

const near = [{ x: 600, y: 360 }, { x: 700, y: 360 }];
const far = [{ x: 300, y: 360 }, { x: 900, y: 360 }];
const idsOf = (happenings) => happenings.map(({ id }) => id);
const press = (round, ...indexes) => stepRound(round, STEP, [0, 1].map((index) => (indexes.includes(index) ? PRESS : REST)), TUNING);

// 前进到 rockIndex 号石头落下之前的那一步
const runToRock = (round, rockIndex = round.rockIndex) => run(round, stepsOf((rockIndex + 1) * rock.gapSeconds - round.elapsedSeconds) - 1).round;

test('Round: it ends at 72 s with the twelfth rock', () => {
  const start = createRoundState('duo', () => 0, TUNING);
  const { round, happenings } = run(start, 72 * 60 - 1);
  assert.equal(roundEndReason(round), null);
  assert.equal(happenings.filter(({ id }) => id === 'rock').length, 11);
  const last = stepRound(round, STEP, [REST, REST], TUNING);
  assert.equal(roundEndReason(last.round), 'timeUp');
  assert.ok(idsOf(last.happenings).includes('lastRock'));
  assert.equal(last.round.shadowOwner, null);
});

test('Start: the places, 14 eggs, and chance decides who has the first shadow', () => {
  const round = createRoundState('duo', () => 0.49, TUNING);
  assert.deepEqual(round.players.map(({ x, y, eggs }) => ({ x, y, eggs })), [{ x: 400, y: 360, eggs: 14 }, { x: 880, y: 360, eggs: 14 }]);
  assert.equal(round.shadowOwner, 0);
  assert.equal(createRoundState('duo', () => 0.5, TUNING).shadowOwner, 1);
  assert.throws(() => createRoundState('solo', () => 0, TUNING), /Unknown mode "solo"/);
});

test('Walking speed: 330 a second, 400 with the shadow, inside the field', () => {
  const walk = { x: 0, y: 1, act: false };
  const places = [{ x: 300, y: 170 }, { x: 900, y: 170 }];
  const { round } = run(open(places, 1), 60, [walk, walk]);
  isClose(round.players[0].y - 170, 330, 'without the shadow');
  isClose(round.players[1].y - 170, 400, 'with the shadow');
  const { players } = run(open(places), 180, [{ x: -1, y: 0, act: false }, { x: 1, y: 0, act: false }]).round;
  assert.deepEqual(players.map(({ x }) => x), [TUNING.field.left, TUNING.field.right]);
});

test('Slap: one press is one swing, 105 is included, and no aim is needed', () => {
  for (const place of [{ x: 705, y: 360 }, { x: 495, y: 360 }, { x: 600, y: 465 }, { x: 600, y: 255 }]) {
    const { round, happenings } = press(open([{ x: 600, y: 360 }, place], 1), 0);
    assert.deepEqual(idsOf(happenings), ['swing', 'shove']);
    assert.equal(round.players[0].slaps, 1);
  }
  assert.deepEqual(idsOf(press(open([{ x: 600, y: 360 }, { x: 705.1, y: 360 }]), 0).happenings), ['swing']);
});

test('Swing: the step of the press and the 12 steps after it, the first step in range hits', () => {
  // 玩家 2 走进够得着的范围：在第 after 步之后第一次进入
  const strikeAfter = (after) => {
    let { round, happenings } = press(open(far), 0);
    const ids = idsOf(happenings);
    for (let step = 1; step <= 14; step += 1) {
      if (step === after) round = { ...round, players: [round.players[0], { ...round.players[1], x: 400 }] };
      ({ round, happenings } = stepRound(round, STEP, [REST, REST], TUNING));
      ids.push(...idsOf(happenings));
    }
    return ids;
  };
  assert.deepEqual(strikeAfter(12), ['swing', 'pass']);
  assert.deepEqual(strikeAfter(13), ['swing', 'miss']);
  assert.deepEqual(strikeAfter(1), ['swing', 'pass']);
});

test('Swing: the figure walks on at its speed, and being hit or being under the rock ends it', () => {
  const right = { x: 1, y: 0, act: false };
  const started = press(open(far), 0).round;
  isClose(run(started, 6, [right, REST]).round.players[0].x - 300, 40, 'a swinging player walks at 400');

  // 玩家 1 摆动着尾巴被还手打中
  const shoved = press(open(near, 1), 0).round;
  const swinging = { ...shoved, players: [{ ...shoved.players[0], swingSecondsLeft: 0.1, x: 400 }, shoved.players[1]] };
  const answered = press(swinging, 1).round;
  assert.ok(answered.players[0].slideSecondsLeft > 0);
  assert.equal(answered.players[0].swingSecondsLeft, 0);

  const beforeRock = runToRock(open(far));
  const landed = press(beforeRock, 0);
  assert.equal(landed.round.players[0].swingSecondsLeft, 0);
  assert.deepEqual(idsOf(run(landed.round, 20).happenings), []);
});

test('A slap that hits: the other slides 135 in 0.3 s, steering rests, and one spot sends it to the right', () => {
  const { round } = press(open(near), 0);
  const up = { x: 0, y: -1, act: false };
  const slid = run(round, stepsOf(slap.slideSeconds), [REST, up]).round;
  isClose(slid.players[1].x - near[1].x, 135, 'the slide');
  assert.equal(slid.players[1].y, near[1].y);
  assert.ok(run(slid, 1, [REST, up]).round.players[1].y < near[1].y, 'steering is back after the slide');
  const { round: together } = press(open([near[0], near[0]]), 0);
  isClose(run(together, 18).round.players[1].x - near[0].x, 135, 'from one spot');
});

test('Answer: within 0.3 s it always hits, both slide, and it cannot be answered', () => {
  // 玩家 2 有影子，玩家 1 把他推开；还手把影子传给玩家 1
  const shoved = press(open(near, 1), 0).round;
  const { round, happenings } = press(run(shoved, 16).round, 1);
  assert.deepEqual(idsOf(happenings), ['answer', 'pass']);
  assert.ok(distanceBetween(...round.players) > slap.range, 'the answer hits beyond the range of a slap');
  assert.equal(round.shadowOwner, 0);
  assert.ok(round.players.every(({ slideSecondsLeft }) => slideSecondsLeft > 0), 'both slide');
  assert.deepEqual(idsOf(press(run(round, 5).round, 0).happenings), ['refused']);
  assert.ok(round.players[0].slideWay.x < 0, 'the answer pushes back along the line of the first slap');
  assert.deepEqual(idsOf(press(run(shoved, 17).round, 1).happenings), ['swing'], 'when the slide is over, a press is a slap of its own');

  // 刚刚得到影子的玩家还手之后，影子还在他身上
  const passed = press(open(near), 0).round;
  assert.equal(passed.shadowOwner, 1);
  const kept = press(run(passed, 3).round, 1);
  assert.deepEqual(idsOf(kept.happenings), ['answer']);
  assert.equal(kept.round.shadowOwner, 1);
});

test('Answer: a resting key gives none', () => {
  const both = open(near, 1);
  const resting = { ...both, players: [both.players[0], { ...both.players[1], restSecondsLeft: 0.3 }] };
  assert.deepEqual(idsOf(press(press(resting, 0).round, 1).happenings), ['refused']);
});

test('Slide at a wall: the part along the wall goes on', () => {
  const places = [{ x: 1140, y: 300 }, { x: 1200, y: 380 }];
  const slid = run(press(open(places), 0).round, 18).round.players[1];
  assert.equal(slid.x, TUNING.field.right);
  isClose(slid.y - 380, 135 * 0.8, 'the slide along the wall');
});

test('A hit during a slide or a slow walk counts, starts a new slide, and the shadow jumps', () => {
  for (const state of [{ slideSecondsLeft: 0.1, slideWay: { x: 0, y: 1 } }, { slowSecondsLeft: 0.4 }]) {
    const round = open(near);
    const { round: struck, happenings } = press({ ...round, players: [round.players[0], { ...round.players[1], ...state }] }, 0);
    assert.deepEqual(idsOf(happenings), ['swing', 'pass']);
    assert.equal(struck.shadowOwner, 1);
    assert.equal(struck.players[1].slideSecondsLeft, slap.slideSeconds);
  }
});

test('Passing on: a slap with the shadow passes it at once, a slap without it only shoves', () => {
  assert.equal(press(open(near, 0), 0).round.shadowOwner, 1);
  assert.equal(press(open(near, 1), 0).round.shadowOwner, 1);
});

test('A slap that misses: 40% of the speed for 0.5 s from the end of the swing, a new miss starts it again', () => {
  const right = { x: 1, y: 0, act: false };
  for (const [owner, speed] of [[0, 400], [1, 330]]) {
    const missed = run(press(open(far, owner), 0).round, 12).round;
    isClose(missed.players[0].slowSecondsLeft, 0.5, 'the slow walk');
    const slow = run(missed, 30, [right, REST]).round;
    isClose(slow.players[0].x - 300, speed * 0.4 * 0.5, `at ${speed}`);
    isClose(run(slow, 60, [right, REST]).round.players[0].x - slow.players[0].x, speed, 'the full speed is back');
  }
  const again = run(press(run(press(open(far), 0).round, 18).round, 0).round, 12);
  assert.ok(idsOf(again.happenings).includes('miss'));
  isClose(again.round.players[0].slowSecondsLeft, 0.5, 'after the second miss');
});

test('Key after a slap: it rests for 0.3 s from the press', () => {
  const pressed = press(open(far), 0).round;
  assert.deepEqual(idsOf(press(run(pressed, 16).round, 0).happenings), ['refused']);
  assert.deepEqual(idsOf(press(run(pressed, 17).round, 0).happenings), ['swing']);
});

test('Rocks: one lands every 6 s on the player with the shadow, and a slap in that step counts first', () => {
  const start = createRoundState('duo', () => 0, TUNING);
  let round = start;
  const times = [];
  while (roundEndReason(round) === null) {
    const step = stepRound(round, STEP, [REST, REST], TUNING);
    for (const { id } of step.happenings) if (['rock', 'lastRock'].includes(id)) times.push(Math.round(step.round.elapsedSeconds));
    round = step.round;
  }
  assert.deepEqual(times, Array.from({ length: 12 }, (unused, index) => (index + 1) * 6));

  const { round: slapped, happenings } = press(runToRock(open([{ x: 600, y: 360 }, { x: 704, y: 360 }])), 0);
  assert.deepEqual(idsOf(happenings).slice(0, 3), ['swing', 'pass', 'rock']);
  assert.equal(slapped.craters[0].x, 704);
});

test('Rocks: the warning comes once, 2 s before each rock', () => {
  const { round, happenings } = run(createRoundState('duo', () => 0, TUNING), 239);
  assert.deepEqual(idsOf(happenings), []);
  assert.deepEqual(idsOf(stepRound(round, STEP, [REST, REST], TUNING).happenings), ['warn']);
});

test('Under the rock: 1 egg for the player with the shadow, and for the other within 120', () => {
  const eggsAt = (distance) => run(runToRock(open([{ x: 600, y: 360 }, { x: 600 + distance, y: 360 }])), 1).round.players.map(({ eggs }) => eggs);
  assert.deepEqual(eggsAt(120), [13, 13]);
  assert.deepEqual(eggsAt(120.1), [13, 14]);
});

test('The twelfth rock takes 3 eggs from each one it hits', () => {
  for (const [distance, expected] of [[120, [11, 11]], [121, [11, 14]]]) {
    const round = open([{ x: 600, y: 360 }, { x: 600 + distance, y: 360 }]);
    const last = { ...round, rockIndex: 11, elapsedSeconds: 72 - STEP, secondsLeft: STEP };
    const landed = stepRound(last, STEP, [REST, REST], TUNING);
    assert.deepEqual(landed.round.players.map(({ eggs }) => eggs), expected);
    assert.equal(landed.round.craters[0].isLast, true);
  }
});

test('After the rock: swing, rest, slide and slow walk end for the one that was hit, the other keeps them', () => {
  const busy = { restSecondsLeft: 0.2, slowSecondsLeft: 0.4, slideSecondsLeft: 0.2, slideWay: { x: 0, y: 1 } };
  const before = runToRock(open(far));
  const { players } = run({ ...before, players: before.players.map((player) => ({ ...player, ...busy })) }, 1).round;
  assert.deepEqual([players[0].restSecondsLeft, players[0].slowSecondsLeft, players[0].slideSecondsLeft, players[0].swingSecondsLeft], [0, 0, 0, 0]);
  isClose(players[0].hatchedAtSeconds, 6, 'the next one hatches at the landing');
  assert.equal(players[1].hatchedAtSeconds, -Infinity);
  assert.ok(players[1].restSecondsLeft > 0 && players[1].slowSecondsLeft > 0 && players[1].slideSecondsLeft > 0);
});

test('Next shadow: it falls on the player who did not have the last one, also when both were hit', () => {
  for (const places of [far, near]) for (const owner of [0, 1]) assert.equal(run(runToRock(open(places, owner)), 1).round.shadowOwner, 1 - owner);
});

test('Two slaps in one step: both count, both slide, and the shadow changes sides once', () => {
  for (const owner of [0, 1]) {
    const { round, happenings } = press(open(near, owner), 0, 1);
    assert.equal(round.shadowOwner, 1 - owner);
    assert.ok(round.players.every(({ slideSecondsLeft }) => slideSecondsLeft === slap.slideSeconds));
    assert.deepEqual(idsOf(happenings).filter((id) => id !== 'swing').sort(), ['pass', 'shove']);
  }
});

test('Craters stay where the rocks landed until the end', () => {
  const { round } = run(createRoundState('duo', () => 0, TUNING), 72 * 60);
  assert.deepEqual(round.craters.map(({ x }) => x), Array.from({ length: 12 }, (unused, index) => (index % 2 === 0 ? 400 : 880)));
});

test('Winner: more eggs, equal eggs are a draw, and an egg count reaches 0 at the last rock alone', () => {
  const round = open(far);
  const withEggs = (...eggs) => ({ ...round, players: round.players.map((player, index) => ({ ...player, eggs: eggs[index] })) });
  assert.equal(leaderOf(withEggs(5, 4)), 0);
  assert.equal(leaderOf(withEggs(4, 5)), 1);
  assert.equal(roundResult(withEggs(4, 4), 'timeUp').leader, null);
  const together = open([near[0], near[0]]);
  const end = run(together, 72 * 60 - stepsOf(together.elapsedSeconds) - 1).round;
  assert.deepEqual(end.players.map(({ eggs }) => eggs), [3, 3]);
  assert.deepEqual(run(end, 1).round.players.map(({ eggs }) => eggs), [0, 0]);
});

test('Opening: the key has no effect yet, and the press is answered', () => {
  const start = createRoundState('duo', () => 0, TUNING);
  assert.equal(canSlap(start, 0), false);
  assert.deepEqual(idsOf(press(start, 0, 1).happenings), ['refused', 'refused']);
  assert.equal(canSlap(open(far), 0), true);
});

test('Lessons: only the own walk counts, and an escape needs it', () => {
  const right = { x: 1, y: 0, act: false };
  const walked = run(runToRock(open(far)), 1, [REST, right]).round;
  assert.equal(walked.players[1].escapes, 0);
  const moving = run(run(open(far), 60, [REST, right]).round, 300).round;
  assert.equal(moving.players[1].escapes, 1);
  assert.equal(run(press(open(near), 0).round, 18).round.players[1].walkedDistance, 0);
});

test('a tap is short and stays in place', () => {
  assert.equal(isTap(250, 24, TUNING), true);
  assert.equal(isTap(251, 0, TUNING), false);
  assert.equal(isTap(100, 25, TUNING), false);
});
