import assert from 'node:assert/strict';
import { test } from 'node:test';
import { playAct, playCareful } from '../src/bots.js';
import { createRoundState, roundEndReason, roundResult, stepRound } from '../src/rules.js';
import { TUNING } from '../src/tuning.js';
import { createRandom } from './random.mjs';

const start = (seed = 1) => createRoundState('duo', createRandom(seed), TUNING);
const setPlayer = (round, index, changes) => ({ ...round, players: round.players.map((player, position) => (position === index ? { ...player, ...changes } : player)) });
const hold = (round, count, owner) => ({ ...round, birds: round.birds.map((bird, position) => (position < count ? { ...bird, owner } : bird)) });

// 第一盏灯亮了 seconds 秒之后的一局
const afterLamp = (seconds) => {
  const round = start();
  return { ...round, openingSecondsLeft: 0, elapsedSeconds: round.chance.photos[0].lampAt + seconds };
};

for (const bot of [playAct, playCareful]) {
  test(`${bot.name} walks to the bread, and waits in the middle while none lies on the square`, () => {
    const round = start();
    assert.deepEqual(bot({ ...round, bread: { x: 900, y: 100 } }, 0), { x: 1, y: -1, act: false });
    assert.deepEqual(bot({ ...round, bread: null }, 1), { x: -1, y: 0, act: false });
  });

  test(`${bot.name} whistles about 0.6 s after the lamp, once for a photo it holds`, () => {
    assert.equal(bot(afterLamp(0.4), 0).act, false);
    assert.equal(bot(afterLamp(0.8), 0).act, true);
    const holding = setPlayer(hold(afterLamp(0.8), 12, 0), 0, { lastWhistlePhotoIndex: 0 });
    assert.equal(bot(holding, 0).act, false);
  });

  test(`${bot.name} guards a photo while the rival could still take it`, () => {
    const held = hold(afterLamp(0.8), 12, 0);
    assert.equal(bot(held, 0).act, true);
    assert.equal(bot(setPlayer(held, 1, { belief: 0 }), 0).act, false);
  });

  test(`${bot.name} leaves the key alone while it rests`, () => {
    assert.equal(bot(setPlayer(afterLamp(0.8), 0, { restSecondsLeft: 0.1 }), 0).act, false);
  });
}

test('the careful plan waits for all 12 birds, and "Act" whistles from 8', () => {
  const doubted = setPlayer(afterLamp(0.8), 0, { belief: 2 });
  assert.equal(playAct(doubted, 0).act, true);
  assert.equal(playCareful(doubted, 0).act, false);
  assert.equal(playCareful(setPlayer(doubted, 0, { hasBread: true }), 0).act, true);
  assert.equal(playAct(setPlayer(doubted, 0, { belief: 1 }), 0).act, false);
});

test('both plans take photos from each other in every round, and neither wins all of them', () => {
  const leaders = [0, 0];
  for (let seed = 1; seed <= 60; seed += 1) {
    let round = start(seed);
    while (roundEndReason(round) === null) {
      const inputs = [playAct, playCareful].map((bot, index) => {
        const { x, y, act } = bot(round, index);
        const length = Math.hypot(x, y) || 1;
        return { move: { x: x / length, y: y / length }, whistles: act };
      });
      ({ round } = stepRound(round, 1 / 60, inputs, TUNING));
    }
    const { players, leader } = roundResult(round, 'timeUp');
    for (const { photos } of players) assert.ok(photos > 0, `seed ${seed}: a player without a photo`);
    leaders[leader] += 1;
  }
  for (const count of leaders) assert.ok(count >= 15, `rounds won: ${leaders.join(' and ')}`);
});
