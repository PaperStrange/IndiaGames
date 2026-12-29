import assert from 'node:assert/strict';
import test from 'node:test';
import { advanceRound, canCut, createRoundState, facedNeighbour, litBlocks, pressKnife, roundEndReason, roundResult, secondsToPass } from '../src/rules.js';
import { TUNING } from '../src/tuning.js';

const STEP = 1 / 60;
const { knife, ways, light, arrival } = TUNING;
const wants = (way) => () => ({ person: 'stranger-0', part: 'hand', way });

function advance(round, seconds, way = 'sealed') {
  const happenings = [];
  let current = round;
  for (let step = 0; step < Math.round(seconds / STEP); step += 1) {
    const result = advanceRound(current, STEP, TUNING, wants(way));
    current = result.round;
    happenings.push(...result.happenings);
  }
  return { round: current, happenings };
}

// 第一个邻居刚刚站到柜台前面的一局
const withNeighbour = (way) => advance(createRoundState(TUNING), arrival.firstSeconds + STEP, way).round;
// 从 round 开始，在光每次经过的时候切一刀，直到卖出一件
function serve(round, way) {
  const happenings = [];
  let current = round;
  while (facedNeighbour(current) !== null) {
    if (canCut(current) && Math.abs(secondsToPass(current, TUNING)) < STEP) {
      const result = pressKnife(current, TUNING);
      current = result.round;
      happenings.push(...result.happenings);
    } else {
      current = advance(current, STEP, way).round;
    }
  }
  return { round: current, happenings };
}

test('the first neighbour comes after the opening and faces the knife with every block lit', () => {
  const { round, happenings } = advance(createRoundState(TUNING), arrival.firstSeconds + STEP);
  assert.deepEqual(happenings.map(({ id }) => id), ['arrive']);
  assert.equal(litBlocks(facedNeighbour(round), TUNING), light.blocks);
});

test('the glow passes one pass time after the fruit lies on the board, and then again and again', () => {
  assert.equal(secondsToPass({ glowSeconds: 0 }, TUNING), knife.passSeconds);
  assert.equal(secondsToPass({ glowSeconds: knife.passSeconds }, TUNING), 0);
  assert.ok(Math.abs(secondsToPass({ glowSeconds: knife.passSeconds * 2 + 0.1 }, TUNING) + 0.1) < 1e-9);
  assert.ok(secondsToPass({ glowSeconds: 0.1 }, TUNING) > 0, 'there is no pass at the moment the fruit is laid down');
});

test('a press away from the glow is dull, and the knife sticks', () => {
  const { round, happenings } = pressKnife(withNeighbour('sealed'), TUNING);
  assert.deepEqual(happenings.map(({ id }) => id), ['dull']);
  assert.equal(facedNeighbour(round).cutsLeft, ways.sealed.cuts);
  assert.equal(pressKnife(round, TUNING).happenings[0].id, 'refused');
  assert.equal(canCut(advance(round, knife.stuckSeconds + STEP).round), true);
});

test('one pass gives one clean cut', () => {
  const atGlow = advance(withNeighbour('sealed'), knife.passSeconds - knife.cleanSeconds + STEP).round;
  const cut = pressKnife(atGlow, TUNING);
  assert.deepEqual(cut.happenings.map(({ id }) => id), ['cut']);
  const again = pressKnife(cut.round, TUNING);
  assert.equal(again.happenings[0].id, 'refused');
  assert.equal(again.round, cut.round, 'a refused press costs nothing');
  assert.ok(knife.restSeconds > 2 * knife.cleanSeconds, 'the rest is longer than the clean time of one pass');
});

for (const way of ['wild', 'sealed']) {
  test(`a ${way} piece takes its cuts, pays its price, and thanks come with light to spare`, () => {
    const { round, happenings } = serve(withNeighbour(way), way);
    const cuts = happenings.filter(({ id }) => id === 'cut');
    assert.deepEqual(cuts.map(({ cutNumber }) => cutNumber), Array.from({ length: ways[way].cuts }, (unused, index) => index + 1));
    assert.equal(happenings.at(-1).id, 'sale');
    assert.equal(round.coins, ways[way].pay + light.thanksCoins);
    assert.deepEqual(round.servedWays, [way]);
  });
}

test('no thanks when half of the light is gone', () => {
  const late = advance(withNeighbour('wild'), ways.wild.lightSeconds * light.thanksLightShare, 'wild').round;
  assert.equal(serve(late, 'wild').round.coins, ways.wild.pay);
});

test('a neighbour whose light goes out leaves, takes the begun piece along and costs coins', () => {
  const rich = { ...withNeighbour('wild'), coins: 10 };
  const { round, happenings } = advance(rich, ways.wild.lightSeconds, 'wild');
  assert.deepEqual(happenings.map(({ id }) => id), ['lightOut']);
  assert.equal(facedNeighbour(round), null);
  assert.equal(round.coins, 10 - light.lostCoins);
  assert.equal(round.lostCount, 1);
  assert.equal(advance({ ...rich, coins: 1 }, ways.wild.lightSeconds, 'wild').round.coins, 0, 'the till never holds less than nothing');
});

test('the round ends when the clock has run out, and the result counts everybody', () => {
  const { round } = advance(createRoundState(TUNING), TUNING.roundSeconds + STEP);
  assert.equal(roundEndReason(createRoundState(TUNING)), null);
  assert.equal(roundEndReason(round), 'timeUp');
  const result = roundResult({ coins: 14, servedWays: ['sealed', 'wild', 'wild'], lostCount: 2 }, 'timeUp');
  assert.deepEqual(result, { reason: 'timeUp', coins: 14, served: 3, wild: 2, lost: 2 });
});
