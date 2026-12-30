import assert from 'node:assert/strict';
import test from 'node:test';
import { createPlayer, HANDS } from '../src/bots.js';
import { TUNING } from '../src/tuning.js';
import { createLedger, rulesOfNight } from '../src/week.js';
import { createRandom, playNight } from './week-model.mjs';

// 第一夜用 seed 1 由游戏自己的 bot（practised，它的随机数用 seed 5001）按游戏的规则玩完。
// 这些数由同样的函数在 commit 02fb8ff 的代码上算出，所以测试通过说明规则与 bot 在这一夜里没有改变。
// 浏览器里用键盘玩的同一个 seed 在 light-browser.mjs 的 C9、frames-browser.mjs 与 quick.mjs 里，那里的 bot 有别的随机数，数也不同
const NIGHT = { coins: 159, served: 27, lost: 0 };

test('the first night of seed 1 ends as in the code 02fb8ff', () => {
  const random = createRandom(1);
  const { week } = createLedger(TUNING, random);
  const round = playNight(rulesOfNight(TUNING, week), week.coins, createPlayer(HANDS.practised, createRandom(5001)), random);
  assert.deepEqual({ coins: round.coins, served: round.servedWays.length, lost: round.lostCount }, NIGHT);
});
