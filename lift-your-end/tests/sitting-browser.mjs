// 一次坐下来的局数（先运行 npm run build）：用真实的按键赢一局、输一局，按 T 回到标题画面，再按 N 从零开始。
// 然后按 C 让电脑担任玩家 2，只用玩家 1 的按键在每一条街上玩一局。
// 通过说明：结算画面与标题画面写着同样的局数，回到标题画面之后局数与街的次序都保留，N 让它们从头开始；
// 与电脑一起玩的局数分开计算，电脑的决定在浏览器与 Node 里相同。
import assert from 'node:assert/strict';
import { chromium } from 'playwright';
import { resources } from '../src/locales.js';
import { createSitting, seedAfter, SITTING_ROUNDS } from '../src/sitting.js';
import { findScript, readPractice, readResult, readRound, scriptRound } from './game.mjs';
import { openStepped, watch } from './page.mjs';
import { asJson, assertBuildIsCurrent, backToTitle, builtFileUrl, CHECKED_KEYS, choosePartner, fillText, playScript, RESULT_HOLD_STEPS, startNextRound, startRound, stepToResult, waitForClock } from './play.mjs';

assertBuildIsCurrent('dist');
const WORDS = resources.en.translation;
const countWords = (street, pair) => fillText(WORDS.sittingCount, { street, pair });

const readTexts = (page, sceneKey) =>
  page.evaluate((key) => window.game.scene.getScene(key).children.list.filter(({ type, visible }) => type === 'Text' && visible).map(({ text }) => text), sceneKey);
const showsCount = async (page) => (await readTexts(page, 'title')).some((text) => text.includes(WORDS.newSitting));
const readRoundData = (page) => page.evaluate(() => window.game.scene.getScene('play').roundData);

async function checkCount(page, sceneKey, words, label) {
  const texts = await readTexts(page, sceneKey);
  assert.ok(texts.some((text) => text.includes(words)), `${label}: "${words}" shows, the screen has ${JSON.stringify(texts)}`);
}

async function checkPair(browser) {
  const page = await browser.newPage({ viewport: { width: 1280, height: 720 } });
  await watch(page, 'the count of two people');
  const { seed, script } = findScript({ seed: 1, won: true });
  const stepper = await openStepped(page, builtFileUrl('dist', { lang: 'en', seed }));
  assert.ok(!(await showsCount(page)), 'before the first round the title shows no count');

  await startRound(page, stepper);
  await waitForClock(stepper);
  assert.deepEqual(await playScript(page, stepper, script), asJson(script.round));
  await stepToResult(stepper, 'the won round');
  await checkCount(page, 'over', countWords(0, 1), 'after a won round');
  await stepper.step(RESULT_HOLD_STEPS);

  await startNextRound(page, stepper);
  await stepToResult(stepper, 'the lost round');
  await checkCount(page, 'over', countWords(1, 1), 'after a lost round');
  const { sitting } = await readResult(page);
  await page.keyboard.press('KeyT');
  await stepper.step(2);
  assert.ok(await page.evaluate(() => window.game.scene.isActive('over')), 'T counts only after the hold of the result screen');
  await stepper.step(RESULT_HOLD_STEPS);
  await backToTitle(page, stepper);
  await checkCount(page, 'title', countWords(1, 1), 'back on the title');

  await startRound(page, stepper);
  const kept = await readRoundData(page);
  assert.deepEqual(kept.sitting, sitting, 'a round from the title goes on with the same sitting');
  assert.equal(kept.seed, seedAfter(seedAfter(seed)), 'and with the next seed');
  await stepToResult(stepper, 'the third round');
  await stepper.step(RESULT_HOLD_STEPS);
  await backToTitle(page, stepper);
  await checkCount(page, 'title', countWords(2, 1), 'back on the title again');

  await page.keyboard.press('KeyN');
  await stepper.step(2);
  assert.ok(!(await showsCount(page)), 'N takes the count away');
  await startRound(page, stepper);
  assert.deepEqual((await readRoundData(page)).sitting, createSitting(), 'the next round begins a new sitting');
  await page.close();
  console.log('ok   the count of two people: won, lost, title, new sitting');
}

// 电脑担任玩家 2：C 键换搭档，玩家 1 一个人开始，在每一条街上用真实的按键玩一局
async function checkComputer(browser) {
  const page = await browser.newPage({ viewport: { width: 1280, height: 720 } });
  await watch(page, 'the partner played by the computer');
  let seed = 3;
  const stepper = await openStepped(page, builtFileUrl('dist', { lang: 'en', seed }));
  await choosePartner(page, stepper);
  await checkCount(page, 'title', WORDS.partnerComputer, 'after C');

  // 试搬的时候，搭档在反应时间之后做玩家 1 做的事
  const before = await readPractice(page);
  await page.keyboard.down(CHECKED_KEYS[0].up);
  await stepper.step(40);
  await page.keyboard.up(CHECKED_KEYS[0].up);
  const after = await readPractice(page);
  assert.ok(after.workers[1].y < before.workers[1].y, 'on the title the computer follows player 1');

  await page.keyboard.press(CHECKED_KEYS[0].act);
  await stepper.waitForScene('play');

  const wins = { street: 0, pair: 0 };
  for (const [index, roundName] of SITTING_ROUNDS.entries()) {
    if (index > 0) await startNextRound(page, stepper);
    await waitForClock(stepper);
    const { lessons, panesGiven } = await readRound(page);
    assert.equal(lessons.length, 1, 'only player 1 has lessons');
    assert.ok(await page.evaluate(() => window.game.scene.getScene('play').street.partnerSign.visible), 'the sign of the computer is over its figure');
    const script = scriptRound({ roundName, seed, panesGiven, plan: 'withPartner' });
    assert.deepEqual(await playScript(page, stepper, script), asJson(script.round), `${roundName}: the computer decides the same in Node and in the browser`);
    await stepToResult(stepper, `${roundName} with the computer`);
    wins[script.round.won ? 'pair' : 'street'] += 1;
    await checkCount(page, 'over', countWords(wins.street, wins.pair), `after ${roundName} with the computer`);
    const result = await readResult(page);
    assert.equal(result.partner, 'computer');
    assert.deepEqual(result.inputs, ['keys', 'computer']);
    await stepper.step(RESULT_HOLD_STEPS);
    seed = seedAfter(seed);
  }

  await backToTitle(page, stepper);
  await checkCount(page, 'title', countWords(wins.street, wins.pair), 'the count with the computer');
  // 视口与 world 一样大，所以图标的 world 坐标就是页面上的位置
  const sign = await page.evaluate(() => {
    const { x, y } = window.game.scene.getScene('title').partnerSign;
    return { x, y };
  });
  await page.mouse.click(sign.x, sign.y);
  await stepper.step(2);
  await checkCount(page, 'title', WORDS.partnerKey.replace('{{key}}', 'C'), 'after a click on the sign');
  assert.ok(!(await showsCount(page)), 'the count of two people stays apart');
  await page.close();
  console.log(`ok   the computer as player 2 on every street: ${wins.pair} won, ${wins.street} lost`);
}

// 选着电脑的时候，第二个人按下 Enter 就坐下：在标题画面上先按、与玩家 1 同时按，或者在街名显示的时候按
async function checkSeat(browser) {
  const [spaceKey, enterKey] = CHECKED_KEYS.map(({ act }) => act);
  const openWithComputer = async () => {
    const page = await browser.newPage({ viewport: { width: 1280, height: 720 } });
    await watch(page, 'the seat of the second person');
    const stepper = await openStepped(page, builtFileUrl('dist', { lang: 'en', seed: 5 }));
    await choosePartner(page, stepper);
    await checkCount(page, 'title', fillText(WORDS.seatTake, { key: WORDS.keyEnter }), 'the seat of the computer says how to take it');
    return { page, stepper };
  };
  const assertTwoPeople = async (page, label) => {
    const { partner, inputs } = await readRoundData(page);
    assert.deepEqual({ partner, inputs }, { partner: 'person', inputs: ['keys', 'keys'] }, `${label}: two people play`);
    assert.equal((await readRound(page)).lessons.length, 2, `${label}: both have lessons`);
    await page.close();
  };

  for (const keys of [[enterKey, spaceKey], [spaceKey, enterKey]]) {
    const { page, stepper } = await openWithComputer();
    for (const key of keys) await page.keyboard.press(key);
    await stepper.waitForScene('play');
    await assertTwoPeople(page, `${keys.join(' and ')} at once`);
  }

  const first = await openWithComputer();
  await first.page.keyboard.press(enterKey);
  await first.stepper.step(20);
  assert.deepEqual(await first.page.evaluate(() => window.game.scene.getScene('title').seats.map(({ ready }) => ready)), [false, true], 'the second person sits and is ready');
  await first.page.keyboard.press(spaceKey);
  await first.stepper.waitForScene('play');
  await assertTwoPeople(first.page, 'Enter, then Space');

  const late = await openWithComputer();
  await late.page.keyboard.press(spaceKey);
  await late.stepper.waitForScene('play');
  assert.equal((await readRoundData(late.page)).partner, 'computer');
  await late.stepper.step(40);
  await late.page.keyboard.press(enterKey);
  await late.stepper.step(3);
  await late.stepper.waitForScene('play');
  await assertTwoPeople(late.page, 'Enter while the name of the street shows');
  console.log('ok   Enter takes the seat of the computer: before Space, together with it, and while the name of the street shows');
}

const browser = await chromium.launch();
try {
  await checkPair(browser);
  await checkComputer(browser);
  await checkSeat(browser);
} finally {
  await browser.close();
}
