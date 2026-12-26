// DESIGN.md 里 "Rule" 表的每一行，数值直接写在这里，与 src/tuning.js 对照。
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { createRandom } from '../src/bots.js';
import { advanceRound, canPull, createRoundState, gearOf, isInWater, isTap, roundEndReason, roundResult, STEP_SECONDS } from '../src/rules.js';
import { TUNING } from '../src/tuning.js';

const IDLE = { steer: 0, pressed: false };
const PRESS = { steer: 0, pressed: true };
const LEFT = { steer: -1, pressed: false };
const RIGHT = { steer: 1, pressed: false };
const stepsOf = (seconds) => Math.round(seconds / STEP_SECONDS);
const near = (actual, expected, label) => assert.ok(Math.abs(actual - expected) < 1e-6, `${label}: ${actual}, expected ${expected}`);
const idsOf = (happenings) => happenings.map(({ id, player }) => `${id} ${player}`);

// 一个已经过了开场的 round。cars[index] 与 changes 里的内容替换开始时的内容；鸭子放在两辆车都碰不到的地方
function roundWith(cars = [{}, {}], changes = {}) {
  const round = createRoundState('duo', createRandom(1), TUNING);
  return {
    ...round,
    openingSecondsLeft: 0,
    duck: { x: 0, y: 238, waitSecondsLeft: 0 },
    ...changes,
    players: round.players.map((player, index) => ({ ...player, ...cars[index] })),
  };
}

const step = (round, inputs = [IDLE, IDLE], random = createRandom(5)) => advanceRound(round, inputs, random, TUNING);

// 重复同样的操作 count 步，返回最后的 round 与途中发生的全部事情
function run(round, count, inputs = [IDLE, IDLE]) {
  const random = createRandom(5);
  const happenings = [];
  let current = round;
  for (let index = 0; index < count; index += 1) {
    const result = advanceRound(current, inputs, random, TUNING);
    current = result.round;
    happenings.push(...result.happenings);
  }
  return { round: current, happenings };
}

test('start: 130 to each side, noses up and down, the left car forward and the right car in reverse, 3 ducks each', () => {
  const round = createRoundState('duo', createRandom(1), TUNING);
  assert.deepEqual(round.players.map(({ x, y, heading, ducks, points }) => ({ x, y, heading, ducks, points })), [
    { x: -130, y: 0, heading: -Math.PI / 2, ducks: 3, points: 0 },
    { x: 130, y: 0, heading: Math.PI / 2, ducks: 3, points: 0 },
  ]);
  assert.deepEqual([gearOf(round, 0), gearOf(round, 1)], [1, -1]);
  assert.throws(() => createRoundState('solo', createRandom(1), TUNING), /Unknown mode/);
});

test('round: 75 s, and the clock alone ends it', () => {
  const { round } = run(createRoundState('duo', createRandom(1), TUNING), stepsOf(75) - 1);
  assert.equal(roundEndReason(round), null);
  assert.equal(roundEndReason(step(round).round), 'timeUp');
});

test('round: a splash in the last step counts, and a car still inside gives nothing', () => {
  const last = { secondsLeft: STEP_SECONDS };
  const leaving = step(roundWith([{ x: 278, heading: 0 }, { x: -100 }], last)).round;
  assert.equal(leaving.secondsLeft, 0);
  assert.equal(leaving.players[1].points, 1);
  const inside = step(roundWith([{ x: 270, heading: 0 }, { x: -100 }], last)).round;
  assert.deepEqual(inside.players.map(({ points }) => points), [0, 0]);
});

test('cars: 260 a second along the nose, or away from it in reverse, without any key', () => {
  const { players } = step(roundWith([{ x: -100, heading: 0 }, { x: 100, heading: 0 }])).round;
  near(players[0].x, -100 + 260 / 60, 'forward');
  near(players[1].x, 100 - 260 / 60, 'reverse');
});

test('cars: left turns the nose to the left of the driver at 3.6 radians a second, in reverse as well', () => {
  const round = roundWith([{ x: -100, heading: 0 }, { x: 100, heading: 0 }]);
  for (const [input, turn] of [[LEFT, -3.6 / 60], [RIGHT, 3.6 / 60]]) {
    const { players } = step(round, [input, input]).round;
    for (const { heading } of players) near(heading, turn, 'the turn of one step');
  }
  // y 向下，所以朝右的车头向左转之后朝向画面的上方；倒着开的车同时向画面的下方移动
  const { players } = run(round, 10, [LEFT, LEFT]).round;
  assert.ok(Math.sin(players[0].heading) < 0 && players[0].y < 0, 'forward: nose and car go up');
  assert.ok(Math.sin(players[1].heading) < 0 && players[1].y > 0, 'reverse: the nose goes up and the car goes down');
});

test('the lever: a press of either key exchanges both gears at once', () => {
  for (const inputs of [[PRESS, IDLE], [IDLE, PRESS]]) {
    const { round, happenings } = step(roundWith([{ x: -100, heading: 0 }, { x: 100, heading: 0 }]), inputs);
    assert.deepEqual([gearOf(round, 0), gearOf(round, 1)], [-1, 1]);
    near(round.players[0].x, -100 - 260 / 60, 'the car moves in its new gear in the same step');
    assert.deepEqual(idsOf(happenings), [`pull ${inputs.indexOf(PRESS)}`]);
  }
});

test('the lever: exactly one car is in reverse at every moment, also while cars are in the water', () => {
  const random = createRandom(3);
  let round = createRoundState('duo', random, TUNING);
  let waterSteps = 0;
  let pullsFromWater = 0;
  while (roundEndReason(round) === null) {
    const inputs = [0, 1].map(() => ({ steer: Math.floor(random() * 3) - 1, pressed: random() < 0.05 }));
    const before = round;
    const result = advanceRound(round, inputs, random, TUNING);
    round = result.round;
    assert.equal(gearOf(round, 0) + gearOf(round, 1), 0);
    const pulls = result.happenings.filter(({ id }) => id === 'pull');
    assert.equal(round.reverseIndex !== before.reverseIndex, pulls.length === 1);
    if (round.players.some(isInWater)) waterSteps += 1;
    pullsFromWater += pulls.filter(({ player }) => isInWater(before.players[player])).length;
  }
  assert.ok(waterSteps > 0 && pullsFromWater > 0, `${waterSteps} steps with a car in the water, ${pullsFromWater} pulls from it`);
});

test('the lever: a pull changes the gear in which a car in the water comes back', () => {
  const pulled = step(roundWith([{ x: 281, waterSecondsLeft: 1 }, { x: -100, ducks: 2 }]), [IDLE, PRESS]).round;
  assert.equal(gearOf(pulled, 0), -1);
  const { round } = run(pulled, stepsOf(1) - 1);
  assert.equal(isInWater(round.players[0]), false);
  assert.equal(gearOf(round, 0), -1);
});

test('rest: the key of the puller rests 0.5 s, a press in it is lost, and the other key can pull back', () => {
  const pulled = step(roundWith(), [PRESS, IDLE]).round;
  assert.equal(canPull(pulled, 0), false);
  assert.equal(canPull(pulled, 1), true);

  const lost = step(pulled, [PRESS, IDLE]);
  assert.deepEqual(idsOf(lost.happenings), ['refused 0']);
  assert.equal(lost.round.reverseIndex, 0);
  assert.equal(lost.round.players[0].ducks, 2);

  assert.equal(step(pulled, [IDLE, PRESS]).round.reverseIndex, 1, 'the pull is pulled back');

  const almost = run(pulled, stepsOf(0.5) - 2).round;
  assert.equal(canPull(almost, 0), false);
  assert.equal(canPull(step(almost).round, 0), true, 'the lost press starts nothing later, and the key wakes after 0.5 s');
});

test('price: a pull costs one duck and counts, from the water too', () => {
  for (const place of [{}, { x: 281, waterSecondsLeft: 1 }]) {
    const [player] = step(roundWith([place, {}]), [PRESS, IDLE]).round.players;
    assert.equal(player.ducks, 2);
    assert.equal(player.pulls, 1);
  }
});

test('price: with no duck the car quacks, and gears, ducks and pulls stay', () => {
  for (const place of [{}, { x: 281, waterSecondsLeft: 1 }]) {
    const { round, happenings } = step(roundWith([{ ...place, ducks: 0 }, {}]), [PRESS, IDLE]);
    assert.deepEqual(idsOf(happenings), ['quack 0']);
    assert.equal(round.reverseIndex, 1);
    assert.equal(round.glow.secondsLeft, 0);
    assert.deepEqual([round.players[0].ducks, round.players[0].pulls], [0, 0]);
  }
});

test('price: in one step a press without a duck leaves the pull of the other player alone', () => {
  const { round, happenings } = step(roundWith([{ ducks: 0 }, {}]), [PRESS, PRESS]);
  assert.deepEqual(idsOf(happenings), ['quack 0', 'pull 1']);
  assert.equal(round.reverseIndex, 0);
  assert.deepEqual(round.players.map(({ ducks }) => ducks), [0, 2]);
});

test('duck: it lies between 55% and 85% of the radius', () => {
  const random = createRandom(9);
  const distances = Array.from({ length: 500 }, () => {
    const { x, y } = createRoundState('duo', random, TUNING).duck;
    return Math.hypot(x, y) / 280;
  });
  assert.ok(Math.min(...distances) >= 0.55 && Math.max(...distances) <= 0.85);
  assert.ok(Math.min(...distances) < 0.56 && Math.max(...distances) > 0.84, 'the whole width is used');
});

test('duck: the first can be taken at once, within 44, also with a full roof', () => {
  const far = 44 + 260 / 60 + 0.01;
  const missed = step(roundWith([{ x: 100 - far, y: 0, heading: 0, ducks: 1 }, {}], { duck: { x: 100, y: 0, waitSecondsLeft: 0 } })).round;
  assert.equal(missed.players[0].ducks, 1);
  for (const [ducks, after] of [[1, 2], [3, 3]]) {
    const { round, happenings } = step(roundWith([{ x: 100 - far + 0.02, y: 0, heading: 0, ducks }, { x: -100 }], { duck: { x: 100, y: 0, waitSecondsLeft: 0 } }));
    assert.deepEqual(happenings, [{ id: 'duck', player: 0, x: 100, y: 0 }]);
    assert.equal(round.players[0].ducks, after);
    assert.equal(round.players[0].ducksTaken, 1);
    assert.notDeepEqual([round.duck.x, round.duck.y], [100, 0], 'the next one shows at once at a new place');
  }
});

test('duck: the next one can be taken after 1.5 s, also by a car above it', () => {
  // random 总是返回 0：下一只鸭子出现在 (154, 0)
  const zero = () => 0;
  let { round } = advanceRound(roundWith([{ x: 100, y: 0, heading: 0, ducks: 0 }, { x: -100 }], { duck: { x: 100, y: 0, waitSecondsLeft: 0 } }), [IDLE, IDLE], zero, TUNING);
  near(round.duck.x, 154, 'the place of the next duck');
  let steps = 0;
  const parked = { x: 150, y: 0, heading: 0 };
  while (round.players[0].ducks < 2) {
    round = { ...round, players: [{ ...round.players[0], ...parked }, round.players[1]] };
    round = advanceRound(round, [IDLE, IDLE], zero, TUNING).round;
    steps += 1;
  }
  assert.equal(steps, stepsOf(1.5));
});

test('duck: it counts in the step in which the car leaves the circle', () => {
  const { round, happenings } = step(roundWith([{ x: 277, y: 0, heading: 0, ducks: 0 }, { x: -100 }], { duck: { x: 238, y: 0, waitSecondsLeft: 0 } }));
  assert.deepEqual(idsOf(happenings), ['duck 0', 'splash 0']);
  assert.equal(round.players[0].ducks, 1);
  assert.equal(round.players[1].points, 1);
});

test('duck: a car in the water takes none, and of two cars the nearer one takes it', () => {
  const duck = { x: 238, y: 0, waitSecondsLeft: 0 };
  assert.deepEqual(step(roundWith([{ x: 281, ducks: 0, waterSecondsLeft: 1 }, { x: -100 }], { duck })).happenings, []);
  const { happenings } = step(roundWith([{ x: 200, y: 0, heading: 0 }, { x: 238, y: 30, heading: Math.PI / 2 }], { duck }));
  assert.deepEqual(idsOf(happenings), ['duck 1']);
});

test('glow: 1.5 s after every pull with the puller, and a further pull starts it again', () => {
  const pulled = step(roundWith(), [PRESS, IDLE]).round;
  assert.deepEqual(pulled.glow.players, [0]);
  const later = run(pulled, stepsOf(1)).round;
  assert.ok(later.glow.secondsLeft > 0.4 && later.glow.secondsLeft < 0.5);
  const again = step(later, [IDLE, PRESS]).round;
  assert.deepEqual(again.glow.players, [1]);
  assert.ok(run(again, stepsOf(1.5) - 2).round.glow.secondsLeft > 0);
  assert.equal(run(again, stepsOf(1.5) - 1).round.glow.secondsLeft, 0);
});

test('splash: 1 point for the other player, without any pull and whoever pulled', () => {
  const cars = [{ x: 278, y: 0, heading: 0 }, { x: -100 }];
  for (const glow of [{ players: [], secondsLeft: 0 }, { players: [0], secondsLeft: 1 }, { players: [1], secondsLeft: 1 }]) {
    const { round, happenings } = step(roundWith(cars, { glow }));
    assert.deepEqual(idsOf(happenings), ['splash 0']);
    assert.deepEqual(round.players.map(({ points }) => points), [0, 1]);
  }
});

test('after a splash: 1.2 s in the water, one point only, then the middle with a random nose', () => {
  const splashed = step(roundWith([{ x: 278, y: 0, heading: 0, ducks: 2 }, { x: -100, y: 0, heading: 0 }])).round;
  const waiting = run(splashed, stepsOf(1.2) - 1, [LEFT, LEFT]).round;
  assert.equal(isInWater(waiting.players[0]), true);
  assert.equal(waiting.players[1].points, 1);
  assert.equal(waiting.players[0].x, splashed.players[0].x);
  const headings = [11, 12, 13].map((seed) => {
    const { round, happenings } = advanceRound(waiting, [IDLE, LEFT], createRandom(seed), TUNING);
    assert.deepEqual(idsOf(happenings), ['back 0']);
    const [{ x, y, heading, ducks }] = round.players;
    assert.deepEqual({ x, y, ducks }, { x: 0, y: 0, ducks: 2 }, 'the middle, with the ducks it had');
    assert.ok(heading >= 0 && heading < Math.PI * 2);
    return heading;
  });
  assert.equal(new Set(headings).size, 3);
});

test('after a splash: a roof with no duck gets 1 at the return, and has no pull before it', () => {
  const waiting = roundWith([{ x: 281, ducks: 0, waterSecondsLeft: STEP_SECONDS * 2 }, { x: -100 }]);
  const { round, happenings } = step(waiting, [PRESS, IDLE]);
  assert.deepEqual(idsOf(happenings), ['quack 0']);
  assert.equal(round.players[0].ducks, 0);
  const returned = step(round, [PRESS, IDLE]);
  assert.deepEqual(idsOf(returned.happenings), ['quack 0', 'back 0']);
  assert.equal(returned.round.players[0].ducks, 1);
  assert.equal(canPull(returned.round, 0), true);
});

test('two cars touch: they are pushed apart evenly to 44 and keep their directions', () => {
  const { players } = step(roundWith([{ x: -10, y: 0, heading: 1 }, { x: 10, y: 0, heading: 1 + Math.PI }])).round;
  near(Math.hypot(players[1].x - players[0].x, players[1].y - players[0].y), 44, 'the distance');
  near(players[0].x + players[1].x, 2 * Math.cos(1) * (260 / 60), 'the middle between them stays');
  assert.deepEqual(players.map(({ heading }) => heading), [1, 1 + Math.PI]);
});

test('two cars touch: a push into the water gives the point', () => {
  const { round, happenings } = step(roundWith([{ x: 0, y: 270, heading: 0 }, { x: 0, y: 250, heading: 0 }], { duck: { x: 0, y: -200, waitSecondsLeft: 0 } }));
  assert.deepEqual(idsOf(happenings), ['splash 0']);
  assert.deepEqual(round.players.map(({ points }) => points), [0, 1]);
});

test('two cars touch: the push applies in the step of a return to the middle, and two cars on one spot are left alone', () => {
  const almost = roundWith([{ x: 281, waterSecondsLeft: STEP_SECONDS }, { x: -10, y: 0, heading: 0 }]);
  const { players } = step(almost).round;
  near(Math.hypot(players[1].x - players[0].x, players[1].y - players[0].y), 44, 'the distance after the return');

  const both = roundWith([{ x: 281, waterSecondsLeft: STEP_SECONDS }, { x: -281, waterSecondsLeft: STEP_SECONDS }]);
  const back = step(both).round;
  assert.deepEqual(back.players.map(({ x, y }) => [x, y]), [[0, 0], [0, 0]]);
  const parted = step(back).round.players;
  assert.ok(Math.hypot(parted[1].x - parted[0].x, parted[1].y - parted[0].y) > 0, 'they part by their noses');
});

test('both in the water: each splash gives its point, also in one step', () => {
  const { round } = step(roundWith([{ x: 278, y: 0, heading: 0 }, { x: -278, y: 0, heading: 0 }]));
  assert.deepEqual(round.players.map(({ points }) => points), [1, 1]);
  assert.ok(round.players.every(isInWater));
});

test('both press in the same step: both pay, both count, the gears stay, and the lever shows both', () => {
  const { round, happenings } = step(roundWith(), [PRESS, PRESS]);
  assert.deepEqual(idsOf(happenings), ['pull 0', 'pull 1']);
  assert.equal(round.reverseIndex, 1);
  assert.deepEqual(round.players.map(({ ducks, pulls }) => [ducks, pulls]), [[2, 1], [2, 1]]);
  assert.deepEqual(round.glow.players, [0, 1]);
  assert.ok(round.players.every(({ restSecondsLeft }) => restSecondsLeft > 0));
});

test('opening: the keys work from 0.7 s, and the cars drive from the start', () => {
  const start = createRoundState('duo', createRandom(1), TUNING);
  const early = step(start, [PRESS, PRESS]);
  assert.deepEqual(idsOf(early.happenings), ['refused 0', 'refused 1']);
  assert.ok(early.round.players[0].y < 0);
  assert.equal(canPull(run(start, stepsOf(0.7) - 1).round, 0), false);
  assert.equal(canPull(run(start, stepsOf(0.7)).round, 0), true);
});

test('winner: more points, then more pulls, then a draw', () => {
  const resultOf = (points, pulls) => roundResult(roundWith([0, 1].map((index) => ({ points: points[index], pulls: pulls[index] }))), 'timeUp');
  const verdict = ({ winner, decidedBy }) => [winner, decidedBy];
  assert.deepEqual(verdict(resultOf([3, 2], [0, 9])), [0, 'points']);
  assert.deepEqual(verdict(resultOf([2, 3], [9, 0])), [1, 'points']);
  assert.deepEqual(verdict(resultOf([4, 4], [7, 5])), [0, 'pulls']);
  assert.deepEqual(verdict(resultOf([4, 4], [5, 7])), [1, 'pulls']);
  assert.deepEqual(verdict(resultOf([4, 4], [5, 5])), [null, null]);
  assert.deepEqual(resultOf([3, 2], [1, 4]).players, [{ points: 3, pulls: 1, ducks: 0 }, { points: 2, pulls: 4, ducks: 0 }]);
});

test('the rule functions leave the round they are given unchanged, and one seed gives one round', () => {
  const round = roundWith();
  const copy = structuredClone(round);
  step(round, [PRESS, LEFT]);
  assert.deepEqual(round, copy);
  assert.deepEqual(run(round, 600, [LEFT, RIGHT]), run(round, 600, [LEFT, RIGHT]));
});

test('a tap is short and stays in place', () => {
  assert.equal(isTap(250, 24, TUNING), true);
  assert.equal(isTap(251, 0, TUNING), false);
  assert.equal(isTap(100, 25, TUNING), false);
});
