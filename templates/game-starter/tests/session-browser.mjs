// 从 file:// 地址打开两个 build 出来的文件（先运行 npm run build 与 npm run build:session），用真实的按键玩，
// 再用 0 键保存 session build 的记录，读出它的各项数值，与检查自己按过的键对照。
// 通过说明：两个文件不需要服务器就能玩，记录完整并且能够读出，公开的 build 不带记录。
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { chromium } from 'playwright';
import packageInfo from '../package.json' with { type: 'json' };
import { LESSONS } from '../src/lessons.js';
import { LOCALES, resources } from '../src/locales.js';
import { MODE_CONTROLS_KEYS, MODE_GOAL_KEYS, OFFERED_MODES } from '../src/modes.js';
import { TEXT_SIZE_NAME_KEYS, TEXT_SIZES } from '../src/text-size.js';
import { TUNING } from '../src/tuning.js';
import { END_REASONS, FIELD_TEXTURES, readResult, readRound, TAGLINE_RULES } from './game.mjs';
import { openStepped, readAccessibilityTree, readTextPlace, watch, watchAudio } from './page.mjs';
import {
  assertBuildIsCurrent,
  builtFileUrl,
  CHECKED_KEYS,
  CHECKED_MODE,
  createKeyHolder,
  fillText,
  isSceneActive,
  lessonWords,
  playToEnd,
  startRound,
  stepToResult,
} from './play.mjs';
import { describeMeasures, readMeasures } from './session-measures.mjs';

for (const folder of ['dist', 'dist-session']) assertBuildIsCurrent(folder);
const BUSY_MILLISECONDS = 150;
const RESULT_HOLD_STEPS = Math.ceil((TUNING.input.resultHoldSeconds + 0.1) * 60);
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

// 一局里内容是 words 的文字有几个 tween
const countTweensOf = (page, words) =>
  page.evaluate((content) => {
    const { children, tweens } = window.game.scene.getScene('play');
    return tweens.getTweensOf(children.list.find((object) => object.text === content)).length;
  }, words);

// 画面上的文字都画在 canvas 上。屏幕阅读器读得到的是页面文字：游戏的名称，每个 mode 的目标与每个玩家的按键，
// 文字的尺寸（size 是 TEXT_SIZES 的一项），全屏与回到标题画面的按键
async function assertAccessibleWords(page, lang, label, size = TEXT_SIZES[0]) {
  const translation = resources[lang].translation;
  const { pictures, texts } = await readAccessibilityTree(page);
  assert.deepEqual(pictures, [translation.title], `${label}: the game is one picture with the name of the game`);
  const keys = [...OFFERED_MODES.flatMap((mode) => [MODE_GOAL_KEYS[mode], ...MODE_CONTROLS_KEYS[mode]]), 'fullScreen', 'toTitle'];
  const wanted = [...keys.map((key) => translation[key]), fillText(translation.textSize, { name: translation[TEXT_SIZE_NAME_KEYS[size]] })];
  for (const words of wanted.map((text) => text.replace(/\s+/g, ' '))) {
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

// session build 的标题画面不显示 tagline，所以 tagline 的每一条规则由一局里的文字说出。
// shownLessons 是这一局里显示过的全部教学的文字，goal 是目标的那一行。返回每一部分与说出它的文字
function readTaughtRules(shownLessons, goal) {
  const { tagline } = resources.en.translation;
  assert.equal(Object.keys(TAGLINE_RULES).join(' '), tagline, 'the parts in TAGLINE_RULES of tests/game.mjs, one after the other, are the English tagline');
  const describeRule = ([part, source]) => {
    if (source === null) return `"${part}" states no rule`;
    if (source === 'goal') return `"${part}" by the goal "${goal}"`;
    const lesson = LESSONS.find(({ id }) => id === source);
    assert.ok(lesson !== undefined, `TAGLINE_RULES: "${source}" is a lesson in LESSONS`);
    const words = CHECKED_KEYS.map((keys, index) => lessonWords(lesson, 'en', 'keys', CHECKED_KEYS.length, index));
    const shown = words.find((text) => shownLessons.has(text));
    assert.ok(shown !== undefined, `the title of the session build leaves out "${part}", and its lesson "${words[0]}" never shows during a round`);
    return `"${part}" by the lesson "${shown}"`;
  };
  return Object.entries(TAGLINE_RULES).map(describeRule);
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
  assert.ok((await readTitleTexts(publicPage)).includes(resources.en.translation.tagline), 'the public build shows the tagline');
  await assertAccessibleWords(publicPage, 'en', 'dist, title screen');
  await startRound(publicPage, publicStepper);
  await publicPage.waitForTimeout(300);
  assert.equal(audio.state, 'running', 'the sound runs in a page opened from a file');
  await playToEnd(publicPage, publicStepper.step);
  await publicStepper.step(RESULT_HOLD_STEPS);
  await publicPage.keyboard.press(CHECKED_KEYS[0].act);
  await publicStepper.waitForScene('play');
  await publicPage.keyboard.press('Digit0');
  await publicPage.waitForTimeout(NO_DOWNLOAD_MILLISECONDS);
  assert.equal(publicDownloads, 0, 'the public build saves no log');
  await publicPage.close();
  passed(`dist/index.html opened from its file:// address plays a round with ${CHECKED_MODE} from start to restart with sound, and the key 0 does nothing`);

  // ---------- session build：标题画面不解释游戏 ----------
  for (const lang of LOCALES) {
    const page = await browser.newPage({ viewport: { width: 1280, height: 720 } });
    await watch(page, `dist-session ${lang}`);
    const { step, stepUntil } = await openStepped(page, builtFileUrl('dist-session', { lang }));
    const texts = await readTitleTexts(page);
    assert.ok(texts.includes(resources[lang].translation.title), `${lang}: the title shows`);
    assert.ok(!texts.includes(resources[lang].translation.tagline), `${lang}: the session build shows no tagline`);
    await assertAccessibleWords(page, lang, `dist-session ${lang}, title screen`);

    // 按 L 换成下一种语言，两种语言都在记录里
    const nextLang = LOCALES[(LOCALES.indexOf(lang) + 1) % LOCALES.length];
    await page.keyboard.press('KeyL');
    await stepUntil(`the page switches to ${nextLang}`, 1, (locale) => document.documentElement.lang === locale, nextLang);
    await assertAccessibleWords(page, nextLang, `dist-session, L from ${lang} to ${nextLang}`);
    // 换语言之后标题画面在下一步里重新建立，B 键在这之后按下
    await step(2);
    await page.keyboard.press('KeyB');
    await step(2);
    await assertAccessibleWords(page, nextLang, `dist-session ${nextLang}, after a press of B`, 'large');
    const { languages } = readMeasures((await saveSession(page)).session);
    assert.deepEqual(languages.map(({ locale }) => locale), [lang, nextLang], `${lang}: the log holds the language at the start and the one chosen by L`);
    await page.close();
  }
  passed(`the title screen of the session build shows the title and no tagline in ${LOCALES.join(', ')}, and the log holds the language at the start and after a press of L`);

  // ---------- session build：目标写在每一局里与每一个结算画面上 ----------
  const goalOf = (lang, mode) => resources[lang].translation[MODE_GOAL_KEYS[mode]];
  for (const lang of LOCALES) {
    for (const mode of OFFERED_MODES) {
      for (const endReason of END_REASONS) {
        const page = await browser.newPage({ viewport: { width: 1280, height: 720 } });
        const label = `dist-session ${lang}, ${mode}, a round with the end "${endReason}"`;
        await watch(page, label);
        const goalStepper = await openStepped(page, builtFileUrl('dist-session', { lang, seed: 1 }), Infinity);
        await startRound(page, goalStepper, mode);
        assert.ok((await readTexts(page, 'play')).includes(goalOf(lang, mode)), `${label}: "${goalOf(lang, mode)}" shows when the round starts`);
        await assertAccessibleWords(page, lang, `${label}, during the round`);
        await page.evaluate((reason) => window.endRound(reason), endReason);
        await stepToResult(goalStepper, label);
        assert.ok((await readTexts(page, 'over')).includes(goalOf(lang, mode)), `${label}: "${goalOf(lang, mode)}" shows on the result screen`);
        await assertAccessibleWords(page, lang, `${label}, result screen`);
        await page.close();
      }
    }
  }
  passed(`the session build states the goal at the start of a round and on the result screen after ${END_REASONS.join(' and ')}, with ${OFFERED_MODES.join(' and ')}, in ${LOCALES.join(', ')}: ${OFFERED_MODES.map((mode) => `"${goalOf('en', mode)}"`).join(' and ')}`);
  passed(`the accessibility tree holds the name of the game, the goal, the keys of each player, the text size and the keys for the full screen and the title screen in ${LOCALES.join(', ')}: on the title screen of both builds, after a press of L and of B, during a round and on the result screen`);

  // ---------- session build：一局，结算，再一局，然后保存 ----------
  const page = await browser.newPage({ viewport: { width: 1280, height: 720 } });
  await watch(page, 'dist-session');
  const stepper = await openStepped(page, builtFileUrl('dist-session', { lang: 'en', seed: 1 }));
  await startRound(page, stepper);
  let readingCount = 0;
  const seenTextures = new Set();
  const shownLessons = new Set();
  const stepAndReadGoal = async (count) => {
    await stepper.step(count);
    if (!(await isSceneActive(page, 'play'))) return;
    readingCount += 1;
    for (const { lesson } of (await readRound(page)).players) shownLessons.add(lesson.text);
    const goal = goalOf('en', CHECKED_MODE);
    assert.ok((await readTexts(page, 'play')).includes(goal), `the goal shows during the whole round (reading ${readingCount})`);
    const { isInside, hides } = await readTextPlace(page, 'play', goal);
    assert.ok(isInside, `the goal lies inside the screen (reading ${readingCount})`);
    assert.deepEqual(hides, [], `no figure passes under the goal (reading ${readingCount})`);
    assert.equal(await countTweensOf(page, goal), 0, `the goal keeps still (reading ${readingCount})`);
    for (const texture of await page.evaluate(() => window.listFigures().others.map((object) => object.texture.key))) seenTextures.add(texture);
  };
  const { acts } = await playToEnd(page, stepAndReadGoal);
  assert.ok(FIELD_TEXTURES.every((texture) => seenTextures.has(texture)), `${FIELD_TEXTURES.join(' and ')} were on the field during the round`);
  passed(`the session build shows the goal, still and under every figure, at each of ${readingCount} readings during a round with ${CHECKED_MODE}`);
  passed(`the round of the session build teaches what its title leaves out: ${readTaughtRules(shownLessons, goalOf('en', CHECKED_MODE)).join('; ')}`);
  const { reason } = await readResult(page);
  await waitForLogFrame(page);
  await stepper.step(RESULT_HOLD_STEPS);
  await page.keyboard.press(CHECKED_KEYS.at(-1).act);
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

  // ---------- session build：每个玩家用手指开始一局 ----------
  // viewport 与 world 的大小相同，每个玩家点按自己那一侧的中间，这个高度上没有别的控件
  const tablet = await browser.newContext({ viewport: { width: 1280, height: 720 }, hasTouch: true, isMobile: true });
  const touchPage = await tablet.newPage();
  await watch(touchPage, 'dist-session touch');
  const touchStepper = await openStepped(touchPage, builtFileUrl('dist-session', { lang: 'en', seed: 1 }));
  if (OFFERED_MODES.length > 1) await touchPage.keyboard.press(`Digit${OFFERED_MODES.indexOf(CHECKED_MODE) + 1}`);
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
