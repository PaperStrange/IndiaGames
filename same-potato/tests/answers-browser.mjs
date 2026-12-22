// 用真实的按键检查游戏怎样回答玩家（先运行 npm run build）。时间由检查一步一步推进。
//   amounts  每次成交之后，两个钱包旁边写出付出与收到的 coin
//   loss     potato 爆开的时候，旁边写出拿着它的玩家为它付了多少
//   opening  一局开始的片刻里按键不成交
// 通过说明：这些数字与规则算出的 coin 相同，停留的时间正确，不遮住别的内容。它证明不了玩家看得懂。
// 用法：node tests/answers-browser.mjs [检查的名称 ...]，没有写名称时运行全部。
import assert from 'node:assert/strict';
import { chromium } from 'playwright';
import { SIZES } from '../src/art.js';
import { TUNING } from '../src/tuning.js';
import { readRound } from './game.mjs';
import { openStepped, watch } from './page.mjs';
import { builtFileUrl, CHECKED_KEYS, isSceneActive, LONGEST_ROUND_SECONDS, playToEnd, startRound } from './play.mjs';

const ACT_KEYS = CHECKED_KEYS.map((keys) => keys.act);
const STEPS_PER_SECOND = 60;
const WORLD = TUNING.view;
// 钱包与时钟这一行在这个高度以上
const HUD_LINE_BOTTOM = 100;
// 金额停留大约一秒
const AMOUNT_STAYS_SECONDS = 0.9;
const AMOUNT_GONE_SECONDS = 1.2;
// 在 press 之后的这段时间里 potato 不会爆开
const QUIET_GROWTH = (1 + TUNING.potato.growthPerSecond) ** (AMOUNT_GONE_SECONDS + 0.2) * (1 + TUNING.potato.saleJump) ** 2;
const RESULT_HOLD_STEPS = Math.ceil((TUNING.input.resultHoldSeconds + 0.1) * STEPS_PER_SECOND);
const MINUS = '\u2212';

const coinsOf = ({ players }) => players.map((player) => player.coins);
const passed = (label) => console.log(`ok   ${label}`);
const overlaps = (first, second) => first.left < second.right && first.right > second.left && first.top < second.bottom && first.bottom > second.top;

// 此刻 play scene 上看得到的文字与 texture，以及不能被遮住的内容。
// 音量的文字只显示片刻，它的位置一直属于它，所以隐藏的时候也算在内
const readScreen = (page) =>
  page.evaluate(() => {
    const play = window.game.scene.getScene('play');
    const boxOf = (object) => {
      const { left, right, top, bottom } = object.getBounds();
      return { left, right, top, bottom };
    };
    const objects = play.children.list;
    const volume = objects.find((object) => object.type === 'Text' && object.text.startsWith('Volume'));
    const placed = {
      'purse 1': play.purseTexts[0],
      'purse 2': play.purseTexts[1],
      clock: play.timeText,
      pause: play.pauseControl,
      mute: play.muteControl,
      volume,
      potato: play.potatoFigure,
      'hand 1': play.hands[0],
      'hand 2': play.hands[1],
    };
    const known = Object.values(placed);
    return {
      texts: objects
        .filter((object) => object.type === 'Text' && object.visible && object.text !== '' && object !== play.priceText && !known.includes(object))
        .map((object) => ({ words: object.text, size: Number.parseFloat(object.style.fontSize) * object.scaleY, ...boxOf(object) })),
      textures: objects.filter((object) => object.type === 'Image' && object.visible).map((object) => ({ key: object.texture.key, ...boxOf(object) })),
      placed: Object.entries(placed).map(([name, object]) => ({ name, ...boxOf(object) })),
    };
  });

const amountsOn = ({ texts }) => texts.filter(({ bottom }) => bottom <= HUD_LINE_BOTTOM);
const lossesOn = ({ texts }) => texts.filter(({ top }) => top > HUD_LINE_BOTTOM);

// 新的文字够大，完整地在画面里，不与任何别的内容重叠
function assertClear({ texts, textures, placed }, label) {
  const lostCoins = textures.filter(({ key }) => key === 'coin-lost').map((box) => ({ words: 'the lost coin', size: Infinity, ...box }));
  const answers = [...texts, ...lostCoins];
  answers.forEach((answer, index) => {
    const name = `${label}: "${answer.words}"`;
    assert.ok(answer.size >= SIZES.smallestText, `${name} is ${answer.size} world px high, at least ${SIZES.smallestText}`);
    assert.ok(answer.left >= 0 && answer.top >= 0 && answer.right <= WORLD.width && answer.bottom <= WORLD.height, `${name} lies inside the world`);
    for (const other of placed) assert.ok(!overlaps(answer, other), `${name} keeps clear of the ${other.name}`);
    for (const other of answers.slice(index + 1)) assert.ok(!overlaps(answer, other), `${name} keeps clear of "${other.words}"`);
  });
}

// 每个玩家钱包旁边应有的文字：coin 变少的写减号，变多的写加号
const expectedAmounts = (before, after) =>
  coinsOf(after).map((coins, index) => {
    const change = coins - before.players[index].coins;
    return `${change < 0 ? MINUS : '+'}${Math.abs(change)}`;
  });

// 打开一局，音量的文字显示过一次，所以检查知道它最宽时的位置
async function openRound(browser, label, { seed, reducedMotion = 'no-preference' }) {
  const context = await browser.newContext({ viewport: { width: 1280, height: 720 }, reducedMotion });
  const page = await context.newPage();
  await watch(page, label);
  const stepper = await openStepped(page, builtFileUrl('dist', { lang: 'en', seed }));
  await startRound(page, stepper);
  for (let press = 0; press < 3; press += 1) await page.keyboard.press('Equal');
  await stepper.step();
  return { page, context, ...stepper };
}

async function checkAmounts(browser) {
  for (const reducedMotion of ['no-preference', 'reduce']) {
    const label = `amounts, ${reducedMotion}`;
    const { page, context, step, stepUntil } = await openRound(browser, label, { seed: 7, reducedMotion });
    const waitForHand = () => stepUntil('the potato is in a hand', 20, (growth) => window.canTradeUntil(growth), QUIET_GROWTH);
    const assertAmounts = async (before, name) => {
      const screen = await readScreen(page);
      const amounts = amountsOn(screen).toSorted((first, second) => first.left - second.left);
      assert.deepEqual(amounts.map(({ words }) => words), expectedAmounts(before, await readRound(page)), `${name}: the two purses show the coins that moved`);
      assert.ok(amounts[0].right < WORLD.width / 2 && amounts[1].left > WORLD.width / 2, `${name}: each amount stands on the side of its purse`);
      assertClear(screen, name);
      return amounts.map(({ words }) => words).join(' and ');
    };
    const pressAct = async (index) => {
      const before = await readRound(page);
      await page.keyboard.press(ACT_KEYS[index]);
      await step();
      assert.notDeepEqual(coinsOf(await readRound(page)), coinsOf(before), `${label}: player ${index + 1} trades`);
      return before;
    };

    const seen = [];
    for (const index of [0, 1]) {
      await waitForHand();
      const before = await pressAct(index);
      seen.push(await assertAmounts(before, `${label}, press of player ${index + 1}`));
      await step(Math.floor(AMOUNT_STAYS_SECONDS * STEPS_PER_SECOND) - 1);
      await assertAmounts(before, `${label}, ${AMOUNT_STAYS_SECONDS} s after the press of player ${index + 1}`);
      await step(Math.ceil((AMOUNT_GONE_SECONDS - AMOUNT_STAYS_SECONDS) * STEPS_PER_SECOND));
      assert.deepEqual(amountsOn(await readScreen(page)), [], `${label}: the amounts are gone after ${AMOUNT_GONE_SECONDS} s`);
    }

    // 后一次成交在前一次的金额还显示着的时候到来：金额立刻换掉，并且从这一刻起重新停留
    await waitForHand();
    await pressAct(0);
    await step(Math.ceil((TUNING.potato.flightSeconds + 0.1) * STEPS_PER_SECOND));
    assert.equal(amountsOn(await readScreen(page)).length, 2, `${label}: the first amounts still show when the second trade comes`);
    const before = await pressAct(0);
    seen.push(await assertAmounts(before, `${label}, a second trade at once`));
    await step(Math.floor(AMOUNT_STAYS_SECONDS * STEPS_PER_SECOND) - 1);
    await assertAmounts(before, `${label}, ${AMOUNT_STAYS_SECONDS} s after the second trade`);
    await context.close();
    passed(`${label}: ${seen.join('; ')} beside the purses for about one second, and a later trade replaces them at once`);
  }

  // 两个 bot 玩一整局，价格升到几百：每一刻金额与损失都不遮住别的内容
  const { page, context, step } = await openRound(browser, 'amounts, a whole round', { seed: 1 });
  let widest = 0;
  let moments = 0;
  await playToEnd(page, async (count) => {
    await step(count);
    if (!(await isSceneActive(page, 'play'))) return;
    const screen = await readScreen(page);
    if (screen.texts.length === 0) return;
    moments += 1;
    widest = Math.max(widest, ...screen.texts.map(({ words }) => Number(words.slice(1))));
    assertClear(screen, 'a whole round');
  });
  await context.close();
  assert.ok(moments > 0, 'the round shows amounts');
  passed(`in a whole round of two bots every number up to ${widest} keeps clear of the purses, the clock, the controls, the volume line, the potato and the hands (${moments} moments)`);
}

async function checkLoss(browser) {
  for (const reducedMotion of ['no-preference', 'reduce']) {
    const label = `loss, ${reducedMotion}`;
    const { page, context, step, stepUntil } = await openRound(browser, label, { seed: 7, reducedMotion });
    const waitForHand = () => stepUntil('the potato is in a hand', 5, () => window.describeRound().canTrade);
    const seen = [];
    const assertLoss = async (words, name) => {
      const screen = await readScreen(page);
      const { potato } = await readRound(page);
      assert.deepEqual(lossesOn(screen).map((text) => text.words), [words], `${name}: the burst says what its holder paid`);
      assert.equal(screen.textures.filter(({ key }) => key === 'coin-lost').length, 1, `${name}: a crossed coin stands with the number`);
      assertClear(screen, name);
      const [loss] = lossesOn(screen);
      assert.ok(Math.abs((loss.top + loss.bottom) / 2 - potato.y) < 1, `${name}: the number stands beside the burst potato`);
    };
    // 没有爆开的 potato 旁边没有数字
    const assertNoLoss = async (name) => {
      const screen = await readScreen(page);
      assert.deepEqual(lossesOn(screen), [], `${name}: no loss shows`);
      assert.ok(!screen.textures.some(({ key }) => key === 'coin-lost'), `${name}: no crossed coin shows`);
    };

    // 按键的玩家与 potato 的关系：没有人按，拿着它的人卖出，没有人按，对方买走
    for (const [round, trade] of ['nobody', 'holder', 'nobody', 'neighbour'].entries()) {
      const name = `${label}, potato ${round + 1} (press: ${trade})`;
      await waitForHand();
      const before = await readRound(page);
      if (trade !== 'nobody') {
        await page.keyboard.press(ACT_KEYS[trade === 'holder' ? before.potato.holder : 1 - before.potato.holder]);
        await step();
      }
      const traded = await readRound(page);
      const paid = before.players[traded.potato.holder].coins - traded.players[traded.potato.holder].coins;
      assert.equal(paid > 0, trade !== 'nobody', `${name}: only a trade costs coins`);
      await assertNoLoss(`${name}, before the burst`);
      await stepUntil(`${name}: the potato bursts`, 20, () => window.describeRound().potato.isBurst);
      const words = paid === 0 ? '0' : `${MINUS}${paid}`;
      seen.push(words);
      await assertLoss(words, name);
      assert.deepEqual(coinsOf(await readRound(page)), coinsOf(traded), `${name}: the burst moves no coin`);
      await step(Math.floor(TUNING.potato.restSeconds * STEPS_PER_SECOND) - 5);
      assert.equal((await readRound(page)).potato.isBurst, true, `${name}: the next potato has not appeared`);
      await assertLoss(words, `${name}, at the end of the rest`);
      await stepUntil(`${name}: the next potato appears`, 1, () => !window.describeRound().potato.isBurst);
      await assertNoLoss(`${name}, after the rest`);
    }

    // 铃响的时候爆开的 potato 同样写出损失，直到结算画面出现
    await stepUntil(`${label}: the bell rings`, LONGEST_ROUND_SECONDS, () => window.describeRound().isOver);
    await assertLoss('0', `${label}, at the bell`);
    await context.close();
    passed(`${label}: the four bursts say ${seen.join(', ')} beside the potato until the next one appears, the burst at the bell says 0, and nothing shows before a burst`);
  }
}

async function checkOpening(browser) {
  const { page, context, step, stepUntil, waitForScene } = await openRound(browser, 'opening', { seed: 7 });
  for (const [first, second] of [[0, 1], [1, 0]]) {
    const name = `restart by ${ACT_KEYS[first]}, then ${ACT_KEYS[second]}`;
    await stepUntil('the result screen shows', LONGEST_ROUND_SECONDS, () => window.game.scene.isActive('over'));
    await step(RESULT_HOLD_STEPS);
    await page.keyboard.press(ACT_KEYS[first]);
    await waitForScene('play');
    await step(6);
    const start = await readRound(page);
    await page.keyboard.press(ACT_KEYS[second]);
    await step(2);
    const answered = await readRound(page);
    assert.deepEqual(coinsOf(answered), coinsOf(start), `${name}: the second press moves no coin`);
    assert.equal(answered.potato.holder, start.potato.holder, `${name}: the potato stays in its hand`);
    assert.deepEqual(answered.players.map(({ actCount }) => actCount), [0, 0], `${name}: nobody trades`);
    assert.deepEqual(answered.players.map(({ refusal }) => refusal.shows), [second === 0, second === 1], `${name}: the hand of player ${second + 1} shows the sign of a press without effect`);
    assert.ok(answered.secondsLeft < start.secondsLeft, `${name}: the round clock runs on`);

    // 开头结束之后，同一个键成交
    await stepUntil('the opening ends', 1, (seconds) => window.describeRound().elapsedSeconds > seconds, TUNING.opening.safeSeconds);
    await page.keyboard.press(ACT_KEYS[second]);
    await step();
    assert.equal((await readRound(page)).players[second].actCount, 1, `${name}: a press after ${TUNING.opening.safeSeconds} s trades`);
    passed(`${name}: the second press is no trade and shows its sign, and a press after ${TUNING.opening.safeSeconds} s trades`);
  }
  await context.close();
}

const CHECKS = { amounts: checkAmounts, loss: checkLoss, opening: checkOpening };
const names = process.argv.length > 2 ? process.argv.slice(2) : Object.keys(CHECKS);
const browser = await chromium.launch();
try {
  for (const name of names) await CHECKS[name](browser);
  console.log(`\nanswer checks passed: ${names.join(', ')}`);
} finally {
  await browser.close();
}
