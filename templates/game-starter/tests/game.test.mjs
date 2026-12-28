// tests/game.mjs 里关于这个游戏的规则的判断。换成新游戏时与 tests/game.mjs 一起改写
import assert from 'node:assert/strict';
import test from 'node:test';
import { TUNING } from '../src/tuning.js';
import { findDecisiveActs, FIRST_ACT_REACH_WORLD_PIXELS, isActBetweenPlayers, nameGain } from './game.mjs';
import { findFirstAct } from './round-measures.mjs';

const player = (x, counts = {}) => ({ x, y: 0, isIn: true, gainCount: 0, smashCount: 0, ...counts });

test('the first act between the players is a smash beside the other player', () => {
  const far = FIRST_ACT_REACH_WORLD_PIXELS + 1;
  const near = FIRST_ACT_REACH_WORLD_PIXELS;
  const moments = [
    { elapsedSeconds: 1, players: [player(0), player(far)] },
    { elapsedSeconds: 2, players: [player(0, { smashCount: 1 }), player(far)] },
    { elapsedSeconds: 3, players: [player(0, { smashCount: 1 }), player(near)] },
    { elapsedSeconds: 4, players: [player(0, { smashCount: 1 }), player(near, { smashCount: 1 })] },
  ];
  assert.equal(findFirstAct(moments, isActBetweenPlayers), 4);
  assert.equal(findFirstAct(moments.slice(0, 3), isActBetweenPlayers), null);
});

test('a gain of points is named after what the player did', () => {
  const before = { players: [player(0), player(9)] };
  assert.equal(nameGain(before, { players: [player(0, { smashCount: 1 }), player(9)] }, 0), 'a smash');
  assert.equal(nameGain(before, { players: [player(0), player(9, { gainCount: 1 })] }, 1), 'a mote');
});

test('a decisive act is a change of the lead in the last seconds of a round', () => {
  const { seconds } = TUNING.ending;
  const momentAt = (secondsLeft, scores) => ({ secondsLeft, players: scores.map((score) => ({ score })) });
  const start = [momentAt(seconds + 3, [0, 0]), momentAt(seconds + 2, [10, 0])];
  assert.deepEqual(findDecisiveActs([...start, momentAt(seconds + 1, [10, 20]), momentAt(seconds, [10, 20])]), []);
  assert.deepEqual(findDecisiveActs([...start, momentAt(seconds, [10, 0]), momentAt(seconds - 1, [10, 20])]), [seconds]);
});
