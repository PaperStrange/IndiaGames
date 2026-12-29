// 一次坐下来的局数（先运行 npm run build）：用真实的按键赢一局、输一局，按 T 回到标题画面，再按 N 从零开始。
// 通过说明：结算画面与标题画面写着同样的局数，回到标题画面之后局数与街的次序都保留，N 让它们从头开始。
import assert from 'node:assert/strict';
import { chromium } from 'playwright';
import { resources } from '../src/locales.js';
import { createSitting, seedAfter } from '../src/sitting.js';
import { findScript, readResult } from './game.mjs';
import { openStepped, watch } from './page.mjs';
import { asJson, assertBuildIsCurrent, backToTitle, builtFileUrl, fillText, playScript, RESULT_HOLD_STEPS, startNextRound, startRound, stepToResult, waitForClock } from './play.mjs';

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

const browser = await chromium.launch();
try {
  await checkPair(browser);
} finally {
  await browser.close();
}
