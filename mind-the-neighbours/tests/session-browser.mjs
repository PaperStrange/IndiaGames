// 从 file:// 地址打开两个 build 出来的文件（先运行 npm run build 与 npm run build:session），用真实的按键玩，
// 再用 0 键保存 session build 的记录，读出它的各项数值，与检查自己按过的键和账本对照。互不相关的页面同时进行。
// 通过说明：两个文件不需要服务器就能玩，记录完整并且能够读出，公开的 build 不带记录。
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { chromium } from 'playwright';
import packageInfo from '../package.json' with { type: 'json' };
import { LOCALES, resources } from '../src/locales.js';
import { MODE_GOAL_KEYS } from '../src/modes.js';
import { TUNING } from '../src/tuning.js';
import { END_REASONS, readResult } from './game.mjs';
import { openStepped, readAccessibilityTree, watch, watchAudio } from './page.mjs';
import { assertBuildIsCurrent, builtFileUrl, CHECKED_KEYS, CHECKED_MODE, isSceneActive, playToEnd, startNextRound, startRound, stepToResult } from './play.mjs';
import { describeMeasures, readMeasures } from './session-measures.mjs';

for (const folder of ['dist', 'dist-session']) assertBuildIsCurrent(folder);
const BUSY_MILLISECONDS = 150;
const RESULT_HOLD_STEPS = Math.ceil((TUNING.input.resultHoldSeconds + 0.1) * 60);
// 这段时间里没有开始下载，就说明 0 键没有保存任何文件
const NO_DOWNLOAD_MILLISECONDS = 1000;
const SOUND_START_MILLISECONDS = 10000;
const STEPS_PER_DECISION = 5;
const [keys] = CHECKED_KEYS;
const startedAt = performance.now();
const passed = (label) => console.log(`ok   ${label}`);

// 一个 scene 上看得见的全部文字
const readTexts = (page, sceneKey) =>
  page.evaluate((key) => window.game.scene.getScene(key).children.list.filter((object) => object.type === 'Text' && object.visible && object.alpha === 1).map((object) => object.text), sceneKey);

const goalOf = (lang) => resources[lang].translation[MODE_GOAL_KEYS[CHECKED_MODE]];

// 画面上的文字都画在 canvas 上。屏幕阅读器读得到的是页面文字：游戏的名称，目标，按键
async function assertAccessibleWords(page, lang, label) {
  const translation = resources[lang].translation;
  const { pictures, texts } = await readAccessibilityTree(page);
  assert.deepEqual(pictures, [translation.title], `${label}: the game is one picture with the name of the game`);
  for (const key of [MODE_GOAL_KEYS[CHECKED_MODE], 'controls', 'soundKeys']) {
    const words = translation[key].replace(/\s+/g, ' ');
    assert.ok(texts.includes(words), `${label}: the accessibility tree holds "${words}"`);
  }
}

// 记录在浏览器的每一帧看一次正在运行的 scene，而检查自己推进游戏的时间，所以 scene 换过之后等到下一帧过去再按键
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
function checkLicences() {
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
  passed(`beside both builds lie the licence texts of ${Object.keys(packageInfo.dependencies).join(', ')} and of phaser (${holdersInPhaser.size} copyright holders), and both contain the engine from engine/`);
}

async function openPage(browser, label, folder, parameters, options = {}) {
  const context = await browser.newContext({ viewport: { width: 1280, height: 720 }, ...options });
  const page = await context.newPage();
  await watch(page, label);
  return { context, page, stepper: await openStepped(page, builtFileUrl(folder, parameters), Infinity) };
}

// ---------- 公开的 build ----------
async function checkPublicBuild(browser) {
  const context = await browser.newContext({ viewport: { width: 1280, height: 720 } });
  const page = await context.newPage();
  await watch(page, 'dist');
  const { audio } = await watchAudio(context, page);
  let downloads = 0;
  page.on('download', () => {
    downloads += 1;
  });
  const stepper = await openStepped(page, builtFileUrl('dist', { lang: 'en', seed: 1 }), Infinity);
  assert.ok(!(await readTexts(page, 'title')).includes(resources.en.translation.saveLog), 'the public build names no key for a log');
  await assertAccessibleWords(page, 'en', 'dist, title screen');
  await startRound(page, stepper);
  // 浏览器报告声音开始的时刻随机器的忙碌程度变化
  const soundDeadline = performance.now() + SOUND_START_MILLISECONDS;
  while (audio.state !== 'running' && performance.now() < soundDeadline) await page.waitForTimeout(50);
  assert.equal(audio.state, 'running', 'the sound runs in a page opened from a file');
  await playToEnd(page, stepper.step, { stepsPerDecision: STEPS_PER_DECISION });
  await stepper.step(RESULT_HOLD_STEPS);
  await startNextRound(page, stepper, CHECKED_MODE);
  await page.keyboard.press('Digit0');
  await page.waitForTimeout(NO_DOWNLOAD_MILLISECONDS);
  assert.equal(downloads, 0, 'the public build saves no log');
  await context.close();
  passed('dist/index.html opened from its file:// address plays a day from start to restart with sound, and the key 0 does nothing');
}

// ---------- session build：标题画面 ----------
async function checkTitle(browser, lang) {
  const { context, page, stepper } = await openPage(browser, `dist-session ${lang}`, 'dist-session', { lang });
  const texts = await readTexts(page, 'title');
  for (const key of ['title', 'goalWeek', 'start', 'controls', 'saveLog']) {
    // 开始的那一行在闪烁，所以它的 alpha 不一定是 1
    if (key !== 'start') assert.ok(texts.includes(resources[lang].translation[key]), `${lang}: the title screen shows "${resources[lang].translation[key]}"`);
  }
  await assertAccessibleWords(page, lang, `dist-session ${lang}, title screen`);

  // 按 L 换成下一种语言，两种语言都在记录里
  const nextLang = LOCALES[(LOCALES.indexOf(lang) + 1) % LOCALES.length];
  await page.keyboard.press('KeyL');
  await stepper.stepUntil(`the page switches to ${nextLang}`, 1, (locale) => document.documentElement.lang === locale, nextLang);
  await assertAccessibleWords(page, nextLang, `dist-session, L from ${lang} to ${nextLang}`);
  const { languages } = readMeasures((await saveSession(page)).session);
  assert.deepEqual(languages.map(({ locale }) => locale), [lang, nextLang], `${lang}: the log holds the language at the start and the one chosen by L`);
  await context.close();
}

// ---------- session build：目标写在每一天里，账本写着 0 键 ----------
async function checkGoal(browser, lang, endReason) {
  const label = `dist-session ${lang}, a day with the end "${endReason}"`;
  const { context, page, stepper } = await openPage(browser, label, 'dist-session', { lang, seed: 1 });
  await startRound(page, stepper);
  assert.ok((await readTexts(page, 'play')).includes(goalOf(lang)), `${label}: "${goalOf(lang)}" shows when the day starts`);
  await assertAccessibleWords(page, lang, `${label}, during the day`);
  await page.evaluate((reason) => window.endRound(reason), endReason);
  await stepToResult(stepper, label);
  assert.equal((await readResult(page)).reason, endReason);
  assert.ok((await readTexts(page, 'over')).includes(resources[lang].translation.saveLog), `${label}: the ledger names the key 0`);
  await assertAccessibleWords(page, lang, `${label}, result screen`);
  await context.close();
}

// ---------- session build：两天，账本，第三天里保存 ----------
async function checkSession(browser) {
  const { context, page, stepper } = await openPage(browser, 'dist-session', 'dist-session', { lang: 'en', seed: 1 });
  await startRound(page, stepper);
  await waitForLogFrame(page);
  const playDay = async () => {
    const swings = await playToEnd(page, stepper.step, { stepsPerDecision: STEPS_PER_DECISION });
    const line = await readResult(page);
    await waitForLogFrame(page);
    await stepper.step(RESULT_HOLD_STEPS);
    await startNextRound(page, stepper, CHECKED_MODE);
    await waitForLogFrame(page);
    return { swings, line };
  };
  const days = [await playDay(), await playDay()];

  // 同时按住两个方向键、锤子的键与一个游戏不使用的键，页面同时忙 BUSY_MILLISECONDS
  const heldTogether = [keys.left, keys.right, keys.act, 'KeyH'];
  for (const code of heldTogether) await page.keyboard.down(code);
  await page.evaluate((busyMilliseconds) => {
    const busyUntil = performance.now() + busyMilliseconds;
    while (performance.now() < busyUntil);
  }, BUSY_MILLISECONDS);
  await page.waitForTimeout(200);
  for (const code of heldTogether) await page.keyboard.up(code);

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
  const [firstRound, , lastRound] = measures.rounds;
  assert.equal(session.game, packageInfo.name);
  assert.equal(session.version, packageInfo.version);
  assertCommit(session.commit);
  assert.ok(measures.secondsToFirstPress > 0, 'the seconds from the title to the first press');
  assert.ok(measures.secondsToStart >= measures.secondsToFirstPress, 'M1: the seconds from the title to the first day');
  assert.equal(measures.rounds.length, 3, 'the log holds three days');
  assert.equal(measures.weeksStarted, 1);
  assert.ok(firstRound.firstChipSeconds !== null && firstRound.firstHammerSeconds !== null, 'M2: the player chips and swings on the first day');
  for (const [index, { swings, line }] of days.entries()) {
    const { mode, inputs, ...day } = line;
    assert.deepEqual(measures.rounds[index].day, day, `the log holds day ${index + 1} as the ledger has it`);
    assert.equal(measures.rounds[index].hammers, swings, `M3: the log counts every press of the hammer on day ${index + 1}`);
  }
  assert.deepEqual(measures.results.map(({ endedBy }) => endedBy), [keys.act, keys.act], 'M5: the log holds the key that ended each result screen');
  assert.equal(measures.restarts.length, 2, 'M6: two days started after a result');
  assert.equal(measures.isRunning, true, 'the third day was still running');
  assert.deepEqual([lastRound.chips, lastRound.hammers], [2, 1], 'M3: the presses of the last day');
  assert.ok(measures.longestGapMilliseconds >= BUSY_MILLISECONDS, `M11: the longest gap is at least the ${BUSY_MILLISECONDS} ms in which the page was busy (${measures.longestGapMilliseconds} ms)`);
  assert.deepEqual(new Set(measures.mostKeys.codes), new Set(heldTogether), 'M12: the most keys held at once');
  assert.deepEqual(measures.errors, [], 'the session had no page error');
  passed(`the key 0 saves a log that agrees with the ${days.map(({ swings }) => swings).join(' and ')} swings of two days, the two lines of the ledger and the ${heldTogether.length} keys held at once`);

  const printed = execFileSync(process.execPath, [fileURLToPath(new URL('read-session-log.mjs', import.meta.url)), file], { encoding: 'utf8' });
  assert.equal(printed.trimEnd(), describeMeasures(session).join('\n'));
  passed('npm run read:session prints:');
  for (const line of printed.split('\n').filter((text) => /^(session|language|first press|M\d|days|page| {4}round)/.test(text))) console.log(`       ${line}`);
  await context.close();
}

// ---------- session build：用手指开始一天，凿，再打 ----------
async function checkTouch(browser) {
  const { context, page, stepper } = await openPage(browser, 'dist-session touch', 'dist-session', { lang: 'en', seed: 1 }, { hasTouch: true, isMobile: true });
  // viewport 与 world 的大小相同。三次点按：开始，画面的左边，锤子的牌子
  const taps = [
    { x: 0.5, y: 0.7 },
    { x: 0.25, y: 0.75 },
    { x: 0.9, y: 0.6 },
  ];
  const tap = async ({ x, y }) => {
    await page.touchscreen.tap(1280 * x, 720 * y);
    await stepper.step(3);
  };
  await tap(taps[0]);
  await stepper.waitForScene('play');
  await waitForLogFrame(page);
  await tap(taps[1]);
  await tap(taps[2]);
  const { session } = await saveSession(page);
  const [round] = readMeasures(session).rounds;
  assert.deepEqual([round.inputs, round.chips, round.hammers], [['touch'], 1, 1], 'the finger beside the wall chips, the one on the plate swings');
  assert.deepEqual(
    session.entries.filter(({ type }) => type === 'pointerdown').map(({ kind, x, y }) => ({ kind, x, y })),
    taps.map(({ x, y }) => ({ kind: 'touch', x, y })),
    'the log holds each finger with its place',
  );
  await context.close();
  passed(`a day played by fingers is in the log with the place of each of its ${taps.length} taps`);
}

// ---------- session build：游戏因为一个错误停下之后，0 键仍然保存记录 ----------
async function checkStoppedGame(browser) {
  const context = await browser.newContext({ viewport: { width: 1280, height: 720 } });
  const page = await context.newPage();
  const pageErrors = [];
  page.on('pageerror', (error) => pageErrors.push(error.message));
  await page.goto(builtFileUrl('dist-session', { lang: 'en', seed: 1 }));
  await page.waitForFunction(() => window.game?.scene.isActive('title'));
  await page.evaluate(() => {
    window.game.events.once('step', () => {
      throw new Error('the game stops here');
    });
  });
  await page.waitForTimeout(500);
  const frameBefore = await page.evaluate(() => window.game.loop.frame);
  await page.waitForTimeout(300);
  assert.equal(await page.evaluate(() => window.game.loop.frame), frameBefore, 'the game has stopped');
  assert.equal(await isSceneActive(page, 'title'), true);
  const stopped = readMeasures((await saveSession(page)).session);
  assert.equal(pageErrors.length, 1);
  assert.equal(stopped.errors.length, 1, 'the log holds the page error');
  assert.match(stopped.errors[0].message, /the game stops here/);
  await context.close();
  passed('after an error has stopped the game, the key 0 still saves the log, and the log names the error');
}

checkLicences();
const browser = await chromium.launch({ downloadsPath: fileURLToPath(new URL('../.scratch/session-files/', import.meta.url)) });
try {
  await Promise.all([
    checkPublicBuild(browser),
    ...LOCALES.map((lang) => checkTitle(browser, lang)),
    ...LOCALES.flatMap((lang) => END_REASONS.map((endReason) => checkGoal(browser, lang, endReason))),
    checkSession(browser),
    checkTouch(browser),
    checkStoppedGame(browser),
  ]);
  passed(`the title screen and the ledger of the session build name the key 0 in ${LOCALES.join(', ')}, and the log holds the language at the start and after a press of L`);
  passed(`the session build states the goal "${goalOf('en')}" at the start of a day in ${LOCALES.join(', ')}, and the accessibility tree holds the name, the goal and the keys on the title screen, during a day and on the result screen`);
} finally {
  await browser.close();
}
console.log(`\nsession checks passed in ${((performance.now() - startedAt) / 1000).toFixed(1)} s: no page errors, console errors or failed requests along the way`);
