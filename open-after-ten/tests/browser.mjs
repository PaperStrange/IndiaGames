// 用真实的键盘、鼠标与触摸事件驱动 build 出来的游戏（先运行 npm run build）。
// 通过说明：四种输入方式都能从标题画面走过一夜、账本、早上与第二夜，得到相同的结果；声音、减少动态效果、
// 页面里的 frame、手机上的尺寸与横过来的提示都符合要求。它证明不了游戏好玩。
// 这台机器没有 gamepad，所以 gamepad 的检查从 Phaser 的 'down' 事件与 play scene 的 steer 开始，设备自己的部分没有检查。
// 时间由检查一步一步推进（page.mjs 的 takeOverTime）；frame 与手机方向的检查使用游戏自己的循环。
import assert from 'node:assert/strict';
import { fileURLToPath } from 'node:url';
import { chromium } from 'playwright';
import { preview } from 'vite';
import { createPlayer, HANDS } from '../src/bots.js';
import { LESSONS } from '../src/lessons.js';
import { LOCALE_NAMES, LOCALES, resources } from '../src/locales.js';
import { SHELF, turnBy } from '../src/rules.js';
import { TUNING } from '../src/tuning.js';
import { createBot, PAD_BUTTONS, PLAYER_TEXTURES, readResult, readRound } from './game.mjs';
import { FLOORS, PHONE_VIEWPORT } from './look-measures.mjs';
import { openStepped, openTitle, watch, watchAudio } from './page.mjs';
import { assertBuildIsCurrent, CHECKED_KEYS, directionKeys, fillText, isSceneActive, lessonWords, playToEnd, startRound, stepToResult } from './play.mjs';

assertBuildIsCurrent('dist');
const startedAt = performance.now();
const root = fileURLToPath(new URL('..', import.meta.url));
// port 为 0：系统给出一个没有人使用的端口，所以几个 checkout 能够同时运行这个检查
const server = await preview({ root, preview: { host: '127.0.0.1', port: 0 } });
const gameUrl = (lang) => `${server.resolvedUrls.local[0]}?seed=1&lang=${lang}`;
const browser = await chromium.launch();

const [KEYS] = CHECKED_KEYS;
const DESKTOP = { viewport: { width: 1280, height: 720 } };
const PHONE = { viewport: PHONE_VIEWPORT, hasTouch: true, isMobile: true };
const TABLET = { viewport: { width: 1024, height: 768 }, hasTouch: true, isMobile: true };
const UPRIGHT_VIEWPORT = { width: PHONE_VIEWPORT.height, height: PHONE_VIEWPORT.width };
const SMALLEST_TARGET_CSS_PIXELS = 44;
const STEPS_PER_DECISION = 5;
const RESULT_HOLD_STEPS = Math.ceil((TUNING.input.resultHoldSeconds + 0.1) * 60);
// 机器很忙的时候，页面的一次等待最多这么久
const WAIT_MILLISECONDS = 120000;
const wordsOf = (lang) => resources[lang].translation;
const placeX = (place) => (place === SHELF ? TUNING.layout.shelfX : TUNING.layout.seatX[place]);
// 一个人身上、柜台上边缘以上的位置，与柜台下边的位置，world 坐标的 y
const PERSON_Y = 396;
const COUNTER_Y = 620;
// 标题、暂停与账本画面上没有控件的位置
const OPEN_POINT = { x: 640, y: 500 };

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
    // 一块牌子的名称是它上面的文字
    const nameOf = (object) => object.text ?? object.list?.find(({ type }) => type === 'Text').text ?? object.texture.key;
    const visit = (object) => {
      // Layer 是背景，里面没有文字与控件
      if (!object.visible || object.type === 'Layer') return;
      const { scaleX, scaleY, tx, ty } = object.getWorldTransformMatrix();
      if (object.type === 'Text' && object.text !== '') {
        const { left, right, top, bottom } = object.getBounds();
        texts.push({ name: object.text, left, right, top, bottom, fontCssPixels: parseFloat(object.style.fontSize) * scaleY * canvasScale });
      }
      if (object.input?.enabled) {
        const area = object.input.hitArea;
        const left = tx + (area.x - object.displayOriginX) * scaleX;
        const top = ty + (area.y - object.displayOriginY) * scaleY;
        const [width, height] = [area.width * scaleX, area.height * scaleY];
        const centre = { x: left + width / 2, y: top + height / 2 };
        targets.push({ name: nameOf(object), ...centre, left, right: left + width, top, bottom: top + height, sideCssPixels: Math.min(width, height) * canvasScale });
      }
      object.list?.forEach(visit);
    };
    window.game.scene.getScene(key).children.list.forEach(visit);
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
  for (const { name, sideCssPixels } of targets) assert.ok(sideCssPixels >= SMALLEST_TARGET_CSS_PIXELS, `${label}: the target "${name}" is ${sideCssPixels.toFixed(1)} CSS px`);
  return { text: Math.min(...texts.map(({ fontCssPixels }) => fontCssPixels)), target: Math.min(...targets.map(({ sideCssPixels }) => sideCssPixels)) };
}

// ---- 四种输入方式 ----
// 每一种都有同样的函数：
//   act(round)                       开始、切、继续；不在一夜里的时候 round 是 null
//   perform(decision, round)         做出 bot 的一个决定 { x, y, act }
//   hold, lift                       按住，然后抬起
//   pause, resume, openShop, chooseSign(way, lang), chooseTool(id)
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
  const act = (round) => tap(round === null ? OPEN_POINT : { x: placeX(round.state.place), y: COUNTER_Y });
  const readAnswerPoint = (choice) =>
    page.evaluate((index) => {
      const { x, y } = window.game.scene.getScene('play').answerPlates[index];
      return { x, y };
    }, choice);
  return {
    input,
    act,
    async perform({ x, y, act: isActing }, round) {
      if (x !== 0) {
        const { place } = turnBy(round.state, x).round;
        if (place !== round.state.place) await tap({ x: placeX(place), y: PERSON_Y });
      }
      if (y !== 0) await tap(await readAnswerPoint(y < 0 ? 0 : 1));
      if (isActing) await act(round);
    },
    hold: () => pointer.press(OPEN_POINT),
    lift: () => pointer.release(),
    pause: () => tapTarget('play', (name) => name === 'II'),
    resume: () => tap(OPEN_POINT),
    openShop: () => tapTarget('play', (name) => /\(\d+\)$/.test(name)),
    chooseSign: (way, lang) => tapTarget('play', (name) => name === wordsOf(lang)[way === 'wild' ? 'signWild' : 'signSealed']),
    chooseTool: (toolId) => tapTarget('play', (name) => name === `tool-${toolId}`),
    mute: (sceneKey) => tapTarget(sceneKey, (name) => name.startsWith('sound-')),
    changeLanguage: () => tapTarget('title', (name) => name.includes('(L)')),
  };
}

// 键盘与 gamepad 用向下的方向一件一件地选择早上的工具
const createToolChooser = (page, goDown) => async (toolId) => {
  const { toolIndex, toolChoices } = (await readRound(page)).morning;
  for (let index = toolIndex; index < toolChoices.indexOf(toolId); index += 1) await goDown();
};

function keyInput(page) {
  const press = (code) => page.keyboard.press(code);
  return {
    input: 'keys',
    act: () => press(KEYS.act),
    async perform(decision) {
      for (const code of directionKeys(KEYS, decision)) await press(code);
      if (decision.act) await press(KEYS.act);
    },
    hold: () => page.keyboard.down(KEYS.act),
    // 按住的键产生重复的 keydown，然后抬起
    async lift() {
      await page.keyboard.down(KEYS.act);
      await page.keyboard.up(KEYS.act);
    },
    pause: () => press('KeyP'),
    resume: () => press('KeyP'),
    openShop: () => press(KEYS.act),
    chooseSign: (way) => press(way === 'wild' ? KEYS.left : KEYS.right),
    chooseTool: createToolChooser(page, () => press(KEYS.down)),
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
  const push = (direction) => page.evaluate((pushed) => window.game.scene.getScene('play').steer(pushed), direction);
  const act = () => pressButton(PAD_BUTTONS.cut);
  return {
    input: 'pad',
    act,
    async perform({ x, y, act: isActing }) {
      if (x !== 0 || y !== 0) await push({ x, y });
      if (isActing) await act();
    },
    hold: act,
    lift: async () => {},
    pause: () => pressButton(PAD_BUTTONS.pause),
    resume: act,
    openShop: act,
    chooseSign: (way) => push({ x: way === 'wild' ? -1 : 1, y: 0 }),
    chooseTool: createToolChooser(page, () => push({ x: 0, y: 1 })),
  };
}

const INPUTS = {
  keys: { options: DESKTOP, create: keyInput },
  mouse: { options: DESKTOP, create: async (page) => pointerInput(page, await createMouse(page), 'keys') },
  touch: { options: PHONE, create: async (page) => pointerInput(page, await createFinger(page), 'touch') },
  pad: { options: DESKTOP, create: padInput },
};

// ---- 从标题画面到第二夜的账本 ----

// 每一次操作都用 inputName 的输入方式。stepsPerDrawing 见 takeOverTime。返回两夜的结果，与手机上每个画面最小的尺寸
async function playTwoNights(inputName, lang, stepsPerDrawing) {
  const label = `${inputName}, ${lang}`;
  const { options, create } = INPUTS[inputName];
  const page = await newPage(options, label);
  const stepper = await openStepped(page, gameUrl(lang), stepsPerDrawing);
  const { step, stepUntil, waitForScene } = stepper;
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
  const pauseAndResume = async (name) => {
    const readMoment = async () => {
      const { state, morning } = await readRound(page);
      return { state, morning };
    };
    const before = await readMoment();
    await hand.pause();
    await waitForScene('pause');
    await visit('pause', `${name}, paused`, [texts.paused]);
    await toggleMute('pause');
    assert.equal(await readMute(page, 'play'), await readMute(page, 'pause'), `${label}: both mute controls show the same state`);
    await toggleMute('pause');
    await step(60);
    assert.deepEqual(await readMoment(), before, `${label}: everything stands still while ${name} is paused`);
    await hand.resume();
    await waitForScene('play');
    const { knife, state, morning } = await readRound(page);
    const readActions = (moment) => [moment.state.cleanCuts, moment.state.dullCuts, moment.state.place, moment.morning?.sign];
    assert.deepEqual(readActions({ state, morning }), readActions(before), `${label}: the press that ends the pause of ${name} does nothing else`);
    assert.equal(knife.refusal.shows, false, `${label}: the press that ends the pause of ${name} is no refused press`);
  };

  // 标题画面
  await visit('title', 'title', [texts.start]);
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
  await hand.act(null);
  await waitForScene('play');
  await step(2);

  // 第一夜：案板上什么也没有，按下被拒绝，刀的位置上有标记
  const opening = await readRound(page);
  assert.equal(await readMute(page, 'play'), muteAtTitle, `${label}: the night keeps the mute state of the title screen`);
  assert.deepEqual([opening.isMorning, opening.knife.refusal.shows], [false, false], `${label}: the first press starts the first night and nothing else`);
  await hand.act(opening);
  await step();
  const refused = await readRound(page);
  assert.deepEqual([refused.state.dullCuts, refused.state.cleanCuts], [0, 0], `${label}: a refused press is no cut`);
  assert.deepEqual([refused.knife.refusal.shows, refused.knife.refusal.x], [true, placeX(0)], `${label}: a press with a bare board shows its mark at the knife`);
  await step(30);
  assert.equal((await readRound(page)).knife.refusal.shows, false, `${label}: the mark goes away`);
  await visit('play', 'first neighbour', [lessonWords(LESSONS[0], lang, hand.input, 1, 0)]);

  let hasPaused = false;
  let hasAnswered = false;
  await playToEnd(page, step, {
    stepsPerDecision: STEPS_PER_DECISION,
    perform: async (decision, round) => {
      if (!hasPaused && round.elapsedSeconds > 10) {
        hasPaused = true;
        await pauseAndResume('the night');
        return;
      }
      if (!hasAnswered && decision.y !== 0) {
        hasAnswered = true;
        const control = texts[{ keys: 'keyAnswer', touch: 'fingerAnswer', pad: 'padAnswer' }[hand.input]];
        await visit('play', 'a neighbour asks', [`↑ ${texts.signSealed}`, `↓ ${texts.signWild}`, fillText(texts.lessonAnswer, { control })]);
      }
      await hand.perform(decision, round);
    },
  });
  const first = await readResult(page);
  assert.equal(first.reason, 'rentPaid', `${label}: the bot pays the first rent`);
  assert.deepEqual(first.told, [{ story: 'hand', beat: 'ask', answer: 'sealed' }], `${label}: the upper sign gives its answer`);
  assert.deepEqual(first.inputs, [hand.input]);

  // 账本：停留时间里按住的键或手指不起作用，新的一次按下才继续
  await visit('over', 'ledger', [texts.rentPaid]);
  await toggleMute('over');
  await toggleMute('over');
  await hand.hold();
  await step(RESULT_HOLD_STEPS);
  await hand.lift();
  await step(18);
  await visit('over', 'ledger with the prompt', [texts.again]);
  await hand.act(null);
  await waitForScene('play');
  await step(6);

  // 早上
  const { isMorning, morning } = await readRound(page);
  assert.ok(isMorning, `${label}: the press that leaves the ledger does not open the shop`);
  assert.equal(morning.sign, 'wild');
  await visit('play', 'morning');
  await pauseAndResume('the morning');
  for (const way of ['sealed', 'wild', 'sealed']) {
    await hand.chooseSign(way, lang);
    assert.equal((await readRound(page)).morning.sign, way, `${label}: the sign turns to ${way}`);
    await step();
    const doorWords = await page.evaluate(() => window.game.scene.getScene('play').doorSign.text);
    assert.equal(doorWords, texts[way === 'wild' ? 'signWild' : 'signSealed'], `${label}: the word at the top right follows the chosen sign`);
  }
  await hand.chooseTool('basket');
  await step(2);
  await visit('play', 'morning with a tool chosen');
  await hand.openShop();
  await step(2);
  const opened = await readRound(page);
  assert.deepEqual(
    [opened.isMorning, opened.rules.sign, opened.rules.tools, opened.state.coins, opened.knife.refusal.shows],
    [false, 'sealed', ['basket'], first.coins - TUNING.tools.basket.price, false],
    `${label}: one press opens the shop with the sign and the tool, and does nothing else`,
  );

  await playToEnd(page, step, { stepsPerDecision: STEPS_PER_DECISION, perform: hand.perform });
  const second = await readResult(page);
  const { lines } = await page.evaluate(() => window.game.registry.get('ledger'));
  assert.deepEqual([second.nightNumber, lines.length], [2, 2], `${label}: the ledger holds two nights`);
  await visit('over', 'ledger of night 2');
  await page.context().close();
  return { label, sizes, results: [first, second].map(({ inputs, ...result }) => result) };
}

async function checkInputs() {
  // 画出的步数不同，结果也相同
  const runs = await Promise.all([
    playTwoNights('keys', 'en', Infinity),
    playTwoNights('mouse', 'zh-Hans', 7),
    playTwoNights('pad', 'ja', Infinity),
    ...LOCALES.map((lang) => playTwoNights('touch', lang, 60)),
  ]);
  for (const { label, results } of runs) assert.deepEqual(results, runs[0].results, `${label}: the same two nights as with ${runs[0].label}`);
  const [first, second] = runs[0].results;
  passed(
    `keys, mouse, touch and gamepad events each play from the title through a night, the ledger, a morning and a second night, with the same ${first.income} and ${second.income} coins, whether one step in 7, one in 60 or none is drawn`,
  );
  passed('along the way: language, mute, pause and resume, a refused press with its mark, a held press that starts nothing, the two signs of a neighbour, the sign on the door and a tool');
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
  const readState = async () => (await readRound(page)).state;
  const readCuts = async () => {
    const { cleanCuts, dullCuts } = await readState();
    return { cleanCuts, dullCuts };
  };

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

  // Enter 也开始一夜。案板上还没有果子，连续的十次按下都被拒绝，每一次都有自己的两个音
  await page.keyboard.press('Enter');
  await waitForScene('play');
  const notes = [];
  for (let press = 0; press < 10; press += 1) notes.push(await pressAndCountOscillators(KEYS.act));
  assert.ok(notes.every((count) => count >= 2), `each refused press plays its two notes (oscillators: ${notes.join(', ')})`);
  assert.deepEqual(await readCuts(), { cleanCuts: 0, dullCuts: 0 });

  // 按住的键只算一次
  await stepUntil('the first neighbour arrives', 2, () => window.describeRound().state.seats[0] !== null);
  await step();
  await page.keyboard.down(KEYS.act);
  await step(45);
  await page.keyboard.down(KEYS.act);
  await step();
  await page.keyboard.up(KEYS.act);
  assert.deepEqual(await readCuts(), { cleanCuts: 0, dullCuts: 1 }, 'a held key cuts once');

  // WASD 与箭头键相同
  await page.keyboard.press('KeyA');
  assert.equal((await readState()).place, SHELF, 'A turns to the shelf');
  await page.keyboard.press('KeyD');
  const { place } = await readState();
  assert.notEqual(place, SHELF, 'D turns back to a neighbour');
  await checkVolume('play');
  await page.keyboard.press('KeyP');
  await waitForScene('pause');
  await checkVolume('pause');
  await page.keyboard.press('KeyP');
  await waitForScene('play');

  // 没有人操作：店关门，下一次按下开始新的星期
  await stepToResult(stepper);
  const { reason, lostCount } = await readResult(page);
  assert.equal(reason, 'shopClosed', 'a night without input closes the shop');
  await checkVolume('over');
  await step(RESULT_HOLD_STEPS);
  const closedWords = (await readScreen(page, 'over')).texts.map(({ name }) => name);
  const { shopClosed, againWeek } = wordsOf('en');
  for (const words of [fillText(shopClosed, { number: 1 }), againWeek]) assert.ok(closedWords.includes(words), `the page of a closed shop says "${words}", among ${closedWords.join(' | ')}`);
  await page.keyboard.press('Enter');
  await waitForScene('play');
  const { week, lines } = await page.evaluate(() => window.game.registry.get('ledger'));
  assert.deepEqual([week.number, week.nightNumber, week.coins, lines.length], [2, 1, TUNING.startCoins, 0], 'after the shop closed a new week starts');
  await page.context().close();
  passed(`a held key counts once, ten refused presses in a row each sound (oscillators: ${notes.join(', ')}), and the volume keys work on all four screens`);
  passed(`a night without input loses ${lostCount} neighbours and closes the shop, and a new press starts a new week`);
}

// gamepad 的按钮不算用户手势，所以一夜能够在声音之前开始
async function checkStartWithoutGesture() {
  const page = await newPage(DESKTOP, 'start without a gesture');
  const { audio, evaluate } = await watchAudio(page.context(), page);
  await page.goto(gameUrl('en'));
  await waitUntil(() => evaluate("Boolean(window.game?.scene.isActive('title'))"), 'the title screen shows');
  await evaluate("void window.game.scene.getScene('title').input.gamepad.emit('down', null, { index: 0 })");
  await waitUntil(() => evaluate("window.game.scene.isActive('play')"), 'the night starts without a gesture');
  assert.equal(await evaluate('navigator.userActivation.hasBeenActive'), false);
  assert.equal(audio.state, 'suspended', 'the browser keeps the sound suspended');
  await page.keyboard.press('KeyK');
  await waitUntil(() => audio.state === 'running', 'the first key press starts the sound');
  await page.context().close();
  passed('a night starts without a gesture of the browser, and the first key press after it starts the sound');
}

// ---- 效果与减少动态效果 ----

// 从现在起记录 play scene 的每一步，结果在 window.motion。数字是出现过的次数，words 是每一段得到与失去的文字刚刚出现的样子：
// offset 是它与最近的邻居（坐着的或者正在离开的）在水平方向的距离，covered 是它盖住这个邻居的高度，都是 world 像素
const startMotionRecording = (page) =>
  page.evaluate(() => {
    const motion = { particles: 0, tweens: 0, shakes: 0, fadedParts: 0, ringBlinks: 0, movedEffects: 0, movedLights: 0, lightSteps: 0, kinds: [], knives: [], words: [] };
    window.motion = motion;
    const addNew = (list, value) => list.includes(value) || list.push(value);
    const describeWords = (play, text) => {
      const bounds = text.getBounds();
      const offsetOf = (figure) => Math.abs(figure.centerX - bounds.centerX);
      const [figure] = play.children.list.filter((object) => object.data !== null && object.getData('part') !== undefined).map((object) => object.getBounds()).sort((one, other) => offsetOf(one) - offsetOf(other));
      const { width, height } = window.game.scale;
      return {
        words: text.text,
        offset: offsetOf(figure),
        covered: Math.min(bounds.bottom, figure.bottom) - Math.max(bounds.top, figure.top),
        isInside: bounds.left >= 0 && bounds.right <= width && bounds.top >= 0 && bounds.bottom <= height,
      };
    };
    let effectPlaces = new Map();
    let lightsBefore = new Map();
    let ringedBefore = new Set();
    window.game.events.on('poststep', () => {
      if (!window.game.scene.isActive('play')) return;
      const play = window.game.scene.getScene('play');
      const { particleCount, effects } = window.describeEffects();
      motion.particles += particleCount;
      motion.tweens += play.tweens.getTweens().length;
      motion.shakes += play.cameras.main.shakeEffect.isRunning ? 1 : 0;
      const figures = play.neighbourFigures.filter((figure) => figure !== null);
      motion.fadedParts += figures.filter((figure) => figure.getData('part').alpha < 1).length;
      // 同一个等着的人的亮边刚才看得见，现在看不见，算作闪烁一次
      const ringed = new Set(figures.filter((figure) => figure.list.some(({ texture, visible }) => visible && texture.key.startsWith('alarm-'))));
      motion.ringBlinks += figures.filter((figure) => ringedBefore.has(figure) && !ringed.has(figure)).length;
      ringedBefore = ringed;
      addNew(motion.knives, play.knife.texture.key);
      const places = new Map(effects.map(({ object }) => [object, [object.x, object.y, object.alpha, object.scale].join()]));
      for (const { object, kind } of effects) {
        addNew(motion.kinds, kind);
        if (effectPlaces.has(object)) motion.movedEffects += effectPlaces.get(object) === places.get(object) ? 0 : 1;
        else if (kind !== 'still burst') motion.words.push(describeWords(play, object));
      }
      effectPlaces = places;
      // 探照灯的两个样子：在街上找的光圈，与扫过柜台的光柱
      const lights = new Map([play.spot, play.beam].filter(({ visible }) => visible).map((object) => [object, [object.x, object.y].join()]));
      motion.lightSteps += lights.size > 0 ? 1 : 0;
      for (const [object, lightPlace] of lights) {
        if (lightsBefore.has(object) && lightsBefore.get(object) !== lightPlace) motion.movedLights += 1;
      }
      lightsBefore = lights;
    });
  });

// 开始的十秒没有人操作，然后 bot 玩到结束，从不躲开探照灯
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
  await step(600);
  const player = createPlayer(HANDS.practised, () => 0.5, { dodgesCheck: false });
  await playToEnd(page, step, { stepsPerDecision: STEPS_PER_DECISION, bot: ({ state, rules }) => player(state, rules) });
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

  for (const name of ['particles', 'tweens', 'shakes', 'ringBlinks', 'movedEffects', 'movedLights']) {
    assert.ok(lively.motion[name] > 0, `by default the night has ${name}`);
    assert.equal(calm.motion[name], 0, `with reduced motion the night has no ${name}`);
  }
  for (const { motion } of [lively, calm]) assert.equal(motion.fadedParts, 0, 'the part of a person keeps its full light while the ring around it blinks');
  assert.deepEqual(litCounts(lively), [1, 2, 3], 'the three dots light up one after the other');
  assert.deepEqual(litCounts(calm), [0], 'with reduced motion the dots stand still');
  assert.ok(lively.title.tweens > 0 && lively.over.tweens > 0, 'by default both prompts blink');
  for (const { tweens } of [calm.title, ...calm.hold, calm.over]) assert.equal(tweens, 0, 'with reduced motion the title screen and the ledger stand still');
  assert.ok(lively.refusalScale > 1, 'by default the mark of a refused press moves');
  assert.equal(calm.refusalScale, 1, 'with reduced motion the mark of a refused press keeps its size');
  assert.deepEqual(calm.motion.kinds.toSorted(), ['gain text', 'loss text', 'still burst'], 'with reduced motion gains, losses and still bursts show');
  assert.ok(calm.motion.knives.includes(PLAYER_TEXTURES[0].acting), 'with reduced motion the texture of the knife shows its cut');
  assert.ok(calm.motion.lightSteps > 0, 'with reduced motion the search light shows');
  passed(
    `by default particles, shakes, blinking light and a moving search light; with reduced motion a night of still bursts, still texts and the texture of the cut, and a search light that stands still for ${calm.motion.lightSteps} steps`,
  );

  const words = [...lively.motion.words, ...calm.motion.words];
  for (const { words: text, offset, isInside } of words) {
    assert.ok(offset <= 1, `"${text}" appears at its person (${offset.toFixed(1)} world px beside)`);
    assert.ok(isInside, `"${text}" appears inside the screen`);
  }
  // tween 跟随实际时间，所以高度只在一切静止的一夜里比较
  for (const { words: text, covered } of calm.motion.words) assert.ok(covered <= 1, `"${text}" leaves its person in view (${covered.toFixed(1)} world px covered)`);
  const lossCount = words.filter(({ words: text }) => !text.startsWith('+')).length;
  assert.ok(lossCount > 0 && lossCount < words.length, 'the two nights show gains and losses');
  passed(`${words.length} texts of gains and losses (${lossCount} losses) appear beside their person, at most ${Math.max(...words.map(({ offset }) => offset)).toFixed(1)} world px from the middle`);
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
  const waitForPlace = (place) => frame.waitForFunction((expected) => window.game.scene.isActive('play') && window.describeRound().state.place === expected, place);
  const waitForCuts = (count) =>
    frame.waitForFunction((expected) => {
      const { cleanCuts, dullCuts } = window.describeRound().state;
      return cleanCuts + dullCuts === expected;
    }, count);
  // 架子前面总有一件可以切的果子
  const waitForPiece = () =>
    frame.waitForFunction(() => {
      const { shelfPiece, stuckSecondsLeft, restSecondsLeft } = window.describeRound().state;
      return shelfPiece !== null && stuckSecondsLeft === 0 && restSecondsLeft === 0;
    });

  await tap(OPEN_POINT);
  await waitForPlace(0);
  await tap({ x: placeX(2), y: PERSON_Y });
  await waitForPlace(2);
  await tap({ x: placeX(SHELF), y: PERSON_Y });
  await waitForPlace(SHELF);
  await waitForPiece();
  await waitForCuts(0);
  await tap({ x: placeX(1), y: COUNTER_Y });
  await waitForCuts(1);
  await waitForPlace(SHELF);

  if (inputName === 'mouse') {
    assert.equal(await hasFocus(), true, `${label}: the first click gives the frame keyboard focus`);
    await waitForPiece();
    await page.keyboard.press(KEYS.act);
    await waitForCuts(2);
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
  passed(
    `in a ${variants.join(' and in a ')} frame a click and a finger start the night, turn the knife by a tap on a person and cut by a tap below the counter; the first click brings keyboard focus, and a drag selects no text`,
  );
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
  const { secondsLeft } = await readRound(page);
  await page.waitForTimeout(400);
  assert.equal((await readRound(page)).secondsLeft, secondsLeft, `${lang}: the night stands still while the phone is upright`);
  await page.setViewportSize(PHONE_VIEWPORT);
  await waitForScene('play');
  await page.waitForFunction((seconds) => window.describeRound().secondsLeft < seconds, secondsLeft);
  assert.equal((await readHint()).isShown, false, `${lang}: the hint goes away`);

  // 一根手指按着柜台，另一根点按暂停。按着的手指抬起之后仍然暂停，新的一次点按才继续
  const heldFinger = { x: 640, y: COUNTER_Y, id: 0 };
  const pauseControl = (await readScreen(page, 'play')).targets.find(({ name }) => name === 'II');
  const pauseFinger = { x: pauseControl.x, y: pauseControl.y, id: 1 };
  await finger.press(heldFinger);
  await finger.press(heldFinger, pauseFinger);
  await finger.release(pauseFinger);
  await waitForScene('pause');
  await finger.release();
  await page.waitForTimeout(300);
  assert.ok(await isSceneActive(page, 'pause'), `${lang}: a finger held into the pause leaves the night paused when it lifts`);
  await tap(OPEN_POINT);
  await waitForScene('play');
  await page.context().close();
  return `${lang} ${fontCssPixels} CSS px`;
}

async function checkUprightPhones() {
  const sizes = await Promise.all(LOCALES.map(checkUpright));
  passed(`an upright phone shows the turn hint (${sizes.join(', ')}) and pauses the night, which goes on once the phone is turned; a finger held into the pause resumes nothing`);
}

try {
  await Promise.all([checkInputs(), checkKeys(), checkMotion()]);
  await Promise.all([checkStartWithoutGesture(), checkFrames(), checkUprightPhones()]);
  console.log(`\nbrowser checks passed in ${((performance.now() - startedAt) / 1000).toFixed(1)} seconds: no page errors, console errors or failed requests along the way`);
} finally {
  await browser.close();
  await server.close();
}
