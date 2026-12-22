// 快速检查（先运行 npm run build）：从 file:// 地址打开 dist/index.html，两个 bot 用真实的按键玩完一局，时间由检查一步一步推进。
// 通过说明：一局能够开始、暂停、继续、结束并重新开始，每个玩家的键让 potato 换手，两个键同时按下也没有错误。
// 用法：node tests/quick.mjs [seed ...]，没有写 seed 时用 1。同一个 seed 每次都得到同样的结果。
import assert from 'node:assert/strict';
import { chromium } from 'playwright';
import { TUNING } from '../src/tuning.js';
import { ACT_COOLDOWN_SECONDS, readResult, readRound } from './game.mjs';
import { openStepped, watch } from './page.mjs';
import { builtFileUrl, CHECKED_KEYS, CHECKED_MODE, isSceneActive, playToEnd, startRound } from './play.mjs';

const startedAt = performance.now();
const seeds = process.argv.length > 2 ? process.argv.slice(2) : ['1'];
const playerIndexes = CHECKED_KEYS.map((keys, index) => index);

// 全部玩家在同一步里按动作键的次数
const ACTS_TOGETHER = 5;
const BUSY_MILLISECONDS = 50;
// 声音按实际时间播放，推进的时间走在它前面。一个动作的声音在这段时间里结束
const SOUND_END_MILLISECONDS = 250;

const coinsOf = ({ players }) => players.map((player) => player.coins);
const sum = (values) => values.reduce((total, value) => total + value, 0);

// 几个玩家在同一刻按下各自的键。页面先忙 BUSY_MILLISECONDS，真实的按键事件在这段时间里排队，然后一个紧接一个地送达
async function pressTogether(page, codes) {
  await Promise.all([
    page.evaluate((busyMilliseconds) => {
      const busyUntil = performance.now() + busyMilliseconds;
      while (performance.now() < busyUntil);
    }, BUSY_MILLISECONDS),
    ...codes.map((code) => page.keyboard.down(code)),
  ]);
  for (const code of codes) await page.keyboard.up(code);
}

async function checkRound(browser, seed) {
  const page = await browser.newPage({ viewport: { width: 1280, height: 720 } });
  await watch(page, `seed ${seed}`);
  const stepper = await openStepped(page, builtFileUrl('dist', { lang: 'en', seed }));
  const { step, stepUntil, waitForScene } = stepper;
  const waitForHand = () => stepUntil('the potato is in a hand', 3, () => window.describeRound().canTrade);
  await startRound(page, stepper);
  const start = await readRound(page);
  assert.equal(start.players.length, CHECKED_KEYS.length, `a round with ${CHECKED_MODE} has ${CHECKED_KEYS.length} players`);
  const allCoins = sum(coinsOf(start));

  // 每个玩家用自己的键让 potato 换手，coin 只在两个钱包之间移动
  for (const index of playerIndexes) {
    await waitForHand();
    const before = await readRound(page);
    await page.keyboard.press(CHECKED_KEYS[index].act);
    await step();
    const after = await readRound(page);
    assert.equal(after.potato.holder, 1 - before.potato.holder, `the key of player ${index + 1} moves the potato to the other hand`);
    assert.equal(after.players[index].actCount, before.players[index].actCount + 1, `player ${index + 1} trades`);
    assert.notDeepEqual(coinsOf(after), coinsOf(before), 'coins change hands');
    assert.equal(sum(coinsOf(after)), allCoins, 'no coin appears or disappears');
  }

  // 全部玩家在同一步里按自己的键：一个成交，另一个的 potato 已经在飞，这次按键得到没有作用的回答
  for (let time = 1; time <= ACTS_TOGETHER; time += 1) {
    await page.waitForTimeout(SOUND_END_MILLISECONDS);
    await waitForHand();
    const before = await readRound(page);
    await pressTogether(page, CHECKED_KEYS.map((keys) => keys.act));
    await step();
    const after = await readRound(page);
    const rises = (name) => after.players.map((player, index) => player[name] - before.players[index][name]);
    assert.deepEqual(rises('pressCount'), [1, 1], `time ${time}: both presses arrive`);
    assert.deepEqual(rises('actCount').toSorted(), [0, 1], `time ${time}: two presses together make one trade`);
    const refused = rises('actCount').indexOf(0);
    assert.ok(after.players[refused].refusal.shows, `time ${time}: the press of player ${refused + 1} shows its answer`);
    await step(Math.ceil((ACT_COOLDOWN_SECONDS + 0.05) * 60));
  }

  // 暂停的时候一局的时间与价格静止，继续之后接着走
  await page.keyboard.press('KeyP');
  await waitForScene('pause');
  const paused = await readRound(page);
  await step(60);
  const later = await readRound(page);
  assert.equal(later.secondsLeft, paused.secondsLeft, 'the round clock stands still while paused');
  assert.equal(later.potato.price, paused.potato.price, 'the price stands still while paused');
  await page.keyboard.press('KeyP');
  await waitForScene('play');
  await step(6);
  assert.ok((await readRound(page)).secondsLeft < paused.secondsLeft, 'the round clock goes on after the pause');

  // gamepad 的别的按钮让这一局保持暂停，A 让它继续
  await page.keyboard.press('KeyP');
  await waitForScene('pause');
  await page.evaluate(() => window.pressPad('pause', 0, 1));
  await step(6);
  assert.ok(await isSceneActive(page, 'pause'), 'button 1 of gamepad 1 keeps the round paused');
  await page.evaluate(() => window.pressPad('pause', 0, 0));
  await waitForScene('play');

  await playToEnd(page, step);
  const result = await readResult(page);
  assert.equal(sum(coinsOf(result)), allCoins, 'the result holds every coin');
  for (const [index, player] of result.players.entries()) assert.ok(player.trades > 0, `player ${index + 1} trades during the round`);
  assert.ok(result.players.some(({ bursts }) => bursts > 0), 'a potato bursts during the round');

  // 结算画面停留之后，一次新的按下开始下一局，钱包回到开始的数目
  await step(Math.ceil((TUNING.input.resultHoldSeconds + 0.1) * 60));
  assert.ok(await isSceneActive(page, 'over'), 'the result screen stays until a new press');
  await page.keyboard.press(CHECKED_KEYS.at(-1).act);
  await waitForScene('play');
  await stepUntil('the next round runs', 1, (seconds) => window.describeRound().secondsLeft < seconds, TUNING.roundSeconds);
  assert.deepEqual(coinsOf(await readRound(page)), coinsOf(start), 'the next round starts with full purses');
  await page.close();
  return result;
}

const browser = await chromium.launch();
try {
  for (const seed of seeds) {
    const { reason, players } = await checkRound(browser, seed);
    const list = (name) => players.map((player) => player[name]).join('/');
    console.log(`ok   seed ${seed}: a round with ${CHECKED_MODE} from start to restart, coins ${list('coins')}, trades ${list('trades')}, bursts ${list('bursts')}, ended by "${reason}"`);
  }
  console.log(`quick check passed in ${((performance.now() - startedAt) / 1000).toFixed(1)} s after the build`);
} finally {
  await browser.close();
}
