import assert from 'node:assert/strict';
import { test } from 'node:test';
import { playAct, playChase } from '../src/bots.js';
import { createRoundState, roundEndReason, roundResult, stepRound } from '../src/rules.js';
import { TUNING } from '../src/tuning.js';
import { createRandom } from './random.mjs';

const STEP = 1 / 60;

// 第一块石头落下之前 secondsBeforeRock 秒的一刻，玩家 1 有影子，两人相距 gap
const moment = (gap, secondsBeforeRock) => {
  const round = createRoundState('duo', () => 0, TUNING);
  const players = round.players.map((player, index) => ({ ...player, x: 500 + index * gap }));
  return { ...round, players, openingSecondsLeft: 0, elapsedSeconds: TUNING.rock.gapSeconds - secondsBeforeRock };
};

// 两个 bot 玩完一局，返回 { result, passSeconds }
function playRound(bots, seed) {
  let round = createRoundState('duo', createRandom(seed), TUNING);
  const passSeconds = [];
  while (roundEndReason(round) === null) {
    const inputs = bots.map((bot, index) => {
      const { x, y, act } = bot(round, index);
      const length = Math.hypot(x, y) || 1;
      return { x: x / length, y: y / length, act };
    });
    const step = stepRound(round, STEP, inputs, TUNING);
    round = step.round;
    for (const { id } of step.happenings) if (id === 'pass') passSeconds.push(round.elapsedSeconds);
  }
  return { result: roundResult(round, 'timeUp'), passSeconds };
}

test('"Act" with the shadow stays within 190 until 0.8 s before the rock, then runs in', () => {
  assert.deepEqual(playAct(moment(300, 3), 0), { x: 1, y: 0, act: false });
  assert.deepEqual(playAct(moment(150, 3), 0), { x: -1, y: 0, act: false });
  assert.deepEqual(playAct(moment(150, 0.7), 0), { x: 1, y: 0, act: false });
  assert.deepEqual(playAct(moment(99, 0.7), 0), { x: 1, y: 0, act: true });
});

test('"Act" sees the touch coming, and leaves the key alone while it rests', () => {
  const round = moment(130, 0.7);
  const closing = { ...round, players: [{ ...round.players[0], velocityX: 400 }, round.players[1]] };
  assert.equal(playAct(round, 0).act, false);
  assert.equal(playAct(closing, 0).act, true);
  const resting = { ...closing, players: [{ ...closing.players[0], restSecondsLeft: 0.1 }, closing.players[1]] };
  assert.equal(playAct(resting, 0).act, false);
});

test('"Act" without the shadow runs from the rival and never slaps', () => {
  const decision = playAct(moment(99, 0.7), 1);
  assert.equal(decision.act, false);
  assert.equal(decision.x, 1);
});

test('the chasing bot slaps when it has the shadow and the rival is in range', () => {
  assert.deepEqual(playChase(moment(100, 3), 0), { x: 0, y: 0, act: true });
  assert.deepEqual(playChase(moment(100, 3), 1), { x: 0, y: 0, act: false });
  assert.deepEqual(playChase(moment(300, 3), 1), { x: -1, y: 0, act: false });
});

test('two who play "Act" both win rounds, and the shadow is passed on in nearly every round', () => {
  const wins = [0, 0];
  let roundsWithPass = 0;
  for (let seed = 1; seed <= 60; seed += 1) {
    const { result, passSeconds } = playRound([playAct, playAct], seed);
    if (passSeconds.length > 0) roundsWithPass += 1;
    if (result.leader !== null) wins[result.leader] += 1;
  }
  assert.ok(roundsWithPass >= 57, `the shadow is passed on in ${roundsWithPass} of 60 rounds`);
  assert.ok(wins.every((count) => count > 12), `each player wins rounds (${wins.join(' and ')} of 60)`);
});
