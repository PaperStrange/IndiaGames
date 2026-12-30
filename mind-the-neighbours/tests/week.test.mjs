// 星期的平衡，由 week-model.mjs 的 bot 计算（agent model）。随机序列固定，所以每次运行得到同样的数
import assert from 'node:assert/strict';
import test from 'node:test';
import { createIdlePlayer } from '../src/bots.js';
import { DAYS } from '../src/days.js';
import { closeDay, createLedger, isWeekOver, nextDay, roundSettings } from '../src/ledger.js';
import { TUNING } from '../src/tuning.js';
import { averageFull, averageWay, averageWeek, bestBlind, createRandom, playDay, WEEK_PLANS } from './week-model.mjs';

const DAY_COUNT = 40;
const WEEK_COUNT = 30;
const HAND_IDS = ['practised', 'newcomer'];

const results = DAYS.map((day, index) => ({
  day,
  blind: bestBlind(index + 1, DAY_COUNT).earned,
  ...Object.fromEntries(HAND_IDS.map((hand) => [hand, { quick: averageWay(index + 1, hand, 'quick', DAY_COUNT).earned, full: averageFull(index + 1, hand, DAY_COUNT).earned }])),
}));

test('the better way of a day is better for both hands', () => {
  for (const { day, ...byHand } of results) {
    if (day.better === null) continue;
    for (const hand of HAND_IDS) {
      const { quick, full } = byHand[hand];
      const difference = day.better === 'full' ? full - quick : quick - full;
      assert.ok(difference > 0, `day "${day.id}", ${hand}: "${day.better}" earns ${difference.toFixed(1)} bricks more than the other way`);
    }
  }
});

test('eyes on the wall earn more than every beat with closed eyes', () => {
  for (const { day, blind, practised, newcomer } of results) {
    for (const [hand, { quick, full }] of [['practised', practised], ['newcomer', newcomer]]) {
      assert.ok(Math.max(quick, full) > blind + 10, `day "${day.id}": the ${hand} earns ${Math.max(quick, full).toFixed(1)}, closed eyes ${blind.toFixed(1)}`);
    }
  }
});

test('the plan that reads the news of each day builds the biggest house', () => {
  const [reads, ...others] = Object.keys(WEEK_PLANS);
  for (const hand of HAND_IDS) {
    const { house } = averageWeek({ plan: reads, hand }, WEEK_COUNT);
    for (const plan of others) {
      const other = averageWeek({ plan, hand }, WEEK_COUNT).house;
      assert.ok(house > other, `${hand}: "${reads}" builds ${house.toFixed(0)}, "${plan}" ${other.toFixed(0)}`);
    }
  }
});

test('a player who does nothing pays the crew twice, and the week ends on day 3', () => {
  let ledger = createLedger(TUNING);
  for (;;) {
    ledger = closeDay(TUNING, ledger, playDay(roundSettings(ledger, 'solo'), createIdlePlayer(), createRandom(ledger.dayNumber)));
    if (isWeekOver(ledger)) break;
    ledger = nextDay(TUNING, ledger);
  }
  assert.deepEqual(ledger.lines.map(({ reason }) => reason), ['crewPaid', 'crewPaid', 'crewLeft']);
});
