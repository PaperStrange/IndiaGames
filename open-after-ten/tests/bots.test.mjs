import assert from 'node:assert/strict';
import test from 'node:test';
import { cutOnGlow, waitOnly } from '../src/bots.js';
import { NAMED_NEIGHBOURS } from '../src/neighbours.js';
import { advanceRound, createRoundState, pressKnife } from '../src/rules.js';
import { TUNING } from '../src/tuning.js';

const SECONDS_PER_DECISION = 0.05;

function playRound(bot) {
  let round = createRoundState(TUNING);
  while (round.secondsLeft > 0) {
    if (bot(round).act) ({ round } = pressKnife(round, TUNING));
    ({ round } = advanceRound(round, SECONDS_PER_DECISION, TUNING, () => NAMED_NEIGHBOURS.baker));
  }
  return round;
}

test('the bot that watches the glow serves everybody and never cuts dull', () => {
  const round = playRound(cutOnGlow);
  assert.ok(round.servedWays.length > 0);
  assert.equal(round.dullCuts, 0);
  assert.equal(round.lostCount, 0);
});

test('a player who does nothing watches every light go out', () => {
  const round = playRound(waitOnly);
  assert.equal(round.servedWays.length, 0);
  assert.ok(round.lostCount > 0);
});
