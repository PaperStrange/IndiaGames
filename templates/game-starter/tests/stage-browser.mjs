// 游戏在台上与展位上需要的一切（先运行 npm run build 与 npm run build:session），用真实的按键与鼠标检查：
// 标题画面后面的演示、回到标题画面的路、没有人操作时的返回、大屏幕上停留的结算画面、独自准备好的玩家、鼠标指针、全屏、
// 文字尺寸的切换，以及 gamepad 的按钮。
// 通过说明：演示的第一件事在五秒以内发生在没有被文字遮住的地方，每一条路都通向一个全新的标题画面。它证明不了演示吸引人。
// 文字在大屏幕上的尺寸由 layout-browser.mjs 检查。
// Playwright 没有 gamepad，所以 gamepad 的检查执行每一次按下按钮时执行的同一个函数（src/controls.js 的 pressPad）；
// 从真实的 gamepad 到这个函数的一段，由人拿着 gamepad 检查。
// 用法：node tests/stage-browser.mjs [look 的 id ...]，没有写 id 时检查游戏使用的 look。
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { chromium } from 'playwright';
import { preview } from 'vite';
import { LOCALES, resources } from '../src/locales.js';
import { GAME_LOOK_ID } from '../src/looks/index.js';
import { DEFAULT_MODE, MODE_PLAYER_COUNTS, OFFERED_MODES } from '../src/modes.js';
import { STEPS_PER_SECOND } from '../src/steps.js';
import { TEXT_SIZES } from '../src/text-size.js';
import { TUNING } from '../src/tuning.js';
import { ACT, FIRST_ACT_REACH_WORLD_PIXELS, GOAL, goalsOf, PLAYER_KEYS, PLAYER_RADIUS_WORLD_PIXELS, readDemo, readRound } from './game.mjs';
import { openStepped, watch, watchAudio } from './page.mjs';
import { assertBuildIsCurrent, builtFileUrl, isSceneActive, stepToResult, stepUntilAllCanAct } from './play.mjs';
import { readMeasures } from './session-measures.mjs';

for (const folder of ['dist', 'dist-session']) assertBuildIsCurrent(folder);
const FIRST_ACT_SECONDS = 5;
const VIEWPORT = { width: 1280, height: 720 };
// 标题画面打开的时候没有选中的一个 mode。只提供一个 mode 时是那一个
const OTHER_MODE = OFFERED_MODES.find((mode) => mode !== DEFAULT_MODE) ?? DEFAULT_MODE;
const RESULT_HOLD_SECONDS = TUNING.input.resultHoldSeconds;
const IDLE_SECONDS = TUNING.idle.titleSeconds;
const READY_SECONDS = TUNING.input.readySeconds;
const POINTER_REST_SECONDS = TUNING.input.pointerRestSeconds;
const PRESSES_ON_RESULT = 20;
// 声音在第一次按下之后的这段实际时间里开始
const SOUND_START_MILLISECONDS = 3000;
// src/pad-buttons.js 里 PAD_BUTTON_NAMES 的编号，other 是没有名称的一个
const PAD = { act: 0, back: 1, other: 3, start: 9 };

const lookIds = process.argv.length > 2 ? process.argv.slice(2) : [GAME_LOOK_ID];
const passed = (label) => console.log(`ok   ${label}`);

const server = await preview({ root: fileURLToPath(new URL('..', import.meta.url)), preview: { host: '127.0.0.1', port: 8202 } });
const browser = await chromium.launch();

// 打开标题画面，时间由检查推进。返回 page 与 takeOverTime 的函数
async function openTitle(label, parameters, { folder = 'dist', reducedMotion = 'no-preference' } = {}) {
  const context = await browser.newContext({ viewport: VIEWPORT, reducedMotion });
  const page = await context.newPage();
  await watch(page, label);
  const stepper = await openStepped(page, builtFileUrl(folder, { lang: 'en', seed: 1, ...parameters }));
  await stepper.step(2);
  return { context, page, ...stepper };
}

const readTitle = (page) =>
  page.evaluate(() => {
    const { mode, seats } = window.game.scene.getScene('title');
    return { mode, ready: seats.map(({ ready }) => ready) };
  });

const FRESH_TITLE = { mode: DEFAULT_MODE, ready: Array.from({ length: MODE_PLAYER_COUNTS[DEFAULT_MODE] }, () => false) };

// 一个 scene 里看得见的全部文字与图标的外框
const readBoxes = (page, sceneKey) =>
  page.evaluate((key) => {
    const { children } = window.game.scene.getScene(key);
    return children.list
      .filter((object) => object.visible && (object.type === 'Text' || object.type === 'Image') && object.text !== '')
      .map((object) => {
        const { left, right, top, bottom } = object.getBounds();
        return { name: object.text ?? object.texture.key, left, right, top, bottom };
      });
  }, sceneKey);

// 用鼠标点按 scene 的一个控件，controlName 是保存它的 property。viewport 与 world 一样大，所以页面的坐标就是 world 的坐标
async function clickControl(page, sceneKey, controlName) {
  const { x, y } = await page.evaluate(
    ([key, name]) => {
      const { centerX, centerY } = window.game.scene.getScene(key)[name].getBounds();
      return { x: centerX, y: centerY };
    },
    [sceneKey, controlName],
  );
  await page.mouse.click(x, y);
}

// 鼠标指针的位置上可以点按的对象，由 Phaser 判断点按时使用的同一个函数读取
const readControlsUnderPointer = (page, sceneKey) =>
  page.evaluate((key) => {
    const { input } = window.game.scene.getScene(key);
    return input.hitTestPointer(input.activePointer).map((object) => object.text ?? object.texture.key);
  }, sceneKey);

const pressPad = (page, sceneKey, pad, button) =>
  page.evaluate(([key, padIndex, buttonIndex]) => window.game.scene.getScene(key).pressPad(padIndex, buttonIndex), [sceneKey, pad, button]);

const chooseMode = async (page, mode) => {
  if (OFFERED_MODES.length > 1) await page.keyboard.press(`Digit${OFFERED_MODES.indexOf(mode) + 1}`);
};

async function startRoundWith({ page, waitForScene }, mode) {
  await chooseMode(page, mode);
  for (const { act } of PLAYER_KEYS[mode]) await page.keyboard.press(act);
  await waitForScene('play');
}

async function pauseByKey({ page, waitForScene }) {
  await page.keyboard.press('KeyP');
  await waitForScene('pause');
}

// Phaser 在下一帧才把新的控件加进可以点按的列表，所以提示出现之后再走两步
async function waitForAgainPrompt({ step, stepUntil }) {
  await stepUntil('the prompt for the next round shows', RESULT_HOLD_SECONDS + 1, () => window.game.scene.getScene('over').againText.visible);
  await step(2);
}

// 回到了标题画面，它是全新的，别的画面都已经关闭，下一局从头开始
async function assertFreshTitle(opened, label) {
  const { page, step, waitForScene } = opened;
  await waitForScene('title');
  await step(2);
  assert.deepEqual(await readTitle(page), FRESH_TITLE, `${label}: the title screen starts afresh`);
  for (const key of ['play', 'pause', 'over']) {
    const isOpen = await page.evaluate((sceneKey) => window.game.scene.isActive(sceneKey) || window.game.scene.isPaused(sceneKey), key);
    assert.equal(isOpen, false, `${label}: the ${key} scene is closed`);
  }
}

// ---------- 演示 ----------
// 走到演示的下一次开始。标题画面打开时的那一次演示有一段在真实的时间里进行，检查接管的时候它走到了哪里，与机器的快慢有关；
// 从下一次开始起，每一步都由检查推进，所以演示的第一件事一定在检查的眼前发生
async function waitForNewDemo({ stepUntil }) {
  await stepUntil('the demo has begun', 2, () => window.describeDemo()?.elapsedSeconds > 0.5);
  await stepUntil('the demo begins again', TUNING.demo.seconds + 1, () => window.describeDemo()?.elapsedSeconds < 0.1);
}

// 演示从开始走到第一件事。返回那一刻的样子，并检查它看得见：两个玩家的图形都没有被标题画面的文字与图标遮住
async function checkFirstAct(opened, label) {
  const { page, stepUntil } = opened;
  await waitForNewDemo(opened);
  await stepUntil(`${label}: the first act of the demo`, FIRST_ACT_SECONDS, () => window.describeDemo().firstAct);
  const demo = await readDemo(page);
  assert.ok(demo.elapsedSeconds <= FIRST_ACT_SECONDS, `${label}: the first act comes after ${demo.elapsedSeconds.toFixed(2)} s`);
  assert.equal(demo.mode, DEFAULT_MODE, `${label}: the demo shows the mode with the most players`);
  assert.equal(demo.positions.length, MODE_PLAYER_COUNTS[DEFAULT_MODE]);
  if (demo.positions.length > 1) {
    const [one, two] = demo.positions;
    const distance = Math.hypot(one.x - two.x, one.y - two.y);
    assert.ok(distance <= FIRST_ACT_REACH_WORLD_PIXELS, `${label}: the players stand ${Math.round(distance)} world px apart in the first act`);
  }
  for (const { name, left, right, top, bottom } of await readBoxes(page, 'title')) {
    for (const [index, { x, y }] of demo.positions.entries()) {
      const reach = PLAYER_RADIUS_WORLD_PIXELS;
      const isCovered = x + reach > left && x - reach < right && y + reach > top && y - reach < bottom;
      assert.ok(!isCovered, `${label}: "${name}" covers player ${index + 1} at ${Math.round(x)}, ${Math.round(y)} in the first act`);
    }
  }
  return demo;
}

async function checkDemo(look) {
  // 每种语言与每种尺寸的文字宽度不同，它们都不遮住第一件事。默认的 mode 是没有人操作时的标题画面
  const seconds = [];
  for (const size of TEXT_SIZES) {
    for (const lang of LOCALES) {
      const opened = await openTitle(`demo, ${look} ${size} ${lang}`, { look, size, lang });
      const texts = (await readBoxes(opened.page, 'title')).map(({ name }) => name);
      const { title, tagline } = resources[lang].translation;
      for (const words of [title, tagline]) assert.ok(texts.includes(words), `${look} ${size} ${lang}: "${words}" stands in front of the demo`);
      seconds.push((await checkFirstAct(opened, `${look} ${size} ${lang}`)).elapsedSeconds);
      await opened.context.close();
    }
  }
  assert.equal(new Set(seconds).size, 1, `${look}: the first act comes at the same moment each time (${seconds.join(', ')})`);
  passed(`look ${look}: the demo with ${DEFAULT_MODE} shows its first act in the open after ${seconds[0].toFixed(2)} s, in ${LOCALES.join(', ')} and in the text sizes ${TEXT_SIZES.join(' and ')}`);
}

async function checkDemoIsApart() {
  // 演示不接收玩家的按键，也没有声音；?seed 的随机序列完整地留给玩家的一局
  const opened = await openTitle('demo beside the title', {});
  const { page, step, stepUntil } = opened;
  const watched = await watchAudio(opened.context, page);
  await waitForNewDemo(opened);
  await step(3 * STEPS_PER_SECOND);
  const untouched = await readDemo(page);
  await waitForNewDemo(opened);
  const held = PLAYER_KEYS[DEFAULT_MODE].map(({ up }) => up);
  for (const code of held) await page.keyboard.down(code);
  await step(3 * STEPS_PER_SECOND);
  for (const code of held) await page.keyboard.up(code);
  assert.deepEqual(await readDemo(page), untouched, 'the demo runs the same while the keys of the players are held');

  const readVolume = async () => {
    const boxes = await readBoxes(page, 'title');
    return Number(/\d+/.exec(boxes.find(({ name }) => /^Volume \d+ /.test(name)).name)[0]);
  };
  await page.keyboard.press('Minus');
  const volume = await readVolume();
  await page.keyboard.press('Minus');
  assert.equal(await readVolume(), volume - 1, 'a press of a volume key changes the volume by one level');

  // 上面的按键启动了声音。演示在很短的实际时间里走过几秒，这段时间里新的 OscillatorNode 只来自音乐
  await page.waitForFunction(() => navigator.userActivation.hasBeenActive);
  await page.waitForTimeout(1000);
  assert.equal(watched.audio.state, 'running', 'the sound runs');
  await waitForNewDemo(opened);
  const oscillatorsBefore = watched.audio.oscillatorCount;
  await step(10 * STEPS_PER_SECOND);
  await page.waitForTimeout(200);
  const { eventCount } = await readDemo(page);
  const newOscillators = watched.audio.oscillatorCount - oscillatorsBefore;
  assert.ok(eventCount >= 10, `the demo has ${eventCount} events in 10 seconds`);
  assert.ok(newOscillators < eventCount / 2, `${newOscillators} new oscillators during ${eventCount} events of the demo`);
  passed(`the demo takes no key of the players and is silent: ${newOscillators} notes of the music while it had ${eventCount} events`);
  await opened.context.close();

  const starts = [];
  for (const secondsOnTitle of [0, 7]) {
    const waiting = await openTitle(`round after ${secondsOnTitle} s of demo`, { seed: 5 });
    await waiting.step(secondsOnTitle * STEPS_PER_SECOND);
    assert.notEqual(await readDemo(waiting.page), null, 'the demo runs behind the title');
    await startRoundWith(waiting, DEFAULT_MODE);
    assert.equal(await readDemo(waiting.page), null, 'the demo ends when the round starts');
    const goals = goalsOf(await readRound(waiting.page));
    assert.ok(goals.length > 0, `the field holds a ${GOAL} when the round starts`);
    starts.push(goals);
    await waiting.context.close();
  }
  assert.deepEqual(starts[1], starts[0], 'the round of one seed starts the same after any time on the title screen');
  passed('the demo ends when a round starts, and it leaves the random sequence of the round as it was');

  const calm = await openTitle('title with reduced motion', {}, { reducedMotion: 'reduce' });
  await calm.step(STEPS_PER_SECOND);
  assert.equal(await readDemo(calm.page), null, 'with reduced motion the title screen shows no demo');
  await calm.context.close();
  const session = await openTitle('title of the session file', {}, { folder: 'dist-session' });
  await session.step(STEPS_PER_SECOND);
  assert.equal(await readDemo(session.page), null, 'the title screen of the session file shows no demo');
  await session.context.close();
  passed('with reduced motion and in the session file the title screen shows no demo');
}

// ---------- 回到标题画面 ----------
// 三种做法：T 键、点按控件、gamepad 的 back 按钮
const WAYS_BACK = [
  { name: 'T', leave: (page) => page.keyboard.press('KeyT') },
  { name: 'a click on the control', leave: (page, sceneKey) => clickControl(page, sceneKey, 'titleControl') },
  { name: 'the back button of a gamepad', leave: (page, sceneKey) => pressPad(page, sceneKey, 0, PAD.back) },
];

async function checkWaysBack(mode) {
  const opened = await openTitle(`ways back, ${mode}`, {});
  const { page, step } = opened;
  for (const { name, leave } of WAYS_BACK) {
    await startRoundWith(opened, mode);
    await step(STEPS_PER_SECOND);
    await pauseByKey(opened);
    await leave(page, 'pause');
    await assertFreshTitle(opened, `${name} on the pause screen, ${mode}`);

    await startRoundWith(opened, mode);
    const round = await readRound(page);
    assert.ok(round.secondsLeft > TUNING.roundSeconds - 0.2, `${mode}: the round after ${name} starts with the full time`);
    await stepToResult(opened);
    // 停留时间里 T 键不起作用
    await page.keyboard.press('KeyT');
    await step(10);
    assert.ok(await isSceneActive(page, 'over'), 'T does nothing while the result is held');
    await waitForAgainPrompt(opened);
    await leave(page, 'over');
    await assertFreshTitle(opened, `${name} on the result screen, ${mode}`);
  }
  passed(`with ${mode}, ${WAYS_BACK.map(({ name }) => name).join(', ')} lead from the pause and from the result to a fresh title screen, and the next round starts afresh`);

  // 从一局里按住到现在的 pointer，在回到标题的控件上抬起时不起作用；在它上面重新按下才算
  await startRoundWith(opened, mode);
  await stepToResult(opened);
  await page.mouse.move(100, TUNING.view.height - 48);
  await page.mouse.down();
  await waitForAgainPrompt(opened);
  await page.mouse.up();
  await step(10);
  assert.ok(await isSceneActive(page, 'over'), 'a pointer held through the hold and lifted on the control stays on the result screen');
  await clickControl(page, 'over', 'titleControl');
  await assertFreshTitle(opened, `a new click after a held pointer, ${mode}`);
  passed(`with ${mode}, a pointer held through the hold of the result and lifted on the control does nothing, and a new click leads to the title screen`);

  // 在暂停画面或结算画面上按下、一直按住到标题画面的 pointer，抬起时没有玩家因此准备好；重新点按才算。
  // freeSpot 在左半边，三个画面在那里都没有控件
  const freeSpot = { x: VIEWPORT.width * 0.1, y: VIEWPORT.height * 0.5 };
  const assertFreeSpot = async (sceneKey) =>
    assert.deepEqual(await readControlsUnderPointer(page, sceneKey), [], `${mode}: the ${sceneKey} screen has no control at ${freeSpot.x}, ${freeSpot.y}`);
  for (const sceneKey of ['pause', 'over']) {
    await startRoundWith(opened, mode);
    if (sceneKey === 'pause') await pauseByKey(opened);
    else {
      await stepToResult(opened);
      await waitForAgainPrompt(opened);
    }
    await page.mouse.move(freeSpot.x, freeSpot.y);
    await assertFreeSpot(sceneKey);
    await page.mouse.down();
    await step(2);
    await page.keyboard.press('KeyT');
    await assertFreshTitle(opened, `T with a held pointer on the ${sceneKey} screen, ${mode}`);
    await assertFreeSpot('title');
    await page.mouse.up();
    await assertFreshTitle(opened, `the held pointer from the ${sceneKey} screen lifts on the title, ${mode}`);
  }
  await chooseMode(page, mode);
  await page.mouse.click(freeSpot.x, freeSpot.y);
  await step(2);
  if (MODE_PLAYER_COUNTS[mode] === 1) assert.ok(await isSceneActive(page, 'play'), `${mode}: a new click starts the round`);
  else assert.deepEqual((await readTitle(page)).ready, [true, false], `${mode}: a new click makes player 1 ready`);
  passed(`with ${mode}, a pointer held from the pause or the result to the title screen makes no player ready when it lifts, and a new click does`);
  await opened.context.close();
}

// 两个人在同一帧里各按一个键，两个键都会换画面：先按的键有效，之后只有一个画面开着
async function checkTwoKeysInOneFrame(mode) {
  const opened = await openTitle(`two keys in one frame, ${mode}`, {});
  const { page, step } = opened;
  const actKeys = PLAYER_KEYS[mode].map(({ act }) => act);
  const lastActKey = actKeys.at(-1);
  // 开着的画面，暂停的一局也算；演示属于标题画面，所以单独读取
  const readOpenScreens = () =>
    page.evaluate(() => {
      const isOpen = ({ sys }) => sys.isActive() || sys.isPaused();
      const keys = window.game.scene.scenes.filter(isOpen).map(({ sys }) => sys.settings.key);
      return { screens: keys.filter((key) => key !== 'demo'), hasDemo: keys.includes('demo') };
    });
  const pressTogether = async (firstKey, secondKey, expectedScreen) => {
    await page.keyboard.down(firstKey);
    await page.keyboard.down(secondKey);
    await step(3);
    await page.keyboard.up(firstKey);
    await page.keyboard.up(secondKey);
    await step(3);
    const label = `${firstKey} and ${secondKey} in one frame, ${mode}`;
    assert.deepEqual(await readOpenScreens(), { screens: [expectedScreen], hasDemo: expectedScreen === 'title' }, label);
  };
  // 除了最后一个玩家，每个玩家都已经准备好，所以最后一个玩家的按下开始一局
  const readyAllButLast = async () => {
    await chooseMode(page, mode);
    for (const key of actKeys.slice(0, -1)) await page.keyboard.press(key);
    await step(2);
  };
  const leaveRound = async () => {
    await pauseByKey(opened);
    await page.keyboard.press('KeyT');
    await assertFreshTitle(opened, `T on the pause screen, ${mode}`);
  };

  for (const otherKey of ['KeyB', 'KeyL']) {
    await readyAllButLast();
    await pressTogether(otherKey, lastActKey, 'title');
    await readyAllButLast();
    await pressTogether(lastActKey, otherKey, 'play');
    await leaveRound();
  }
  await startRoundWith(opened, mode);
  await pauseByKey(opened);
  await pressTogether('KeyP', 'KeyT', 'play');
  await pauseByKey(opened);
  await pressTogether('KeyT', 'KeyP', 'title');
  passed(`with ${mode}, two keys in one frame on the title or the pause screen open the screen of the first key alone`);
  await opened.context.close();
}

// session build 的记录里，回到标题画面是结算画面的结束，之后的一局是新的一局，不算结算之后的再来一局
async function checkWayBackInLog() {
  const opened = await openTitle('way back in the session log', {}, { folder: 'dist-session' });
  const { page, step } = opened;
  // 记录在浏览器的每一帧看一次正在运行的 scene，所以画面换过之后等到下一帧过去
  const waitForLogFrame = () => page.evaluate(() => new Promise((resolve) => requestAnimationFrame(() => resolve())));
  await startRoundWith(opened, DEFAULT_MODE);
  await waitForLogFrame();
  await stepToResult(opened);
  await waitForAgainPrompt(opened);
  await waitForLogFrame();
  await page.keyboard.press('KeyT');
  await assertFreshTitle(opened, 'T in the session file');
  await waitForLogFrame();
  await startRoundWith(opened, DEFAULT_MODE);
  await step(STEPS_PER_SECOND);
  await waitForLogFrame();
  const [download] = await Promise.all([page.waitForEvent('download'), page.keyboard.press('Digit0')]);
  const { rounds, results, restarts } = readMeasures(JSON.parse(readFileSync(await download.path(), 'utf8')));
  assert.equal(rounds.length, 2);
  assert.deepEqual(results.map(({ endedBy }) => endedBy), ['KeyT']);
  assert.equal(restarts.length, 0);
  passed('the session log names T as the end of the result screen, and the round after the title screen as a new one');
  await opened.context.close();
}

// ---------- 没有人操作 ----------
async function checkIdle() {
  const opened = await openTitle('idle', {});
  const { page, step } = opened;
  const almost = Math.round((IDLE_SECONDS - 1) * STEPS_PER_SECOND);
  const readSettings = () =>
    page.evaluate(() => ({ language: document.documentElement.lang, texts: window.game.scene.getScene('title').textSizeText.text }));

  // 语言与文字的尺寸留给下一个人，其余的回到开始时的样子
  await page.keyboard.press('KeyL');
  await page.waitForFunction(() => document.documentElement.lang === 'ja');
  await page.keyboard.press('KeyB');
  await step(2);
  const settings = await readSettings();

  // 标题画面上有人留下的样子：选择了另一个 mode。只提供一个 mode 时，标题画面没有这样的样子
  if (OFFERED_MODES.length > 1) {
    await chooseMode(page, OTHER_MODE);
    const traces = await readTitle(page);
    assert.notDeepEqual(traces, FRESH_TITLE);
    await step(almost);
    assert.deepEqual(await readTitle(page), traces, `after ${IDLE_SECONDS - 1} s without input the title screen is unchanged`);
    // 在游戏里没有动作的键也说明有人在
    await page.keyboard.press('KeyK');
    await step(almost);
    assert.deepEqual(await readTitle(page), traces, 'a press of any key starts the count again');
    // 按住的鼠标按钮也说明有人在
    await page.mouse.move(20, 300);
    await page.mouse.down();
    await step(almost * 2);
    assert.deepEqual(await readTitle(page), traces, 'a held pointer keeps the title screen as it is');
    await page.mouse.up();
    await step(2 * STEPS_PER_SECOND);
    await page.keyboard.press('KeyK');
    await step(almost + 2 * STEPS_PER_SECOND);
    await assertFreshTitle(opened, `${IDLE_SECONDS} s without input on the title screen`);
    passed(`after ${IDLE_SECONDS} s without input the title screen forgets the chosen mode, and any key or held pointer starts the count again`);
  }

  await startRoundWith(opened, OTHER_MODE);
  await step(STEPS_PER_SECOND);
  await pauseByKey(opened);
  await step(almost);
  assert.ok(await isSceneActive(page, 'pause'), `after ${IDLE_SECONDS - 1} s without input the pause screen stays`);
  await step(2 * STEPS_PER_SECOND);
  await assertFreshTitle(opened, `${IDLE_SECONDS} s without input on the pause screen`);

  await startRoundWith(opened, OTHER_MODE);
  await stepToResult(opened);
  await page.keyboard.press('KeyK');
  await step(almost);
  assert.ok(await isSceneActive(page, 'over'), `after ${IDLE_SECONDS - 1} s without input the result screen stays`);
  await step(2 * STEPS_PER_SECOND);
  await assertFreshTitle(opened, `${IDLE_SECONDS} s without input on the result screen`);
  assert.deepEqual(await readSettings(), settings, 'the language and the text size stay for the next person');
  passed(`after ${IDLE_SECONDS} s without input the pause screen and the result screen give way to a fresh title screen, and the language and the text size stay`);
  await opened.context.close();

  const session = await openTitle('idle in the session file', {}, { folder: 'dist-session' });
  await startRoundWith(session, OTHER_MODE);
  await pauseByKey(session);
  await session.step(2 * IDLE_SECONDS * STEPS_PER_SECOND);
  assert.ok(await isSceneActive(session.page, 'pause'), 'the pause screen of the session file stays');
  await session.page.keyboard.press('KeyP');
  await session.waitForScene('play');
  await stepToResult(session);
  await session.step(2 * IDLE_SECONDS * STEPS_PER_SECOND);
  assert.ok(await isSceneActive(session.page, 'over'), 'the result screen of the session file stays');
  passed(`in the session file the pause screen and the result screen stay for ${2 * IDLE_SECONDS} s without input`);
  await session.context.close();
}

// 一个玩家准备好之后走开，下一个人的按下不会开始一局：准备好的玩家要重新按。之后按下的一次、换语言与换文字的尺寸重新开始计算
async function checkReadyClears(mode, folder) {
  const opened = await openTitle(`ready, ${mode}, ${folder}`, {}, { folder });
  const { page, step } = opened;
  const [first, ...others] = PLAYER_KEYS[mode];
  const readReady = async () => (await readTitle(page)).ready;
  const oneReady = PLAYER_KEYS[mode].map((keys, index) => index === 0);
  const nobodyReady = oneReady.map(() => false);
  const readSeatWords = () => page.evaluate(() => window.game.scene.getScene('title').seatButtons.map(({ text }) => text));

  await chooseMode(page, mode);
  const waitingWords = await readSeatWords();
  const almost = Math.round((READY_SECONDS - 1) * STEPS_PER_SECOND);
  await page.keyboard.press(first.act);
  await step(almost);
  assert.deepEqual(await readReady(), oneReady, `after ${READY_SECONDS - 1} s player 1 is still ready`);
  // 按三次 L 键，语言回到 en。换语言之后标题画面在下一步里重新建立
  for (const lang of ['ja', 'zh-Hans', 'en']) {
    await page.keyboard.press('KeyL');
    await page.waitForFunction((expected) => document.documentElement.lang === expected, lang);
    await step(2);
  }
  await step(almost);
  assert.deepEqual(await readReady(), oneReady, 'a ready player stays ready through a change of the language');
  await step(2 * STEPS_PER_SECOND);
  assert.deepEqual(await readReady(), nobodyReady, `after ${READY_SECONDS} s nobody is ready`);
  assert.deepEqual(await readSeatWords(), waitingWords, 'the seats show the keys to press again');
  assert.equal((await readTitle(page)).mode, mode, 'the chosen mode stays');

  // 别的玩家在这之后按下，一局等着玩家 1；玩家 1 按下，一局开始
  for (const { act } of others) await page.keyboard.press(act);
  await step(STEPS_PER_SECOND);
  assert.ok(await isSceneActive(page, 'title'), 'the press of the others starts no round');
  await page.keyboard.press(first.act);
  await opened.waitForScene('play');
  passed(`with ${mode} in ${folder}, a player who is ready alone has to press again after ${READY_SECONDS} s`);
  await opened.context.close();
}

// 文字的尺寸是 large 时，结算画面停留到有人按 T 键或者点按它的控件：别的按键、点按与 gamepad 的按钮都没有作用，时间也没有
async function checkResultStays(mode) {
  const opened = await openTitle(`result on a large screen, ${mode}`, { size: 'large' });
  const { page, step, waitForScene } = opened;
  const assertResultStays = async (label) => {
    await step(10);
    assert.ok(await isSceneActive(page, 'over'), `${label}: the result stays`);
  };
  for (const { name, leave } of WAYS_BACK.slice(0, 2)) {
    await startRoundWith(opened, mode);
    await pauseByKey(opened);
    await step(2 * IDLE_SECONDS * STEPS_PER_SECOND);
    assert.ok(await isSceneActive(page, 'pause'), 'the pause on a large screen stays without input');
    await page.keyboard.press('KeyP');
    await waitForScene('play');
    await stepToResult(opened);
    const result = await readBoxes(page, 'over');
    await step(Math.ceil(RESULT_HOLD_SECONDS * STEPS_PER_SECOND) + 2);

    for (let press = 0; press < PRESSES_ON_RESULT; press += 1) {
      await page.keyboard.press(press % 2 === 0 ? 'Space' : 'Enter');
      await step(3);
    }
    await assertResultStays(`${PRESSES_ON_RESULT} presses of Space and Enter`);
    for (const key of ['Escape', 'KeyP', 'KeyB', 'KeyL', 'KeyF', 'Digit1', 'ArrowUp', 'KeyW']) await page.keyboard.press(key);
    await assertResultStays('other keys');
    await page.mouse.click(VIEWPORT.width / 2, VIEWPORT.height / 2);
    await assertResultStays('a click beside the control');
    for (const button of Object.values(PAD)) await pressPad(page, 'over', 0, button);
    await assertResultStays('every button of a gamepad');
    await step(2 * IDLE_SECONDS * STEPS_PER_SECOND);
    await assertResultStays(`${2 * IDLE_SECONDS} s without input`);
    const shown = (await readBoxes(page, 'over')).map((box) => box.name);
    for (const box of result) assert.ok(shown.includes(box.name), `"${box.name}" is still on the result`);

    await leave(page, 'over');
    await assertFreshTitle(opened, `${name} on the result of a large screen, ${mode}`);
  }
  passed(
    `on a large screen with ${mode}, the result stays through ${PRESSES_ON_RESULT} presses of Space and Enter, other keys, clicks, every button of a gamepad and ${2 * IDLE_SECONDS} s without input, until T or a click on its control`,
  );
  await opened.context.close();
}

// ---------- 鼠标指针 ----------
async function checkMousePointer() {
  const opened = await openTitle('mouse pointer', {});
  const { page, step } = opened;
  const readCursor = () => page.evaluate(() => getComputedStyle(window.game.canvas).cursor);
  const rest = () => step(Math.ceil((POINTER_REST_SECONDS + 0.1) * STEPS_PER_SECOND));
  const { x, y } = await page.evaluate(() => {
    const { centerX, centerY } = window.game.scene.getScene('title').languageText.getBounds();
    return { x: centerX, y: centerY };
  });
  await rest();
  assert.equal(await readCursor(), 'none', 'the pointer is hidden before the first movement');
  await page.mouse.move(x - 5, y);
  await page.mouse.move(x, y);
  await step(2);
  assert.equal(await readCursor(), 'pointer', 'a movement shows the pointer, over a control as a hand');
  await rest();
  assert.equal(await readCursor(), 'none', 'the pointer over a control is hidden after its rest');
  // 停着的鼠标照样能够点按它下面的控件，画面随之改变，指针保持隐藏
  await page.mouse.down();
  await page.mouse.up();
  await page.waitForFunction(() => document.documentElement.lang === 'ja');
  await step(2);
  assert.equal(await readCursor(), 'none', 'a click without a movement leaves the pointer hidden');
  await startRoundWith(opened, DEFAULT_MODE);
  await page.mouse.move(400, 300);
  await step(2);
  assert.notEqual(await readCursor(), 'none');
  await rest();
  assert.equal(await readCursor(), 'none', 'the pointer is hidden during a round');
  passed(`the mouse pointer is hidden after ${POINTER_REST_SECONDS} s at rest and shows again when the mouse moves`);
  await opened.context.close();
}

// ---------- 全屏 ----------
const readFullScreen = (page) =>
  page.evaluate(() => {
    const { fullscreenElement } = document;
    const { left, top, right, bottom } = window.game.canvas.getBoundingClientRect();
    return {
      isWholePage: fullscreenElement === document.documentElement,
      isWindow: fullscreenElement === null,
      canvasIsInside: left >= 0 && top >= 0 && right <= window.innerWidth && bottom <= window.innerHeight,
      hintIsInside: fullscreenElement?.contains(document.getElementById('turn-hint')) ?? null,
    };
  });

async function checkFullScreen() {
  const opened = await openTitle('full screen', {});
  const { page, step, waitForScene } = opened;
  const waitFor = (isFullScreen) => page.waitForFunction((expected) => (document.fullscreenElement !== null) === expected, isFullScreen);
  const ways = [
    { name: 'F', press: () => page.keyboard.press('KeyF') },
    { name: 'a click on the control', press: () => clickControl(page, 'title', 'fullScreenText') },
  ];
  for (const { name, press } of ways) {
    await press();
    await waitFor(true);
    await step(2);
    const entered = await readFullScreen(page);
    assert.ok(entered.isWholePage && entered.canvasIsInside && entered.hintIsInside, `${name} shows the whole page in full screen`);
    // 全屏一直保持到有人在标题画面上再按一次
    await startRoundWith(opened, DEFAULT_MODE);
    await pauseByKey(opened);
    await page.keyboard.press('KeyT');
    await waitForScene('title');
    await step(2);
    assert.ok((await readFullScreen(page)).isWholePage, 'a round and the way back keep the full screen');
    await press();
    await waitFor(false);
    await step(2);
    assert.ok((await readFullScreen(page)).isWindow, `${name} again leaves the full screen`);
  }
  passed(`${ways.map(({ name }) => name).join(' and ')} on the title screen enter and leave the full screen, and a round keeps it`);
  await opened.context.close();
}

// 打开游戏之后只按一次 F 键：画面进入全屏，声音也开始
async function checkFullScreenStartsSound() {
  const context = await browser.newContext({ viewport: VIEWPORT });
  const page = await context.newPage();
  await watch(page, 'full screen and sound by one key');
  const { audio } = await watchAudio(context, page);
  await openStepped(page, builtFileUrl('dist', { lang: 'en' }));
  assert.notEqual(audio.state, 'running', 'the browser keeps the sound back until the first press');
  await page.keyboard.press('KeyF');
  await page.waitForFunction(() => document.fullscreenElement !== null);
  const deadline = performance.now() + SOUND_START_MILLISECONDS;
  while (audio.state !== 'running' && performance.now() < deadline) await page.waitForTimeout(20);
  assert.equal(audio.state, 'running', 'the press of F starts the sound');
  passed('one press of F enters the full screen and starts the sound');
  await context.close();
}

// 别的页面用 frame 嵌入游戏而不允许全屏：没有这个控件，F 键也不起作用
async function checkFrameWithoutFullScreen() {
  const context = await browser.newContext({ viewport: VIEWPORT });
  const page = await context.newPage();
  await watch(page, 'frame without full screen');
  const gameUrl = `${server.resolvedUrls.local[0]}?lang=en`;
  await page.goto(server.resolvedUrls.local[0]);
  await page.setContent(`<iframe src="${gameUrl}" allow="fullscreen 'none'" style="width: 1200px; height: 675px; border: 0"></iframe>`);
  const frame = page.frames().find((candidate) => candidate !== page.mainFrame());
  await frame.waitForFunction(() => window.game?.scene.isActive('title') && window.game.scene.isActive('demo'));
  assert.equal(await frame.evaluate(() => document.fullscreenEnabled), false, 'the frame forbids the full screen');
  const texts = await frame.evaluate(() => window.game.scene.getScene('title').children.list.filter(({ type }) => type === 'Text').map(({ text }) => text));
  assert.ok(texts.includes(resources.en.translation.tagline));
  assert.ok(!texts.includes(resources.en.translation.fullScreen), 'a frame that forbids the full screen shows no control for it');
  const description = await frame.locator('#game-description').textContent();
  assert.ok(description.includes(resources.en.translation.toTitle), 'the text about the game names the key back to the title');
  assert.ok(!description.includes(resources.en.translation.fullScreen), 'a frame that forbids the full screen names no key for it in the text about the game');
  passed('inside a frame that forbids the full screen the title screen shows no control for it, and the text about the game names no key for it');
  await context.close();
}

// ---------- 文字的尺寸 ----------
async function checkTextSize() {
  const [usual, large] = [resources.en.translation.textSizeUsual, resources.en.translation.textSizeLarge];
  const labelOf = (name) => resources.en.translation.textSize.replace('{{name}}', name);
  const opened = await openTitle('text size', {});
  const { page, step } = opened;
  const readLabel = () => page.evaluate(() => window.game.scene.getScene('title').textSizeText.text);
  assert.equal(await readLabel(), labelOf(usual));
  await chooseMode(page, OTHER_MODE);
  await page.keyboard.press('KeyB');
  await step(2);
  assert.equal(await readLabel(), labelOf(large));
  assert.equal((await readTitle(page)).mode, OTHER_MODE, 'the chosen mode stays when the text size changes');
  await startRoundWith(opened, DEFAULT_MODE);
  await pauseByKey(opened);
  await page.keyboard.press('KeyT');
  await assertFreshTitle(opened, 'the way back in the large text size');
  assert.equal(await readLabel(), labelOf(large), 'the large text size stays through a round');
  await clickControl(page, 'title', 'textSizeText');
  await step(2);
  assert.equal(await readLabel(), labelOf(usual));
  passed('B and a click on the control switch the text size on the title screen, and it stays through a round');
  await opened.context.close();

  const named = await openTitle('text size in the address', { size: 'large' });
  assert.equal(await named.page.evaluate(() => window.game.scene.getScene('title').textSizeText.text), labelOf(large));
  await named.context.close();
  const context = await browser.newContext({ viewport: VIEWPORT });
  const wrongPage = await context.newPage();
  const [error] = await Promise.all([wrongPage.waitForEvent('pageerror'), wrongPage.goto(builtFileUrl('dist', { size: 'huge' }))]);
  assert.match(error.message, /Unknown text size "huge"/);
  await context.close();
  passed('?size=large opens the game in the large text size, and an unknown size stops the start with its name');
}

// ---------- gamepad 的按钮 ----------
async function checkPadButtons(mode) {
  const opened = await openTitle(`gamepad buttons, ${mode}`, {});
  const { page, step, waitForScene } = opened;
  const pads = PLAYER_KEYS[mode].map((keys, index) => index);
  const startByPads = async (button) => {
    await chooseMode(page, mode);
    for (const pad of pads) {
      assert.ok(await isSceneActive(page, 'title'), 'the title screen stays until every player has pressed');
      await pressPad(page, 'title', pad, button);
    }
    await waitForScene('play');
  };

  await chooseMode(page, mode);
  await pressPad(page, 'title', 0, PAD.back);
  await step(2);
  assert.ok((await readTitle(page)).ready.every((ready) => !ready), 'the back button starts nothing on the title screen');
  for (const button of [PAD.start, PAD.act, PAD.other]) {
    await startByPads(button);
    // 一局里 start 暂停，暂停画面上 start 与 act 继续，back 回到标题画面
    for (const resumeButton of [PAD.start, PAD.act]) {
      await stepUntilAllCanAct(opened);
      for (const idleButton of [PAD.back, PAD.other]) await pressPad(page, 'play', 0, idleButton);
      const before = await readRound(page);
      await pressPad(page, 'play', pads.at(-1), PAD.start);
      await waitForScene('pause');
      await pressPad(page, 'pause', 0, PAD.other);
      await step(30);
      assert.equal((await readRound(page)).secondsLeft, before.secondsLeft, 'the start button pauses the round, and a button without a name leaves the pause');
      await pressPad(page, 'pause', 0, resumeButton);
      await waitForScene('play');
      await step(6);
      const after = await readRound(page);
      assert.ok(after.secondsLeft < before.secondsLeft, 'the round goes on');
      assert.deepEqual(after.players.map(({ actCount }) => actCount), before.players.map(({ actCount }) => actCount), `the button that resumes is no ${ACT}`);
    }
    await pauseByKey(opened);
    await pressPad(page, 'pause', 0, PAD.back);
    await assertFreshTitle(opened, `the back button on the pause screen, ${mode}`);
  }

  await startByPads(PAD.start);
  await stepUntilAllCanAct(opened);
  for (const pad of pads) await pressPad(page, 'play', pad, PAD.act);
  await step();
  assert.deepEqual((await readRound(page)).players.map(({ actCount }) => actCount), pads.map(() => 1), `the act button of each gamepad is the ${ACT} of its player`);
  for (const button of [PAD.start, PAD.act, PAD.other]) {
    await stepToResult(opened);
    await waitForAgainPrompt(opened);
    await pressPad(page, 'over', 0, button);
    await waitForScene('play');
  }
  passed(`with ${mode}, the functions of the gamepad buttons do on every screen what src/pad-buttons.js says`);
  await opened.context.close();
}

try {
  for (const look of lookIds) await checkDemo(look);
  await checkDemoIsApart();
  for (const mode of OFFERED_MODES) await checkWaysBack(mode);
  for (const mode of OFFERED_MODES) await checkTwoKeysInOneFrame(mode);
  await checkWayBackInLog();
  await checkIdle();
  for (const mode of OFFERED_MODES) await checkResultStays(mode);
  for (const mode of OFFERED_MODES.filter((offered) => MODE_PLAYER_COUNTS[offered] > 1)) {
    for (const folder of ['dist', 'dist-session']) await checkReadyClears(mode, folder);
  }
  await checkMousePointer();
  await checkFullScreen();
  await checkFullScreenStartsSound();
  await checkFrameWithoutFullScreen();
  await checkTextSize();
  for (const mode of OFFERED_MODES) await checkPadButtons(mode);
  console.log('\nstage checks passed: no page errors, console errors or failed requests along the way');
} finally {
  await browser.close();
  await server.close();
}
