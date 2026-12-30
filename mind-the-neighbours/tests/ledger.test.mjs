import assert from 'node:assert/strict';
import test from 'node:test';
import { DAYS } from '../src/days.js';
import { closeDay, createLedger, isWeekOver, nextDay, roundSettings } from '../src/ledger.js';
import { createRoundState } from '../src/rules.js';
import { TUNING } from '../src/tuning.js';

// 一天在 bricks 块砖的时候结束，changes 是这一天的其他内容
function endDay(ledger, bricks, changes = {}) {
  const round = createRoundState(roundSettings(ledger, 'solo'), TUNING, () => 0.5);
  return closeDay(TUNING, ledger, { ...round, bricks, ...changes });
}

function endWeek(bricks, foundOn = []) {
  let ledger = createLedger(TUNING);
  for (const { id } of DAYS) {
    ledger = endDay(ledger, bricks, { foundKeepsake: foundOn.includes(id) });
    if (id !== DAYS.at(-1).id) ledger = nextDay(TUNING, ledger);
  }
  return ledger;
}

test('the evening pays the crew and writes one line that says what the day gave', () => {
  const ledger = endDay(createLedger(TUNING), 50, { wallCount: 5, fullCount: 2, roofCount: 1, foundKeepsake: true });
  assert.equal(ledger.bricks, 50 - TUNING.crewWage);
  assert.deepEqual(ledger.lines, [
    { dayNumber: 1, dayId: 'plain', wallCount: 5, fullCount: 2, roofCount: 1, keepsake: 'spoon', added: 50 - TUNING.crewWage - TUNING.startBricks, bricks: 50 - TUNING.crewWage, reason: 'crewPaid' },
  ]);
  assert.deepEqual(ledger.keepsakes, ['spoon']);
  assert.equal(isWeekOver(ledger), false);
  assert.equal(nextDay(TUNING, ledger).dayNumber, 2);
});

test('the bricks of the start and the lines add up to the house', () => {
  const ledger = endWeek(90);
  assert.equal(TUNING.startBricks + ledger.lines.reduce((sum, { added }) => sum + added, 0), ledger.bricks);
});

test('a crew without its wage goes home, and the week ends without a house', () => {
  const ledger = endDay(createLedger(TUNING), TUNING.crewWage - 1);
  assert.deepEqual([ledger.bricks, ledger.lines[0].reason, ledger.bestHouse], [0, 'crewLeft', null]);
  assert.ok(isWeekOver(ledger));
  const next = nextDay(TUNING, ledger);
  assert.deepEqual([next.weekNumber, next.dayNumber, next.bricks, next.lines], [2, 1, TUNING.startBricks, []]);
});

test('a new week keeps the keepsakes and the best house', () => {
  const ledger = endWeek(120, ['plain', 'wind']);
  assert.ok(isWeekOver(ledger));
  assert.equal(ledger.bestHouse, 120 - TUNING.crewWage);
  const next = nextDay(TUNING, ledger);
  assert.deepEqual([next.weekNumber, next.keepsakes, next.bestHouse], [2, ['spoon', 'kite'], 120 - TUNING.crewWage]);
  assert.equal(roundSettings(next, 'solo').hasKeepsake, true, 'the spoon of day 1 is on the shelf');
  assert.equal(roundSettings({ ...next, dayNumber: 2 }, 'solo').hasKeepsake, false);
});
