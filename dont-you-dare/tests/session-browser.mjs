// 从 file:// 地址打开两个 build 出来的文件（先运行 npm run build 与 npm run build:session），用真实的按键玩，
// 再用 0 键保存 session build 的记录，读出它的各项数值，与检查自己按过的键对照。
// 通过说明：两个文件不需要服务器就能玩，每个角色的目标写在画面上，记录完整并且能够读出，公开的 build 不带记录。
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { chromium } from 'playwright';
import packageInfo from '../package.json' with { type: 'json' };
import { LOCALES, resources } from '../src/locales.js';
import { MODE_CONTROLS_KEYS, MODE_PLAYER_COUNTS, OFFERED_MODES, PLAYER_ROLES, ROLE_GOAL_KEYS } from '../src/modes.js';
import { TUNING } from '../src/tuning.js';
import { END_REASONS, readResult } from './game.mjs';
import { openStepped, readAccessibilityTree, watch, watchAudio } from './page.mjs';
import {
  assertBuildIsCurrent,
  builtFileUrl,
  CHECKED_KEYS,
  CHECKED_MODE,
  createKeyHolder,
  fillText,
  isSceneActive,
  playToEnd,
  startRound,
  stepToResult,
  stepUntilPrompt,
} from './play.mjs';
import { describeMeasures, readMeasures } from './session-measures.mjs';

for (const folder of ['dist', 'dist-session']) assertBuildIsCurrent(folder);
const startedAt = performance.now();
const DESKTOP = { width: 1280, height: 720 };
const BUSY_MILLISECONDS = 150;
const STEPS_PER_DECISION = 5;
// 这段时间里没有开始下载，就说明 0 键没有保存任何文件
const NO_DOWNLOAD_MILLISECONDS = 1000;
const passed = (label) => console.log(`ok   ${label}`);

// 一个 scene 上看得见的全部文字
const readTexts = (page, sceneKey) =>
  page.evaluate(
    (key) => window.game.scene.getScene(key).children.list.filter(({ type, visible }) => type === 'Text' && visible).map(({ text }) => text),
    sceneKey,
  );

// 一个角色怎样才算赢，例如 "CAT: break 10 to win!"
const goalWords = (role, lang) => fillText(resources[lang].translation[ROLE_GOAL_KEYS[role]], { count: TUNING.goalBroken });

function assertShows(shown, words, label) {
  assert.ok(shown.includes(words), `${label}: "${words}" shows (${shown.join(' | ')})`);
}

// 画面上的文字都画在 canvas 上。屏幕阅读器读得到的是页面文字：游戏的名称，每个角色的目标与每个玩家的按键
async function assertAccessibleWords(page, lang, label) {
  const translation = resources[lang].translation;
  const { pictures, texts } = await readAccessibilityTree(page);
  assert.deepEqual(pictures, [translation.title], `${label}: the game is one picture with the name of the game`);
  const expected = [...PLAYER_ROLES.map((role) => goalWords(role, lang)), ...OFFERED_MODES.flatMap((mode) => MODE_CONTROLS_KEYS[mode]).map((key) => translation[key])];
  for (const words of expected.map((text) => text.replace(/\s+/g, ' '))) assert.ok(texts.includes(words), `${label}: the accessibility tree holds "${words}"`);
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

// 从现在起由页面数出每个动作键按下了几次，返回读出数量的函数
async function countActs(page) {
  const codes = CHECKED_KEYS.map(({ act }) => act);
  await page.evaluate((actCodes) => {
    window.actCounts = Object.fromEntries(actCodes.map((code) => [code, 0]));
    window.addEventListener('keydown', ({ code, repeat }) => {
      if (code in window.actCounts && !repeat) window.actCounts[code] += 1;
    });
  }, codes);
  return () => page.evaluate((actCodes) => actCodes.map((code) => window.actCounts[code]), codes);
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
  passed(`beside both builds lie the licence texts of ${Object.keys(packageInfo.dependencies).join(', ')} and of phaser, and they name the ${holdersInPhaser.size} holders of the copyright lines in the files of Phaser`);
  passed('both builds contain the engine from engine/, without the polyfill for video');
}

// ---------- 公开的 build ----------
async function checkPublicBuild(browser) {
  const page = await browser.newPage({ viewport: DESKTOP });
  await watch(page, 'dist');
  const { audio } = await watchAudio(page.context(), page);
  let downloadCount = 0;
  page.on('download', () => {
    downloadCount += 1;
  });
  const { saveLog } = resources.en.translation;
  const assertNoLogKey = async (sceneKey) => {
    const shown = await readTexts(page, sceneKey);
    assert.ok(shown.every((words) => !words.includes(saveLog)), `dist, ${sceneKey}: the public build names no key for the log (${shown.join(' | ')})`);
  };
  const stepper = await openStepped(page, builtFileUrl('dist', { lang: 'en', seed: 1 }));
  const titleTexts = await readTexts(page, 'title');
  for (const role of PLAYER_ROLES) assertShows(titleTexts, goalWords(role, 'en'), 'dist, title screen');
  await assertNoLogKey('title');
  await assertAccessibleWords(page, 'en', 'dist, title screen');
  await startRound(page, stepper);
  await page.waitForTimeout(300);
  assert.equal(audio.state, 'running', 'the sound runs in a page opened from a file');
  await playToEnd(page, stepper.step, { stepsPerDecision: STEPS_PER_DECISION });
  await stepUntilPrompt(stepper);
  await assertNoLogKey('over');
  await page.keyboard.press(CHECKED_KEYS[0].act);
  await stepper.waitForScene('play');
  await page.keyboard.press('Digit0');
  await page.waitForTimeout(NO_DOWNLOAD_MILLISECONDS);
  assert.equal(downloadCount, 0, 'the public build saves no log');
  await page.close();
  passed(`dist/index.html opened from its file:// address plays a round with ${CHECKED_MODE} from start to restart with sound, names no key for the log, and the key 0 does nothing`);
}

// ---------- session build：标题画面 ----------
async function checkSessionTitle(browser, lang) {
  const page = await browser.newPage({ viewport: DESKTOP });
  const label = `dist-session ${lang}, title screen`;
  await watch(page, label);
  const { stepUntil } = await openStepped(page, builtFileUrl('dist-session', { lang }));
  const texts = await readTexts(page, 'title');
  assertShows(texts, resources[lang].translation.title, label);
  for (const role of PLAYER_ROLES) assertShows(texts, goalWords(role, lang), label);
  assertShows(texts, `${resources[lang].translation.saveLog}   v${packageInfo.version}`, label);
  await assertAccessibleWords(page, lang, label);

  // 按 L 换成下一种语言，两种语言都在记录里
  const nextLang = LOCALES[(LOCALES.indexOf(lang) + 1) % LOCALES.length];
  await page.keyboard.press('KeyL');
  await stepUntil(`the page switches to ${nextLang}`, 1, (locale) => document.documentElement.lang === locale, nextLang);
  await assertAccessibleWords(page, nextLang, `dist-session, L from ${lang} to ${nextLang}`);
  const { languages } = readMeasures((await saveSession(page)).session);
  assert.deepEqual(languages.map(({ locale }) => locale), [lang, nextLang], `${lang}: the log holds the language at the start and the one chosen by L`);
  await page.close();
}

async function checkSessionTitles(browser) {
  await Promise.all(LOCALES.map((lang) => checkSessionTitle(browser, lang)));
  passed(`the title screen of the session build shows the goal of each role and the key 0 in ${LOCALES.join(', ')}, and the log holds the language at the start and after a press of L`);
}

// ---------- session build：每个角色的目标写在每一局的开始与每一个结算画面上 ----------
// 第一局里玩家 1 是猫，结算画面写着交换之后的角色，两局的 goalBroken 相同
async function checkSessionGoals(browser, lang, mode, endReason) {
  const label = `dist-session ${lang}, ${mode}, a round with the end "${endReason}"`;
  const translation = resources[lang].translation;
  const page = await browser.newPage({ viewport: DESKTOP });
  await watch(page, label);
  const stepper = await openStepped(page, builtFileUrl('dist-session', { lang, seed: 1 }), Infinity);
  await startRound(page, stepper, mode);
  const nameOf = (index, personKey, computerKey) => (index < MODE_PLAYER_COUNTS[mode] ? fillText(translation[personKey], { number: index + 1 }) : translation[computerKey]);
  const opening = await readTexts(page, 'play');
  PLAYER_ROLES.forEach((role, index) => assertShows(opening, `${nameOf(index, 'playerShort', 'computerShort')}  ${goalWords(role, lang)}`, `${label}, its start`));
  await assertAccessibleWords(page, lang, `${label}, during the round`);
  await page.evaluate((reason) => window.endRound(reason), endReason);
  await stepToResult(stepper, label);
  const shown = await readTexts(page, 'over');
  PLAYER_ROLES.toReversed().forEach((role, index) => assertShows(shown, `${nameOf(index, 'playerName', 'computerName')}  ${goalWords(role, lang)}`, `${label}, result screen`));
  await assertAccessibleWords(page, lang, `${label}, result screen`);
  await stepUntilPrompt(stepper);
  assertShows(await readTexts(page, 'over'), `${translation.leave}   ${translation.saveLog}`, `${label}, result screen with the prompt`);
  await page.close();
}

async function checkAllSessionGoals(browser) {
  await Promise.all(
    LOCALES.map(async (lang) => {
      for (const mode of OFFERED_MODES) for (const endReason of END_REASONS) await checkSessionGoals(browser, lang, mode, endReason);
    }),
  );
  passed(`the session build states the goal of each role at the start of a round and on the result screen after ${END_REASONS.join(' and ')}, with ${OFFERED_MODES.join(' and ')}, in ${LOCALES.join(', ')}, and the result screen names the key 0: ${PLAYER_ROLES.map((role) => `"${goalWords(role, 'en')}"`).join(' and ')}`);
  passed(`the accessibility tree holds the name of the game, the goals and the keys of each player in ${LOCALES.join(', ')}: on the title screen of both builds, after a press of L, during a round and on the result screen`);
}

// ---------- session build：一局，结算，再一局，然后保存 ----------
async function checkLog(browser) {
  const page = await browser.newPage({ viewport: DESKTOP });
  await watch(page, 'dist-session');
  const stepper = await openStepped(page, builtFileUrl('dist-session', { lang: 'en', seed: 1 }));
  await startRound(page, stepper);
  await waitForLogFrame(page);
  const readActs = await countActs(page);
  await playToEnd(page, stepper.step, { stepsPerDecision: STEPS_PER_DECISION });
  const acts = await readActs();
  assert.ok(acts.every((count) => count > 0), `each player acts in the first round (${acts.join(' and ')})`);
  const { reason } = await readResult(page);
  await waitForLogFrame(page);
  await stepUntilPrompt(stepper);
  await page.keyboard.press(CHECKED_KEYS.at(-1).act);
  await stepper.waitForScene('play');
  await waitForLogFrame(page);

  // 每个玩家同时按住两个方向键与动作键，再加上一个游戏不使用的键，页面同时忙 BUSY_MILLISECONDS
  const heldTogether = [...CHECKED_KEYS.flatMap(({ left, right, act }) => [left, right, act]), 'KeyH'];
  const hold = createKeyHolder(page);
  await hold(new Set(heldTogether));
  await page.evaluate((busyMilliseconds) => {
    const busyUntil = performance.now() + busyMilliseconds;
    while (performance.now() < busyUntil);
  }, BUSY_MILLISECONDS);
  await page.waitForTimeout(200);
  await hold(new Set());

  let zoomDownloadCount = 0;
  const countDownload = () => {
    zoomDownloadCount += 1;
  };
  page.on('download', countDownload);
  await page.keyboard.press('Control+Digit0');
  await page.waitForTimeout(NO_DOWNLOAD_MILLISECONDS);
  page.off('download', countDownload);
  assert.equal(zoomDownloadCount, 0, 'Ctrl and 0, the zoom of the browser, save no log');

  const { file, session } = await saveSession(page);
  const measures = readMeasures(session);
  const [firstRound, secondRound] = measures.rounds;
  assert.equal(session.game, packageInfo.name);
  assert.equal(session.version, packageInfo.version);
  assertCommit(session.commit);
  assert.deepEqual(measures.languages.map(({ locale }) => locale), ['en'], 'the log holds the language of the session');
  assert.ok(measures.secondsToStart > 0, 'M1: the seconds from the title to the first round');
  assert.equal(measures.rounds.length, 2, 'the log holds two rounds');
  assert.equal(firstRound.mode, CHECKED_MODE);
  assert.equal(firstRound.reason, reason, 'M4: the log holds how the first round ended');
  assert.deepEqual(firstRound.players.map((player) => player.acts), acts, 'M3: the log counts every press of each action key in the first round');
  for (const [index, player] of firstRound.players.entries()) {
    assert.ok(player.firstSteerSeconds !== null && player.firstActSeconds !== null, `M2: player ${index + 1} steers and acts in the first round`);
  }
  assert.deepEqual(measures.results.map(({ endedBy }) => endedBy), [CHECKED_KEYS.at(-1).act], 'M5: the log holds the key that ended the result screen');
  assert.equal(measures.restarts.length, 1, 'M6: one round started after a result');
  assert.equal(measures.isRunning, true, 'the second round was still running');
  assert.deepEqual(secondRound.players.map((player) => player.acts), CHECKED_KEYS.map(() => 1), 'M3: the actions of the last round');
  assert.ok(measures.longestGapMilliseconds >= BUSY_MILLISECONDS, `M11: the longest gap is at least the ${BUSY_MILLISECONDS} ms in which the page was busy (${measures.longestGapMilliseconds} ms)`);
  assert.deepEqual(new Set(measures.mostKeys.codes), new Set(heldTogether), 'M12: the most keys held at once');
  assert.deepEqual(measures.errors, [], 'the session had no page error');
  passed(`the key 0 saves a log that agrees with the ${acts.join(' and ')} action presses, the result "${reason}", the restart by ${CHECKED_KEYS.at(-1).act} and the ${heldTogether.length} keys held at once`);

  const printed = execFileSync(process.execPath, [fileURLToPath(new URL('read-session-log.mjs', import.meta.url)), file], { encoding: 'utf8' });
  assert.equal(printed.trimEnd(), describeMeasures(session).join('\n'));
  for (const start of ['session of ', 'language: en', 'M1 ', 'M2 ', 'M3 ', 'M4 ', 'M5 ', 'M6 ', 'M11', 'M12', 'page errors']) {
    assert.ok(printed.split('\n').some((line) => line.startsWith(start)), `the reader prints ${start.trim()}`);
  }
  passed('npm run read:session prints the build with its commit, the language, M1 to M6, M11, M12 and the page errors:');
  for (const line of printed.split('\n').filter((text) => /^(session|language|M\d|page)/.test(text))) console.log(`       ${line}`);
  await page.close();
}

// ---------- session build：每个玩家用手指开始一局 ----------
// viewport 与 world 的大小相同，每个玩家点按自己那一侧的中间，这个高度上没有别的控件
async function checkFingers(browser) {
  const tablet = await browser.newContext({ viewport: DESKTOP, hasTouch: true, isMobile: true });
  const page = await tablet.newPage();
  await watch(page, 'dist-session touch');
  const stepper = await openStepped(page, builtFileUrl('dist-session', { lang: 'en', seed: 1 }));
  if (OFFERED_MODES.length > 1) await page.keyboard.press(`Digit${OFFERED_MODES.indexOf(CHECKED_MODE) + 1}`);
  const tapPoints = CHECKED_KEYS.map((keys, index) => (index + 0.5) / CHECKED_KEYS.length);
  for (const x of tapPoints) {
    await page.touchscreen.tap(DESKTOP.width * x, DESKTOP.height * 0.7);
    await stepper.step(3);
  }
  await stepper.waitForScene('play');
  await waitForLogFrame(page);
  const { session } = await saveSession(page);
  assert.deepEqual(readMeasures(session).rounds.map((round) => round.inputs), [CHECKED_KEYS.map(() => 'keys')], 'the players who started by finger play by keys');
  assert.deepEqual(
    session.entries.filter(({ type }) => type === 'pointerdown').map(({ kind, x }) => ({ kind, x })),
    tapPoints.map((x) => ({ kind: 'touch', x })),
    'the log holds each finger with its place',
  );
  await tablet.close();
  passed(`a round started by ${tapPoints.length} fingers is in the log with the place of each finger`);
}

// ---------- session build：游戏因为一个错误停下之后，0 键仍然保存记录 ----------
async function checkStoppedGame(browser) {
  const page = await browser.newPage({ viewport: DESKTOP });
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
  await page.close();
  passed('after an error has stopped the game, the key 0 still saves the log, and the log names the error');
}

checkLicences();
const browser = await chromium.launch({ downloadsPath: fileURLToPath(new URL('../.scratch/session-files/', import.meta.url)) });
try {
  await Promise.all([checkPublicBuild, checkSessionTitles, checkAllSessionGoals, checkLog, checkFingers].map((check) => check(browser)));
  // 这一部分等待实际时间里的帧，所以在其他部分之后进行
  await checkStoppedGame(browser);
  console.log(`\nsession checks passed in ${((performance.now() - startedAt) / 1000).toFixed(1)} seconds: no page errors, console errors or failed requests along the way`);
} finally {
  await browser.close();
}
