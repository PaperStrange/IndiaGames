import assert from 'node:assert/strict';
import { test } from 'node:test';
import { createActBot, createAsideBot, createStandAndPressBot, createStillBot } from '../src/bots.js';
import { createRoundState, leaderOf } from '../src/rules.js';
import { TUNING } from '../src/tuning.js';
import { playRound } from './simulate.mjs';

const SEEDS = [1, 2, 3, 4, 5];
const playActRound = (seed, options) => playRound([createActBot(seed), createActBot(seed)], options);

test('two bots of "Act" play the game: both get warm, both throw, and new holes open', () => {
  for (const seed of SEEDS) {
    const { players, openings } = playActRound(seed);
    for (const [index, { warmSeconds, throws }] of players.entries()) {
      assert.ok(warmSeconds > 0 && throws > 0, `seed ${seed}: player ${index + 1} has ${warmSeconds} warm seconds and ${throws} throws`);
    }
    assert.ok(openings.length > TUNING.doorways.length, `seed ${seed}: a body leaves a hole`);
  }
});

test('the same seed gives the same round', () => {
  assert.deepEqual(playActRound(7), playActRound(7));
  assert.notDeepEqual(playActRound(7), playActRound(8));
});

test('the bot of "Act" beats a player who does nothing, from both seats', () => {
  for (const seat of [0, 1]) {
    const bots = [createStillBot(), createStillBot()];
    bots[seat] = createActBot(3);
    assert.equal(leaderOf(playRound(bots).players, TUNING), seat);
  }
});

test('the bot of "Aside" steps to the side of a rival whose face turns red', () => {
  const start = createRoundState('duo', TUNING);
  const { fire } = TUNING;
  const [player, rival] = start.players;
  const facing = { ...start, players: [{ ...player, x: fire.x - 100, y: fire.y }, { ...rival, x: fire.x + 100, y: fire.y, runUpSeconds: 1 / 60 }] };
  const bot = createAsideBot(1);
  assert.equal(bot(facing, 0).act, false);
  const later = { ...facing, elapsedSeconds: 0.4, players: [facing.players[0], { ...facing.players[1], runUpSeconds: 0.4 }] };
  const { x, y, act } = bot(later, 0);
  assert.deepEqual([x, Math.abs(y), act], [0, 1, false]);
  assert.ok(playRound([createAsideBot(1), createAsideBot(1)]).openings.length > TUNING.doorways.length);
});

test('the bot of "Aside" that gets up in front of a rival with a run-up steps to the side', () => {
  const start = createRoundState('duo', TUNING);
  const { fire } = TUNING;
  const [player, rival] = start.players;
  const roundAt = (elapsedSeconds, state) => ({
    ...start,
    elapsedSeconds,
    players: [{ ...player, x: fire.x - 100, y: fire.y, state }, { ...rival, x: fire.x + 100, y: fire.y, runUpSeconds: 0.3 + elapsedSeconds }],
  });
  const bot = createAsideBot(1);
  bot(roundAt(0, 'snow'), 0);
  assert.equal(bot(roundAt(1 / 60, 'foot'), 0).act, false);
  const { x, y, act } = bot(roundAt(0.4, 'foot'), 0);
  assert.deepEqual([x, Math.abs(y), act], [0, 1, false]);
});

test('a player with a late hand starts the run-up later', () => {
  const start = createRoundState('duo', TUNING);
  const { fire } = TUNING;
  const near = start.players.map((player, index) => ({ ...player, x: fire.x + (index === 0 ? -100 : 100), y: fire.y }));
  const firstPress = (options) => {
    const bot = createActBot(1, options);
    let step = 0;
    while (!bot({ ...start, players: near, elapsedSeconds: step / 60 }, 0).act) step += 1;
    return step;
  };
  assert.equal(firstPress({ lateSeconds: 0.3 }) - firstPress(), 18);
});

test('the bot walks to the fire while the rival is far away', () => {
  const round = createRoundState('duo', TUNING);
  assert.deepEqual(createActBot(1)(round, 0), { x: 1, y: 0, act: false });
  assert.deepEqual(createActBot(1)(round, 1), { x: -1, y: 0, act: false });
});

test('the player who stands and presses gives small dashes only', () => {
  const { players } = playRound([createStandAndPressBot(), createStillBot()]);
  assert.ok(players[0].dashes > 20, `${players[0].dashes} dashes`);
  assert.equal(players[0].fullDashes, 0);
});
