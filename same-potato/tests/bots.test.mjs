import assert from 'node:assert/strict';
import { test } from 'node:test';
import { tradeBoldly, tradeByPlan, tradeWithoutRest } from '../src/bots.js';

// 玩家 1 是被检查的 bot，holder 是拿着 potato 的玩家编号
const table = ({ price, holder, coins = 1000, heldSeconds = 1, secondsLeft = 40, canTrade = true }) => ({
  canTrade,
  secondsLeft,
  potato: { price, holder, heldSeconds },
  players: [{ coins }, { coins: 1000 }],
});
const presses = (bot, situation) => bot(table(situation), 0).act;

for (const [name, bot, grabBelow, sellFrom] of [['tradeByPlan', tradeByPlan, 40, 60], ['tradeBoldly', tradeBoldly, 60, 90]]) {
  test(`${name} buys below ${grabBelow}, keeps the potato, and sells from ${sellFrom}`, () => {
    assert.equal(presses(bot, { price: grabBelow - 1, holder: 1 }), true);
    assert.equal(presses(bot, { price: grabBelow, holder: 1 }), false);
    assert.equal(presses(bot, { price: sellFrom - 1, holder: 0 }), false);
    assert.equal(presses(bot, { price: sellFrom, holder: 0 }), true);
  });

  test(`${name} only sells in the last seconds, at any price`, () => {
    assert.equal(presses(bot, { price: 20, holder: 1, secondsLeft: 4 }), false);
    assert.equal(presses(bot, { price: 20, holder: 0, secondsLeft: 4 }), true);
  });

  test(`${name} waits for its reaction, for the flight, and keeps its last coins`, () => {
    assert.equal(presses(bot, { price: 30, holder: 1, heldSeconds: 0.1 }), false);
    assert.equal(presses(bot, { price: 30, holder: 1, canTrade: false }), false);
    assert.equal(presses(bot, { price: 30, holder: 1, coins: 33 }), false);
    assert.equal(presses(bot, { price: 30, holder: 1, coins: 34 }), true);
  });
}

test('the losing bot trades whenever it can and keeps a dear potato', () => {
  assert.equal(presses(tradeWithoutRest, { price: 30, holder: 0 }), true);
  assert.equal(presses(tradeWithoutRest, { price: 30, holder: 1 }), true);
  assert.equal(presses(tradeWithoutRest, { price: 150, holder: 0 }), false);
  assert.equal(presses(tradeWithoutRest, { price: 150, holder: 1 }), true);
  assert.equal(presses(tradeWithoutRest, { price: 150, holder: 1, canTrade: false }), false);
});

test('each bot plays the player whose number it is given', () => {
  assert.equal(tradeByPlan(table({ price: 300, holder: 1 }), 1).act, true);
  assert.equal(tradeByPlan(table({ price: 300, holder: 1 }), 0).act, false);
});
