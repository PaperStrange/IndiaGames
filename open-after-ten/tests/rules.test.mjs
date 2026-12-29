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
const { knife, ways, light, arrival, moths } = TUNING;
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

test('a wild cut brings a moth, a sealed piece sends one away, and a ready piece changes nothing', () => {
  const start = withSeats(['wild', 'sealed', 'wild'], WILD_RULES, { shelf: ['wild'] });
  const wild = cut(withSeats(['wild', 'sealed', null]), 1).round;
  assert.equal(wild.moths.perched, 1);
  assert.equal(cut(turnTo(wild, 1).round, ways.sealed.cuts).round.moths.perched, 0);
  assert.equal(pressKnife(start, WILD_RULES, half).round.moths.perched, 0);
});

const beforeSwarm = (seated, rules = WILD_RULES) => withSeats(seated, rules, { moths: { perched: rules.moths.perches - 1, swarmSecondsLeft: null, coverSecondsLeft: 0 } });

test('the wild cut that leaves one place at the lamp gives a warning, once', () => {
  const twoLeft = { moths: { perched: WILD_RULES.moths.perches - 2, swarmSecondsLeft: null, coverSecondsLeft: 0 } };
  assert.deepEqual(ids(cut(withSeats(['wild', null, null], WILD_RULES, twoLeft), 1).happenings).slice(-3), ['cut', 'sale', 'swarmNear']);
  assert.ok(!ids(cut(beforeSwarm(['sealed', null, null]), ways.sealed.cuts).happenings).includes('swarmNear'));
});

test('an empty till loses nothing when a neighbour leaves, and the happening says so', () => {
  const waiting = { ...withSeats(['wild', null, null]), coins: 0 };
  const { round, happenings } = advance(waiting, ways.wild.lightSeconds + STEP);
  assert.equal(round.coins, 0);
  assert.equal(Math.abs(happenings[0].coins), 0);
});

test('a full lamp sends the swarm; over an open wild piece it drinks light and covers the board', () => {
  const { round, happenings } = cut(beforeSwarm(['wild', 'wild', 'wild']), 1);
  assert.deepEqual(ids(happenings).slice(-3), ['cut', 'sale', 'swarm']);
  assert.ok(round.moths.swarmSecondsLeft >= moths.arriveSeconds[0] && round.moths.swarmSecondsLeft <= moths.arriveSeconds[1]);
  const facing = turnTo(round, 1).round;
  const before = advance(facing, round.moths.swarmSecondsLeft - 2 * STEP).round;
  const after = advance(before, 4 * STEP);
  assert.ok(ids(after.happenings).includes('swarmDrinks'));
  const left = after.round.seats[2] === null ? 0 : litBlocks(after.round.seats[2], WILD_RULES);
  assert.ok(litBlocks(before.seats[2], WILD_RULES) - left >= Math.min(litBlocks(before.seats[2], WILD_RULES), moths.drinkBlocks));
  assert.equal(canCut(after.round), false, 'the moths cover the board');
  assert.equal(after.round.moths.coverSecondsLeft > moths.coverSeconds - 1, true);
});

test('the swarm passes a player who turned to a sealed customer or to the shelf', () => {
  for (const place of [1, SHELF]) {
    const away = turnTo(cut(beforeSwarm(['wild', 'sealed', null]), 1).round, place).round;
    const { happenings, round } = advance(away, moths.arriveSeconds[1]);
    assert.ok(ids(happenings).includes('swarmPasses'), `place ${place}`);
    assert.equal(round.moths.coverSecondsLeft, 0);
    assert.equal(round.moths.perched, 0);
  }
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

test('the gifts: the vine hands over wild pieces without a cut, the hand joins the first cut of a sealed piece', () => {
  const vine = nightRules({ gifts: ['vine'] });
  const served = pressKnife(withSeats(['wild', null, null], vine), vine, half);
  assert.deepEqual(ids(served.happenings), ['handed', 'sale']);
  assert.equal(served.round.vineLeft, TUNING.gifts.vine.pieces - 1);
  const hand = nightRules({ sign: 'sealed', gifts: ['cutting-hand'] });
  const { round, happenings } = cut(withSeats(['sealed', null, null], hand), ways.sealed.cuts - 1, hand);
  assert.equal(happenings[0].isHelped, true);
  assert.equal(round.servedWays.length, 1);
  assert.equal(round.handLeft, TUNING.gifts['cutting-hand'].pieces - 1);
});

const VISIT = { second: 0, story: 'lamp', beat: 'ask', person: 'lamplighter', lineKey: 'lampAsk', answers: ['serve', 'refuse'] };

test('a story customer waits for an answer: serving is a gift that sends the moths away, refusing frees the place', () => {
  const rules = nightRules({ visits: [VISIT] });
  const start = { ...withSeats([null, null, null], rules), moths: { perched: 4, swarmSecondsLeft: null, coverSecondsLeft: 0 }, visitsLeft: [VISIT] };
  const asked = advance(start, STEP, rules);
  assert.deepEqual(ids(asked.happenings), ['visit']);
  assert.equal(pressKnife(asked.round, rules, half).happenings[0].id, 'refused', 'the knife waits for the answer');
  const served = answerVisit(asked.round, 0, rules).round;
  assert.deepEqual(served.told, [{ story: 'lamp', beat: 'ask', answer: 'serve' }]);
  assert.equal(served.moths.perched, 0);
  const after = cut(served, 1, rules).round;
  assert.deepEqual([after.coins, after.moths.perched, after.servedWays.length], [10, 0, 1]);
  const refused = answerVisit(asked.round, 1, rules).round;
  assert.equal(facedNeighbour(refused), null);
  assert.deepEqual(refused.told, [{ story: 'lamp', beat: 'ask', answer: 'refuse' }]);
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
