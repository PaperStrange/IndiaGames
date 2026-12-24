import assert from 'node:assert/strict';
import { test } from 'node:test';
import { DEMO_MODE, MODE_PLAYER_COUNTS, OFFERED_MODES } from '../src/modes.js';
import {
  advanceRound,
  canDash,
  chasedPlayerIndex,
  comboMultiplier,
  createRoundState,
  endingProgress,
  isDashRefused,
  isDecisive,
  isIn,
  isTap,
  pickupMote,
  pickupScore,
  ROUND_PHASES,
  roundEndReason,
  roundPhase,
  roundResult,
  settleLead,
  shadeSpawnDelay,
  shadeSpeed,
  smashScore,
  startDash,
  touchShade,
} from '../src/rules.js';
import { TUNING } from '../src/tuning.js';

// 刚刚开始的一局，dash 还不能用的那段时间已经过去
const createOpenRound = (mode) => advanceRound(createRoundState(mode, TUNING), TUNING.opening.safeSeconds, TUNING).round;

// 让玩家 index 连续被 shade 碰到，直到出局；每两次之间等过无敌时间
function loseEveryLife(round, index) {
  let current = round;
  const outcomes = [];
  while (isIn(current.players[index])) {
    const touched = touchShade(current, index, TUNING);
    outcomes.push(touched.outcome);
    current = advanceRound(touched.round, TUNING.player.safeSeconds, TUNING).round;
  }
  return { round: current, outcomes };
}

test('every offered mode has a player count, and the first one is the default', () => {
  assert.ok(OFFERED_MODES.length > 0);
  for (const mode of OFFERED_MODES) assert.ok(MODE_PLAYER_COUNTS[mode] > 0, `${mode} has a player count`);
  assert.equal(MODE_PLAYER_COUNTS.solo, 1);
  assert.equal(MODE_PLAYER_COUNTS.duo, 2);
});

test('the demo behind the title uses the offered mode with the most players', () => {
  assert.ok(OFFERED_MODES.includes(DEMO_MODE));
  assert.equal(MODE_PLAYER_COUNTS[DEMO_MODE], Math.max(...OFFERED_MODES.map((mode) => MODE_PLAYER_COUNTS[mode])));
});

test('a round holds one entry per player with full lives, and an unknown mode stops at once', () => {
  const solo = createRoundState('solo', TUNING);
  const duo = createRoundState('duo', TUNING);
  assert.equal(solo.mode, 'solo');
  assert.equal(solo.players.length, 1);
  assert.equal(duo.players.length, 2);
  for (const player of duo.players) {
    assert.equal(player.score, 0);
    assert.equal(player.lives, TUNING.player.lives);
    assert.equal(player.dashSecondsLeft, 0);
  }
  assert.equal(duo.secondsLeft, TUNING.roundSeconds);
  assert.throws(() => createRoundState('trio', TUNING), /Unknown mode "trio"/);
});

test('a mote counts for the player who touches it', () => {
  const round = createRoundState('duo', TUNING);
  const { round: after, gained } = pickupMote(round, 1, TUNING);
  assert.equal(gained, pickupScore(1, TUNING));
  assert.equal(after.players[1].score, gained);
  assert.equal(after.players[1].collected, 1);
  assert.equal(after.players[1].combo, 1);
  assert.deepEqual(after.players[0], round.players[0]);
  assert.equal(round.players[1].score, 0, 'the round passed in stays as it was');
});

test("a shade's touch costs that player a life, and a dash breaks the shade instead", () => {
  const round = createOpenRound('duo');
  const hit = touchShade(round, 0, TUNING);
  assert.equal(hit.outcome, 'hit');
  assert.equal(hit.round.players[0].lives, TUNING.player.lives - 1);
  assert.equal(hit.round.players[1].lives, TUNING.player.lives);
  assert.equal(touchShade(hit.round, 0, TUNING).outcome, 'none', 'no second loss while the player is safe');

  const dashing = startDash(round, 1, TUNING);
  assert.equal(dashing.players[1].dashes, 1);
  assert.equal(startDash(dashing, 1, TUNING), null, 'no second dash during the cooldown');
  const smash = touchShade(dashing, 1, TUNING);
  assert.equal(smash.outcome, 'smash');
  assert.equal(smash.gained, smashScore(0, TUNING));
  assert.equal(smash.round.players[1].lives, TUNING.player.lives);
  assert.equal(smash.round.players[1].score, smash.gained);
});

test('at the start of a round every dash is refused while the clock runs, and the first press after that time dashes', () => {
  const { safeSeconds } = TUNING.opening;
  assert.ok(safeSeconds > 0 && safeSeconds < TUNING.shade.firstSpawnSeconds, 'every player can dash before the first shade shows');
  const fresh = createRoundState('duo', TUNING);
  for (const seconds of [0, safeSeconds / 2, safeSeconds - 0.05]) {
    const { round } = advanceRound(fresh, seconds, TUNING);
    assert.equal(round.secondsLeft, TUNING.roundSeconds - seconds, 'the clock runs on');
    for (const index of [0, 1]) {
      assert.equal(canDash(round, index), false);
      assert.equal(startDash(round, index, TUNING), null, `player ${index + 1} does not dash after ${seconds} seconds`);
      assert.equal(isDashRefused(round, index), true, `the press of player ${index + 1} after ${seconds} seconds gets its answer`);
    }
  }
  const open = createOpenRound('duo');
  for (const index of [0, 1]) {
    assert.equal(canDash(open, index), true);
    assert.equal(startDash(open, index, TUNING).players[index].dashes, 1);
  }
});

test('a dash is refused during the cooldown of a player who is in, and at no other time after the start', () => {
  const round = createOpenRound('duo');
  assert.equal(isDashRefused(round, 0), false, 'a player who can dash is not refused');
  const dashing = startDash(round, 0, TUNING);
  assert.equal(isDashRefused(dashing, 0), true);
  assert.equal(isDashRefused(dashing, 1), false, 'the other player has a cooldown of their own');
  assert.equal(isDashRefused({ ...dashing, finished: true }, 0), false, 'a finished round refuses nothing');
  const cooled = advanceRound(dashing, TUNING.dash.cooldownSeconds, TUNING).round;
  assert.equal(isDashRefused(cooled, 0), false, 'the cooldown is over');
  const out = loseEveryLife(round, 0).round;
  const outDuringCooldown = { ...out, players: [{ ...out.players[0], dashCooldownSecondsLeft: 0.1 }, out.players[1]] };
  assert.equal(isDashRefused(outDuringCooldown, 0), false, 'a player who is out gets no answer');
});

test('a player without lives is out while the other plays on, and the round ends when every player is out', () => {
  const round = createRoundState('duo', TUNING);
  const first = loseEveryLife(round, 0);
  assert.deepEqual(first.outcomes, [...Array(TUNING.player.lives - 1).fill('hit'), 'out']);
  assert.equal(isIn(first.round.players[0]), false);
  assert.equal(isIn(first.round.players[1]), true);
  assert.equal(roundEndReason(first.round), null, 'the round goes on with one player in');
  assert.equal(touchShade(first.round, 0, TUNING).outcome, 'none', 'a player who is out is no longer touched');
  assert.equal(startDash(first.round, 0, TUNING), null, 'a player who is out does not dash');
  assert.equal(pickupMote(first.round, 1, TUNING).round.players[1].collected, 1, 'the other player still gathers');

  const second = loseEveryLife(first.round, 1);
  assert.equal(roundEndReason(second.round), 'caught');
});

test('the round ends when the time is up', () => {
  const round = createRoundState('duo', TUNING);
  assert.equal(roundEndReason(round), null);
  const { round: late } = advanceRound(round, TUNING.roundSeconds + 1, TUNING);
  assert.equal(late.secondsLeft, 0);
  assert.equal(roundEndReason(late), 'timeUp');
});

test('a round goes through its phases in order: the opening, the play and the last seconds', () => {
  const { opening, ending, roundSeconds } = TUNING;
  assert.ok(opening.safeSeconds + ending.seconds < roundSeconds, 'each phase has its own time');
  const phaseAfter = (seconds) => roundPhase(advanceRound(createRoundState('duo', TUNING), seconds, TUNING).round, TUNING);
  assert.deepEqual([0, opening.safeSeconds, roundSeconds - ending.seconds].map(phaseAfter), ROUND_PHASES);
  assert.equal(phaseAfter(opening.safeSeconds / 2), 'opening');
  assert.equal(phaseAfter(roundSeconds - ending.seconds - 0.1), 'playing');
  assert.equal(phaseAfter(roundSeconds), 'ending');
});

test('the progress of the ending runs from 0 to 1, and before the ending there is none', () => {
  const { ending, roundSeconds } = TUNING;
  const progressAfter = (seconds) => endingProgress(advanceRound(createRoundState('duo', TUNING), seconds, TUNING).round, TUNING);
  assert.deepEqual([0, roundSeconds - ending.seconds - 0.1].map(progressAfter), [null, null]);
  assert.deepEqual([ending.seconds, ending.seconds / 2, 0].map((secondsLeft) => progressAfter(roundSeconds - secondsLeft)), [0, 0.5, 1]);
});

test('the gains of one step are decisive when they take the lead from the other player in the ending', () => {
  const pickUp = (index) => (round) => pickupMote(round, index, TUNING).round;
  const smash = (index) => (round) => touchShade(startDash(round, index, TUNING), index, TUNING).round;
  // 一步里的得分按顺序发生，全部算完之后决定谁领先
  const playStep = (before, ...gains) => {
    const scored = gains.reduce((round, gain) => gain(round), before);
    const after = settleLead(scored);
    return { after, isDecisive: isDecisive(scored, after, TUNING) };
  };
  const inEnding = advanceRound(createRoundState('duo', TUNING), TUNING.roundSeconds - TUNING.ending.seconds, TUNING).round;
  const first = playStep(inEnding, pickUp(0));
  assert.equal(first.isDecisive, false, 'the first player who leads takes the lead from nobody');
  const tied = playStep(first.after, pickUp(1));
  assert.equal(tied.isDecisive, false, 'a tie leaves the lead where it was');
  assert.equal(playStep(tied.after, pickUp(0)).isDecisive, false, 'the player who led before the tie leads on');
  assert.equal(playStep(tied.after, smash(1)).isDecisive, true, 'a broken shade counts as well');
  const overtaken = playStep(tied.after, pickUp(1));
  assert.equal(overtaken.isDecisive, true);
  assert.equal(overtaken.after.lastLeader, 1, 'the player who did it leads now');

  // 同一步里两个玩家都得分：玩家 1 的得分先算，他只在两次计算之间领先
  assert.equal(playStep(overtaken.after, smash(0), smash(1)).isDecisive, false, 'the leader before the step leads after it');
  const drawn = playStep(overtaken.after, smash(0), smash(1), pickUp(0));
  assert.deepEqual(drawn.after.players.map(({ score }) => score), [70, 70]);
  assert.equal(drawn.isDecisive, false, 'the step ends in a tie');
  assert.equal(playStep(drawn.after, pickUp(1)).isDecisive, false, 'the leader before the tie leads on');
  assert.equal(playStep(drawn.after, pickUp(0)).isDecisive, true);

  const early = playStep(playStep(createOpenRound('duo'), pickUp(0)).after, pickUp(1)).after;
  assert.equal(playStep(early, pickUp(1)).isDecisive, false, 'before the ending there is time to answer');

  const alone = advanceRound(createRoundState('solo', TUNING), TUNING.roundSeconds - TUNING.ending.seconds, TUNING).round;
  assert.equal(playStep(playStep(alone, pickUp(0)).after, pickUp(0)).isDecisive, false, 'a player alone has nobody to overtake');
});

test('time runs down each timer, ends a combo after its window and asks for shades on schedule', () => {
  const round = pickupMote(startDash(createOpenRound('solo'), 0, TUNING), 0, TUNING).round;
  const step = advanceRound(round, TUNING.dash.seconds, TUNING);
  assert.equal(step.round.players[0].dashSecondsLeft, 0);
  assert.equal(step.round.players[0].combo, 1);
  const later = advanceRound(step.round, TUNING.combo.windowSeconds, TUNING);
  assert.equal(later.round.players[0].combo, 0);
  assert.equal(later.round.players[0].dashCooldownSecondsLeft, 0);

  const fresh = createRoundState('solo', TUNING);
  assert.equal(advanceRound(fresh, TUNING.shade.firstSpawnSeconds / 2, TUNING).spawnShade, false);
  const spawned = advanceRound(fresh, TUNING.shade.firstSpawnSeconds, TUNING);
  assert.equal(spawned.spawnShade, true);
  assert.equal(spawned.round.spawnSecondsLeft, shadeSpawnDelay(TUNING.shade.firstSpawnSeconds, TUNING));
});

test('each shade chases the nearest player who is still in', () => {
  const round = createRoundState('duo', TUNING);
  const points = [{ x: 100, y: 100 }, { x: 900, y: 100 }];
  assert.equal(chasedPlayerIndex({ x: 150, y: 120 }, points, round.players), 0);
  assert.equal(chasedPlayerIndex({ x: 800, y: 120 }, points, round.players), 1);
  const firstOut = loseEveryLife(round, 0).round;
  assert.equal(chasedPlayerIndex({ x: 150, y: 120 }, points, firstOut.players), 1);
  const bothOut = loseEveryLife(firstOut, 1).round;
  assert.equal(chasedPlayerIndex({ x: 150, y: 120 }, points, bothOut.players), -1);
});

test('the result gives each score, the total and the leader, or no leader for a tie', () => {
  const round = createRoundState('duo', TUNING);
  const ahead = pickupMote(pickupMote(round, 1, TUNING).round, 1, TUNING).round;
  const led = roundResult(pickupMote(ahead, 0, TUNING).round, 'timeUp');
  assert.equal(led.reason, 'timeUp');
  assert.equal(led.mode, 'duo');
  assert.deepEqual(
    led.players.map((player) => player.score),
    [pickupScore(1, TUNING), pickupScore(1, TUNING) + pickupScore(2, TUNING)],
  );
  assert.equal(led.total, led.players[0].score + led.players[1].score);
  assert.equal(led.leader, 1);

  const tied = roundResult(pickupMote(pickupMote(round, 0, TUNING).round, 1, TUNING).round, 'caught');
  assert.equal(tied.players[0].score, tied.players[1].score);
  assert.equal(tied.leader, null);

  const solo = roundResult(pickupMote(createRoundState('solo', TUNING), 0, TUNING).round, 'timeUp');
  assert.equal(solo.total, solo.players[0].score);
  assert.equal(solo.leader, 0);
});

test('combo multiplier rises every step and stops at the maximum', () => {
  assert.equal(comboMultiplier(0, TUNING), 1);
  assert.equal(comboMultiplier(TUNING.combo.step, TUNING), 2);
  assert.equal(comboMultiplier(TUNING.combo.step * 100, TUNING), TUNING.combo.maxMultiplier);
});

test('scores scale with the combo multiplier', () => {
  assert.equal(pickupScore(0, TUNING), TUNING.mote.score);
  assert.equal(pickupScore(TUNING.combo.step, TUNING), TUNING.mote.score * 2);
  assert.equal(smashScore(TUNING.combo.step, TUNING), TUNING.shade.smashScore * 2);
});

test('shades speed up over the round and stop at the maximum speed', () => {
  assert.equal(shadeSpeed(0, TUNING), TUNING.shade.speed);
  assert.ok(shadeSpeed(10, TUNING) > shadeSpeed(0, TUNING));
  assert.equal(shadeSpeed(100000, TUNING), TUNING.shade.maxSpeed);
});

test('shades spawn faster over the round and stop at the minimum delay', () => {
  assert.equal(shadeSpawnDelay(0, TUNING), TUNING.shade.spawnSeconds);
  assert.ok(shadeSpawnDelay(10, TUNING) < shadeSpawnDelay(0, TUNING));
  assert.equal(shadeSpawnDelay(100000, TUNING), TUNING.shade.minSpawnSeconds);
});

test('a tap is short and nearly still', () => {
  assert.equal(isTap(TUNING.input.tapMilliseconds, TUNING.input.tapTravel, TUNING), true);
  assert.equal(isTap(TUNING.input.tapMilliseconds + 1, 0, TUNING), false);
  assert.equal(isTap(0, TUNING.input.tapTravel + 1, TUNING), false);
});

test('the tuning gives a round time, lives and motes, and a dash faster than the fastest shade', () => {
  assert.ok(TUNING.roundSeconds > 0);
  assert.ok(TUNING.player.lives > 0);
  assert.ok(TUNING.mote.count > 0);
  assert.ok(TUNING.dash.speed > TUNING.shade.maxSpeed);
});
