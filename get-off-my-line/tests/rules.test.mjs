import assert from 'node:assert/strict';
import { test } from 'node:test';
import { MODE_PLAYER_COUNTS, OFFERED_MODES } from '../src/modes.js';
import { advanceRound, canAct, createRoundState, isOwnBumpOut, isTap, roundEndReason, roundResult, roundWinner } from '../src/rules.js';
import { TUNING } from '../src/tuning.js';

const STEP = TUNING.stepSeconds;
const NO_INPUT = { x: 0, pressed: false };
const PRESS = { x: 0, pressed: true };
const { line, cat, hop, bump, hang, protection } = TUNING;
// 从 0 数到 seconds 需要的步数，与规则的计时器一样向上取整
const stepsIn = (seconds) => Math.ceil(seconds / STEP - 1e-6);

// 走 count 步，每一步使用同样的操作，返回最后的 round 与全部 events，events 的每一项写着它发生在第几步
function run(round, count, inputs = [NO_INPUT, NO_INPUT]) {
  let current = round;
  const events = [];
  for (let step = 1; step <= count; step += 1) {
    const next = advanceRound(current, inputs, TUNING);
    current = next.round;
    events.push(...next.events.map((event) => ({ ...event, step })));
  }
  return { round: current, events };
}

// 第一步按下动作键，再走 count 步
function pressAndRun(round, presses, count) {
  const first = advanceRound(round, presses, TUNING);
  const rest = run(first.round, count);
  return { round: rest.round, events: [...first.events.map((event) => ({ ...event, step: 0 })), ...rest.events] };
}

// 动作键已经有作用的一局。players[index] 与 bumps 里写出要改变的部分
function openRound({ players = [{}, {}], bumps = [] } = {}) {
  const { round } = run(createRoundState('duo', TUNING), stepsIn(TUNING.opening.safeSeconds));
  return {
    ...round,
    players: round.players.map((player, index) => ({ ...player, ...players[index] })),
    bumps: bumps.map((changes, order) => ({ id: order + 1, hasTurned: false, ...changes })),
    nextBumpId: bumps.length + 1,
  };
}

// 一个 bump，stepsAway 步之后正好走过 position
const bumpArriving = (owner, position, direction, stepsAway, hasTurned = false) => ({
  owner,
  position: position - direction * bump.speed * STEP * (stepsAway - 0.5),
  direction,
  hasTurned,
});

const typesOf = (events) => events.map(({ type }) => type);
const tossesIn = (events) => events.filter(({ type }) => type === 'toss');

test('the game offers two players only, and an unknown mode stops at once', () => {
  assert.deepEqual(OFFERED_MODES, ['duo']);
  assert.deepEqual(MODE_PLAYER_COUNTS, { duo: 2 });
  assert.throws(() => createRoundState('solo', TUNING), /Unknown mode "solo"/);
});

test('the numbers of the rule stand in the tuning', () => {
  assert.equal(TUNING.roundSeconds, 60);
  assert.deepEqual(line, { length: 1000, walkLow: 200, walkHigh: 800, startOffset: 250 });
  assert.deepEqual(cat, { walkSpeed: 160, gap: 240 });
  assert.deepEqual(hop, { seconds: 0.42, restSeconds: 0.3 });
  assert.equal(bump.speed, 560);
  assert.deepEqual(TUNING.toss, { rivalPoints: 2, ownPoints: 1 });
  assert.deepEqual(hang, { seconds: 1.2, swingSeconds: 0.5 });
  assert.equal(protection.seconds, 0.6);
  assert.equal(TUNING.opening.safeSeconds, 0.7);
});

test('round: only the clock ends it after 60 seconds, and bumps still on the line give nothing', () => {
  const start = createRoundState('duo', TUNING);
  assert.deepEqual(start.players.map(({ position }) => position), [250, 750]);
  const almost = run(start, 60 * 60 - 1).round;
  assert.equal(roundEndReason(almost), null);
  assert.equal(roundEndReason(run(almost, 1).round), 'timeUp');

  const late = { ...openRound({ bumps: [bumpArriving(0, 750, 1, 2)] }), secondsLeft: STEP };
  const { round } = advanceRound(late, [NO_INPUT, NO_INPUT], TUNING);
  assert.equal(roundEndReason(round), 'timeUp');
  assert.equal(round.bumps.length, 1);
  assert.deepEqual(roundResult(round, 'timeUp').players.map(({ score }) => score), [0, 0]);
  assert.throws(() => advanceRound({ ...round, finished: true }, [NO_INPUT, NO_INPUT], TUNING), /finished/);
});

test('walk: 160 per second, also in the air, and between 200 and 800 only', () => {
  const second = stepsIn(1);
  const { round } = run(openRound({ players: [{ position: 300 }, { position: 790 }] }), second, [{ x: 0.5, pressed: false }, { x: -1, pressed: false }]);
  assert.ok(Math.abs(round.players[0].position - 380) < 1e-6);
  assert.ok(Math.abs(round.players[1].position - 630) < 1e-6);

  const hopping = advanceRound(openRound(), [{ x: 1, pressed: true }, NO_INPUT], TUNING).round;
  const flown = run(hopping, 10, [{ x: 1, pressed: false }, NO_INPUT]).round;
  assert.equal(flown.players[0].place, 'air');
  assert.ok(Math.abs(flown.players[0].position - (250 + 11 * 160 * STEP)) < 1e-6);

  const ends = run(openRound(), 120, [{ x: -1, pressed: false }, { x: 1, pressed: false }]).round;
  assert.deepEqual(ends.players.map(({ position }) => position), [line.walkLow, line.walkHigh]);
});

test('distance: the cats stay 240 apart and push each other evenly, on the line and in the air', () => {
  const near = [{ position: 380 }, { position: 620 }];
  const pushed = advanceRound(openRound({ players: near }), [{ x: 1, pressed: false }, NO_INPUT], TUNING).round;
  const [first, second] = pushed.players.map(({ position }) => position);
  assert.ok(Math.abs(second - first - 240) < 1e-9);
  assert.ok(Math.abs(first - (380 + 80 * STEP)) < 1e-9, 'the walking cat gives back half of its step');
  assert.ok(Math.abs(second - (620 + 80 * STEP)) < 1e-9, 'the standing cat moves by the other half');

  const both = run(openRound({ players: near }), 60, [{ x: 1, pressed: false }, { x: -1, pressed: false }]).round;
  assert.ok(Math.abs(both.players[0].position - 380) < 1e-9 && Math.abs(both.players[1].position - 620) < 1e-9);

  const inAir = advanceRound(openRound({ players: near }), [{ x: 1, pressed: true }, PRESS], TUNING).round;
  assert.deepEqual(inAir.players.map(({ place }) => place), ['air', 'air']);
  const flown = run(inAir, 10, [{ x: 1, pressed: false }, NO_INPUT]).round;
  assert.ok(Math.abs(flown.players[1].position - flown.players[0].position - 240) < 1e-9);
});

test('distance: at the end of the walk the pushed cat stops, and the other one is held at 240', () => {
  const left = run(openRound({ players: [{ position: 210 }, { position: 450 }] }), 60, [NO_INPUT, { x: -1, pressed: false }]).round;
  assert.deepEqual(left.players.map(({ position }) => position), [200, 440]);
  const right = run(openRound({ players: [{ position: 550 }, { position: 795 }] }), 60, [{ x: 1, pressed: false }, NO_INPUT]).round;
  assert.deepEqual(right.players.map(({ position }) => position), [560, 800]);
});

test('distance: a hanging cat stays where it was tossed, and the other one is held at 240 on either side', () => {
  for (const hanging of [0, 1]) {
    const players = [{ position: 400 }, { position: 660 }];
    players[hanging] = { ...players[hanging], place: 'hang', hangSecondsLeft: hang.seconds };
    const { round } = run(openRound({ players }), 30, [{ x: 1, pressed: false }, { x: -1, pressed: false }]);
    assert.equal(round.players[hanging].position, players[hanging].position);
    assert.ok(Math.abs(round.players[1].position - round.players[0].position - 240) < 1e-9);
  }
});

test('hop: always 0.42 seconds in the air, and a press in the air or in the rest does nothing', () => {
  const { round, events } = pressAndRun(openRound(), [PRESS, NO_INPUT], stepsIn(hop.seconds));
  assert.deepEqual(events.map(({ type, step }) => [type, step]), [['hop', 0], ['landing', stepsIn(hop.seconds)]]);
  assert.equal(round.players[0].place, 'line');

  const mashed = run(openRound(), stepsIn(hop.seconds) + 1, [PRESS, NO_INPUT]);
  assert.equal(mashed.events.filter(({ type }) => type === 'hop').length, 1);
  assert.equal(mashed.events.find(({ type }) => type === 'landing').step, stepsIn(hop.seconds) + 1, 'the presses in the air change nothing');
  assert.ok(mashed.events.some(({ type }) => type === 'refused'));

  assert.equal(canAct(round, 0, TUNING), false);
  const rested = run(round, stepsIn(hop.restSeconds) - 1).round;
  assert.equal(canAct(rested, 0, TUNING), false);
  assert.equal(canAct(run(rested, 1).round, 0, TUNING), true, 'the key works again 0.3 seconds after the landing');
});

test('landing: one bump towards the other cat from the place of landing, and none while the own one is on the line', () => {
  for (const player of [0, 1]) {
    const presses = [NO_INPUT, NO_INPUT];
    presses[player] = PRESS;
    const { round, events } = pressAndRun(openRound(), presses, stepsIn(hop.seconds));
    assert.deepEqual(events.at(-1), { type: 'landing', player, isSent: true, step: stepsIn(hop.seconds) });
    const direction = player === 0 ? 1 : -1;
    const [sent] = round.bumps;
    assert.equal(sent.owner, player);
    assert.equal(sent.direction, direction);
    assert.ok(Math.abs(sent.position - (round.players[player].position + direction * bump.speed * STEP)) < 1e-9);

    // 对手的 bump 在绳子上不影响自己；自己的 bump 折返之后仍然算在绳子上
    const own = { owner: player, position: 500, direction: -direction, hasTurned: true };
    const rivals = { owner: 1 - player, position: 500, direction, hasTurned: true };
    const withOwn = pressAndRun(openRound({ bumps: [own], players: [{ safeSecondsLeft: 9 }, { safeSecondsLeft: 9 }] }), presses, stepsIn(hop.seconds));
    assert.equal(withOwn.events.find(({ type }) => type === 'landing').isSent, false);
    assert.equal(withOwn.round.bumps.length, 1);
    const withRivals = pressAndRun(openRound({ bumps: [rivals], players: [{ safeSecondsLeft: 9 }, { safeSecondsLeft: 9 }] }), presses, stepsIn(hop.seconds));
    assert.equal(withRivals.events.find(({ type }) => type === 'landing').isSent, true);
  }
});

test('the bump: passes its sender on the way out, turns once behind the other cat, keeps its owner and ends at the own post', () => {
  const inAir = [{ place: 'air', airSecondsLeft: 9 }, { place: 'air', airSecondsLeft: 9 }];
  for (const owner of [0, 1]) {
    const direction = owner === 0 ? 1 : -1;
    const from = owner === 0 ? 250 : 750;
    let round = openRound({ players: inAir, bumps: [{ owner, position: from, direction }] });
    const turns = [];
    let steps = 0;
    while (round.bumps.length > 0) {
      const next = advanceRound(round, [NO_INPUT, NO_INPUT], TUNING);
      round = next.round;
      turns.push(...next.events);
      steps += 1;
      for (const current of round.bumps) assert.equal(current.owner, owner, 'the owner stays the same after the turn');
      if (round.bumps.length > 0) assert.equal(isOwnBumpOut(round, owner), true);
    }
    // 去的路上经过对手，回来的路上经过对手与送出它的猫
    assert.deepEqual(turns.filter(({ type }) => type === 'clear').map(({ player }) => player), [1 - owner, 1 - owner, owner]);
    assert.deepEqual(turns.filter(({ type }) => type !== 'clear'), [{ type: 'turn', owner, position: owner === 0 ? 1000 : 0 }]);
    assert.ok(Math.abs(steps - 1750 / (bump.speed * STEP)) <= 1, `the way of 750 and 1000 takes ${steps} steps`);
  }

  // 送出它的猫站在绳子上，走在它后面：出去的路上碰不到
  const { events } = pressAndRun(openRound(), [PRESS, NO_INPUT], stepsIn(hop.seconds) + 20);
  assert.deepEqual(tossesIn(events), []);
});

test('the bump: two of them pass through each other', () => {
  const players = [{ place: 'air', airSecondsLeft: 9 }, { place: 'air', airSecondsLeft: 9 }];
  const { round } = run(openRound({ players, bumps: [{ owner: 0, position: 490, direction: 1 }, { owner: 1, position: 510, direction: -1 }] }), 5);
  assert.deepEqual(round.bumps.map(({ owner, direction, hasTurned }) => ({ owner, direction, hasTurned })), [
    { owner: 0, direction: 1, hasTurned: false },
    { owner: 1, direction: -1, hasTurned: false },
  ]);
  assert.ok(round.bumps[0].position > round.bumps[1].position);
});

test('toss: a standing cat is tossed and the bump is used up, a cat in the air lets it pass', () => {
  const standing = run(openRound({ bumps: [bumpArriving(0, 750, 1, 3)] }), 3);
  assert.deepEqual(standing.events, [{ type: 'toss', player: 1, owner: 0, scorer: 0, gained: 2, step: 3 }]);
  assert.equal(standing.round.bumps.length, 0);
  assert.equal(standing.round.players[1].place, 'hang');

  const flying = run(openRound({ bumps: [bumpArriving(0, 750, 1, 3)], players: [{}, { place: 'air', airSecondsLeft: 0.3 }] }), 6);
  assert.deepEqual(flying.events, [{ type: 'clear', player: 1, owner: 0, step: 3 }]);
  assert.equal(flying.round.bumps.length, 1);
});

test('toss: a cat that walks into a bump is tossed as well', () => {
  for (const [x, direction] of [[1, -1], [-1, 1]]) {
    // bump 与猫相向移动，两者在一步里交换了位置
    const start = openRound({ players: [{ position: 400 }, { position: 750 }], bumps: [{ owner: 1, position: 400 + (direction === -1 ? 10 : -10), direction, hasTurned: direction === 1 }] });
    const { events } = run(start, 2, [{ x, pressed: false }, NO_INPUT]);
    assert.equal(tossesIn(events).length, 1);
  }
});

test('toss: a bump that arrives in the step of the landing tosses the cat, and the landing still sends its own bump', () => {
  const landing = { place: 'air', airSecondsLeft: STEP };
  const { round, events } = run(openRound({ players: [{}, landing], bumps: [bumpArriving(0, 750, 1, 1)] }), 1);
  assert.deepEqual(typesOf(events), ['landing', 'toss']);
  assert.equal(events[0].isSent, true);
  assert.equal(round.players[1].place, 'hang');
  assert.deepEqual(round.bumps.map(({ owner }) => owner), [1]);

  // 早一步到达的 bump 从空中的猫下面经过
  const early = run(openRound({ players: [{}, { ...landing, airSecondsLeft: 2 * STEP }], bumps: [bumpArriving(0, 750, 1, 1)] }), 2);
  assert.deepEqual(typesOf(early.events), ['clear', 'landing']);
});

test('two at once: the older bump tosses and the other one passes', () => {
  const older = bumpArriving(1, 250, 1, 1, true);
  const younger = bumpArriving(0, 250, -1, 1, true);
  for (const [bumps, gained] of [[[older, younger], 2], [[younger, older], 1]]) {
    const { round, events } = run(openRound({ bumps }), 1);
    assert.equal(tossesIn(events).length, 1);
    assert.equal(tossesIn(events)[0].gained, gained);
    assert.deepEqual(round.bumps.map(({ id }) => id), [2], 'the other bump stays on the line');
    assert.deepEqual(tossesIn(run(round, 10).events), [], 'and does not come back to the cat');
  }
});

test('two at once: when both cats are tossed in the same step, both tosses score', () => {
  const { round, events } = run(openRound({ bumps: [bumpArriving(0, 750, 1, 2), bumpArriving(1, 250, -1, 2)] }), 2);
  assert.equal(tossesIn(events).length, 2);
  assert.deepEqual(round.players.map(({ score }) => score), [2, 2]);
  assert.deepEqual(round.players.map(({ place }) => place), ['hang', 'hang']);
});

test('points: 2 for a toss by your bump, 1 for the other one when a cat meets its own bump', () => {
  const echo = run(openRound({ bumps: [bumpArriving(0, 250, -1, 2, true)] }), 2);
  assert.deepEqual(tossesIn(echo.events), [{ type: 'toss', player: 0, owner: 0, scorer: 1, gained: 1, step: 2 }]);
  assert.deepEqual(echo.round.players.map(({ score, tosses, gifts }) => ({ score, tosses, gifts })), [{ score: 0, tosses: 0, gifts: 0 }, { score: 1, tosses: 0, gifts: 1 }]);
  // 对手的 bump 从背后来，一样得 2 分
  const behind = run(openRound({ bumps: [bumpArriving(1, 250, 1, 2, true)] }), 2);
  assert.deepEqual(behind.round.players.map(({ score }) => score), [0, 2]);
});

const hangingFor = (seconds) => ({ place: 'hang', hangSecondsLeft: hang.seconds - seconds });

test('hanging: no walk, no hop before 0.5 seconds, and bumps pass', () => {
  const tossed = run(openRound({ bumps: [bumpArriving(1, 250, -1, 1)] }), 1).round;
  assert.equal(tossed.players[0].place, 'hang');
  const almost = run(tossed, stepsIn(hang.swingSeconds) - 1, [{ x: 1, pressed: false }, NO_INPUT]).round;
  assert.equal(almost.players[0].position, 250);
  assert.equal(canAct(almost, 0, TUNING), false);
  assert.deepEqual(typesOf(advanceRound({ ...almost }, [PRESS, NO_INPUT], TUNING).events), ['swing', 'landing'], 'the press in step 30, after 0.5 seconds, works');
  const early = run(tossed, stepsIn(hang.swingSeconds) - 2).round;
  assert.deepEqual(typesOf(advanceRound(early, [PRESS, NO_INPUT], TUNING).events), ['refused']);

  const passing = run(openRound({ players: [hangingFor(0), {}], bumps: [bumpArriving(1, 250, -1, 2)] }), 4);
  assert.deepEqual(passing.events, []);
  assert.equal(passing.round.bumps.length, 1);
});

test('hanging: a press from 0.5 seconds on swings the cat up and sends a bump unless its own is on the line', () => {
  const free = advanceRound(openRound({ players: [hangingFor(0.6), {}] }), [PRESS, NO_INPUT], TUNING);
  assert.deepEqual(free.events, [{ type: 'swing', player: 0 }, { type: 'landing', player: 0, isSent: true }]);
  assert.equal(free.round.players[0].place, 'line');
  assert.equal(free.round.players[0].acts, 1);

  const own = { owner: 0, position: 600, direction: 1 };
  const busy = advanceRound(openRound({ players: [hangingFor(0.6), {}], bumps: [own] }), [PRESS, NO_INPUT], TUNING);
  assert.equal(busy.events[1].isSent, false);
  assert.equal(busy.round.bumps.length, 1);
});

test('hanging: without a press the cat climbs up after 1.2 seconds and sends none', () => {
  const tossed = run(openRound({ bumps: [bumpArriving(1, 250, -1, 1)] }), 1).round;
  const { round, events } = run(tossed, stepsIn(hang.seconds));
  assert.deepEqual(events, [{ type: 'climb', player: 0, step: stepsIn(hang.seconds) }]);
  assert.equal(round.bumps.length, 0);
  assert.equal(round.players[0].place, 'line');
  assert.equal(round.players[0].safeSecondsLeft, protection.seconds);
  assert.equal(canAct(round, 0, TUNING), true, 'no landing by the key, so the key does not rest');

  // 爬上来的那一步里按键：翻身在先，送出 bump
  const last = advanceRound(openRound({ players: [hangingFor(hang.seconds - STEP), {}] }), [PRESS, NO_INPUT], TUNING);
  assert.deepEqual(typesOf(last.events), ['swing', 'landing']);
});

test('protection: 0.6 seconds after coming up, together with the rest of the key', () => {
  const up = advanceRound(openRound({ players: [hangingFor(0.6), {}] }), [PRESS, NO_INPUT], TUNING).round;
  assert.equal(up.players[0].safeSecondsLeft, protection.seconds);
  assert.equal(up.players[0].restSecondsLeft, hop.restSeconds);
  assert.equal(canAct(run(up, stepsIn(hop.restSeconds)).round, 0, TUNING), true, 'the key works again while the protection still runs');

  const lastStep = stepsIn(protection.seconds);
  for (const [arrival, tossCount] of [[lastStep - 1, 0], [lastStep, 1]]) {
    const attacked = { ...up, bumps: [{ id: 9, ...bumpArriving(1, 250, -1, arrival) }] };
    assert.equal(tossesIn(run(attacked, lastStep + 2).events).length, tossCount, `a bump that arrives in step ${arrival}`);
  }
});

test('opening: the action keys work from 0.7 seconds, and walking works at once', () => {
  const start = createRoundState('duo', TUNING);
  const first = advanceRound(start, [{ x: 1, pressed: true }, PRESS], TUNING);
  assert.deepEqual(typesOf(first.events), ['refused', 'refused']);
  assert.ok(first.round.players[0].position > 250);
  const almost = run(start, stepsIn(0.7) - 1).round;
  assert.equal(canAct(almost, 0, TUNING), false);
  assert.deepEqual(typesOf(advanceRound(almost, [PRESS, PRESS], TUNING).events), ['hop', 'hop']);
});

test('winner: more points at the end, and equal points are a draw', () => {
  const withScores = (scores) => ({ ...openRound(), players: openRound().players.map((player, index) => ({ ...player, score: scores[index] })) });
  assert.equal(roundWinner(withScores([4, 3])), 0);
  assert.equal(roundWinner(withScores([1, 2])), 1);
  assert.equal(roundWinner(withScores([2, 2])), null);
  assert.deepEqual(roundResult(withScores([4, 3]), 'timeUp'), {
    reason: 'timeUp',
    mode: 'duo',
    players: [{ score: 4, tosses: 0, gifts: 0 }, { score: 3, tosses: 0, gifts: 0 }],
    winner: 0,
  });
});

test('a step leaves the round that is passed in as it was', () => {
  const round = openRound({ bumps: [bumpArriving(0, 750, 1, 1)] });
  const copy = structuredClone(round);
  advanceRound(round, [PRESS, PRESS], TUNING);
  assert.deepEqual(round, copy);
});

test('a tap is short and nearly still', () => {
  assert.equal(isTap(TUNING.input.tapMilliseconds, TUNING.input.tapTravel, TUNING), true);
  assert.equal(isTap(TUNING.input.tapMilliseconds + 1, 0, TUNING), false);
  assert.equal(isTap(0, TUNING.input.tapTravel + 1, TUNING), false);
});
