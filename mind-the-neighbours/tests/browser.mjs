// 用真实的键盘、鼠标与触摸事件驱动 build 出来的游戏（先运行 npm run build）。
// 通过说明：四种输入方式都能从标题画面走过两天与两次账本，得到相同的结果；声音、减少动态效果、
// 页面里的 frame、手机上的尺寸与横过来的提示都符合要求。它证明不了游戏好玩。
// 这台机器没有 gamepad，所以 gamepad 的检查从 Phaser 的 'down' 事件与 play scene 的 chipSide 开始，设备自己的部分没有检查。
// 时间由检查一步一步推进（page.mjs 的 takeOverTime）；frame 与手机方向的检查使用游戏自己的循环。
import assert from 'node:assert/strict';
import { fileURLToPath } from 'node:url';
import { chromium } from 'playwright';
import { preview } from 'vite';
import { DAYS } from '../src/days.js';
import { LESSONS } from '../src/lessons.js';
import { LOCALE_NAMES, LOCALES, resources } from '../src/locales.js';
import { TUNING } from '../src/tuning.js';
import { PAD_BUTTONS, readResult, readRound } from './game.mjs';
import { FLOORS, PHONE_VIEWPORT } from './look-measures.mjs';
import { openStepped, openTitle, watch, watchAudio } from './page.mjs';
import { assertBuildIsCurrent, CHECKED_KEYS, fillText, isSceneActive, lessonWords, playToEnd, startRound, stepToResult } from './play.mjs';

assertBuildIsCurrent('dist');
const startedAt = performance.now();
const root = fileURLToPath(new URL('..', import.meta.url));
const server = await preview({ root, preview: { host: '127.0.0.1', port: 8201, strictPort: true } });
const gameUrl = (lang) => `${server.resolvedUrls.local[0]}?seed=1&lang=${lang}`;
const browser = await chromium.launch();

const [KEYS] = CHECKED_KEYS;
const DESKTOP = { viewport: { width: 1280, height: 720 } };
const PHONE = { viewport: PHONE_VIEWPORT, hasTouch: true, isMobile: true };
const TABLET = { viewport: { width: 1024, height: 768 }, hasTouch: true, isMobile: true };
const UPRIGHT_VIEWPORT = { width: PHONE_VIEWPORT.height, height: PHONE_VIEWPORT.width };
const STEPS_PER_DECISION = 5;
const RESULT_HOLD_STEPS = Math.ceil((TUNING.input.resultHoldSeconds + 0.1) * 60);
// 机器很忙的时候，页面的一次等待最多这么久
const WAIT_MILLISECONDS = 120000;
const wordsOf = (lang) => resources[lang].translation;
// 标题、暂停与账本画面上没有控件的位置，在一天里它是墙右边的一半
const OPEN_POINT = { x: 700, y: 500 };
const SIDE_POINTS = { [-1]: { x: 400, y: 560 }, 1: { x: 880, y: 560 } };

const passed = (label) => console.log(`ok   ${label}`);

async function newPage(options, name) {
  const context = await browser.newContext(options);
  const page = await context.newPage();
  page.setDefaultTimeout(WAIT_MILLISECONDS);
  await watch(page, name);
  return page;
}

// 每 50 毫秒检查一次 condition，直到它成立。用于浏览器报告的声音，以及不能有用户手势的页面
async function waitUntil(condition, label) {
  const deadline = Date.now() + WAIT_MILLISECONDS;
  while (!(await condition())) {
    assert.ok(Date.now() < deadline, label);
    await new Promise((resolve) => setTimeout(resolve, 50));
  }
}

// ---- 读取画面 ----

// 一个 scene 上看得见的文字与能够点按的控件。每一项有 name、中心 x 与 y、范围（world 像素），
// 文字另有 fontCssPixels，控件另有 sideCssPixels，也就是较短的一边。target 可以是 page，也可以是 page 里的 frame
const readScreen = (target, sceneKey) =>
  target.evaluate((key) => {
    const canvas = window.game.canvas.getBoundingClientRect();
    const canvasScale = canvas.width / window.game.config.width;
    const texts = [];
    const targets = [];
    for (const object of window.game.scene.getScene(key).children.list) {
      if (!object.visible) continue;
      if (object.type === 'Text' && object.text !== '') {
        const { left, right, top, bottom } = object.getBounds();
        texts.push({ name: object.text, left, right, top, bottom, fontCssPixels: parseFloat(object.style.fontSize) * object.scaleY * canvasScale });
      }
      if (object.input?.enabled) {
        const area = object.input.hitArea;
        const left = object.x + (area.x - object.displayOriginX) * object.scaleX;
        const top = object.y + (area.y - object.displayOriginY) * object.scaleY;
        const [width, height] = [area.width * object.scaleX, area.height * object.scaleY];
        const name = object.name || object.text || object.texture.key;
        targets.push({ name, x: left + width / 2, y: top + height / 2, left, right: left + width, top, bottom: top + height, sideCssPixels: Math.min(width, height) * canvasScale });
      }
    }
    const isWhole = canvas.left >= 0 && canvas.top >= 0 && canvas.right <= window.innerWidth && canvas.bottom <= window.innerHeight;
    return { texts, targets, isWhole };
  }, sceneKey);

const readMute = (page, sceneKey) => page.evaluate((key) => window.game.scene.getScene(key).muteControl.texture.key, sceneKey);

// 手机上的一个画面：canvas 完整，文字与触摸目标够大，都在画面里。返回最小的尺寸
function assertSizes({ texts, targets, isWhole }, label) {
  assert.ok(isWhole, `${label}: the whole canvas is on screen`);
  const { width, height } = TUNING.view;
  for (const { name, left, right, top, bottom } of [...texts, ...targets]) {
    const isInside = left >= -0.5 && top >= -0.5 && right <= width + 0.5 && bottom <= height + 0.5;
    assert.ok(isInside, `${label}: "${name}" lies inside the screen (${[left, right, top, bottom].map(Math.round)})`);
  }
  for (const { name, fontCssPixels } of texts) assert.ok(fontCssPixels >= FLOORS.textCssPixels, `${label}: "${name}" is ${fontCssPixels.toFixed(1)} CSS px`);
  for (const { name, sideCssPixels } of targets) assert.ok(sideCssPixels >= FLOORS.touchCssPixels, `${label}: the target "${name}" is ${sideCssPixels.toFixed(1)} CSS px`);
  return { text: Math.min(...texts.map(({ fontCssPixels }) => fontCssPixels)), target: Math.min(...targets.map(({ sideCssPixels }) => sideCssPixels)) };
}

// ---- 四种输入方式 ----
// 每一种都有同样的函数：
//   act                    开始、继续
//   perform({ side, act }) 做出 bot 的一个决定：凿一侧，或者挥锤子
//   hold, lift             按住，然后抬起
//   pause, resume
//   mute(sceneKey), changeLanguage   gamepad 没有这两项

// canvas 上 world 坐标的一点在页面里的位置。canvasOwner 是 page，或者 page 里包含游戏的 frame
async function createPointMap(canvasOwner) {
  const box = await canvasOwner.locator('canvas').boundingBox();
  return ({ x, y }) => ({ x: box.x + (x / TUNING.view.width) * box.width, y: box.y + (y / TUNING.view.height) * box.height });
}

async function createMouse(page, canvasOwner = page) {
  const toPage = await createPointMap(canvasOwner);
  const move = async (point) => {
    const { x, y } = toPage(point);
    await page.mouse.move(x, y);
  };
  const press = async (point) => {
    await move(point);
    await page.mouse.down();
  };
  return { press, release: () => page.mouse.up(), move };
}

// 真实的触摸事件，通过 CDP 发送。press 写出此刻按着的全部手指，release 写出要抬起的手指，什么也没有写时全部抬起。
// 一根手指是 world 坐标的一点；同时有几根手指时，每一根有自己的 id
async function createFinger(page, canvasOwner = page) {
  const devtools = await page.context().newCDPSession(page);
  const toPage = await createPointMap(canvasOwner);
  const send = (type, points) => devtools.send('Input.dispatchTouchEvent', { type, touchPoints: points.map((point) => ({ ...toPage(point), id: point.id ?? 0 })) });
  return { press: (...points) => send('touchStart', points), release: (...points) => send('touchEnd', points) };
}

const tapWith = (pointer) => async (point) => {
  await pointer.press(point);
  await pointer.release();
};

// input 是游戏对这种 pointer 的名称：鼠标与键盘都是 'keys'
function pointerInput(page, pointer, input) {
  const tap = tapWith(pointer);
  const tapTarget = async (sceneKey, matches) => {
    const { targets } = await readScreen(page, sceneKey);
    const found = targets.find(({ name }) => matches(name));
    assert.ok(found !== undefined, `the ${sceneKey} screen has the target to tap, it has ${targets.map(({ name }) => name).join(', ')}`);
    await tap(found);
  };
  return {
    input,
    act: () => tap(OPEN_POINT),
    async perform({ side, act }) {
      if (side !== 0) await tap(SIDE_POINTS[side]);
      if (act) await tapTarget('play', (name) => name === 'hammer');
    },
    hold: () => pointer.press(OPEN_POINT),
    lift: () => pointer.release(),
    pause: () => tapTarget('play', (name) => name === 'II'),
    resume: () => tap(OPEN_POINT),
    mute: (sceneKey) => tapTarget(sceneKey, (name) => name.startsWith('sound-')),
    changeLanguage: () => tapTarget('title', (name) => name.includes('(L)')),
  };
}

function keyInput(page) {
  const press = (code) => page.keyboard.press(code);
  return {
    input: 'keys',
    act: () => press(KEYS.act),
    async perform({ side, act }) {
      if (side !== 0) await press(side < 0 ? KEYS.left : KEYS.right);
      if (act) await press(KEYS.act);
    },
    hold: () => page.keyboard.down(KEYS.act),
    // 按住的键产生重复的 keydown，然后抬起
    async lift() {
      await page.keyboard.down(KEYS.act);
      await page.keyboard.up(KEYS.act);
    },
    pause: () => press('KeyP'),
    resume: () => press('KeyP'),
    mute: () => press('KeyM'),
    changeLanguage: () => press('KeyL'),
  };
}

function padInput(page) {
  const pressButton = (button) =>
    page.evaluate((index) => {
      const [scene] = window.game.scene.getScenes(true);
      scene.input.gamepad.emit('down', null, { index });
    }, button);
  const act = () => pressButton(PAD_BUTTONS.hammer);
  return {
    input: 'pad',
    act,
    async perform({ side, act: isSwinging }) {
      if (side !== 0) await page.evaluate((pushed) => window.game.scene.getScene('play').chipSide(pushed), side);
      if (isSwinging) await act();
    },
    hold: act,
    lift: async () => {},
    pause: () => pressButton(PAD_BUTTONS.pause),
    resume: act,
  };
}

const INPUTS = {
  keys: { options: DESKTOP, create: keyInput },
  mouse: { options: DESKTOP, create: async (page) => pointerInput(page, await createMouse(page), 'keys') },
  touch: { options: PHONE, create: async (page) => pointerInput(page, await createFinger(page), 'touch') },
  pad: { options: DESKTOP, create: padInput },
};

// ---- 从标题画面到第二天的账本 ----

// 每一次操作都用 inputName 的输入方式。stepsPerDrawing 见 takeOverTime。返回两天的结果，与手机上每个画面最小的尺寸
async function playTwoDays(inputName, lang, stepsPerDrawing) {
  const label = `${inputName}, ${lang}`;
  const { options, create } = INPUTS[inputName];
  const page = await newPage(options, label);
  const { step, stepUntil, waitForScene } = await openStepped(page, gameUrl(lang), stepsPerDrawing);
  const hand = await create(page);
  const texts = wordsOf(lang);
  const sizes = [];

  // 走到一个画面：在手机上量出尺寸，并且画面上有 words 里的每一行
  const visit = async (sceneKey, name, words = []) => {
    const screen = await readScreen(page, sceneKey);
    if (options === PHONE) sizes.push(assertSizes(screen, `${label}, ${name}`));
    const shown = screen.texts.map((text) => text.name);
    for (const line of words) assert.ok(shown.includes(line), `${label}, ${name}: "${line}" is on screen, among ${shown.join(' | ')}`);
  };

  const toggleMute = async (sceneKey) => {
    if (hand.mute === undefined) return;
    const before = await readMute(page, sceneKey);
    await hand.mute(sceneKey);
    await step(2);
    assert.notEqual(await readMute(page, sceneKey), before, `${label}: one press of mute on the ${sceneKey} screen toggles the sound once`);
    assert.ok(await isSceneActive(page, sceneKey), `${label}: the ${sceneKey} screen stays after mute`);
  };

  // 暂停：一切静止，静音留在暂停画面，让它继续的那一次按下没有别的作用
  const pauseAndResume = async () => {
    const before = (await readRound(page)).state;
    await hand.pause();
    await waitForScene('pause');
    await visit('pause', 'paused', [texts.paused]);
    await toggleMute('pause');
    assert.equal(await readMute(page, 'play'), await readMute(page, 'pause'), `${label}: both mute controls show the same state`);
    await toggleMute('pause');
    await step(60);
    assert.deepEqual((await readRound(page)).state, before, `${label}: everything stands still while the day is paused`);
    await hand.resume();
    await waitForScene('play');
    const { state, refusal } = await readRound(page);
    assert.deepEqual(state.wall.chips, before.wall.chips, `${label}: the press that ends the pause chips nothing`);
    assert.equal(refusal.shows, false, `${label}: the press that ends the pause is no refused press`);
  };

  const visitMorning = async (dayNumber) => {
    const { id } = DAYS[dayNumber - 1];
    await visit('play', `the morning of day ${dayNumber}`, [fillText(texts.dayTitle, { number: dayNumber, name: texts[`day-${id}`] }), texts.goalSolo]);
    const news = await page.evaluate(() => window.game.scene.getScene('play').newsText.text);
    assert.equal(news, texts[`news-${id}`], `${label}: the news of day ${dayNumber} is on screen`);
  };

  // 标题画面
  await visit('title', 'title', [texts.start, texts.goalWeek]);
  if (hand.changeLanguage !== undefined) {
    const next = LOCALES.indexOf(lang) + 1;
    for (const locale of [...LOCALES.slice(next), ...LOCALES.slice(0, next)]) {
      await hand.changeLanguage();
      await stepUntil(
        `${label}: the title screen changes to ${locale}`,
        5,
        ([id, name]) => document.documentElement.lang === id && window.game.scene.isActive('title') && window.game.scene.getScene('title').languageText.text.includes(name),
        [locale, LOCALE_NAMES[locale]],
      );
    }
  }
  await toggleMute('title');
  const muteAtTitle = await readMute(page, 'title');
  await hand.act();
  await waitForScene('play');
  await step(2);

  // 第一天：墙上还没有松动的砖，挥锤子被拒绝，锤子的牌子上有标记
  const opening = await readRound(page);
  assert.equal(await readMute(page, 'play'), muteAtTitle, `${label}: the day keeps the mute state of the title screen`);
  assert.deepEqual([opening.state.wall.chips, opening.refusal.shows], [{ left: 0, right: 0 }, false], `${label}: the first press starts the day and nothing else`);
  await visitMorning(1);
  await visit('play', 'the first lesson', [lessonWords(LESSONS[0], lang, hand.input, 1, 0)]);
  await hand.perform({ side: 0, act: true });
  await step();
  const refused = await readRound(page);
  assert.equal(refused.state.phase, 'stand', `${label}: a refused press swings no hammer`);
  assert.equal(refused.refusal.shows, true, `${label}: the hammer with no loose brick shows its mark`);
  await step(60);
  assert.equal((await readRound(page)).refusal.shows, false, `${label}: the mark goes away`);

  let hasPaused = false;
  let hasSeenHammerLesson = false;
  await playToEnd(page, step, {
    stepsPerDecision: STEPS_PER_DECISION,
    perform: async (decision, round) => {
      // 锤头先数松动的砖，能打之后才写着得到的砖
      const loose = round.state.wall.chips.left + round.state.wall.chips.right;
      const { leastLoose } = TUNING.hammer;
      assert.ok(loose < leastLoose ? round.hammer === `${loose}/${leastLoose}` : /^\+\d+$/.test(round.hammer), `${label}: the hammer says "${round.hammer}" at ${loose} loose bricks`);
      if (!hasPaused && round.elapsedSeconds > 10) {
        hasPaused = true;
        await pauseAndResume();
        return;
      }
      if (!hasSeenHammerLesson && round.lesson === lessonWords(LESSONS[1], lang, hand.input, 1, 0)) {
        hasSeenHammerLesson = true;
        await visit('play', 'the lesson of the hammer');
      }
      await hand.perform(decision);
    },
  });
  assert.ok(hasSeenHammerLesson, `${label}: the lesson of the hammer shows after the first right chip`);
  const first = await readResult(page);
  assert.equal(first.reason, 'crewPaid', `${label}: the bot pays the crew`);
  assert.deepEqual(first.inputs, [hand.input]);

  // 账本：停留时间里按住的键或手指不起作用，新的一次按下才继续
  await visit('over', 'ledger', [texts.ledgerFound, fillText(texts.newHouse, { bricks: first.bricks })]);
  await toggleMute('over');
  await toggleMute('over');
  await hand.hold();
  await step(RESULT_HOLD_STEPS);
  await hand.lift();
  await step(18);
  await visit('over', 'ledger with the prompt', [texts.nextDay]);
  await hand.act();
  await waitForScene('play');
  await step(6);

  await visitMorning(2);
  assert.deepEqual((await readRound(page)).state.wall.chips, { left: 0, right: 0 }, `${label}: the press that leaves the ledger chips nothing`);
  await playToEnd(page, step, { stepsPerDecision: STEPS_PER_DECISION, perform: hand.perform });
  const second = await readResult(page);
  const { lines } = await page.evaluate(() => window.game.registry.get('ledger'));
  assert.deepEqual([second.dayNumber, lines.length], [2, 2], `${label}: the ledger holds two days`);
  await visit('over', 'ledger of day 2');
  await page.context().close();
  return { label, sizes, results: [first, second].map(({ inputs, ...result }) => result) };
}

async function checkInputs() {
  // 画出的步数不同，结果也相同
  const runs = await Promise.all([
    playTwoDays('keys', 'en', Infinity),
    playTwoDays('mouse', 'zh-Hans', 7),
    playTwoDays('pad', 'ja', Infinity),
    ...LOCALES.map((lang) => playTwoDays('touch', lang, 60)),
  ]);
  for (const { label, results } of runs) assert.deepEqual(results, runs[0].results, `${label}: the same two days as with ${runs[0].label}`);
  const [first, second] = runs[0].results;
  passed(
    `keys, mouse, touch and gamepad events each play from the title through two days and two ledgers, with the same ${first.bricks} and ${second.bricks} bricks, whether one step in 7, one in 60 or none is drawn`,
  );
  passed('along the way: language, mute, pause and resume, a refused swing with its mark, a held press that starts nothing, both lessons and the news of each morning');
  const sizes = runs.flatMap((run) => run.sizes);
  const smallest = (name) => Math.min(...sizes.map((size) => size[name])).toFixed(1);
  passed(`at 844x390 in ${LOCALES.join(', ')} (${sizes.length} screens) the smallest text is ${smallest('text')} CSS px and the smallest touch target ${smallest('target')} CSS px, all inside the screen`);
}

// ---- 键盘与声音 ----

async function checkKeys() {
  const page = await newPage(DESKTOP, 'keys and sound');
  const { audio, pressAndCountOscillators } = await watchAudio(page.context(), page);
  const stepper = await openStepped(page, gameUrl('en'), Infinity);
  const { step, stepUntil, waitForScene } = stepper;
  const readChips = async () => (await readRound(page)).state.wall.chips;

  // 三个键盘事件在同一步里到达。K 在游戏里没有动作
  for (let trial = 0; trial < 6; trial += 1) {
    const before = await readMute(page, 'title');
    await page.keyboard.press('KeyM');
    await page.keyboard.down('KeyK');
    assert.notEqual(await readMute(page, 'title'), before, 'one press of M toggles the sound once when another key follows at once');
    await page.keyboard.up('KeyK');
  }

  // 改变音量解除静音，新的一级在每个画面上显示片刻
  const checkVolume = async (sceneKey) => {
    const readLevels = async () => (await readScreen(page, sceneKey)).texts.flatMap(({ name }) => /^Volume (\d+) \/ \d+$/.exec(name)?.slice(1).map(Number) ?? []);
    await page.keyboard.press('KeyM');
    assert.equal(await readMute(page, sceneKey), 'sound-off');
    await page.keyboard.press('Minus');
    const [lower] = await readLevels();
    assert.equal(await readMute(page, sceneKey), 'sound-on', `${sceneKey}: a change of the volume ends the mute`);
    await page.keyboard.press('Equal');
    assert.deepEqual(await readLevels(), [lower + 1], `${sceneKey}: the two keys change the volume by one`);
    await step(100);
    assert.deepEqual(await readLevels(), [], `${sceneKey}: the line of the volume goes away`);
  };
  await checkVolume('title');
  await waitUntil(() => audio.state === 'running', 'the first key press starts the sound');

  // Enter 也开始一天。还没有松动的砖，连续的十次挥锤都被拒绝，每一次都有声音
  await page.keyboard.press('Enter');
  await waitForScene('play');
  const notes = [];
  for (let press = 0; press < 10; press += 1) notes.push(await pressAndCountOscillators(KEYS.act));
  assert.ok(notes.every((count) => count >= 1), `each refused press sounds (oscillators: ${notes.join(', ')})`);

  // 按住的键只算一次，A 与 D 和箭头键相同
  await page.keyboard.down(KEYS.left);
  await step(45);
  await page.keyboard.down(KEYS.left);
  await step(2);
  await page.keyboard.up(KEYS.left);
  assert.deepEqual(await readChips(), { left: 1, right: 0 }, 'a held key chips once');
  await page.keyboard.press('KeyD');
  assert.deepEqual(await readChips(), { left: 1, right: 1 }, 'D chips the right side');
  await stepUntil('the chisel is free again', 1, () => window.describeRound().state.chipSecondsLeft === 0);
  await page.keyboard.press('KeyA');
  assert.deepEqual(await readChips(), { left: 2, right: 1 }, 'A chips the left side');
  await checkVolume('play');
  await page.keyboard.press('KeyP');
  await waitForScene('pause');
  await checkVolume('pause');
  await page.keyboard.press('KeyP');
  await waitForScene('play');
  await stepToResult(stepper);
  await checkVolume('over');

  // 付不起工钱：大家回家，下一次按下开始新的星期
  await step(RESULT_HOLD_STEPS);
  await page.keyboard.press('Enter');
  await waitForScene('play');
  await page.evaluate(() => window.endRound('crewLeft'));
  await stepToResult(stepper);
  assert.equal((await readResult(page)).reason, 'crewLeft');
  await step(RESULT_HOLD_STEPS);
  await page.keyboard.press('Enter');
  await waitForScene('play');
  const { weekNumber, dayNumber, bricks, lines } = await page.evaluate(() => window.game.registry.get('ledger'));
  assert.deepEqual([weekNumber, dayNumber, bricks, lines.length], [2, 1, TUNING.startBricks, 0], 'after the crew went home a new week starts');
  await page.context().close();
  passed(`a held key counts once, ten refused presses in a row each sound (oscillators: ${notes.join(', ')}), and the volume keys work on all four screens`);
  passed('a day that leaves no bricks for the crew ends the week, and a new press starts a new week');
}

// gamepad 的按钮不算用户手势，所以一天能够在声音之前开始
async function checkStartWithoutGesture() {
  const page = await newPage(DESKTOP, 'start without a gesture');
  const { audio, evaluate } = await watchAudio(page.context(), page);
  await page.goto(gameUrl('en'));
  await waitUntil(() => evaluate("Boolean(window.game?.scene.isActive('title'))"), 'the title screen shows');
  await evaluate("void window.game.scene.getScene('title').input.gamepad.emit('down', null, { index: 0 })");
  await waitUntil(() => evaluate("window.game.scene.isActive('play')"), 'the day starts without a gesture');
  assert.equal(await evaluate('navigator.userActivation.hasBeenActive'), false);
  assert.equal(audio.state, 'suspended', 'the browser keeps the sound suspended');
  await page.keyboard.press('KeyK');
  await waitUntil(() => audio.state === 'running', 'the first key press starts the sound');
  await page.context().close();
  passed('a day starts without a gesture of the browser, and the first key press after it starts the sound');
}

// ---- 效果与减少动态效果 ----

// 从现在起记录 play scene 的每一步，结果在 window.motion。数字是出现过的次数，streets 是一面墙走进画面时它停过的位置，
// words 是得到与失去的每一段文字刚刚出现的样子
const startMotionRecording = (page) =>
  page.evaluate(() => {
    const motion = { particles: 0, tweens: 0, shakes: 0, movedEffects: 0, kinds: [], words: [], streets: [], angles: [] };
    window.motion = motion;
    const addNew = (list, value) => list.includes(value) || list.push(value);
    let effectPlaces = new Map();
    window.game.events.on('poststep', () => {
      if (!window.game.scene.isActive('play')) return;
      const play = window.game.scene.getScene('play');
      const { particleCount, effects } = window.describeEffects();
      motion.particles += particleCount;
      motion.tweens += play.tweens.getTweens().length;
      motion.shakes += play.cameras.main.shakeEffect.isRunning ? 1 : 0;
      if (play.state.phase === 'walk') for (const { container } of play.plots) if (container.visible) addNew(motion.streets, Math.round(container.x));
      if (play.state.phase === 'stand') addNew(motion.angles, Math.round(window.describeRound().wallAngle));
      const places = new Map(effects.map(({ object }) => [object, [object.x, object.y, object.alpha, object.scale].join()]));
      for (const { object, kind } of effects) {
        addNew(motion.kinds, kind);
        if (effectPlaces.has(object)) motion.movedEffects += effectPlaces.get(object) === places.get(object) ? 0 : 1;
        else if (kind !== 'still burst') {
          const { left, right, top, bottom } = object.getBounds();
          const { width, height } = window.game.scale;
          motion.words.push({ words: object.text, isInside: left >= 0 && right <= width && top >= 0 && bottom <= height });
        }
      }
      effectPlaces = places;
    });
  });

// 开始的十二秒没有人操作，所以一面墙倒在屋顶上；然后 bot 玩到结束
async function recordMotion(reducedMotion) {
  const page = await newPage({ ...DESKTOP, reducedMotion }, `motion, ${reducedMotion}`);
  const stepper = await openStepped(page, gameUrl('en'), 60);
  const { step } = stepper;
  const readScene = (sceneKey) =>
    page.evaluate((key) => {
      const scene = window.game.scene.getScene(key);
      const { list } = scene.children;
      const countDots = (start) => list.filter((object) => object.visible && object.texture?.key.startsWith(start)).length;
      return { tweens: scene.tweens.getTweens().length, dots: countDots('wait-dot'), litDots: countDots('wait-dot-lit') };
    }, sceneKey);
  const title = await readScene('title');
  await startRound(page, stepper);
  await startMotionRecording(page);
  await page.keyboard.press(KEYS.act);
  await step();
  const refusalScale = await page.evaluate(() => window.game.scene.getScene('play').refusalMark.scale);
  await page.keyboard.press(KEYS.right);
  await step(720);
  await playToEnd(page, step, { stepsPerDecision: STEPS_PER_DECISION });
  const motion = await page.evaluate(() => window.motion);
  const hold = [];
  for (let position = 0; position < RESULT_HOLD_STEPS; position += 6) {
    hold.push(await readScene('over'));
    await step(6);
  }
  const over = await readScene('over');
  await page.context().close();
  return { title, refusalScale, motion, hold, over };
}

async function checkMotion() {
  const [lively, calm] = await Promise.all([recordMotion('no-preference'), recordMotion('reduce')]);
  const litCounts = ({ hold }) => [...new Set(hold.filter(({ dots }) => dots > 0).map(({ litDots }) => litDots))];

  for (const name of ['particles', 'tweens', 'shakes', 'movedEffects']) {
    assert.ok(lively.motion[name] > 0, `by default the day has ${name}`);
    assert.equal(calm.motion[name], 0, `with reduced motion the day has no ${name}`);
  }
  assert.ok(lively.motion.streets.length > 20, 'by default the street rolls to the next wall');
  assert.ok(calm.motion.streets.length <= 4, `with reduced motion the next wall stands in its place at once (places: ${calm.motion.streets.join(', ')})`);
  assert.ok(calm.motion.angles.length > 5, 'with reduced motion the wall still leans: it is the game');
  assert.deepEqual(litCounts(lively), [1, 2, 3], 'the three dots light up one after the other');
  assert.deepEqual(litCounts(calm), [0], 'with reduced motion the dots stand still');
  assert.ok(lively.title.tweens > 0 && lively.over.tweens > 0, 'by default both prompts blink');
  for (const { tweens } of [calm.title, ...calm.hold, calm.over]) assert.equal(tweens, 0, 'with reduced motion the title screen and the ledger stand still');
  assert.ok(lively.refusalScale > 1, 'by default the mark of a refused press moves');
  assert.equal(calm.refusalScale, 1, 'with reduced motion the mark of a refused press keeps its size');
  assert.deepEqual(calm.motion.kinds.toSorted(), ['gain text', 'loss text', 'still burst'], 'with reduced motion gains, losses and still bursts show');
  const words = [...lively.motion.words, ...calm.motion.words];
  for (const { words: text, isInside } of words) assert.ok(isInside, `"${text}" appears inside the screen`);
  passed('by default particles, shakes, a rolling street and moving texts; with reduced motion still bursts and still texts, the next wall in its place at once, and a wall that leans');
  passed(`${words.length} texts of gains and losses appear inside the screen: ${[...new Set(words.map(({ words: text }) => text))].join(', ')}`);
}

// ---- 游戏在别的页面的 frame 里 ----

const hostPage = (attributes) => `<!doctype html>
<html lang="en">
<head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>Host page</title></head>
<body>
<p>A page that shows the game in a frame.</p>
<iframe name="game" src="${gameUrl('en')}" width="960" height="540" ${attributes}></iframe>
<p>Text of the host page below the frame.</p>
</body>
</html>`;
const FRAME_ATTRIBUTES = { plain: '', sandboxed: 'sandbox="allow-scripts allow-same-origin"' };

async function checkFrame(variant, inputName) {
  const label = `${variant} frame, ${inputName}`;
  const page = await newPage(inputName === 'touch' ? TABLET : DESKTOP, label);
  await page.setContent(hostPage(FRAME_ATTRIBUTES[variant]));
  const frame = page.frame({ name: 'game' });
  await frame.waitForFunction(() => window.game?.scene.isActive('title'));
  const hasFocus = () => frame.evaluate(() => document.hasFocus());
  assert.equal(await hasFocus(), false, `${label}: the game takes no focus before the player acts`);
  const pointer = inputName === 'touch' ? await createFinger(page, frame) : await createMouse(page, frame);
  const tap = tapWith(pointer);
  const waitForChips = (left, right) =>
    frame.waitForFunction(
      ([onLeft, onRight]) => {
        if (!window.game.scene.isActive('play')) return false;
        const { chips } = window.describeRound().state.wall;
        return chips.left === onLeft && chips.right === onRight;
      },
      [left, right],
    );
  const waitForChisel = () => frame.waitForFunction(() => window.describeRound().state.chipSecondsLeft === 0);

  await tap(OPEN_POINT);
  await waitForChips(0, 0);
  await tap(SIDE_POINTS[-1]);
  await waitForChips(1, 0);
  await waitForChisel();
  await tap(SIDE_POINTS[1]);
  await waitForChips(1, 1);

  if (inputName === 'mouse') {
    assert.equal(await hasFocus(), true, `${label}: the first click gives the frame keyboard focus`);
    await waitForChisel();
    await page.keyboard.press(KEYS.left);
    await waitForChips(2, 1);
    await pointer.press(OPEN_POINT);
    for (const x of [500, 400, 300, 200]) await pointer.move({ x, y: 560 });
    const readSelection = (target) => target.evaluate(() => window.getSelection().toString());
    assert.deepEqual([await readSelection(frame), await readSelection(page)], ['', ''], `${label}: a drag selects no text`);
    await pointer.release();
  }
  await page.context().close();
}

async function checkFrames() {
  const variants = Object.keys(FRAME_ATTRIBUTES);
  await Promise.all(variants.flatMap((variant) => ['mouse', 'touch'].map((inputName) => checkFrame(variant, inputName))));
  passed(`in a ${variants.join(' and in a ')} frame a click and a finger start the day and chip either side; the first click brings keyboard focus, and a drag selects no text`);
}

// ---- 手机竖着拿 ----

async function checkUpright(lang) {
  const page = await newPage(PHONE, `upright phone, ${lang}`);
  await openTitle(page, gameUrl(lang));
  const finger = await createFinger(page);
  const tap = tapWith(finger);
  const waitForScene = (sceneKey) => page.waitForFunction((key) => window.game.scene.isActive(key), sceneKey);
  const readHint = () =>
    page.evaluate(() => {
      const hint = document.getElementById('turn-hint');
      return { isShown: !hint.hidden && hint.getBoundingClientRect().height > 0, words: hint.textContent, fontCssPixels: parseFloat(getComputedStyle(hint).fontSize) };
    });
  assert.equal((await readHint()).isShown, false, `${lang}: no turn hint at 844x390`);
  await tap(OPEN_POINT);
  await waitForScene('play');

  await page.setViewportSize(UPRIGHT_VIEWPORT);
  await waitForScene('pause');
  const { isShown, words, fontCssPixels } = await readHint();
  assert.deepEqual([isShown, words], [true, wordsOf(lang).turnHint], `${lang}: an upright phone shows the turn hint`);
  assert.ok(fontCssPixels >= FLOORS.textCssPixels, `${lang}: the turn hint is ${fontCssPixels} CSS px`);
  const { elapsedSeconds } = await readRound(page);
  await page.waitForTimeout(400);
  assert.equal((await readRound(page)).elapsedSeconds, elapsedSeconds, `${lang}: the day stands still while the phone is upright`);
  await page.setViewportSize(PHONE_VIEWPORT);
  await waitForScene('play');
  await page.waitForFunction((seconds) => window.describeRound().elapsedSeconds > seconds, elapsedSeconds);
  assert.equal((await readHint()).isShown, false, `${lang}: the hint goes away`);

  // 一根手指按着墙的旁边，另一根点按暂停。按着的手指抬起之后仍然暂停，新的一次点按才继续
  const heldFinger = { ...OPEN_POINT, id: 0 };
  const pauseControl = (await readScreen(page, 'play')).targets.find(({ name }) => name === 'II');
  const pauseFinger = { x: pauseControl.x, y: pauseControl.y, id: 1 };
  await finger.press(heldFinger);
  await finger.press(heldFinger, pauseFinger);
  await finger.release(pauseFinger);
  await waitForScene('pause');
  await finger.release();
  await page.waitForTimeout(300);
  assert.ok(await isSceneActive(page, 'pause'), `${lang}: a finger held into the pause leaves the day paused when it lifts`);
  await tap(OPEN_POINT);
  await waitForScene('play');
  await page.context().close();
  return `${lang} ${fontCssPixels} CSS px`;
}

async function checkUprightPhones() {
  const sizes = await Promise.all(LOCALES.map(checkUpright));
  passed(`an upright phone shows the turn hint (${sizes.join(', ')}) and pauses the day, which goes on once the phone is turned; a finger held into the pause resumes nothing`);
}

try {
  await Promise.all([checkInputs(), checkKeys(), checkMotion()]);
  await Promise.all([checkStartWithoutGesture(), checkFrames(), checkUprightPhones()]);
  console.log(`\nbrowser checks passed in ${((performance.now() - startedAt) / 1000).toFixed(1)} seconds: no page errors, console errors or failed requests along the way`);
} finally {
  await browser.close();
  await server.close();
}
