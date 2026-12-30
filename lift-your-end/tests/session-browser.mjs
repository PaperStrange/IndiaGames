// 从 file:// 地址打开两个 build 出来的文件（先运行 npm run build 与 npm run build:session），用真实的按键玩，
// 再用 0 键保存 session build 的记录，读出它的各项数值，与检查自己按过的键对照。
// 通过说明：两个文件不需要服务器就能玩，记录完整并且能够读出，公开的 build 不带记录。
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { chromium } from 'playwright';
import packageInfo from '../package.json' with { type: 'json' };
import { CONTROL_LABEL_KEYS } from '../src/keys.js';
import { LOCALES, resources } from '../src/locales.js';
import { MODE_CONTROLS_KEYS } from '../src/modes.js';
import { seedAfter, SITTING_ROUNDS } from '../src/sitting.js';
import { STEPS_PER_SECOND } from '../src/steps.js';
import { togetherShare } from '../src/tally.js';
import { tuningForRound } from '../src/tuning.js';
import { readResult, readRound, scriptHappenings, scriptRound } from './game.mjs';
import { openStepped, readAccessibilityTree, readTextPlace, watch, watchAudio } from './page.mjs';
import {
  assertBuildIsCurrent,
  builtFileUrl,
  CHECKED_KEYS,
  CHECKED_MODE,
  createKeyHolder,
  fillText,
  isSceneActive,
  playScript,
  RESULT_HOLD_STEPS,
  startRound,
  stepToResult,
  waitForClock,
} from './play.mjs';
import { describeMeasures, readMeasures } from './session-measures.mjs';

for (const folder of ['dist', 'dist-session']) assertBuildIsCurrent(folder);
const BUSY_MILLISECONDS = 150;
const SEED = 7;
const PANE_COUNT_KEYS = { 2: 'panesTwo', 3: 'panesThree', 4: 'panesFour' };
// 这段时间里没有开始下载，就说明 0 键没有保存任何文件
const NO_DOWNLOAD_MILLISECONDS = 1000;
const passed = (label) => console.log(`ok   ${label}`);

// 一个 scene 上看得见的全部文字
const readTexts = (page, sceneKey) =>
  page.evaluate(
    (key) => window.game.scene.getScene(key).children.list.filter((object) => object.type === 'Text' && object.visible && object.alpha === 1).map((object) => object.text),
    sceneKey,
  );
const readTitleTexts = (page) => readTexts(page, 'title');

// 两个 build 的标题画面都写着怎样算赢与这一版的新内容
async function assertTitleWords(page, lang, label) {
  const { tagline, newInVersion } = resources[lang].translation;
  const { targetPanes, roundSeconds } = tuningForRound(SITTING_ROUNDS[0], []);
  const texts = await readTitleTexts(page);
  for (const words of [fillText(tagline, { panes: targetPanes, seconds: roundSeconds }), newInVersion]) assert.ok(texts.includes(words), `${label}: the title shows "${words}"`);
}

// 一条街的目标
function goalOf(lang, roundName) {
  const { translation } = resources[lang];
  const { targetPanes, roundSeconds } = tuningForRound(roundName, []);
  return fillText(translation.goal, { panes: translation[PANE_COUNT_KEYS[targetPanes]], seconds: roundSeconds });
}

// 画面上的文字都画在 canvas 上。屏幕阅读器读得到的是页面文字：游戏的名称，第一条街的目标与每个玩家的按键
async function assertAccessibleWords(page, lang, label) {
  const { translation } = resources[lang];
  const { pictures, texts } = await readAccessibilityTree(page);
  assert.deepEqual(pictures, [translation.title], `${label}: the game is one picture with the name of the game`);
  const controls = MODE_CONTROLS_KEYS[CHECKED_MODE].map((key) => translation[key].replace(/\s+/g, ' '));
  for (const words of [goalOf(lang, SITTING_ROUNDS[0]), ...controls]) {
    assert.ok(texts.includes(words), `${label}: the accessibility tree holds "${words}"`);
  }
}

// 记录在浏览器的每一帧看一次正在运行的 scene，而检查自己推进游戏的时间，所以 scene 换过之后等到下一帧过去再按键。
// 记录先请求了这一帧，它的 callback 在这里的 callback 之前运行
const waitForLogFrame = (page) =>
  page.evaluate(async () => {
    await new Promise((resolve) => requestAnimationFrame(resolve));
  });

// 按 0 键，返回保存下来的文件的路径与内容
async function saveSession(page) {
  const [download] = await Promise.all([page.waitForEvent('download'), page.keyboard.press('Digit0')]);
  assert.match(download.suggestedFilename(), /^session-[\dTZ-]+\.json$/);
  const file = await download.path();
  return { file, session: JSON.parse(readFileSync(file, 'utf8')) };
}

// 每个玩家在 script 里按下举起键的次数
const countLifts = ({ changes }) =>
  CHECKED_KEYS.map(({ act }) => changes.filter(({ codes }, index) => codes.has(act) && !changes[index - 1]?.codes.has(act)).length);

// 从 script 的 events 数出一局的 tally 里的数，与记录里由游戏自己数出的对照
function countEvents({ events }) {
  const ofType = (wanted) => events.filter(({ type }) => type === wanted);
  const lifts = ofType('lift').length;
  const togetherLifts = ofType('lift').filter(({ together }) => together).length;
  const [firstPassed] = ofType('passedUnder');
  return {
    smashes: ofType('smash').map(({ cause, player }) => ({ cause, player })),
    lifts,
    togetherShare: togetherShare({ lifts, togetherLifts }),
    firstPassedSeconds: firstPassed === undefined ? null : firstPassed.step / STEPS_PER_SECOND,
  };
}

function assertTally(tally, script, label) {
  const expected = countEvents(script);
  assert.deepEqual(tally.smashes.map(({ cause, player }) => ({ cause, player })), expected.smashes, `${label}: every smash with its cause and its end`);
  const smashSteps = script.events.filter(({ type }) => type === 'smash').map(({ step }) => step);
  for (const [index, { atSeconds }] of tally.smashes.entries()) assert.ok(Math.abs(atSeconds - smashSteps[index] / STEPS_PER_SECOND) < 0.02, `${label}: the moment of smash ${index + 1}`);
  assert.equal(tally.lifts, expected.lifts, `${label}: lifts`);
  assert.equal(tally.togetherShare, expected.togetherShare, `${label}: share of the lifts made together`);
  if (expected.firstPassedSeconds === null) assert.equal(tally.firstPassedSeconds, null);
  else assert.ok(Math.abs(tally.firstPassedSeconds - expected.firstPassedSeconds) < 0.02, `${label}: the first car under the glass`);
}

// 记录里的 commit 是这个 checkout 的历史里的一个 commit。检查进行的时候可以有新的 commit，所以它不一定是最新的一个
function assertCommit(commit) {
  assert.match(commit, /^[0-9a-f]{40}(-dirty)?$/);
  // 不在历史里的时候，这条命令以错误结束
  execFileSync('git', ['merge-base', '--is-ancestor', commit.slice(0, 40), 'HEAD'], { cwd: import.meta.dirname });
}

// ---------- 许可文字 ----------
// 发给玩家的文件夹里带着 build 包含的每一个 package 的许可文字，dependencies 里的全部 package 都写在里面。
// phaser-parts-licenses.txt 写出 Phaser 的许可文字与 Phaser 的文件里别的作者。这里读出 npm package 的文件里以 "Copyright (c)" 或 "@copyright" 开头的每一行，
// 写在别的注释里的来源读不出来，所以 Phaser 换成新的版本时，要由人再读一遍它的注释
const phaserSource = readFileSync(new URL(import.meta.resolve('phaser')), 'utf8');
const phaserLicense = readFileSync(new URL('../node_modules/phaser/LICENSE.md', import.meta.url), 'utf8');
const readHolders = (text) => [...text.matchAll(/(?:copyright \(c\)|@copyright)\s+(?:[\d-]+,? )?(.+)/gi)].map(([, holder]) => holder.trim());
const holdersInPhaser = new Set([...readHolders(phaserSource), ...readHolders(phaserLicense)]);
assert.ok(holdersInPhaser.size > 1, 'the copyright lines in the files of Phaser are read');
for (const folder of ['dist', 'dist-session']) {
  const readBuilt = (name) => readFileSync(new URL(`../${folder}/${name}`, import.meta.url), 'utf8');
  const notices = readBuilt('third-party-notices.txt');
  for (const name of Object.keys(packageInfo.dependencies)) assert.ok(notices.includes(`## ${name} - `), `${folder}: the licence text of ${name} is beside index.html`);
  const phaserNotices = readBuilt('phaser-parts-licenses.txt');
  for (const holder of holdersInPhaser) assert.ok(phaserNotices.includes(holder), `${folder}: ${holder}, named by a copyright line in the files of Phaser, is in the licence texts beside index.html`);
  // _rvfcpolyfillmap 只出现在 Phaser 的 polyfills/requestVideoFrame.js 里，engine/webpack.config.cjs 不带这个文件
  assert.ok(!readBuilt('index.html').includes('_rvfcpolyfillmap'), `${folder}: the engine is the one in engine/, without the polyfill for video`);
}
passed(`beside both builds lie the licence texts of ${Object.keys(packageInfo.dependencies).join(', ')} and of phaser, and they name the ${holdersInPhaser.size} holders of the copyright lines in the files of Phaser`);
passed('both builds contain the engine from engine/, without the polyfill for video');

const browser = await chromium.launch({ downloadsPath: fileURLToPath(new URL('../.scratch/session-files/', import.meta.url)) });
try {
  // ---------- 公开的 build ----------
  const publicPage = await browser.newPage({ viewport: { width: 1280, height: 720 } });
  await watch(publicPage, 'dist');
  const { audio } = await watchAudio(publicPage.context(), publicPage);
  let publicDownloads = 0;
  publicPage.on('download', () => {
    publicDownloads += 1;
  });
  const publicStepper = await openStepped(publicPage, builtFileUrl('dist', { lang: 'en', seed: 1 }));
  await assertTitleWords(publicPage, 'en', 'dist');
  assert.ok(!(await readTitleTexts(publicPage)).some((text) => text.includes(resources.en.translation.saveLog)), 'the public build names no key 0');
  await assertAccessibleWords(publicPage, 'en', 'dist, title screen');
  await startRound(publicPage, publicStepper);
  await publicPage.waitForTimeout(300);
  assert.equal(audio.state, 'running', 'the sound runs in a page opened from a file');
  await waitForClock(publicStepper);
  await playScript(publicPage, publicStepper, scriptRound({ seed: 1 }));
  await stepToResult(publicStepper, 'the round of the public build');
  await publicStepper.step(RESULT_HOLD_STEPS);
  await publicPage.keyboard.press(CHECKED_KEYS[0].act);
  await publicStepper.waitForScene('play');
  await publicPage.keyboard.press('Digit0');
  await publicPage.waitForTimeout(NO_DOWNLOAD_MILLISECONDS);
  assert.equal(publicDownloads, 0, 'the public build saves no log');
  await publicPage.close();
  passed(`dist/index.html opened from its file:// address plays a round with ${CHECKED_MODE} from start to restart with sound, and the key 0 does nothing`);

  // ---------- session build：标题画面说出怎样算赢、这一版的新内容与保存记录的键 ----------
  for (const lang of LOCALES) {
    const page = await browser.newPage({ viewport: { width: 1280, height: 720 } });
    await watch(page, `dist-session ${lang}`);
    const { stepUntil } = await openStepped(page, builtFileUrl('dist-session', { lang }));
    const texts = await readTitleTexts(page);
    assert.ok(texts.includes(resources[lang].translation.title), `${lang}: the title shows`);
    await assertTitleWords(page, lang, `dist-session ${lang}`);
    assert.ok(texts.includes(resources[lang].translation.controlsSession), `${lang}: the title of the session build names the key 0`);
    await assertAccessibleWords(page, lang, `dist-session ${lang}, title screen`);

    // 按 L 换成下一种语言，两种语言都在记录里
    const nextLang = LOCALES[(LOCALES.indexOf(lang) + 1) % LOCALES.length];
    await page.keyboard.press('KeyL');
    await stepUntil(`the page switches to ${nextLang}`, 1, (locale) => document.documentElement.lang === locale, nextLang);
    await assertAccessibleWords(page, nextLang, `dist-session, L from ${lang} to ${nextLang}`);
    const { languages } = readMeasures((await saveSession(page)).session);
    assert.deepEqual(languages.map(({ locale }) => locale), [lang, nextLang], `${lang}: the log holds the language at the start and the one chosen by L`);
    await page.close();
  }
  passed(`the title screen of the session build shows the title, the tagline, what is new and the key 0 in ${LOCALES.join(', ')}, and the log holds the language at the start and after a press of L`);

  // ---------- session build：目标写在一局里，做到了多少由结算画面的轮廓与屏幕阅读器的文字说出 ----------
  for (const lang of LOCALES) {
    const page = await browser.newPage({ viewport: { width: 1280, height: 720 } });
    const label = `dist-session ${lang}`;
    await watch(page, label);
    const goalStepper = await openStepped(page, builtFileUrl('dist-session', { lang, seed: SEED }), Infinity);
    await startRound(page, goalStepper);
    const goal = goalOf(lang, SITTING_ROUNDS[0]);
    assert.ok((await readTexts(page, 'play')).includes(goal), `${label}: "${goal}" shows when the round starts`);
    await assertAccessibleWords(page, lang, `${label}, during the round`);
    await stepToResult(goalStepper, label);
    const { delivered, panesNeeded } = await readResult(page);
    const count = fillText(resources[lang].translation.resultPanes, { delivered, needed: panesNeeded });
    const { texts: spokenTexts } = await readAccessibilityTree(page);
    assert.ok(spokenTexts.includes(count), `${label}: a screen reader reads "${count}" on the result screen`);
    const outlines = await page.evaluate(() => window.game.scene.getScene('over').children.list.filter(({ type }) => type === 'Image').map(({ texture }) => texture.key));
    assert.equal(outlines.filter((key) => key === 'outline-full').length, delivered, `${label}: one full outline for each whole pane`);
    assert.equal(outlines.filter((key) => key === 'outline').length, panesNeeded - delivered);
    assert.ok((await readTexts(page, 'over')).includes(resources[lang].translation.saveLog), `${label}: the result screen names the key 0`);
    await assertAccessibleWords(page, lang, `${label}, result screen`);
    await page.close();
  }
  passed(`the session build states the goal during a round and the panes on the result screen in ${LOCALES.join(', ')}`);
  passed(`the accessibility tree holds the name of the game, the goal and the keys of each player in ${LOCALES.join(', ')}: on the title screen of both builds, after a press of L, during a round and on the result screen`);

  // ---------- session build：每一种打碎的一局，bot 的一局，再开始一局，然后保存 ----------
  const page = await browser.newPage({ viewport: { width: 1280, height: 720 } });
  await watch(page, 'dist-session');
  const stepper = await openStepped(page, builtFileUrl('dist-session', { lang: 'en', seed: SEED }));
  const smashScript = scriptHappenings({ seed: SEED, names: ['low', 'tired', 'slideFirst', 'worker'] });
  const secondSeed = seedAfter(SEED);
  const secondStreet = SITTING_ROUNDS[1 % SITTING_ROUNDS.length];
  const pairScript = scriptRound({ seed: secondSeed, roundName: secondStreet });
  const NEXT_PANE_LINE = resources.en.translation.nextPaneBack;
  let readingCount = 0;
  let nextPaneReadings = 0;
  const shownLessons = new Set();
  const visitGoal = (goal) => async (fromStep, stepCount) => {
    await stepper.step(Math.ceil(stepCount / 2));
    readingCount += 1;
    for (const lesson of (await readRound(page)).lessons) if (lesson !== null) shownLessons.add(lesson);
    // 这次坐下来送到第一块玻璃之后的片刻里，同一个位置写着下一块往哪里送
    const { goalLine } = await readRound(page);
    if (goalLine === NEXT_PANE_LINE) nextPaneReadings += 1;
    else assert.equal(goalLine, goal);
    const place = await readTextPlace(page, 'play', goalLine);
    assert.deepEqual(place, { isInside: true, covers: [], hiddenBy: [] }, `the goal shows beside every other text and above every figure (reading ${readingCount})`);
  };
  await startRound(page, stepper);
  await waitForClock(stepper);
  await waitForLogFrame(page);
  await playScript(page, stepper, smashScript, visitGoal(goalOf('en', SITTING_ROUNDS[0])));
  await stepToResult(stepper, 'the round of every smash');
  const firstResult = await readResult(page);
  await waitForLogFrame(page);
  await stepper.step(RESULT_HOLD_STEPS);
  await page.keyboard.press(CHECKED_KEYS[1].act);
  await stepper.waitForScene('play');
  await waitForClock(stepper);
  await waitForLogFrame(page);
  await playScript(page, stepper, pairScript, visitGoal(goalOf('en', secondStreet)));
  await stepToResult(stepper, 'the round of the bots');
  const secondResult = await readResult(page);
  assert.ok(nextPaneReadings > 0 && nextPaneReadings < readingCount / 4, `the line about the next pane shows for a moment: ${nextPaneReadings} of ${readingCount} readings`);
  passed(`the goal, or for a moment the way of the next pane, shows beside every text and above every figure at each of ${readingCount} readings during two rounds of the session build`);

  // 标题画面的 tagline 不写按键，两个玩家从一局里的教学知道自己的键与要做的事
  const { translation } = resources.en;
  for (const [index, { steer, lift }] of CONTROL_LABEL_KEYS.entries()) {
    for (const words of [fillText(translation.lessonWalk, { control: translation[steer] }), fillText(translation.lessonLift, { control: translation[lift] })]) {
      assert.ok(shownLessons.has(words), `the lesson "${words}" of player ${index + 1} shows during a round`);
    }
  }
  passed('the rounds of the session build teach each player to walk and to lift with the own keys');
  await waitForLogFrame(page);
  await stepper.step(RESULT_HOLD_STEPS);
  await page.keyboard.press(CHECKED_KEYS[0].act);
  await stepper.waitForScene('play');
  await waitForLogFrame(page);

  // 每个玩家同时按住两个方向键与动作键，页面同时忙 BUSY_MILLISECONDS。
  // bot 自己也会同时按住这么多键，所以这里再加上一个游戏不使用的键
  const heldTogether = [...CHECKED_KEYS.flatMap((keys, index) => [keys.up, index === 0 ? keys.right : keys.left, keys.act]), 'KeyH'];
  const hold = createKeyHolder(page);
  await hold(new Set(heldTogether));
  await page.evaluate((busyMilliseconds) => {
    const busyUntil = performance.now() + busyMilliseconds;
    while (performance.now() < busyUntil);
  }, BUSY_MILLISECONDS);
  await page.waitForTimeout(200);
  await hold(new Set());

  let zoomDownloads = 0;
  const countDownload = () => {
    zoomDownloads += 1;
  };
  page.on('download', countDownload);
  await page.keyboard.press('Control+Digit0');
  await page.waitForTimeout(NO_DOWNLOAD_MILLISECONDS);
  page.off('download', countDownload);
  assert.equal(zoomDownloads, 0, 'Ctrl and 0, the zoom of the browser, save no log');

  const { file, session } = await saveSession(page);
  const measures = readMeasures(session);
  const [firstRound, secondRound, thirdRound] = measures.rounds;
  const acts = [smashScript, pairScript].map(countLifts);
  assert.equal(session.game, packageInfo.name);
  assert.equal(session.version, packageInfo.version);
  assertCommit(session.commit);
  assert.deepEqual(measures.languages.map(({ locale }) => locale), ['en'], 'the log holds the language of the session');
  assert.ok(measures.secondsToStart > 0, 'M1: the seconds from the title to the first round');
  assert.equal(measures.rounds.length, 3, 'the log holds three rounds');
  for (const [index, [round, result, street, seed]] of [
    [firstRound, firstResult, SITTING_ROUNDS[0], SEED],
    [secondRound, secondResult, secondStreet, secondSeed],
  ].entries()) {
    const label = `round ${index + 1}`;
    assert.equal(round.mode, CHECKED_MODE);
    assert.deepEqual(round.result, result, `${label}: the log holds what the result screen shows`);
    assert.equal(round.reason, result.reason, `M4: the log holds how ${label} ended`);
    assert.deepEqual({ seed: round.result.seed, roundName: round.result.roundName }, { seed, roundName: street }, `${label}: the seed and the street`);
    assert.deepEqual(round.players.map((player) => player.acts), acts[index], `M3: the log counts every press of each lift key in ${label}`);
    for (const [player, { firstSteerSeconds, firstActSeconds }] of round.players.entries()) {
      assert.ok(firstSteerSeconds !== null && firstActSeconds !== null, `M2: player ${player + 1} steers and lifts in ${label}`);
    }
    assert.ok(round.result.tally.dragSeconds >= 0);
  }
  // 第一局的按键停下之后，两个人站在原处，玻璃还能被车打碎，所以只对照按键期间的打碎
  const { tally: firstTally } = firstRound.result;
  const scriptedSmashes = smashScript.events.filter(({ type }) => type === 'smash').length;
  assertTally({ ...firstTally, smashes: firstTally.smashes.slice(0, scriptedSmashes) }, smashScript, 'round 1');
  assertTally(secondRound.result.tally, pairScript, 'round 2');
  assert.deepEqual({ won: secondResult.won, delivered: secondResult.delivered }, { won: pairScript.round.won, delivered: pairScript.round.delivered });
  passed(`the log holds the seed, the street, the panes, ${firstTally.smashes.length} and ${secondResult.tally.smashes.length} smashes with cause and end, the lifts and the share made together, as counted from the keys`);

  assert.deepEqual(measures.results.map(({ endedBy }) => endedBy), [CHECKED_KEYS[1].act, CHECKED_KEYS[0].act], 'M5: the log holds the key that ended each result screen');
  assert.equal(measures.restarts.length, 2, 'M6: two rounds started after a result');
  assert.equal(measures.isRunning, true, 'the third round was still running');
  assert.deepEqual(thirdRound.players.map((player) => player.acts), CHECKED_KEYS.map(() => 1), 'M3: the actions of the last round');
  assert.ok(measures.longestGapMilliseconds >= BUSY_MILLISECONDS, `M11: the longest gap is at least the ${BUSY_MILLISECONDS} ms in which the page was busy (${measures.longestGapMilliseconds} ms)`);
  assert.deepEqual(new Set(measures.mostKeys.codes), new Set(heldTogether), 'M12: the most keys held at once');
  assert.deepEqual(measures.errors, [], 'the session had no page error');
  passed(`the key 0 saves a log that agrees with the ${acts.map((counts) => counts.join(' and ')).join(', then ')} presses of the lift keys, both results, the restarts and the ${heldTogether.length} keys held at once`);

  const printed = execFileSync(process.execPath, [fileURLToPath(new URL('read-session-log.mjs', import.meta.url)), file], { encoding: 'utf8' });
  assert.equal(printed.trimEnd(), describeMeasures(session).join('\n'));
  for (const start of ['session of ', 'language: en', 'M1 ', 'M2 ', 'M3 ', 'M4 ', 'M5 ', 'M6 ', 'M11', 'M12', 'round 1: ', 'round 2: ', 'page errors']) {
    assert.ok(printed.split('\n').some((line) => line.startsWith(start)), `the reader prints ${start.trim()}`);
  }
  passed('npm run read:session prints the build with its commit, the language, M1 to M6, M11, M12, one line for each finished round and the page errors:');
  for (const line of printed.split('\n').filter((text) => /^(session|language|M\d|round|page)/.test(text))) console.log(`       ${line}`);
  await page.close();

  // ---------- session build：每个玩家用手指开始一局 ----------
  // viewport 与 world 的大小相同，每个玩家点按自己那一侧的中间，这个高度上没有别的控件
  const tablet = await browser.newContext({ viewport: { width: 1280, height: 720 }, hasTouch: true, isMobile: true });
  const touchPage = await tablet.newPage();
  await watch(touchPage, 'dist-session touch');
  const touchStepper = await openStepped(touchPage, builtFileUrl('dist-session', { lang: 'en', seed: 1 }));
  const tapPoints = CHECKED_KEYS.map((keys, index) => (index + 0.5) / CHECKED_KEYS.length);
  for (const x of tapPoints) {
    await touchPage.touchscreen.tap(1280 * x, 720 * 0.7);
    await touchStepper.step(3);
  }
  await touchStepper.waitForScene('play');
  await waitForLogFrame(touchPage);
  const { session: touchSession } = await saveSession(touchPage);
  assert.deepEqual(readMeasures(touchSession).rounds.map((round) => round.inputs), [CHECKED_KEYS.map(() => 'touch')]);
  assert.deepEqual(
    touchSession.entries.filter(({ type }) => type === 'pointerdown').map(({ kind, x }) => ({ kind, x })),
    tapPoints.map((x) => ({ kind: 'touch', x })),
    'the log holds each finger with its place',
  );
  await tablet.close();
  passed(`a round started by ${tapPoints.length} fingers is in the log with the place of each finger`);

  // ---------- session build：游戏因为一个错误停下之后，0 键仍然保存记录 ----------
  const stoppedPage = await browser.newPage({ viewport: { width: 1280, height: 720 } });
  const pageErrors = [];
  stoppedPage.on('pageerror', (error) => pageErrors.push(error.message));
  await stoppedPage.goto(builtFileUrl('dist-session', { lang: 'en', seed: 1 }));
  await stoppedPage.waitForFunction(() => window.game?.scene.isActive('title'));
  await stoppedPage.evaluate(() => {
    window.game.events.once('step', () => {
      throw new Error('the game stops here');
    });
  });
  await stoppedPage.waitForTimeout(500);
  const frameBefore = await stoppedPage.evaluate(() => window.game.loop.frame);
  await stoppedPage.waitForTimeout(300);
  assert.equal(await stoppedPage.evaluate(() => window.game.loop.frame), frameBefore, 'the game has stopped');
  assert.equal(await isSceneActive(stoppedPage, 'title'), true);
  const stopped = readMeasures((await saveSession(stoppedPage)).session);
  assert.equal(pageErrors.length, 1);
  assert.equal(stopped.errors.length, 1, 'the log holds the page error');
  assert.match(stopped.errors[0].message, /the game stops here/);
  await stoppedPage.close();
  passed('after an error has stopped the game, the key 0 still saves the log, and the log names the error');
} finally {
  await browser.close();
}
console.log('\nsession checks passed: no page errors, console errors or failed requests along the way');
