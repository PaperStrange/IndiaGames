import assert from 'node:assert/strict';
import test from 'node:test';
import { createIdlePlayer, createMashingPlayer, createPlayer, HANDS } from '../src/bots.js';
import { createNightRules } from '../src/nights.js';
import { rulesOfNight, createLedger } from '../src/week.js';
import { TUNING } from '../src/tuning.js';
import { createRandom, playNight } from './week-model.mjs';

const RULES = createNightRules(TUNING, { nightId: 'opening', sign: 'wild' });
const NIGHT_COUNT = 40;
const nights = (createBot, rules = RULES, happened) =>
  Array.from({ length: NIGHT_COUNT }, (unused, seed) => playNight(rules, TUNING.startCoins, createBot(createRandom(seed + 500)), createRandom(seed), happened));
const averageCoins = (rounds) => rounds.reduce((sum, { coins }) => sum + coins, 0) / rounds.length;

test('a practised hand serves most people of the first night and pays its rent', () => {
  const rounds = nights((random) => createPlayer(HANDS.practised, random));
  for (const { coins, servedWays, lostCount } of rounds) {
    assert.ok(coins >= TUNING.rents[0]);
    assert.ok(servedWays.length > lostCount);
  }
});

test('a player who does nothing watches every light go out and closes on the first night', () => {
  for (const round of nights(createIdlePlayer)) {
    assert.equal(round.servedWays.length, 0);
    assert.ok(round.lostCount > 0);
    assert.ok(round.coins < TUNING.rents[0]);
  }
});

test('a player who presses without looking earns less than one who watches the glow', () => {
  assert.ok(averageCoins(nights(createMashingPlayer)) < averageCoins(nights((random) => createPlayer(HANDS.practised, random))));
});

test('the bot answers the visitors of a night', () => {
  const { week } = createLedger(TUNING, createRandom(1));
  const rounds = nights((random) => createPlayer(HANDS.practised, random), rulesOfNight(TUNING, week));
  assert.ok(rounds.filter(({ told }) => told.length === 1).length >= NIGHT_COUNT * 0.8);
});

test('somebody comes, pays or leaves at least every five seconds of the first night, as an average of the longest gap', () => {
  for (const sign of ['wild', 'sealed']) {
    const gaps = [];
    for (let seed = 0; seed < NIGHT_COUNT; seed += 1) {
      let lastSecond = 0;
      let longest = 0;
      playNight(createNightRules(TUNING, { nightId: 'opening', sign }), 10, createPlayer(HANDS.practised, createRandom(seed)), createRandom(seed), ({ id }, { elapsedSeconds }) => {
        if (!['arrive', 'sale', 'lightOut'].includes(id)) return;
        longest = Math.max(longest, elapsedSeconds - lastSecond);
        lastSecond = elapsedSeconds;
      });
      gaps.push(longest);
    }
    const average = gaps.reduce((sum, gap) => sum + gap, 0) / gaps.length;
    assert.ok(average <= 5, `${sign}: ${average.toFixed(1)} seconds`);
  }
});

test('a newcomer has the first coin by second 7.5 on nine nights of ten', () => {
  const firstSales = Array.from({ length: 200 }, (unused, seed) => {
    let firstSale = Infinity;
    playNight(RULES, 0, createPlayer(HANDS.newcomer, createRandom(seed + 900)), createRandom(seed), ({ id }, { elapsedSeconds }) => {
      if (id === 'sale') firstSale = Math.min(firstSale, elapsedSeconds);
    });
    return firstSale;
  });
  assert.ok(firstSales.filter((second) => second <= 7.5).length >= 180);
});
