// 客人还没有玩的时候看到什么：五项检查，动态效果开着，用真实的按键，时间一步一步推进（先运行 npm run build:session）。
//   1  没有一段文字碰到一张脸
//   2  没有一段文字遮住一个图形、一个记号或者另一段文字的五分之一超过一秒；猫与管家也没有被别的东西遮住这么多；猫的嘴始终露在外面
//   3  标题画面上，名称与键帽之外最多 12 个英文词
//   4  标题画面上最大的图形是猫，它至少占画面的 15%，并且比名称大
//   5  任何画面上都没有写给团队的字
// 第 1、2、5 项看完标题画面、整整三局的每一步、暂停画面与结算画面，并且确认每一种事件都发生过。
//
// 用法：node tests/guest-view-browser.mjs [文件 [脸的位置]]。没有写文件时检查 dist-session/index.html。
// 脸的位置是一个 JSON 文件 { texture: { face, mouth } }，用于 texture 没有写出脸的 build。
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { chromium } from 'playwright';
import { LOCALES, resources } from '../src/locales.js';
import { PLAYER_KEYS, readRound } from './game.mjs';
import { findTeamNotes, installGuestView } from './guest-view.mjs';
import { followSteppedTime, openStepped, watch } from './page.mjs';
import { assertBuildIsCurrent, builtFileUrl, createKeyHolder, playToEnd, startNextRound, startRound, stepToResult, stepUntilPrompt, visitTitles } from './play.mjs';

const startedAt = performance.now();
const [filePath, facesPath] = process.argv.slice(2);
if (filePath === undefined) assertBuildIsCurrent('dist-session');
const faces = facesPath === undefined ? {} : JSON.parse(readFileSync(facesPath, 'utf8'));
const urlOf = (parameters) => {
  if (filePath === undefined) return builtFileUrl('dist-session', parameters);
  const url = pathToFileURL(resolve(filePath));
  url.search = new URLSearchParams(parameters).toString();
  return url.href;
};

const MOST_TITLE_WORDS = 12;
const LEAST_CAT_SHARE = 0.15;
// 每一项检查最多写出这么多行，其余的只写数量
const MOST_LINES = 12;
const EVENT_KINDS = ['go', 'rush', 'push', 'rock', 'fall', 'break', 'catch', 'putBack', 'cushion'];
const [PLAYER_ONE, PLAYER_TWO] = PLAYER_KEYS.duo;

const countWords = (text, lang) => [...new Intl.Segmenter(lang, { granularity: 'word' }).segment(text)].filter(({ isWordLike }) => isWordLike).length;

const notesSeen = new Set();
const findNotes = async (page, label) => {
  for (const words of findTeamNotes(await page.evaluate(() => window.guestView.readTexts()))) notesSeen.add(`"${words}" on the ${label}`);
};

// 从记录里读出发生过的事件。play scene 把每一件事交给它自己的 show
const recordEvents = (page) =>
  page.evaluate(() => {
    const play = window.game.scene.getScene('play');
    const { show } = play;
    window.eventKinds = [];
    play.show = (event) => {
      window.eventKinds.push(event.id);
      show.call(play, event);
    };
  });

// 一段按住的键：每一项是 [秒, 按住的键]
async function holdKeys(page, step, parts) {
  const hold = createKeyHolder(page);
  for (const [seconds, codes] of parts) {
    await hold(new Set(codes));
    await step(Math.round(seconds * 60));
  }
  await hold(new Set());
}

// 一局的前十秒：名称显示的时候两个玩家按自己的键；时钟开始走之后，猫推下第一件瓷器，管家按了没有作用的一次；
// 然后猫走到第二件，管家走到它的下面，把摇晃的它扶稳
const openingKeys = [
  [0.5, []],
  [0.3, [PLAYER_ONE.right, PLAYER_TWO.left]],
  [0.3, []],
  [0.3, [PLAYER_ONE.act, PLAYER_TWO.act]],
  [1.62, []],
  [0.3, [PLAYER_ONE.act, PLAYER_TWO.act]],
  [1.5, [PLAYER_ONE.act]],
  [0.55, [PLAYER_ONE.right, PLAYER_TWO.left]],
  [0.8, [PLAYER_ONE.act]],
  [1.5, [PLAYER_TWO.act]],
  [1, [PLAYER_ONE.act]],
  [1.3, []],
];

// 管家来不及：瓷器碎掉的那一刻他还在旁边，然后他从碎片与 "SMASH!" 那里跑过去
const LATE_DISTANCE = 380;
async function runPastABreak(page, step) {
  const { players, tuning, china } = await readRound(page);
  const walk = (index, keys, x) => [Math.abs(x - players[index].x) / tuning[players[index].role].speed, [x > players[index].x ? keys.right : keys.left]];
  const placeX = tuning.shelf.left + tuning.shelf.gap * china.findIndex(({ state }) => state === 'standing');
  await holdKeys(page, step, [walk(0, PLAYER_ONE, placeX), walk(1, PLAYER_TWO, placeX + LATE_DISTANCE)]);
  await holdKeys(page, step, [[tuning.push.fallSeconds + 0.1, [PLAYER_ONE.act]], [tuning.fallingSeconds + 0.8, [PLAYER_TWO.left]]]);
}

async function checkLanguage(browser, lang) {
  const page = await browser.newPage({ viewport: { width: 1280, height: 720 } });
  await watch(page, lang);
  await installGuestView(page, faces);
  const stepper = await openStepped(page, urlOf({ lang, seed: '1' }));
  const { step, waitForScene } = stepper;
  await followSteppedTime(page);
  await recordEvents(page);
  const { title } = resources[lang].translation;

  const titles = [];
  await visitTitles(page, async (sceneKey, screen) => {
    await step(30);
    await findNotes(page, `${screen} (${lang})`);
    const shown = await page.evaluate((name) => window.guestView.readTitle(name), title);
    titles.push({ screen, lang, ...shown, wordCount: shown.texts.reduce((sum, text) => sum + countWords(text, lang), 0) });
  });
  // visitTitles 结束在两个人的标题画面上，玩家 1 已经准备好
  await page.keyboard.press(PLAYER_TWO.act);
  await waitForScene('play');

  await findNotes(page, `start of a round (${lang})`);
  await holdKeys(page, step, openingKeys);
  await page.keyboard.press('Equal');
  await step(20);
  await page.keyboard.press('Minus');
  await findNotes(page, `round (${lang})`);
  await step(40);
  await page.keyboard.press('KeyP');
  await waitForScene('pause');
  await page.keyboard.press(PLAYER_TWO.act);
  await step(40);
  await findNotes(page, `pause screen (${lang})`);
  await page.keyboard.press('KeyP');
  await waitForScene('play');
  const breakCount = async () => (await page.evaluate(() => window.eventKinds)).filter((kind) => kind === 'break').length;
  const breaksBefore = await breakCount();
  await runPastABreak(page, step);
  assert.ok((await breakCount()) > breaksBefore, `${lang}: a piece breaks beside the running butler`);

  // 英文的三局从头玩到尾。另外两种语言的文字长短不同，事件相同，所以它们的一局从最后几秒之前开始
  const skipToRush = () =>
    page.evaluate(() => {
      const play = window.game.scene.getScene('play');
      play.state = { ...play.state, introSecondsLeft: 0, secondsLeft: play.tuning.rush.seconds + 1 };
    });
  const finishRound = async () => {
    if (lang !== 'en') await skipToRush();
    await playToEnd(page, step, { mode: 'duo', stepsPerDecision: 6 });
    await step(20);
    await page.keyboard.press(PLAYER_ONE.act);
    await page.keyboard.press(PLAYER_TWO.left);
    await findNotes(page, `result screen (${lang})`);
    await stepUntilPrompt(stepper);
    await step(60);
    await findNotes(page, `result screen with the prompt (${lang})`);
  };
  await finishRound();
  await startNextRound(page, stepper, 'duo');
  await finishRound();

  // 第三局有垫子：猫走到它上面的瓷器，管家离开，瓷器掉在垫子上
  await startNextRound(page, stepper, 'duo');
  const { players } = await readRound(page);
  assert.equal(players[0].role, 'cat', 'player 1 is the cat in the third round');
  await step(190);
  await holdKeys(page, step, [
    [2.4, [PLAYER_ONE.right, PLAYER_TWO.left]],
    [1.9, [PLAYER_ONE.act, PLAYER_TWO.left]],
    [2.2, [PLAYER_ONE.left]],
  ]);
  await finishRound();

  await page.keyboard.press('Digit0');
  await step(6);
  await findNotes(page, `result screen after the key 0 (${lang})`);
  const { findings, eventKinds } = await page.evaluate(() => ({ findings: window.guestView.findings, eventKinds: window.eventKinds }));
  await page.close();
  return { lang, titles, findings, eventKinds };
}

// 这些函数把结果写成行，数字与通过与否都写出来
const listFindings = (results, group) =>
  results.flatMap(({ lang, findings }) =>
    Object.entries(findings[group]).map(([words, { steps, share, scene }]) => `${lang}, ${scene}: ${words}${share > 0 ? `, ${(share * 100).toFixed(0)}% of it` : ''}, for ${(steps / 60).toFixed(2)} s`),
  );

const browser = await chromium.launch();
try {
  const results = await Promise.all(LOCALES.map((lang) => checkLanguage(browser, lang)));
  const titles = results.flatMap(({ titles: shown }) => shown);
  const percent = (share) => `${(share * 100).toFixed(1)}%`;
  const english = titles.filter(({ lang }) => lang === 'en');
  const problems = [];
  const report = (number, sentence, found) => {
    console.log(`${found.length === 0 ? 'ok  ' : 'MISS'} ${number}  ${sentence}: ${found.length}`);
    for (const line of found.slice(0, MOST_LINES)) console.log(`         ${line}`);
    if (found.length > MOST_LINES) console.log(`         and ${found.length - MOST_LINES} more`);
    problems.push(...found);
  };

  report(1, 'texts that meet a face', listFindings(results, 'touchedFaces'));
  report(2, 'texts on a fifth of a figure, a sign or another text, and anything on a fifth of a figure, for more than a second', listFindings(results, 'coveredThings'));
  report(2, "things on the cat's mouth", listFindings(results, 'coveredMouths'));
  report(
    3,
    `title screens with more than ${MOST_TITLE_WORDS} words beside the name (the title shows ${Math.max(...english.map(({ wordCount }) => wordCount))} words and the key caps ${english.at(-1).keyCaps.join(' ')})`,
    english.filter(({ wordCount }) => wordCount > MOST_TITLE_WORDS).map(({ screen, wordCount, texts }) => `${screen}: ${wordCount} words: ${texts.map((text) => text.replaceAll('\n', ' ')).join(' | ')}`),
  );
  report(
    4,
    `title screens whose largest figure is not the cat with ${percent(LEAST_CAT_SHARE)} of the picture, or is smaller than the name (the largest is ${english[0].largest.name} with ${percent(english[0].largest.share)}, the name ${percent(english[0].nameShare)})`,
    titles
      .filter(({ largest, nameShare }) => !largest.name.includes('cat') || largest.share < LEAST_CAT_SHARE || largest.share <= nameShare)
      .map(({ screen, lang, largest, nameShare }) => `${screen} (${lang}): ${largest.name} ${percent(largest.share)}, the name ${percent(nameShare)}`),
  );
  report(5, 'notes for the team on a screen', [...notesSeen]);

  // 三种语言的标题画面写着同样的几段文字，所以英文的词数也说明另外两种语言
  const pieceCounts = new Set(titles.map(({ texts }) => texts.length));
  const kinds = new Set(results.flatMap(({ eventKinds }) => eventKinds));
  console.log(`\npieces of text on the title beside the name and the key caps: ${[...pieceCounts].join(', ')}; events seen: ${[...kinds].join(', ')}`);
  assert.deepEqual(EVENT_KINDS.filter((kind) => !kinds.has(kind)), [], 'every kind of event happens while the check looks');
  for (const { lang, eventKinds } of results) assert.ok(eventKinds.includes('rush') && eventKinds.includes('cushion'), `${lang}: the last seconds and the cushion happen`);
  assert.equal(problems.length, 0, `${problems.length} findings of a guest's view, listed above`);
  console.log(`guest view checks passed in ${((performance.now() - startedAt) / 1000).toFixed(1)} seconds`);
} finally {
  await browser.close();
}
