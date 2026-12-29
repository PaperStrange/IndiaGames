import assert from 'node:assert/strict';
import { test } from 'node:test';
import { countOverlaps, playMany, playRound } from '../model/play.js';
import { createRandomBot } from '../src/bots.js';
import { createRoundState, NO_INPUT, step, workerPositions } from '../src/rules.js';
import { PRACTICE_CHANGES, ROUND_ORDER, TUNING } from '../src/tuning.js';

const STEP_SECONDS = 1 / 60;
const LIFT = { ...NO_INPUT, lift: true };
const walk = (x, y, lift = false) => ({ x, y, lift });

const distance = (first, second) => Math.hypot(first.x - second.x, first.y - second.y);
const near = (actual, expected, room, message) => assert.ok(Math.abs(actual - expected) <= room, `${message ?? 'value'}: ${actual} is within ${room} of ${expected}`);

// 没有车的街，玻璃在 pose 的位置。vehicles 是另外放上去的车
function quietStreet(pose = {}, vehicles = [], roundName = 'plainStreet') {
  const round = createRoundState(roundName, 1);
  const placed = { ...round.pose, ...pose };
  const places = workerPositions(placed, round.tuning);
  return {
    ...round,
    pose: placed,
    workers: round.workers.map((worker, player) => ({ ...worker, ...places[player] })),
    lanes: round.lanes.map((lane) => ({ ...lane, nextVehicleSeconds: Infinity })),
    vehicles: vehicles.map((vehicle, index) => ({ id: 1000 + index, underPane: false, ...vehicle })),
  };
}

// 一个人单独举着，玻璃也不会滑落，与标题画面上试着搬的玻璃一样
function quietStreetWithoutSlide() {
  const round = quietStreet();
  return { ...round, tuning: { ...round.tuning, lift: { ...round.tuning.lift, ...PRACTICE_CHANGES.lift } } };
}

// 每一步的按键由 readInputs(第几步, round) 给出。返回最后的 round 与全部 event
function run(start, seconds, readInputs) {
  let round = start;
  const events = [];
  for (let count = 0; count < Math.round(seconds / STEP_SECONDS); count += 1) {
    const result = step(round, readInputs(count, round), STEP_SECONDS);
    round = result.round;
    events.push(...result.events.map((event) => ({ ...event, atSeconds: round.elapsedSeconds })));
  }
  return { round, events };
}

const ofType = (events, type) => events.filter((event) => event.type === type);

test('with random keys the pane keeps its length, nobody overlaps a vehicle and nobody leaves the field', () => {
  for (let index = 0; index < 30; index += 1) {
    const bots = [createRandomBot(index * 2 + 1), createRandomBot(index * 2 + 2)];
    let round = createRoundState(ROUND_ORDER[index % ROUND_ORDER.length], index);
    const { field, worker, pane } = round.tuning;
    while (!round.finished) {
      ({ round } = step(round, bots.map((decide) => decide()), STEP_SECONDS));
      assert.equal(countOverlaps(round), 0, `seed ${index}, second ${round.elapsedSeconds}: no overlap`);
      if (round.phase !== 'carry') continue;
      near(distance(...round.workers), pane.length, 1e-6, 'the length of the pane');
      for (const { x, y } of round.workers) {
        assert.ok(x >= field.left + worker.radius - 1e-6 && x <= field.right - worker.radius + 1e-6);
        assert.ok(y >= field.top + worker.radius - 1e-6 && y <= field.bottom - worker.radius + 1e-6);
      }
    }
  }
});

test('two who pull straight apart move nothing', () => {
  const start = quietStreet();
  const { round } = run(start, 3, () => [walk(-1, 0), walk(1, 0)]);
  round.workers.forEach((worker, player) => assert.equal(distance(worker, start.workers[player]), 0));
});

test('both the same way walk at full speed, one alone along the pane drags at half speed, one alone across it swings the own end', () => {
  const start = quietStreet({ x: 180, y: 470 });
  const { walkSpeed } = start.tuning.worker;
  const speedOf = (inputs) => {
    const first = run(start, 0.5, () => inputs).round;
    const second = step(first, inputs, STEP_SECONDS).round;
    return second.workers.map((worker, player) => distance(worker, first.workers[player]) / STEP_SECONDS);
  };
  for (const speed of speedOf([walk(1, 0), walk(1, 0)])) near(speed, walkSpeed, 2);
  for (const speed of speedOf([NO_INPUT, walk(1, 0)])) near(speed, walkSpeed / 2, 2);
  const beginning = run(start, 0.2, () => [NO_INPUT, walk(0, 1)]).round;
  assert.ok(distance(beginning.workers[1], start.workers[1]) > 6 * distance(beginning.workers[0], start.workers[0]));
});

test('the first vehicle reaches the glass at second 4 on every street', () => {
  for (const roundName of ROUND_ORDER) {
    for (const seed of [1, 7, 99]) {
      let round = createRoundState(roundName, seed);
      assert.ok(round.vehicles.every(({ lane }) => lane !== 0), 'the first lane starts empty');
      const { startY } = round.tuning.pane;
      const front = () => Math.max(-Infinity, ...round.vehicles.filter(({ lane }) => lane === 0).map(({ y, kind }) => y + round.tuning.vehicles[kind].length / 2));
      while (front() < startY) ({ round } = step(round, [NO_INPUT, NO_INPUT], STEP_SECONDS));
      near(round.elapsedSeconds, 4, 2.5 * STEP_SECONDS, `${roundName}, seed ${seed}`);
    }
  }
});

test('a lift counts as together within 0.25 seconds, as late after that, and carries the strength of the pane', () => {
  const liftsAt = (firstStep, secondStep) =>
    ofType(run(quietStreet(), 1, (count) => [count >= firstStep ? LIFT : NO_INPUT, count >= secondStep ? LIFT : NO_INPUT]).events, 'lift').map(
      ({ player, strength, together, late }) => ({ player, strength, together, late }),
    );
  const alone = (player) => ({ player, strength: 1, together: false, late: false });
  assert.deepEqual(liftsAt(0, 12), [alone(0), { ...alone(1), together: true }]);
  assert.deepEqual(liftsAt(12, 0), [alone(1), { ...alone(0), together: true }]);
  assert.deepEqual(liftsAt(5, 5), [alone(0), { ...alone(1), together: true }], 'the same step counts once');
  assert.deepEqual(liftsAt(0, 18), [alone(0), { ...alone(1), late: true }]);
});

// 玻璃横在第一条车道的上面，两个人站在车道的两侧，一辆车从上面开过来
const acrossLaneOne = (kind = 'car', roundName = 'plainStreet') => quietStreet({ x: 380, y: 470 }, [{ lane: 0, kind, heading: 1, y: 150 }], roundName);

test('a car passes under two high ends, leaves a stripe and makes the next lift stronger', () => {
  const { round, events } = run(acrossLaneOne(), 2, (count) => (count < 90 ? [LIFT, LIFT] : count < 100 ? [NO_INPUT, NO_INPUT] : [LIFT, NO_INPUT]));
  assert.equal(ofType(events, 'passedUnder').length, 1);
  assert.equal(round.pane.vehiclesUnder, 1);
  assert.equal(ofType(events, 'lift').at(-1).strength, 2);
  assert.equal(round.smashed, 0);
});

test('the four causes of a smash, each with the end that broke the pane', () => {
  const smashOf = (start, inputs) => {
    const { round, events } = run(start, 2, () => inputs);
    const { cause, player } = ofType(events, 'smash')[0];
    assert.equal(round.smashed, 1);
    assert.equal(round.lastSmash.cause, cause);
    assert.equal(round.lastSmash.ends.length, 2);
    return { cause, player };
  };
  assert.deepEqual(smashOf(acrossLaneOne(), [NO_INPUT, NO_INPUT]), { cause: 'low', player: null });
  // 一端刚刚放低的时候车到了
  const oneEndLow = acrossLaneOne();
  const closeCar = { ...oneEndLow.vehicles[0], y: 330 };
  assert.deepEqual(smashOf({ ...oneEndLow, vehicles: [closeCar] }, [NO_INPUT, LIFT]), { cause: 'low', player: 0 });
  assert.deepEqual(smashOf(acrossLaneOne('truck', 'truckStreet'), [LIFT, LIFT]), { cause: 'tall', player: null });
  assert.deepEqual(smashOf(quietStreet(), [LIFT, NO_INPUT]), { cause: 'slide', player: 1 });
  assert.deepEqual(smashOf(quietStreet({ x: 250, y: 470 }, [{ lane: 0, kind: 'car', heading: 1, y: 150 }]), [LIFT, LIFT]), { cause: 'worker', player: 1 });
});

test('a crooked pane creaks after 0.3 seconds and slides after 0.6, and level ends calm it', () => {
  const { events } = run(quietStreet(), 1.2, () => [NO_INPUT, LIFT]);
  const [creak] = ofType(events, 'creak');
  const [slide] = ofType(events, 'smash');
  assert.equal(creak.player, 0);
  near(slide.atSeconds - creak.atSeconds, 0.3, 2 * STEP_SECONDS);
  const saved = run(quietStreet(), 1.2, (count) => [count < 24 ? NO_INPUT : LIFT, LIFT]);
  assert.equal(ofType(saved.events, 'smash').length, 0);
});

test('after a smash both stand with a new pane where this one had come from, 2 seconds later', () => {
  const start = quietStreet();
  const { round, events } = run(start, 3.2, (count) => (count < 60 ? [LIFT, NO_INPUT] : [NO_INPUT, NO_INPUT]));
  const [smash] = ofType(events, 'smash');
  const [newPane] = ofType(events, 'newPane');
  near(newPane.atSeconds - smash.atSeconds, 2, 2 * STEP_SECONDS);
  assert.equal(round.phase, 'carry');
  assert.deepEqual(round.workers.map(({ x, y }) => ({ x, y })), start.workers.map(({ x, y }) => ({ x, y })));
});

test('arms give out after 4 seconds, rest, and come back', () => {
  const { round, events } = run(quietStreet(), 5.5, (count) => (count < 270 ? [LIFT, LIFT] : [NO_INPUT, NO_INPUT]));
  const tired = ofType(events, 'tired');
  assert.deepEqual(tired.map(({ player }) => player), [0, 1]);
  near(tired[0].atSeconds, 4, 2 * STEP_SECONDS);
  assert.ok(round.workers.every(({ armSecondsLeft, tiredSecondsLeft }) => armSecondsLeft > 1 && tiredSecondsLeft === 0));
});

test('a lifting worker tires once per hold, and again only after the arms have recovered', () => {
  // holds 是 [从第几步起, 到第几步为止] 的数组，玩家 2 在这些步里举着
  const tiringOf = (seconds, holds) =>
    ofType(run(quietStreetWithoutSlide(), seconds, (count) => [NO_INPUT, holds.some(([from, until]) => count >= from && count < until) ? LIFT : NO_INPUT]).events, 'tiring');
  const { armSeconds, tiringSeconds } = TUNING.lift;
  const once = tiringOf(4.5, [[0, 270]]);
  assert.deepEqual(once.map(({ player }) => player), [1]);
  near(once[0].atSeconds, armSeconds - tiringSeconds, 2 * STEP_SECONDS);
  // 剩下 1 秒时放下 0.1 秒，力气还在 tiringSeconds 以下
  assert.equal(tiringOf(3.6, [[0, 180], [186, 216]]).length, 1);
  // 放下 1 秒，力气恢复到 2.5 秒
  assert.equal(tiringOf(6, [[0, 180], [240, 360]]).length, 2);
  assert.equal(tiringOf(4.5, []).length, 0);
});

test('the moment at which arms tire changes nothing in a round', () => {
  const follow = (roundName, seed, tiringSeconds) => {
    const random = createRandomBot(seed);
    const partner = createRandomBot(seed + 1000);
    const start = createRoundState(roundName, seed);
    let round = { ...start, tuning: { ...start.tuning, lift: { ...start.tuning.lift, tiringSeconds } } };
    const events = [];
    while (!round.finished) {
      const result = step(round, [random(round, 0), partner(round, 1)].map((input) => ({ ...input, lift: input.lift || Math.floor(round.elapsedSeconds) % 6 < 5 })), STEP_SECONDS);
      round = result.round;
      events.push(...result.events);
    }
    const { tuning, ...state } = round;
    return { state, tiringCount: ofType(events, 'tiring').length, events: events.filter(({ type }) => type !== 'tiring') };
  };
  for (const [index, roundName] of ROUND_ORDER.entries()) {
    const told = follow(roundName, index + 1, TUNING.lift.tiringSeconds);
    const silent = follow(roundName, index + 1, -1);
    assert.ok(told.tiringCount > 0 && silent.tiringCount === 0, `${roundName}: ${told.tiringCount} events, none below zero`);
    assert.deepEqual([told.state, told.events], [silent.state, silent.events]);
  }
});

test('a pane counts when both have left the last lane, and the next one goes back in the same hands', () => {
  const { round, events } = run(quietStreet({ x: 800 }), 2, () => [walk(1, 0), walk(1, 0)]);
  assert.equal(round.delivered, 1);
  assert.equal(round.direction, -1);
  assert.equal(ofType(events, 'delivered')[0].count, 1);
  assert.equal(ofType(events, 'newPane').length, 1);
  assert.ok(round.workers[0].x < round.workers[1].x, 'both keep their ends');
});

test('the last pane wins the round at once, and the clock ends every other round', () => {
  const almost = { ...quietStreet({ x: 800 }), delivered: 2 };
  const won = run(almost, 3, () => [walk(1, 0), walk(1, 0)]);
  assert.deepEqual(ofType(won.events, 'roundOver').map((event) => event.won), [true]);
  assert.ok(won.round.elapsedSeconds < 3);
  const idle = run(quietStreet(), 61, () => [NO_INPUT, NO_INPUT]);
  assert.deepEqual(ofType(idle.events, 'roundOver').map((event) => event.won), [false]);
  near(idle.round.elapsedSeconds, 60, 2 * STEP_SECONDS);
});

test('one player alone never wins, and holding both lift keys all the time hardly ever does', () => {
  const soloPlans = ['dragIdleFile', 'dragIdleSide', 'dragIdleDash', 'dragHolderFile', 'leadFollowerFile', 'leadFollowerSide', 'leadFollowerDash', 'leadRandomFile', 'leadRandomSide'];
  for (const plan of soloPlans) assert.equal(playMany({ roundName: 'plainStreet', plan, people: 'practised', rounds: 20, seed: 1 }).wins, 0, plan);
  assert.ok(playMany({ roundName: 'plainStreet', plan: 'underHoldAlways', people: 'practised', rounds: 20, seed: 1 }).wins <= 1);
  assert.ok(playMany({ roundName: 'plainStreet', plan: 'under', people: 'practised', rounds: 20, seed: 1 }).wins >= 17);
});

test('the same seed and keys give the same last state, and step leaves the state it is given as it was', () => {
  const play = () => playRound({ roundName: 'plainStreet', plan: 'under', people: 'strangers', seed: 5, roundNumber: 0 }).round;
  assert.deepEqual(play(), play());
  const round = createRoundState('plainStreet', 5);
  const copy = structuredClone(round);
  step(round, [LIFT, walk(1, 1)], STEP_SECONDS);
  assert.deepEqual(round, copy);
});

test('the second version changes the next round by its names', () => {
  assert.equal(createRoundState('plainStreet', 1).panesNeeded, 3);
  assert.equal(createRoundState('truckStreet', 1).panesNeeded, 2);
  const changed = createRoundState('plainStreet', 1, ['onePaneMore', 'heavierGlass', 'quickShoes']);
  assert.equal(changed.panesNeeded, 4);
  assert.equal(changed.tuning.worker.response, 9);
  assert.equal(changed.tuning.worker.walkSpeed, 310);
  assert.equal(createRoundState('truckStreet', 1, ['quickShoes']).tuning.worker.walkSpeed, 270);
  assert.throws(() => createRoundState('plainStreet', 1, ['noSuchChange']), /Unknown second version/);
  assert.throws(() => createRoundState('noSuchStreet', 1), /Unknown round/);
});
