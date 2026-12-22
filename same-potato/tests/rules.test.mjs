import assert from 'node:assert/strict';
import { test } from 'node:test';
import {
  advanceRound,
  canTrade,
  createRoundState,
  hiddenLimit,
  potatoRadius,
  pressFee,
  pressKey,
  priceHeat,
  priceStep,
  roundResult,
  writtenPrice,
} from '../src/rules.js';
import { TUNING } from '../src/tuning.js';

const STEP_SECONDS = 1 / 60;
const { startPrice, growthPerSecond, saleJump, lowestLimit, highestLimit, flightSeconds, restSeconds } = TUNING.potato;

// 按顺序给出 values 的 random，用完之后一直给出最后一个
const sequence = (...values) => () => (values.length > 1 ? values.shift() : values[0]);
const near = (actual, expected, tolerance = 1e-6) => assert.ok(Math.abs(actual - expected) < tolerance, `${actual} is near ${expected}`);

// 玩家 1 拿着 potato 的一局，它的开头已经过去，按键能成交。potato 与 coins 改变其中的数值
function createRound({ potato = {}, coins = [TUNING.player.coins, TUNING.player.coins], ...changes } = {}) {
  const round = createRoundState('duo', TUNING, sequence(0, 0.999));
  return {
    ...round,
    openingSecondsLeft: 0,
    players: round.players.map((player, index) => ({ ...player, coins: coins[index] })),
    potato: { ...round.potato, ...potato },
    ...changes,
  };
}

// 前进 seconds 秒，每一步 1/60 秒，返回最后的 round 与途中发生的事
function run(round, seconds, random = () => 0.5) {
  const happenings = [];
  let current = round;
  for (let step = 0; step < Math.round(seconds / STEP_SECONDS); step += 1) {
    const next = advanceRound(current, STEP_SECONDS, TUNING, random);
    current = next.round;
    happenings.push(...next.happenings);
  }
  return { round: current, happenings };
}

const coinsOf = (round) => round.players.map(({ coins }) => coins);

test('a round starts with two full purses and one potato at the start price in a drawn hand', () => {
  for (const [share, holder] of [[0, 0], [0.49, 0], [0.5, 1], [0.99, 1]]) {
    const round = createRoundState('duo', TUNING, sequence(share, 0.5));
    assert.deepEqual(coinsOf(round), [TUNING.player.coins, TUNING.player.coins]);
    assert.equal(round.potato.holder, holder);
    assert.equal(round.potato.price, startPrice);
    assert.equal(round.secondsLeft, TUNING.roundSeconds);
    assert.equal(round.endReason, null);
  }
  assert.throws(() => createRoundState('solo', TUNING, () => 0), /Unknown mode "solo"/);
});

test('the hidden limit spreads evenly on a logarithmic scale between its two ends', () => {
  near(hiddenLimit(0, TUNING), lowestLimit);
  near(hiddenLimit(1, TUNING), highestLimit);
  near(hiddenLimit(0.5, TUNING), Math.sqrt(lowestLimit * highestLimit));
});

test('the price grows by the same share every second, whatever the length of a step', () => {
  const second = advanceRound(createRound(), 1, TUNING, () => 0).round;
  near(second.potato.price, startPrice * (1 + growthPerSecond));
  near(run(createRound(), 3).round.potato.price, startPrice * (1 + growthPerSecond) ** 3);
});

test('a sale: the holder presses, the neighbour pays the written price, and the seller gives up the fee', () => {
  const price = 100.4;
  const { round, outcome, paid } = pressKey(createRound({ potato: { price } }), 0, TUNING);
  assert.equal(outcome, 'sell');
  assert.equal(writtenPrice(price), 100);
  assert.equal(pressFee(price, TUNING), 10);
  assert.equal(paid, 90);
  assert.deepEqual(coinsOf(round), [1090, 910]);
  assert.equal(round.potato.holder, 1);
  near(round.potato.price, price * (1 + saleJump));
  assert.deepEqual(round.players.map(({ presses, trades }) => ({ presses, trades })), [{ presses: 1, trades: 1 }, { presses: 0, trades: 0 }]);
});

test('a grab: the neighbour presses, pays the written price and the fee on top', () => {
  const { round, outcome, paid } = pressKey(createRound({ potato: { price: 100 } }), 1, TUNING);
  assert.equal(outcome, 'grab');
  assert.equal(paid, 110);
  assert.deepEqual(coinsOf(round), [1110, 890]);
  assert.equal(round.potato.holder, 1);
});

test('a press during the flight or between two potatoes changes no coin and no hand, and counts as a press', () => {
  const flying = pressKey(createRound(), 0, TUNING).round;
  const burst = createRound({ potato: { isBurst: true, restSecondsLeft: 1 } });
  for (const round of [flying, burst]) {
    assert.equal(canTrade(round), false);
    for (const index of [0, 1]) {
      const answer = pressKey(round, index, TUNING);
      assert.equal(answer.outcome, 'refused');
      assert.equal(answer.paid, 0);
      assert.deepEqual(coinsOf(answer.round), coinsOf(round));
      assert.deepEqual(answer.round.potato, round.potato);
      assert.equal(answer.round.players[index].presses, round.players[index].presses + 1);
      assert.equal(answer.round.players[index].trades, round.players[index].trades);
    }
  }
});

test('a press in the opening of a round is refused while the clock and the price go on, and the first press after it trades', () => {
  const { safeSeconds } = TUNING.opening;
  const start = createRoundState('duo', TUNING, sequence(0, 0.999));
  for (const seconds of [0, safeSeconds / 2, safeSeconds - 0.05]) {
    const { round } = run(start, seconds);
    near(round.secondsLeft, TUNING.roundSeconds - seconds, STEP_SECONDS);
    near(round.potato.price, startPrice * (1 + growthPerSecond) ** seconds, 0.1);
    for (const index of [0, 1]) {
      const answer = pressKey(round, index, TUNING);
      assert.equal(answer.outcome, 'refused');
      assert.deepEqual(coinsOf(answer.round), coinsOf(start));
      assert.deepEqual(answer.round.potato, round.potato);
    }
  }
  const { round } = run(start, safeSeconds + 0.02);
  assert.equal(pressKey(round, 0, TUNING).outcome, 'sell');
  assert.equal(pressKey(round, 1, TUNING).outcome, 'grab');
});

test('the potato flies for its time, then the next press trades again', () => {
  const sold = pressKey(createRound(), 0, TUNING).round;
  assert.equal(canTrade(run(sold, flightSeconds - 0.05).round), false);
  const arrived = run(sold, flightSeconds + 0.02).round;
  assert.equal(canTrade(arrived), true);
  assert.equal(pressKey(arrived, 0, TUNING).outcome, 'grab');
});

test('past the hidden limit the potato bursts on its holder, and the coins stay where they are', () => {
  const held = createRound({ potato: { price: 49, limit: 50, holder: 1 }, coins: [1200, 800] });
  const { round, happenings } = run(held, 0.2);
  assert.deepEqual(happenings.filter((id) => id === 'burst'), ['burst']);
  assert.equal(round.potato.isBurst, true);
  assert.deepEqual(round.players.map(({ bursts }) => bursts), [0, 1]);
  assert.deepEqual(coinsOf(round), [1200, 800]);
});

test('a price that passes the limit in flight bursts the potato when it reaches the hand of its buyer', () => {
  const sold = pressKey(createRound({ potato: { price: 49, limit: 50 } }), 0, TUNING).round;
  assert.ok(sold.potato.price > sold.potato.limit);
  assert.equal(run(sold, flightSeconds - 0.05).round.potato.isBurst, false);
  const { round } = run(sold, flightSeconds + 0.02);
  assert.equal(round.potato.isBurst, true);
  assert.deepEqual(round.players.map(({ bursts }) => bursts), [0, 1]);
});

test('after the pause a new potato appears in the hand of the loser, free of charge, while the clock runs', () => {
  const burst = createRound({ potato: { price: 60, limit: 50, holder: 1, isBurst: true, restSecondsLeft: restSeconds } });
  const during = run(burst, restSeconds - 0.05);
  assert.deepEqual(during.happenings, []);
  assert.equal(during.round.potato.price, 60);
  near(during.round.secondsLeft, TUNING.roundSeconds - restSeconds + 0.05, 0.02);
  const { round, happenings } = run(burst, restSeconds + 0.02, () => 0);
  assert.ok(happenings.includes('appear'));
  assert.equal(round.potato.holder, 1);
  assert.equal(round.potato.isBurst, false);
  near(round.potato.price, startPrice, 0.2);
  near(round.potato.limit, lowestLimit);
  assert.deepEqual(coinsOf(round), coinsOf(burst));
});

test('the potato keeps what its holder paid for it, and a new potato has cost nothing', () => {
  const start = createRound({ potato: { price: 100 } });
  assert.equal(start.potato.holderPaid, 0);
  const sold = pressKey(start, 0, TUNING);
  assert.equal(sold.round.potato.holderPaid, sold.paid);
  assert.equal(pressKey(sold.round, 0, TUNING).round.potato.holderPaid, sold.paid, 'a press without effect keeps it');

  const grabbed = pressKey(run(sold.round, flightSeconds + 0.02).round, 0, TUNING);
  assert.equal(grabbed.outcome, 'grab');
  assert.ok(grabbed.paid > sold.paid);
  assert.equal(grabbed.round.potato.holderPaid, grabbed.paid, 'the next buyer has paid the next price');

  const last = pressKey(createRound({ potato: { price: 100 }, coins: [1905, 95] }), 0, TUNING);
  assert.equal(last.round.potato.holderPaid, 95, 'a buyer with too few coins has paid what was left');

  const arrived = { ...grabbed.round, potato: { ...grabbed.round.potato, limit: 1 } };
  const burst = run(arrived, flightSeconds + 0.02).round;
  assert.equal(burst.potato.isBurst, true);
  assert.equal(burst.potato.holderPaid, grabbed.paid, 'the burst keeps it');
  const { round, happenings } = run(burst, restSeconds + 0.02);
  assert.ok(happenings.includes('appear'));
  assert.equal(round.potato.holderPaid, 0);
});

test('what happens before a burst is the same for every hidden limit', () => {
  const follow = (limit) => {
    const seen = [];
    let round = createRound({ potato: { limit } });
    for (let step = 0; step < 240; step += 1) {
      if (step === 60) ({ round } = pressKey(round, 0, TUNING));
      const next = advanceRound(round, STEP_SECONDS, TUNING, () => 0.5);
      round = next.round;
      const { limit: hidden, ...visible } = round.potato;
      seen.push({ happenings: next.happenings, visible, coins: coinsOf(round) });
    }
    return seen;
  };
  assert.deepEqual(follow(50), follow(1000));
});

test('the bell bursts the last potato and ends the round', () => {
  const { round, happenings } = run(createRound({ secondsLeft: 0.1 }), 0.1 + STEP_SECONDS);
  assert.deepEqual(happenings.slice(-2), ['burst', 'bell']);
  assert.equal(round.endReason, 'bell');
  assert.deepEqual(round.players.map(({ bursts }) => bursts), [1, 0]);
  assert.equal(pressKey(round, 0, TUNING).outcome, 'none');

  const resting = createRound({ secondsLeft: 0.01, potato: { isBurst: true, restSecondsLeft: 0.01 } });
  assert.deepEqual(advanceRound(resting, STEP_SECONDS, TUNING, () => 0).happenings, ['bell'], 'no potato appears at the bell');
});

test('a buyer who cannot pay the written price pays every coin that is left, and the round ends at once', () => {
  for (const [index, outcome] of [[0, 'sell'], [1, 'grab']]) {
    const answer = pressKey(createRound({ potato: { price: 100 }, coins: [1905, 95] }), index, TUNING);
    assert.equal(answer.outcome, outcome);
    assert.equal(answer.paid, 95);
    assert.deepEqual(coinsOf(answer.round), [2000, 0]);
    assert.equal(answer.round.endReason, 'broke');
  }
  const exact = pressKey(createRound({ potato: { price: 100 }, coins: [1900, 100] }), 0, TUNING);
  assert.deepEqual(coinsOf(exact.round), [1990, 10]);
  assert.equal(exact.round.endReason, null);
});

test('after the last coin the potato still flies to its buyer and the hand rests, while purses, price and clock stand still', () => {
  for (const index of [0, 1]) {
    // 价格已经超过上限：一局结束之后 potato 到达买家手里也不再爆开
    const { round: ended } = pressKey(createRound({ potato: { price: 100, limit: 101 }, coins: [1905, 95] }), index, TUNING);
    assert.equal(ended.endReason, 'broke');
    assert.equal(ended.potato.flightSecondsLeft, flightSeconds);
    assert.equal(ended.players[index].pressSecondsLeft, TUNING.press.showSeconds);

    const halfway = run(ended, flightSeconds / 2);
    near(halfway.round.potato.flightSecondsLeft, flightSeconds / 2, STEP_SECONDS);

    // 新的 potato 本来会在 restSeconds 之后出现，所以多等一会儿
    const { round, happenings } = run(ended, flightSeconds + restSeconds + 1);
    assert.deepEqual(happenings, []);
    assert.deepEqual(round, {
      ...ended,
      players: ended.players.map((player) => ({ ...player, pressSecondsLeft: 0 })),
      potato: { ...ended.potato, flightSecondsLeft: 0 },
    });
    assert.equal(round.potato.holder, 1);
  }
});

test('after the bell nothing happens any more', () => {
  const { round: ended } = run(createRound({ secondsLeft: 0.1 }), 0.1 + STEP_SECONDS);
  assert.deepEqual(run(ended, restSeconds + 1), { round: ended, happenings: [] });
});

test('no coin appears or disappears, whoever presses', () => {
  let round = createRound();
  for (let press = 0; press < 12; press += 1) {
    ({ round } = pressKey(round, press % 3 === 0 ? 0 : 1, TUNING));
    ({ round } = run(round, 0.5));
    assert.equal(coinsOf(round).reduce((sum, coins) => sum + coins, 0), TUNING.player.coins * 2);
  }
});

test('the figure grows and the ground changes with the price', () => {
  assert.equal(priceStep(startPrice, TUNING), 0);
  assert.equal(priceStep(startPrice * TUNING.step.ratio, TUNING), 1);
  assert.equal(potatoRadius(startPrice, TUNING), TUNING.size.smallestRadius);
  assert.equal(potatoRadius(highestLimit, TUNING), TUNING.size.largestRadius);
  assert.ok(potatoRadius(100, TUNING) > potatoRadius(50, TUNING));
  const { dearPrice, absurdPrice } = TUNING.heat;
  assert.deepEqual([startPrice, dearPrice, absurdPrice].map((price) => priceHeat(price, TUNING)), ['cheap', 'dear', 'absurd']);
});

test('the richer player wins, and equal purses are a tie', () => {
  const result = (coins) => roundResult(createRound({ coins, endReason: 'bell' }));
  assert.equal(result([1100, 900]).leader, 0);
  assert.equal(result([900, 1100]).leader, 1);
  assert.equal(result([1000, 1000]).leader, null);
  assert.deepEqual(result([1100, 900]), {
    reason: 'bell',
    mode: 'duo',
    players: [{ coins: 1100, trades: 0, bursts: 0 }, { coins: 900, trades: 0, bursts: 0 }],
    leader: 0,
  });
});
