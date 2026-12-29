// 一次有很多局的游玩（先运行 npm run build）：计数、第三局、输的玩家先追、结算画面的停留时间、T 键与 N 键，以及一个人对电脑的一局。
// 时间由检查一步一步推进。用法：node tests/sitting-browser.mjs
import assert from 'node:assert/strict';
import { chromium } from 'playwright';
import { resources } from '../src/locales.js';
import { hunterIndex } from '../src/rules.js';
import { TUNING } from '../src/tuning.js';
import { readResult, readRound } from './game.mjs';
import { openStepped, watch } from './page.mjs';
import { assertBuildIsCurrent, builtFileUrl, chooseMode, fillText, isSceneActive, playToEnd, startNextRound, startRound, stepToResult } from './play.mjs';

assertBuildIsCurrent('dist', 'npm run build');
const HOLD_STEPS = Math.ceil((TUNING.input.resultHoldSeconds + 0.1) * 60);
const texts = resources.en.translation;

const shownTexts = (page, sceneKey) =>
  page.evaluate(
    (key) => window.game.scene.getScene(key).children.list.filter(({ type, visible }) => type === 'Text' && visible).map(({ text }) => text),
    sceneKey,
  );
const tallyWords = (mode, [oneWins, twoWins], draws) =>
  fillText(texts.tally, { one: 'P1', two: mode === 'solo' ? texts.computerShort : 'P2', oneWins, twoWins, draws });

// 正在进行的一局带着这两个得分走到结算画面
async function endWith(page, stepper, scores) {
  await page.evaluate((wanted) => {
    window.endRound('timeUp');
    const play = window.game.scene.getScene('play');
    play.state = { ...play.state, players: play.state.players.map((player, index) => ({ ...player, score: wanted[index] })) };
  }, scores);
  await stepToResult(stepper);
}

// tween 跟着真实的时钟走，这里的时间由检查推进，所以使用减少动态效果时的样子：跳起的动物直接换到高处
async function checkSitting(browser) {
  const page = await browser.newPage({ viewport: { width: 1280, height: 720 }, reducedMotion: 'reduce' });
  await watch(page, 'the sitting');
  const stepper = await openStepped(page, builtFileUrl('dist', { lang: 'en', seed: 4 }));
  const { step, waitForScene } = stepper;
  const markY = (index) => page.evaluate((mark) => window.game.scene.getScene('over').marks[mark].y, index);

  // 每一局：得分、这一局的名称、之后的计数。四局里两个人各赢一局、平局一局，再由玩家 2 赢一局
  const rounds = [
    { scores: [5, 2], nameKey: 'roundPlain', wins: [1, 0], draws: 0 },
    { scores: [1, 4], nameKey: 'roundPlain', wins: [1, 1], draws: 0, hunter: 1 },
    { scores: [3, 3], nameKey: 'roundCheeseParty', wins: [1, 1], draws: 1, hunter: 0 },
    { scores: [0, 9], nameKey: 'roundPlain', wins: [1, 2], draws: 1 },
  ];
  for (const [position, { scores, nameKey, wins, draws, hunter }] of rounds.entries()) {
    const label = `round ${position + 1}`;
    if (position === 0) await startRound(page, stepper, 'duo');
    else await startNextRound(page, stepper, 'duo');
    await step();
    assert.ok((await shownTexts(page, 'play')).includes(texts[nameKey]), `${label} opens with its name`);
    if (hunter !== undefined) assert.equal(hunterIndex(await readRound(page)), hunter, `${label}: the loser of the round before hunts first`);
    await endWith(page, stepper, scores);
    const shown = await shownTexts(page, 'over');
    assert.ok(shown.includes(tallyWords('duo', wins, draws)), `${label}: the count reads ${wins.join(' : ')} (${shown.join(' | ')})`);

    // 停留时间里，输的玩家的动物跳起来，结算画面保持不变
    if (scores[0] !== scores[1]) {
      const loser = scores[0] < scores[1] ? 0 : 1;
      const before = await markY(loser);
      await page.keyboard.press(loser === 0 ? 'Space' : 'Enter');
      await step(4);
      assert.ok((await markY(loser)) < before, `${label}: the animal of the loser hops`);
      assert.ok(await isSceneActive(page, 'over'), `${label}: the result stays while it hops`);
    }
    // 一直连续按键的手留在结算画面上，停下 pressRestSeconds 之后的一次按下才开始下一局
    for (let stepsLeft = HOLD_STEPS + 60; stepsLeft > 0; stepsLeft -= 12) {
      await page.keyboard.press('Space');
      await step(12);
    }
    assert.ok(await isSceneActive(page, 'over'), `${label}: the result stays while a key is pressed all the time`);
    await step(Math.ceil(TUNING.input.pressRestSeconds * 60));
  }

  await page.keyboard.press('KeyT');
  await waitForScene('title');
  assert.ok((await shownTexts(page, 'title')).includes(tallyWords('duo', [1, 2], 1)), 'the title keeps the count');
  await page.keyboard.press('KeyN');
  await step(2);
  assert.ok(!(await shownTexts(page, 'title')).some((text) => text.startsWith('Rounds won')), 'N clears the count');
  await page.close();
  console.log('ok   four rounds, the count, the changed third round, the hop, T and N');
}

// 一个人只用自己的键玩完一局，电脑自己追、自己踩图案
async function checkSolo(browser) {
  const page = await browser.newPage({ viewport: { width: 1280, height: 720 } });
  await watch(page, 'alone');
  const stepper = await openStepped(page, builtFileUrl('dist', { lang: 'en', seed: 4 }));
  const { step, waitForScene } = stepper;
  await chooseMode(page, 'solo');
  await page.keyboard.press('Enter');
  await waitForScene('play');
  await step(TUNING.introSeconds * 60 + 1);
  const start = await readRound(page);
  await page.keyboard.down('ArrowLeft');
  await step(12);
  await page.keyboard.up('ArrowLeft');
  const moved = await readRound(page);
  assert.ok(moved.players[0].x < start.players[0].x, 'the arrows move the one person');
  await playToEnd(page, step, { mode: 'solo' });
  const { players } = await readResult(page);
  assert.ok(players[1].score > 0 && players[1].turns > 0, `the computer hunts and steps on pictures (${JSON.stringify(players[1])})`);
  const shown = await shownTexts(page, 'over');
  assert.ok(shown.some((text) => text.startsWith(texts.computerName)), `the result names the computer (${shown.join(' | ')})`);
  await page.close();
  console.log(`ok   one person against the computer, scores ${players.map(({ score }) => score).join('/')}`);
}

const browser = await chromium.launch();
await Promise.all([checkSitting(browser), checkSolo(browser)]);
await browser.close();
