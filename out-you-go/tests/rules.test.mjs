import assert from 'node:assert/strict';
import { test } from 'node:test';
import { MODE_PLAYER_COUNTS, OFFERED_MODES } from '../src/modes.js';
import {
  aloneInside,
  createRoundState,
  dropRunUps,
  isTap,
  isWithinWalls,
  leaderOf,
  roundEndReason,
  roundResult,
  steamOf,
  stepRound,
  tenthsOf,
  toEightDirections,
} from '../src/rules.js';
import { TUNING } from '../src/tuning.js';
import { STEP_SECONDS } from './simulate.mjs';

const REST = { x: 0, y: 0, isHeld: false, isPressed: false };
const HOLD = { ...REST, isHeld: true };
const PRESS = { ...REST, isPressed: true };
const { fire, walls } = TUNING;
const stepsIn = (seconds) => Math.round(seconds / STEP_SECONDS);

// 一局开始的状态，changes[index] 改变玩家 index
function createRound(...changes) {
  const round = createRoundState('duo', TUNING);
  return { ...round, players: round.players.map((player, index) => ({ ...player, ...changes[index] })) };
}

// 走 count 步，每一步使用同样的 inputs。返回 { round, events }，events 是全部步里发生的事
function run(round, inputs, count) {
  let current = round;
  const events = [];
  for (let step = 0; step < count; step += 1) {
    const next = stepRound(current, inputs, STEP_SECONDS, TUNING);
    current = next.round;
    events.push(...next.events);
  }
  return { round: current, events };
}

const idsOf = (events, player) => events.filter((event) => event.player === player).map(({ id }) => id);
const mirrorX = (x) => fire.x * 2 - x;

// 两个玩家面对面，相距 gap，都在墙里面。蓄力的时间由 runUps 给出，下一步都松开
function faceToFace(gap, runUps) {
  return createRound(
    { x: fire.x - gap / 2, y: fire.y, facing: { x: 1, y: 0 }, runUpSeconds: runUps[0] },
    { x: fire.x + gap / 2, y: fire.y, facing: { x: -1, y: 0 }, runUpSeconds: runUps[1] },
  );
}

test('the game offers rounds for two', () => {
  assert.deepEqual(OFFERED_MODES, ['duo']);
  assert.equal(MODE_PLAYER_COUNTS.duo, 2);
  assert.throws(() => createRoundState('trio', TUNING), /Unknown mode "trio"/);
});

test('a round starts with both players outside, no warm seconds and the two doorways', () => {
  const round = createRoundState('duo', TUNING);
  assert.equal(round.secondsLeft, TUNING.roundSeconds);
  assert.deepEqual(round.openings, TUNING.doorways);
  for (const player of round.players) {
    assert.equal(isWithinWalls(player, TUNING), false);
    assert.equal(player.warmSeconds, 0);
  }
});

test('a step leaves the round it was given unchanged', () => {
  const round = createRound();
  const before = structuredClone(round);
  stepRound(round, [{ ...HOLD, x: 1, y: 1 }, PRESS], STEP_SECONDS, TUNING);
  assert.deepEqual(round, before);
});

test('steering has eight directions of the same speed', () => {
  assert.equal(toEightDirections({ x: 0, y: 0 }), null);
  assert.deepEqual(toEightDirections({ x: 0.9, y: 0.1 }), { x: 1, y: 0 });
  const slanted = toEightDirections({ x: 1, y: 1 });
  assert.ok(Math.abs(Math.hypot(slanted.x, slanted.y) - 1) < 1e-9);
  const { round } = run(createRound(), [{ ...REST, x: 0, y: 1 }, REST], 60);
  assert.ok(Math.abs(round.players[0].y - TUNING.starts[0].y - TUNING.player.walkSpeed) < 1e-6);
});

test('a player walks through a doorway and stops at a wall', () => {
  const right = { ...REST, x: 1 };
  const inside = run(createRound(), [right, REST], 60).round.players[0];
  assert.ok(isWithinWalls(inside, TUNING), 'the doorway of player 1 lies straight ahead of the start');
  const blocked = run(createRound({ y: walls.bottom - 30 }), [right, REST], 60).round.players[0];
  assert.ok(blocked.x <= walls.left, `the wall stops the player at ${blocked.x}`);
});

test('the warm seconds of a player run while this player alone is within the walls', () => {
  const inside = { x: fire.x, y: fire.y };
  const alone = run(createRound({ ...inside }), [REST, REST], 60);
  assert.ok(Math.abs(alone.round.players[0].warmSeconds - 1) < 1e-6);
  assert.equal(alone.round.players[1].warmSeconds, 0);
  assert.deepEqual(idsOf(alone.events, 0), ['warm'], 'each whole second is an event');
  const together = run(createRound({ ...inside }, { x: fire.x + 100, y: fire.y }), [REST, REST], 60);
  assert.deepEqual(together.round.players.map(({ warmSeconds }) => warmSeconds), [0, 0]);
  assert.equal(aloneInside(together.round.players, TUNING), -1);
});

test('the last ten seconds count double', () => {
  const round = { ...createRound({ x: fire.x, y: fire.y }), secondsLeft: TUNING.finale.seconds + STEP_SECONDS };
  const { round: last, events } = run(round, [REST, REST], 61);
  assert.equal(events.filter(({ id }) => id === 'finale').length, 1);
  assert.ok(Math.abs(last.players[0].warmSeconds - (TUNING.finale.factor + STEP_SECONDS)) < 1e-6);
});

test('a key let go early gives a small dash, and a full run-up gives a big one', () => {
  const place = { x: 200, y: 540, facing: { x: 1, y: 0 } };
  const small = run(run(createRound(place), [HOLD, REST], 10).round, [REST, REST], 60);
  assert.deepEqual(idsOf(small.events, 0), ['dash', 'miss']);
  const smallTravel = small.round.players[0].x - place.x;
  const filled = run(createRound(place), [HOLD, REST], stepsIn(TUNING.runUp.fullSeconds));
  assert.deepEqual(idsOf(filled.events, 0), ['runUp', 'full']);
  const big = run(filled.round, [REST, REST], 60);
  assert.deepEqual(idsOf(big.events, 0), ['bigDash', 'miss']);
  const bigTravel = big.round.players[0].x - place.x;
  assert.ok(Math.abs(smallTravel - TUNING.dash.speed * TUNING.dash.smallSeconds) < TUNING.dash.speed * STEP_SECONDS * 1.01, `${smallTravel}`);
  assert.ok(Math.abs(bigTravel - TUNING.dash.speed * TUNING.dash.fullSeconds) < TUNING.dash.speed * STEP_SECONDS * 1.01, `${bigTravel}`);
});

test('a press and a release within one step give a small dash at once', () => {
  const { round, events } = run(createRound(), [PRESS, REST], 1);
  assert.equal(round.players[0].state, 'dashing');
  assert.deepEqual(idsOf(events, 0), ['runUp', 'dash']);
});

test('a full run-up that is held too long ends without a dash', () => {
  const { round, events } = run(createRound(), [HOLD, REST], stepsIn(TUNING.runUp.fullSeconds + TUNING.runUp.staysFullSeconds) + 2);
  assert.deepEqual(idsOf(events, 0), ['runUp', 'full', 'lastBreath', 'breathless']);
  assert.equal(round.players[0].state, 'standing');
  assert.equal(round.players[0].dashes, 0);
});

test('a big dash throws the rival through the wall, and the body leaves a hole that everyone can walk through', () => {
  const round = createRound({ x: fire.x + 40, y: fire.y, facing: { x: 1, y: 0 }, runUpSeconds: TUNING.runUp.fullSeconds }, { x: fire.x + 120, y: fire.y });
  const { round: last, events } = run(round, [REST, REST], 60);
  assert.ok(idsOf(events, 0).includes('throw'));
  const hole = events.find(({ id }) => id === 'hole');
  assert.equal(hole.player, 1);
  assert.equal(hole.x, walls.right);
  assert.equal(last.openings.length, TUNING.doorways.length + 1);
  assert.equal(last.players[1].state, 'snow');
  assert.equal(isWithinWalls(last.players[1], TUNING), false);
  assert.equal(last.players[0].throws, 1);
  const leaving = run({ ...last, players: [{ ...last.players[0], x: walls.right - 30, y: hole.y, state: 'foot' }, last.players[1]] }, [{ ...REST, x: 1 }, REST], 30);
  assert.ok(leaving.round.players[0].x > walls.right, 'the hole lets a player through');
});

test('a small dash pushes the rival, who keeps the run-up while the key stays down', () => {
  const round = createRound({ x: fire.x - 80, y: fire.y, facing: { x: 1, y: 0 }, runUpSeconds: 0.2 }, { x: fire.x, y: fire.y, runUpSeconds: 0.3 });
  const { round: last, events } = run(round, [REST, HOLD], 12);
  assert.ok(idsOf(events, 0).includes('push'));
  assert.equal(last.players[1].state, 'pushed');
  assert.ok(last.players[1].runUpSeconds > 0.3);
});

test('when two big dashes meet, the longer run-up throws the other', () => {
  const longer = TUNING.runUp.fullSeconds + 0.3;
  for (const winner of [0, 1]) {
    const runUps = winner === 0 ? [longer, TUNING.runUp.fullSeconds] : [TUNING.runUp.fullSeconds, longer];
    const { round, events } = run(faceToFace(200, runUps), [REST, REST], 20);
    assert.equal(events.find(({ id }) => id === 'clash').winner, winner);
    assert.deepEqual(round.players.map(({ throws }) => throws), winner === 0 ? [1, 0] : [0, 1]);
  }
});

test('when two run-ups of the same length meet, both players fly', () => {
  const { round, events } = run(faceToFace(200, [TUNING.runUp.fullSeconds, TUNING.runUp.fullSeconds]), [REST, REST], 20);
  assert.equal(events.find(({ id }) => id === 'clash').winner, null);
  assert.deepEqual(round.players.map(({ state }) => state), ['flying', 'flying']);
});

test('the rules treat both players the same: a mirrored round gives the mirrored result', () => {
  const near = { x: fire.x - 90, y: fire.y, facing: { x: 1, y: 0 }, runUpSeconds: 0.9 };
  const far = { x: fire.x + 110, y: fire.y, facing: { x: -1, y: 0 }, runUpSeconds: 0.8 };
  const mirrored = (player) => ({ ...player, x: mirrorX(player.x), facing: { x: -player.facing.x, y: 0 } });
  const inputs = [REST, { ...HOLD, y: 1 }];
  const one = run(createRound(near, far), inputs, 90).round.players;
  const other = run(createRound(mirrored(far), mirrored(near)), inputs.toReversed(), 90).round.players;
  for (const [player, twin] of [[one[0], other[1]], [one[1], other[0]]]) {
    assert.equal(player.state, twin.state);
    assert.ok(Math.abs(player.x - mirrorX(twin.x)) < 1e-6 && Math.abs(player.y - twin.y) < 1e-6);
  }
});

test('each press in the snow shortens it, and a player who got up cannot be hit for a moment', () => {
  const inSnow = { x: 200, y: 540, state: 'snow', stateSecondsLeft: TUNING.snow.seconds };
  const waiting = run(createRound(inSnow), [REST, REST], stepsIn(TUNING.snow.seconds) - 1).round.players[0];
  assert.equal(waiting.state, 'snow');
  const presses = 5;
  let round = createRound(inSnow);
  for (let press = 0; press < presses; press += 1) round = run(round, [PRESS, REST], 1).round;
  const saved = TUNING.snow.seconds - round.players[0].stateSecondsLeft - presses * STEP_SECONDS;
  assert.ok(Math.abs(saved - presses * TUNING.snow.digSeconds) < 1e-6);
  const up = run(round, [REST, REST], stepsIn(TUNING.snow.seconds)).round.players[0];
  assert.equal(up.state, 'foot');

  const attack = createRound({ x: fire.x - 80, y: fire.y, facing: { x: 1, y: 0 }, runUpSeconds: 0.8 }, { x: fire.x, y: fire.y, safeSecondsLeft: TUNING.snow.safeSeconds });
  const { round: last, events } = run(attack, [REST, REST], 30);
  assert.equal(events.find(({ id }) => id === 'miss').reason, 'safe');
  assert.equal(last.players[1].state, 'foot');
});

test('a throw counts for the result only when the thrown player stood within the walls', () => {
  const runUpSeconds = TUNING.runUp.fullSeconds;
  const throwAt = (x, y) => run(createRound({ x, y, facing: { x: 1, y: 0 }, runUpSeconds }, { x: x + 80, y }), [REST, REST], 60).round.players;
  const [inside, thrownInside] = throwAt(fire.x - 40, fire.y);
  assert.deepEqual([inside.throws, inside.allThrows, thrownInside.state], [1, 1, 'snow']);
  const [outside, thrownOutside] = throwAt(200, 540);
  assert.deepEqual([outside.throws, outside.allThrows, thrownOutside.state], [0, 1, 'snow']);
});

test('a press that begins in the snow or just after it gives no short dash, and a full hold dashes', () => {
  const press = { ...HOLD, isPressed: true };
  const gotUp = run(createRound({ x: 200, y: 540, state: 'snow', stateSecondsLeft: STEP_SECONDS }), [REST, REST], 1).round;
  assert.equal(gotUp.players[0].state, 'foot');
  // 站起来 waitSeconds 之后按下，按住 holdSeconds 再松开
  const dashAfter = (waitSeconds, holdSeconds) => {
    const waited = run(gotUp, [REST, REST], stepsIn(waitSeconds)).round;
    const held = run(run(waited, [press, REST], 1).round, [HOLD, REST], stepsIn(holdSeconds) - 1).round;
    return run(held, [REST, REST], 1);
  };
  for (const waitSeconds of [0, 0.15, TUNING.snow.noHopSeconds - STEP_SECONDS]) {
    const { round, events } = dashAfter(waitSeconds, 0.2);
    assert.deepEqual([round.players[0].state, round.players[0].dashes, round.players[0].runUpSeconds], ['foot', 0, 0], `${waitSeconds} s`);
    assert.deepEqual(idsOf(events, 0), ['refused'], `${waitSeconds} s`);
  }
  assert.deepEqual(idsOf(dashAfter(0.35, 0.2).events, 0), ['dash']);
  assert.deepEqual(idsOf(dashAfter(0.1, TUNING.runUp.fullSeconds).events, 0), ['bigDash']);

  // 在雪里按下，一直按到站起来之后
  const inSnow = createRound({ x: 200, y: 540, state: 'snow', stateSecondsLeft: 0.2 });
  const heldSinceSnow = (holdSeconds) => run(run(run(inSnow, [press, REST], 1).round, [HOLD, REST], stepsIn(holdSeconds)).round, [REST, REST], 1);
  const early = heldSinceSnow(0.5);
  assert.deepEqual([early.round.players[0].state, early.round.players[0].dashes], ['foot', 0]);
  assert.deepEqual(idsOf(early.events, 0), ['refused']);
  assert.deepEqual(idsOf(heldSinceSnow(1).events, 0), ['bigDash']);

  // 一次按下与松开都在一步里
  assert.equal(run(gotUp, [PRESS, REST], 1).round.players[0].dashes, 0);
});

test('a dash that hits nobody tells its reason', () => {
  const dash = (player, rival) => run(createRound({ facing: { x: 1, y: 0 }, ...player }, rival), [REST, REST], 40).events.find(({ id }) => id === 'miss').reason;
  const full = TUNING.runUp.fullSeconds;
  assert.equal(dash({ x: 200, y: 540, runUpSeconds: full }, { x: 1100, y: 540 }), 'nobody');
  assert.equal(dash({ x: 200, y: 540, runUpSeconds: 0.1 }, { x: 400, y: 540 }), 'small');
  assert.equal(dash({ x: walls.left - 40, y: walls.bottom - 30, runUpSeconds: full }, { x: fire.x, y: walls.bottom - 30 }), 'wall');
  assert.equal(dash({ x: 200, y: 540, runUpSeconds: full }, { x: 300, y: 540, state: 'snow', stateSecondsLeft: 5 }), 'down');
});

test('a clash says whether both run-ups were full, and the hits in it belong to the clash', () => {
  const { fullSeconds } = TUNING.runUp;
  for (const [runUps, isFullClash, hit] of [[[1, fullSeconds], true, 'throw'], [[0.2, fullSeconds], false, 'throw'], [[0.2, 0.3], false, 'push']]) {
    const { events } = run(faceToFace(120, runUps), [REST, REST], 20);
    assert.equal(events.find(({ id }) => id === 'clash').isFullClash, isFullClash);
    assert.equal(events.find(({ id }) => id === hit).inClash, true);
  }
});

test('the legs in the snow kick, and a key held down there is told to press', () => {
  const { events } = run(createRound({ x: 200, y: 540, state: 'snow', stateSecondsLeft: TUNING.snow.seconds }), [HOLD, REST], stepsIn(TUNING.snow.seconds) - 1);
  const ids = idsOf(events, 0);
  assert.equal(ids.filter((id) => id === 'kick').length, Math.ceil(TUNING.snow.seconds / TUNING.snow.kickSeconds) - 1);
  assert.equal(ids.filter((id) => id === 'holdInSnow').length, 1);
});

test('a press that cannot work is refused', () => {
  const { events } = run(createRound({ state: 'standing', stateSecondsLeft: 1 }), [PRESS, REST], 1);
  assert.deepEqual(idsOf(events, 0), ['refused']);
});

test('a pause drops the run-ups', () => {
  assert.equal(dropRunUps(createRound({ runUpSeconds: 0.5 })).players[0].runUpSeconds, 0);
});

test('the round ends when the time is up, and a lead under one second is a draw', () => {
  const { round } = run({ ...createRound(), secondsLeft: 1 }, [REST, REST], 59);
  assert.equal(roundEndReason(round), null);
  const last = run(round, [REST, REST], 1).round;
  assert.equal(last.secondsLeft, 0);
  assert.equal(roundEndReason(last), 'timeUp');
  const leaderAt = (...warm) => leaderOf(warm.map((warmSeconds) => ({ warmSeconds })), TUNING);
  assert.equal(leaderAt(10, 10.9), null);
  assert.equal(leaderAt(10, 11), 1);
  assert.equal(leaderAt(11, 10), 0);
  assert.deepEqual(roundResult(createRound({ warmSeconds: 12.34, throws: 3 }), 'timeUp', TUNING), {
    reason: 'timeUp',
    mode: 'duo',
    players: [{ warmSeconds: 12.34, throws: 3 }, { warmSeconds: 0, throws: 0 }],
    newHoles: 0,
    leader: 0,
  });
});

test('the tenths on the screen decide the round', () => {
  const leaderAt = (...warm) => leaderOf(warm.map((warmSeconds) => ({ warmSeconds })), TUNING);
  assert.equal(leaderAt(28.8, 27.85), 0, 'the screen reads 28.8 and 27.8');
  assert.equal(leaderAt(28.7, 27.8), null, 'the screen reads 28.7 and 27.8');
});

test('at the touch the longer hold throws, whether its key is down or has just come up', () => {
  const [longer, shorter] = [1.2, 0.9];
  // 蓄力较短的玩家先松开，较长的玩家晚 lateSteps 步松开；最后一项是一直按着
  for (const lateSteps of [0, 2, 4, 6, 40]) {
    for (const winner of [0, 1]) {
      let round = faceToFace(70, winner === 0 ? [longer, shorter] : [shorter, longer]);
      const events = [];
      for (let step = 0; step < 20; step += 1) {
        const input = step < lateSteps ? HOLD : REST;
        const next = run(round, winner === 0 ? [input, REST] : [REST, input], 1);
        round = next.round;
        events.push(...next.events);
      }
      const label = `player ${winner + 1} lets go ${lateSteps} steps later`;
      const clash = events.find(({ id }) => id === 'clash');
      assert.equal(clash.winner, winner, label);
      assert.ok(clash.holds[winner] > clash.holds[1 - winner], label);
      assert.deepEqual(round.players.map(({ throws }) => throws), winner === 0 ? [1, 0] : [0, 1], label);
      assert.equal(events.some(({ id }) => id === 'miss'), false, `${label}: the lost dash is told by the clash alone`);
      assert.ok(isWithinWalls(round.players[winner], TUNING), `${label}: the winner stays`);
    }
  }
});

test('a wall protects the player behind it, and a doorway does not', () => {
  const full = TUNING.runUp.fullSeconds;
  const facing = { x: 0, y: 1 };
  const behindWall = createRound({ x: fire.x, y: 240, facing, runUpSeconds: full }, { x: fire.x, y: 288 });
  assert.equal(run(behindWall, [REST, REST], 30).round.players[1].state, 'foot');
  const [doorway] = TUNING.doorways;
  const inDoorway = createRound({ x: doorway.x - 60, y: doorway.y, facing: { x: 1, y: 0 }, runUpSeconds: full }, { x: doorway.x + 20, y: doorway.y });
  assert.ok(idsOf(run(inDoorway, [REST, REST], 30).events, 0).includes('throw'));
});

test('two equal holds count as a throw for nobody', () => {
  const { round } = run(faceToFace(200, [1, 1]), [REST, REST], 20);
  assert.deepEqual(round.players.map(({ throws, clashesLostInARow }) => [throws, clashesLostInARow]), [[0, 0], [0, 0]]);
});

test('the clashes lost in a row count up, and an own throw sets them back', () => {
  const lost = run(faceToFace(120, [0.8, 1.2]), [REST, REST], 10).round;
  assert.deepEqual(lost.players.map(({ clashesLostInARow }) => clashesLostInARow), [1, 0]);
  const again = faceToFace(120, [0.8, 1.2]);
  again.players[0].clashesLostInARow = 1;
  assert.equal(run(again, [REST, REST], 10).round.players[0].clashesLostInARow, 2);
  const won = faceToFace(120, [1.2, 0.8]);
  won.players[0].clashesLostInARow = 2;
  assert.equal(run(won, [REST, REST], 10).round.players[0].clashesLostInARow, 0);
});

test('a player who is pushed still hears that the face is red, and a press without a run-up is refused there', () => {
  const pushed = { state: 'pushed', stateSecondsLeft: TUNING.push.seconds, direction: { x: 1, y: 0 } };
  const filling = run(createRound({ ...pushed, runUpSeconds: TUNING.runUp.fullSeconds - 0.05 }), [HOLD, REST], 6);
  assert.deepEqual(idsOf(filling.events, 0), ['full']);
  assert.deepEqual(idsOf(run(createRound(pushed), [PRESS, REST], 1).events, 0), ['refused']);
});

test('a small dash at a player who cannot be hit belongs to no clash', () => {
  const round = faceToFace(100, [0.2, 0.2]);
  round.players[1].safeSecondsLeft = 0.5;
  const { events } = run(round, [REST, REST], 10);
  assert.equal(events.find(({ id }) => id === 'clash'), undefined);
  assert.equal(events.find(({ id }) => id === 'push').inClash, false);
});

test('walking against a closed wall is told after half a second, and again after three seconds', () => {
  const blocked = createRound({ x: walls.left - 1, y: walls.bottom - 30 });
  const right = { ...REST, x: 1 };
  const countIn = (seconds) => run(blocked, [right, REST], stepsIn(seconds)).events.filter(({ id }) => id === 'blocked').length;
  assert.deepEqual([countIn(0.4), countIn(0.7), countIn(3.3), countIn(3.7)], [0, 1, 1, 2]);
  assert.deepEqual(idsOf(run(createRound(), [right, REST], 60).events, 0), [], 'a doorway lets the player through');
});

test('the line of each wall lies outside, on all four sides', () => {
  const middle = { x: fire.x, y: fire.y };
  for (const place of [{ x: walls.left }, { x: walls.right }, { y: walls.top }, { y: walls.bottom }]) assert.equal(isWithinWalls({ ...middle, ...place }, TUNING), false);
  assert.equal(isWithinWalls({ ...middle, x: walls.right - 1e-9 }, TUNING), false);
});

test('holds of 0.8, 1.0, 1.25 and 1.5 seconds have four different faces', () => {
  const steamAt = (runUpSeconds) => steamOf({ state: 'foot', runUpSeconds }, TUNING);
  assert.deepEqual([0.5, 0.8, 1, 1.25, 1.5].map(steamAt), [-1, 0, 1, 2, 3]);
});

test('warm seconds show tenths and are never rounded up', () => {
  assert.equal(tenthsOf(0), '0.0');
  assert.equal(tenthsOf(12.39), '12.3');
  assert.equal(tenthsOf(0.1 + 0.2), '0.3');
});

test('a short touch that stays in place is a tap', () => {
  const { tapMilliseconds, tapTravel } = TUNING.input;
  assert.ok(isTap(tapMilliseconds, tapTravel, TUNING));
  assert.ok(!isTap(tapMilliseconds + 1, 0, TUNING));
  assert.ok(!isTap(10, tapTravel + 1, TUNING));
});
