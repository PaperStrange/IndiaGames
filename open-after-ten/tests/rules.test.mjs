import assert from 'node:assert/strict';
import test from 'node:test';
import { createNightRules } from '../src/nights.js';
import {
  advanceRound,
  answerVisit,
  canCut,
  createNeighbour,
  createRoundState,
  facedNeighbour,
  isNightOver,
  litBlocks,
  pressKnife,
  readySource,
  secondsToPass,
  SHELF,
  turnBy,
  turnTo,
} from '../src/rules.js';
import { TUNING } from '../src/tuning.js';

const STEP = 1 / 60;
const { knife, ways, light, arrival, meter } = TUNING;
// 每一个随机的数都在中间
const half = () => 0.5;
const nightRules = (settings = {}) => createNightRules(TUNING, { nightId: 'opening', sign: 'wild', ...settings });
const WILD_RULES = nightRules();
const ids = (happenings) => happenings.map(({ id }) => id);

const wants = (way, rules) => createNeighbour({ person: 'stranger-0', part: 'hand', way }, rules);
// 位置上坐着 seated 的一夜，后面没有人再来
function withSeats(seated, rules = WILD_RULES, changes = {}) {
  const round = createRoundState(rules, 10);
  return { ...round, nextArrivalSeconds: Infinity, seats: seated.map((way) => (way === null ? null : wants(way, rules))), ...changes };
}

function advance(round, seconds, rules = WILD_RULES) {
  const happenings = [];
  let current = round;
  for (let step = 0; step < Math.round(seconds / STEP); step += 1) {
    const result = advanceRound(current, STEP, rules, half);
    current = result.round;
    happenings.push(...result.happenings);
  }
  return { round: current, happenings };
}

// 在光每次经过的时候切一刀，直到完成 cutCount 刀
function cut(round, cutCount, rules = WILD_RULES) {
  const happenings = [];
  let current = round;
  let left = cutCount;
  while (left > 0) {
    if (canCut(current) && current.glowSeconds > STEP && Math.abs(secondsToPass(current, rules)) < STEP) {
      const result = pressKnife(current, rules, half);
      current = result.round;
      happenings.push(...result.happenings);
      left -= 1;
    } else {
      const result = advance(current, STEP, rules);
      current = result.round;
      happenings.push(...result.happenings);
    }
  }
  return { round: current, happenings };
}

test('with the knife at the shelf the first neighbour takes the first seat', () => {
  const atShelf = turnTo(createRoundState(WILD_RULES, 10), SHELF).round;
  const { round, happenings } = advance(atShelf, arrival.firstSeconds + STEP);
  assert.deepEqual(happenings.map(({ id, seat }) => [id, seat]), [['arrive', 0]]);
  assert.deepEqual(round.seats.map((neighbour) => neighbour !== null), [true, false, false]);
});

test('the first neighbour comes after the opening, wants the fruit of the sign and faces the knife with every block lit', () => {
  for (const sign of ['wild', 'sealed']) {
    const rules = nightRules({ sign });
    const { round, happenings } = advance(createRoundState(rules, 10), arrival.firstSeconds + STEP, rules);
    assert.deepEqual(ids(happenings), ['arrive']);
    assert.equal(facedNeighbour(round).way, sign);
    assert.equal(litBlocks(facedNeighbour(round), rules), light.blocks);
  }
});

test('the glow passes one pass time after the fruit lies on the board, and then again and again', () => {
  assert.equal(secondsToPass({ glowSeconds: 0 }, WILD_RULES), knife.passSeconds);
  assert.equal(secondsToPass({ glowSeconds: knife.passSeconds }, WILD_RULES), 0);
  assert.ok(Math.abs(secondsToPass({ glowSeconds: knife.passSeconds * 2 + 0.1 }, WILD_RULES) + 0.1) < 1e-9);
  assert.ok(secondsToPass({ glowSeconds: 0.1 }, WILD_RULES) > 0, 'there is no pass at the moment the fruit is laid down');
});

test('a press away from the glow is dull, and the knife sticks', () => {
  const { round, happenings } = pressKnife(withSeats(['sealed', null, null]), WILD_RULES, half);
  assert.deepEqual(ids(happenings), ['dull']);
  assert.equal(facedNeighbour(round).cutsLeft, ways.sealed.cuts);
  assert.equal(pressKnife(round, WILD_RULES, half).happenings[0].id, 'refused');
  assert.equal(canCut(advance(round, knife.stuckSeconds + STEP).round), true);
});

test('one pass gives one clean cut, and the raw piece is paid at the first cut', () => {
  const first = cut(withSeats(['sealed', null, null]), 1).round;
  assert.equal(first.coins, 10 - ways.sealed.cost);
  const again = pressKnife(first, WILD_RULES, half);
  assert.equal(again.happenings[0].id, 'refused');
  assert.equal(again.round, first, 'a refused press costs nothing');
  assert.equal(cut(first, 1).round.coins, 10 - ways.sealed.cost, 'the second cut costs nothing');
  assert.ok(knife.restSeconds > 2 * knife.cleanSeconds, 'the rest is longer than the clean time of one pass');
});

for (const way of ['wild', 'sealed']) {
  test(`a ${way} piece takes its cuts, pays its price, and thanks come with light to spare`, () => {
    const { round, happenings } = cut(withSeats([way, null, null]), ways[way].cuts);
    const cuts = happenings.filter(({ id }) => id === 'cut');
    assert.deepEqual(cuts.map(({ cutNumber }) => cutNumber), Array.from({ length: ways[way].cuts }, (unused, index) => index + 1));
    assert.equal(happenings.at(-1).id, 'sale');
    assert.equal(round.coins, 10 - ways[way].cost + ways[way].pay + light.thanksCoins);
    assert.deepEqual(round.servedWays, [way]);
  });
}

test('no thanks when half of the light is gone', () => {
  const late = advance(withSeats(['wild', null, null]), ways.wild.lightSeconds * light.thanksLightShare + 3 * STEP).round;
  assert.equal(cut(late, 1).round.coins, 10 + ways.wild.pay);
});

test('a neighbour whose light goes out leaves, takes the begun piece along and costs coins', () => {
  const waiting = withSeats(['wild', null, null]);
  const { round, happenings } = advance(waiting, ways.wild.lightSeconds + STEP);
  assert.deepEqual(ids(happenings), ['lightOut']);
  assert.equal(facedNeighbour(round), null);
  assert.equal(round.coins, 10 - light.lostCoins);
  assert.equal(round.lostCount, 1);
  assert.equal(advance({ ...waiting, coins: 1 }, ways.wild.lightSeconds + STEP).round.coins, 0, 'the till never holds less than nothing');
});

test('Left and Right go to the next person, skip empty places, and the shelf lies at the left end', () => {
  const round = withSeats(['wild', null, 'sealed']);
  assert.equal(turnBy(round, 1).round.place, 2);
  assert.equal(turnBy(turnTo(round, 2).round, 1).round.place, 2, 'nobody stands further right');
  assert.equal(turnBy(turnTo(round, 2).round, -1).round.place, 0);
  assert.equal(turnBy(round, -1).round.place, SHELF);
  assert.equal(turnBy(withSeats([null, null, null]), 1).round.place, 0);
});

test('a begun piece waits in front of its owner while the knife turns to somebody else', () => {
  const begun = cut(withSeats(['sealed', 'wild', null]), 2).round;
  const back = turnTo(cut(turnTo(begun, 1).round, 1).round, 0).round;
  assert.equal(facedNeighbour(back).cutsLeft, ways.sealed.cuts - 2);
});

test('the shelf takes pieces of the sign ahead, up to its places, and any press hands a ready piece over', () => {
  const atShelf = turnTo(withSeats([null, 'wild', null]), SHELF).round;
  const { round, happenings } = cut(atShelf, TUNING.shelf.places);
  assert.equal(ids(happenings).filter((id) => id === 'shelved').length, TUNING.shelf.places);
  assert.deepEqual(round.shelf, ['wild', 'wild']);
  assert.equal(canCut(advance(round, 1).round), false, 'a full shelf leaves the board bare');
  const facing = advance(turnTo(round, 1).round, knife.restSeconds + STEP).round;
  assert.equal(readySource(facing), 'shelf');
  const served = pressKnife(facing, WILD_RULES, half);
  assert.deepEqual(ids(served.happenings), ['handed', 'sale']);
  assert.deepEqual(served.round.shelf, ['wild']);
});

const litMeter = (lit) => ({ meter: { lit, lightSecondsLeft: null, hasRung: false } });

test('a wild sale lights a dot of the meter, a sealed sale puts one out, and a ready piece counts like a fresh one', () => {
  const wild = cut(withSeats(['wild', 'sealed', null]), 1).round;
  assert.equal(wild.meter.lit, 1);
  assert.equal(cut(turnTo(wild, 1).round, ways.sealed.cuts).round.meter.lit, 0);
  assert.equal(cut(withSeats(['sealed', null, null]), ways.sealed.cuts).round.meter.lit, 0, 'the meter never shows less than no dot');
  const ready = withSeats(['wild', null, null], WILD_RULES, { shelf: ['wild'] });
  assert.equal(pressKnife(ready, WILD_RULES, half).round.meter.lit, 1);
});

const beforeCheck = (seated, rules = WILD_RULES, changes = {}) => withSeats(seated, rules, { ...litMeter(rules.meter.dots - 1), ...changes });

test('the wild sale that leaves one dot dark gives a warning, and a sealed sale at the same dot gives none', () => {
  const twoDark = litMeter(WILD_RULES.meter.dots - 2);
  assert.deepEqual(ids(cut(withSeats(['wild', null, null], WILD_RULES, twoDark), 1).happenings).slice(-3), ['cut', 'sale', 'checkNear']);
  const full = litMeter(WILD_RULES.meter.dots);
  assert.ok(!ids(cut(withSeats(['sealed', null, null], WILD_RULES, full), ways.sealed.cuts).happenings).includes('checkNear'));
});

test('an empty till loses nothing when a neighbour leaves, and the happening says so', () => {
  const waiting = { ...withSeats(['wild', null, null]), coins: 0 };
  const { round, happenings } = advance(waiting, ways.wild.lightSeconds + STEP);
  assert.equal(round.coins, 0);
  assert.equal(Math.abs(happenings[0].coins), 0);
});

test('a full meter calls the search light; a wild piece in its sight costs the fine, and the customer stays', () => {
  const { round, happenings } = cut(beforeCheck(['wild', 'wild', null], WILD_RULES, { coins: 100 }), 1);
  assert.deepEqual(ids(happenings).slice(-3), ['cut', 'sale', 'check']);
  const { lightSecondsLeft } = round.meter;
  assert.ok(lightSecondsLeft >= meter.lightSeconds[0] && lightSecondsLeft <= meter.lightSeconds[1]);
  const facing = { ...turnTo(round, 1).round, shelf: ['wild', 'sealed'] };
  const after = advance(facing, lightSecondsLeft + STEP);
  assert.deepEqual(after.happenings, [{ id: 'caught', place: 1, coins: -meter.fineCoins }]);
  assert.equal(after.round.coins, facing.coins - meter.fineCoins);
  assert.equal(facedNeighbour(after.round).way, 'wild');
  assert.deepEqual(after.round.shelf, ['sealed'], 'the search takes the wild fruit of the shelf');
  assert.deepEqual([after.round.meter.lit, after.round.meter.lightSecondsLeft], [0, null]);
});

test('a till with less than the fine loses what it holds', () => {
  const called = withSeats(['wild', null, null], WILD_RULES, { coins: 4, meter: { lit: meter.dots, lightSecondsLeft: STEP / 2, hasRung: false } });
  const { round, happenings } = advance(called, STEP);
  assert.deepEqual([round.coins, happenings[0].coins], [0, -4]);
});

test('the search finds nothing when the knife faces a sealed customer or the shelf', () => {
  for (const place of [1, SHELF]) {
    const away = turnTo(cut(beforeCheck(['wild', 'sealed', null]), 1).round, place).round;
    const { happenings, round } = advance(away, meter.lightSeconds[1] + STEP);
    assert.ok(ids(happenings).includes('checkPasses'), `place ${place}`);
    assert.equal(round.coins, away.coins);
    assert.equal(round.meter.lit, 0);
  }
});

test('a search that finds nothing under the knife still takes the wild fruit of the shelf, and says how much', () => {
  const called = withSeats(['sealed', null, null], WILD_RULES, { shelf: ['wild', 'sealed'], meter: { lit: meter.dots, lightSecondsLeft: STEP / 2, hasRung: false } });
  const { round, happenings } = advance(called, STEP);
  assert.deepEqual(happenings, [{ id: 'checkPasses', place: 0, taken: 1 }]);
  assert.deepEqual([round.shelf, round.coins], [['sealed'], called.coins]);
});

test('the tools: the maker fills the shelf, the second blade saves a cut, the basket gives a second piece', () => {
  const maker = nightRules({ tools: ['maker'] });
  assert.deepEqual(advance(withSeats([null, null, null], maker), TUNING.tools.maker.wildSeconds + STEP, maker).round.shelf, ['wild']);
  const blade = nightRules({ sign: 'sealed', tools: ['second-blade'] });
  assert.equal(cut(withSeats(['sealed', null, null], blade), 2, blade).round.servedWays.length, 1);
  const basket = nightRules({ tools: ['basket'] });
  assert.deepEqual(cut(withSeats(['wild', null, null], basket), 1, basket).round.shelf, ['wild']);
});

test('hand, maker and basket together never put more on the shelf than its places', () => {
  for (const sign of ['wild', 'sealed']) {
    const rules = nightRules({ sign, tools: ['maker', 'basket'] });
    let round = turnTo(withSeats([null, null, null], rules, { shelf: [sign] }), SHELF).round;
    round = cut(round, sign === 'sealed' ? 2 : 0, rules).round;
    round = advance(round, TUNING.tools.maker[`${sign}Seconds`] + STEP, rules).round;
    assert.equal(round.shelf.length, 1, 'the piece on the board has the last place');
    assert.equal(cut(round, 1, rules).round.shelf.length, TUNING.shelf.places);
  }
});

test('the roof box hands over wild pieces without a cut, and the search does not see them', () => {
  const box = nightRules({ gifts: ['roof-box'] });
  const start = withSeats(['wild', 'wild', null], box);
  const served = pressKnife(start, box, half);
  assert.deepEqual(ids(served.happenings), ['handed', 'sale']);
  assert.equal(served.round.boxLeft, TUNING.gifts['roof-box'].pieces - 1);
  const called = { ...start, meter: { lit: meter.dots, lightSecondsLeft: STEP / 2, hasRung: false } };
  assert.deepEqual(ids(advance(called, STEP, box).happenings), ['checkPasses']);
  assert.deepEqual(ids(advance({ ...called, boxLeft: 0 }, STEP, box).happenings), ['caught']);
});

test('the warning bell rings once, a fixed time before the light', () => {
  const rules = nightRules({ gifts: ['warning-bell'] });
  const { secondsBefore } = TUNING.gifts['warning-bell'];
  const called = withSeats([null, null, null], rules, { meter: { lit: meter.dots, lightSecondsLeft: 5, hasRung: false } });
  const early = advance(called, 5 - secondsBefore - 2 * STEP, rules);
  assert.deepEqual(ids(early.happenings), []);
  assert.deepEqual(ids(advance(early.round, secondsBefore + 4 * STEP, rules).happenings), ['bell', 'checkPasses']);
});

test('the hand joins the first cut of a sealed piece', () => {
  const hand = nightRules({ sign: 'sealed', gifts: ['cutting-hand'] });
  const { round, happenings } = cut(withSeats(['sealed', null, null], hand), ways.sealed.cuts - 1, hand);
  assert.equal(happenings[0].isHelped, true);
  assert.equal(round.servedWays.length, 1);
  assert.equal(round.handLeft, TUNING.gifts['cutting-hand'].pieces - 1);
});

const VISIT = { second: 0, story: 'meter', beat: 'ask', person: 'reader', lineKey: 'meterAsk', answers: ['serve', 'refuse'] };

test('the meter reader waits for an answer: his fruit is free and clears the meter, refusing frees the place', () => {
  const rules = nightRules({ visits: [VISIT] });
  const start = { ...withSeats([null, null, null], rules), meter: { lit: 6, lightSecondsLeft: 4, hasRung: false }, visitsLeft: [VISIT] };
  const asked = advance(start, STEP, rules);
  assert.deepEqual(ids(asked.happenings), ['visit']);
  assert.equal(pressKnife(asked.round, rules, half).happenings[0].id, 'refused', 'the knife waits for the answer');
  const served = answerVisit(asked.round, 0, rules).round;
  assert.deepEqual(served.told, [{ story: 'meter', beat: 'ask', answer: 'serve' }]);
  assert.deepEqual([served.meter.lit, served.meter.lightSecondsLeft], [0, null], 'the called search stays away');
  const after = cut(served, 1, rules).round;
  assert.deepEqual([after.coins, after.meter.lit, after.servedWays.length], [10, 0, 1]);
  const refused = answerVisit(asked.round, 1, rules).round;
  assert.equal(facedNeighbour(refused), null);
  assert.deepEqual(refused.told, [{ story: 'meter', beat: 'ask', answer: 'refuse' }]);
});

test('a story customer who gets no answer leaves without a cost and has told nothing', () => {
  const rules = nightRules({ visits: [VISIT] });
  const { round } = advance({ ...withSeats([null, null, null], rules), visitsLeft: [VISIT] }, TUNING.visits.lightSeconds + 2 * STEP, rules);
  assert.deepEqual([round.coins, round.told.length], [10, 0]);
});

test('the night ends when the clock has run out', () => {
  const round = createRoundState(WILD_RULES, 10);
  assert.equal(isNightOver(round), false);
  assert.equal(isNightOver(advance(round, TUNING.roundSeconds + STEP).round), true);
});
