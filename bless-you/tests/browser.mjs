// 用真实的键盘、鼠标与触摸事件驱动 build 出来的游戏（先运行 npm run build）。
// 通过说明：build 能运行，一局能够完成，三种语言与触屏操作可用，frame 里的第一次鼠标点击带来键盘焦点，
// 静音、减少动态效果、横屏手机上的文字与触摸目标尺寸都符合要求。它证明不了游戏好玩。
// 第一个页面里的一局用实际时间玩完；其他只需要等到结束的一局，由检查一步一步推进（page.mjs 的 takeOverTime）。
// 这个游戏自己的名称都在 game.mjs 里。
import assert from 'node:assert/strict';
import { fileURLToPath } from 'node:url';
import { chromium } from 'playwright';
import { preview } from 'vite';
import { LESSONS } from '../src/lessons.js';
import { LOCALE_NAMES, LOCALES, PLAYER_NAME_KEYS, resources } from '../src/locales.js';
import { MODE_PLAYER_COUNTS, OFFERED_MODES } from '../src/modes.js';
import { TUNING } from '../src/tuning.js';
import {
  ACT,
  ACT_KEY_NAMES,
  ACTS,
  createBots,
  LESSON_CONTROLS,
  LONGEST_ROUND_SECONDS,
  OPENING_SECONDS,
  PLAYER_KEYS,
  PLAYER_TEXTURES,
  readResult,
  readRound,
} from './game.mjs';
import { openStepped, takeOverTime, watch, watchAudio } from './page.mjs';
import { CHECKED_MODE, createKeyHolder, directionKeys, playToEnd, startRound, stepToResult, stepUntilAllCanAct } from './play.mjs';

const root = fileURLToPath(new URL('..', import.meta.url));
const server = await preview({ root, preview: { host: '127.0.0.1', port: 8201 } });
const baseUrl = server.resolvedUrls.local[0];
const browser = await chromium.launch();

const WORLD = TUNING.view;
// 功能性文字与触摸目标在 844×390 的横屏手机上的尺寸下限
const SMALLEST_TEXT_CSS_PIXELS = 14;
const SMALLEST_TARGET_CSS_PIXELS = 44;
// 游戏对一次输入的回答需要几帧，与机器的快慢无关。处理器很忙的时候一帧可以长达几秒，
// 所以等待的限度按游戏的帧计算。600 帧是每秒 60 帧时的十秒
const FRAME_LIMIT = 600;
// 页面没有载入，声音没有开始，游戏不再产生帧，或者一局的时钟不再走的时候，等待在这么多毫秒之后结束
const STALL_MILLISECONDS = 120000;
const RESULT_HOLD_MILLISECONDS = TUNING.input.resultHoldSeconds * 1000;
const passed = (label) => console.log(`ok   ${label}`);

// 检查跟随 src/modes.js 的 OFFERED_MODES：第一个 mode 是默认值，没有选择的检查只在提供两个以上 mode 时运行，
// 只为某个 mode 写的检查只在这个 mode 被提供时运行。其他检查都在默认 mode 里进行，操作的对象是玩家 1
const DEFAULT_MODE = OFFERED_MODES[0];
const MODE_CHOICE_OFFERED = OFFERED_MODES.length > 1;
const DEFAULT_IS_SOLO = MODE_PLAYER_COUNTS[DEFAULT_MODE] === 1;
// 标题画面的触摸目标：每个 mode 按钮（只在有选择时出现）、语言控件与静音控件
const TITLE_TARGET_COUNT = (MODE_CHOICE_OFFERED ? OFFERED_MODES.length : 0) + 2;
// 玩家 1 的 pointer 区域：一个玩家时是整个 world，两个玩家时是左半边
const PLAYER_ONE_AREA = { left: 0, right: DEFAULT_IS_SOLO ? WORLD.width : WORLD.width / 2 };
const POINTER_EDGE_MARGIN = 20;
const DUO_OFFERED = OFFERED_MODES.includes('duo');
// 默认 mode 里玩家 1 的按键，以及两个玩家时每个玩家的按键与动作键
const PLAYER_ONE_KEYS = PLAYER_KEYS[DEFAULT_MODE][0];
const DUO_KEYS = PLAYER_KEYS.duo;
const DUO_ACT_KEYS = DUO_KEYS.map((keys) => keys.act);

// 从 x 出发、距离 distance 的一个 pointer 位置，留在玩家 1 的区域里：优先朝区域中心的方向，
// 那一侧放不下时换到另一侧，两侧都放不下时停在区域边缘。返回 { x, side }，side 是 1（向右）或 -1（向左）
function pointerBeside(x, distance) {
  const low = PLAYER_ONE_AREA.left + POINTER_EDGE_MARGIN;
  const high = PLAYER_ONE_AREA.right - POINTER_EDGE_MARGIN;
  const preferred = x > (low + high) / 2 ? -1 : 1;
  const fits = (side) => x + side * distance >= low && x + side * distance <= high;
  const side = fits(preferred) || !fits(-preferred) ? preferred : -preferred;
  return { x: Math.min(high, Math.max(low, x + side * distance)), side };
}

// 在标题画面用数字键选择 mode；只提供一种 mode 时不需要选择
async function chooseModeByKey(page, mode) {
  if (MODE_CHOICE_OFFERED) await page.keyboard.press(`Digit${OFFERED_MODES.indexOf(mode) + 1}`);
}

// 开始一局：每个玩家各按一次自己的动作键
async function pressStartKeys(page, mode = DEFAULT_MODE) {
  for (const { act } of PLAYER_KEYS[mode]) await page.keyboard.press(act);
}

// 用点按或点击开始一局的位置，world 坐标：每个玩家在自己那一侧各一个，这个高度上没有别的控件
const startPoints = (mode = DEFAULT_MODE) => {
  const count = MODE_PLAYER_COUNTS[mode];
  return Array.from({ length: count }, (unused, index) => ({ x: (WORLD.width * (index + 0.5)) / count, y: WORLD.height * 0.7 }));
};

// 以下读取游戏状态的函数里，target 可以是 page，也可以是 page 里包含游戏的 frame

// 等到页面里的 condition(argument) 成立，最多等 FRAME_LIMIT 个游戏的帧。
// condition 在页面里执行，所以它以源码的形式传过去；window.waitStarts 记下每一次等待开始时的帧编号
let waitCount = 0;
function waitForGame(target, label, condition, argument) {
  waitCount += 1;
  return target.waitForFunction(
    ([source, conditionArgument, waitId, frameLimit, message]) => {
      const holds = new Function(`return (${source})`)();
      if (holds(conditionArgument)) return true;
      const frame = window.game ? window.game.loop.frame : 0;
      window.waitStarts ??= {};
      window.waitStarts[waitId] ??= frame;
      if (frame - window.waitStarts[waitId] > frameLimit) throw new Error(`${message} within ${frameLimit} game frames`);
      return false;
    },
    [condition.toString(), argument, waitCount, FRAME_LIMIT, label],
    { timeout: STALL_MILLISECONDS },
  );
}

const waitForScene = (target, key) =>
  waitForGame(target, `the ${key} scene shows`, (sceneKey) => Boolean(window.game?.scene.isActive(sceneKey)), key);

const sceneIsActive = (target, key) => target.evaluate((sceneKey) => window.game.scene.isActive(sceneKey), key);

// 结算画面上开始下一局的提示，每个 locale 一条
const AGAIN_TEXTS = LOCALES.map((locale) => resources[locale].translation.again);

// 等到结算画面显示出开始下一局的提示
const waitForAgainPrompt = (target) =>
  waitForGame(
    target,
    'the prompt for the next round shows',
    (texts) =>
      window.game.scene.isActive('over') &&
      window.game.scene.getScene('over').children.list.some((object) => object.type === 'Text' && object.visible && texts.includes(object.text)),
    AGAIN_TEXTS,
  );

// 从现在起记录结算画面的经过。shownAt 结算画面出现，promptAt 提示出现，nextRoundAt 下一局开始，
// pressTimes 每一次按下动作键到达页面，这些时间都是页面的 performance.now()。
// holdMilliseconds 是提示出现之前经过的游戏时间，也就是每一帧的 delta 之和，结算画面的停留时间按它计算。
// frames 每一帧一项：提示是否显示，显示的圆点数，亮起的圆点数，运行中的 tween 数
const startResultRecording = (target) =>
  target.evaluate(([texts, actKeys]) => {
    const recording = { shownAt: null, promptAt: null, nextRoundAt: null, pressTimes: [], holdMilliseconds: 0, frames: [] };
    window.resultRecording = recording;
    window.addEventListener(
      'keydown',
      (event) => {
        if (!event.repeat && actKeys.includes(event.code)) recording.pressTimes.push(performance.now());
      },
      { capture: true },
    );
    window.game.events.on('poststep', (time, delta) => {
      const { scene } = window.game;
      if (scene.isActive('over')) {
        recording.shownAt ??= performance.now();
        if (recording.promptAt === null) recording.holdMilliseconds += delta;
        const over = scene.getScene('over');
        const visible = over.children.list.filter((object) => object.visible);
        const promptShows = visible.some((object) => object.type === 'Text' && texts.includes(object.text));
        if (promptShows) recording.promptAt ??= performance.now();
        const dotTextures = visible.filter((object) => object.type === 'Image').map((image) => image.texture.key);
        const litDots = dotTextures.filter((key) => key === 'wait-dot-lit').length;
        const dots = litDots + dotTextures.filter((key) => key === 'wait-dot').length;
        recording.frames.push({ promptShows, dots, litDots, tweens: over.tweens.getTweens().length });
      } else if (recording.shownAt !== null && scene.isActive('play')) recording.nextRoundAt ??= performance.now();
    });
  }, [AGAIN_TEXTS, DUO_ACT_KEYS]);

const readResultRecording = (target) => target.evaluate(() => window.resultRecording);

// 结算画面停留 resultHoldSeconds 之后才显示提示。停留时间里三个圆点在提示的位置上，
// 默认设置下一个接一个亮起，减少动态效果时一直静止；提示出现时圆点消失。返回停留时间里的帧数
function assertResultHold({ holdMilliseconds, frames }, label, reducedMotion) {
  assert.ok(
    holdMilliseconds >= RESULT_HOLD_MILLISECONDS,
    `${label}: the prompt for the next round appears after the hold of ${RESULT_HOLD_MILLISECONDS} ms (${Math.round(holdMilliseconds)} ms)`,
  );
  const holdFrames = frames.filter((frame) => !frame.promptShows);
  const promptFrames = frames.filter((frame) => frame.promptShows);
  assert.ok(holdFrames.every((frame) => frame.dots === 3), `${label}: three dots show during the hold`);
  assert.ok(promptFrames.length > 0 && promptFrames.every((frame) => frame.dots === 0), `${label}: the prompt takes the place of the dots`);
  assert.ok(holdFrames.every((frame) => frame.tweens === 0), `${label}: no tween runs during the hold`);
  const litCounts = holdFrames.map((frame) => frame.litDots).filter((count, index, counts) => count !== counts[index - 1]);
  assert.deepEqual(litCounts, reducedMotion ? [0] : [1, 2, 3], `${label}: the dots ${reducedMotion ? 'stand still' : 'light up one after the other'}`);
  return holdFrames.length;
}

// 一局用游戏时钟计时，帧数低的时候它比实际时间慢：Phaser 在页面启动或者窗口重新得到焦点之后的 120 帧里，
// 每帧最多计 1/60 秒，之后超过 200 毫秒的帧按照较早的帧计时。所以用实际时间玩的一局跟随游戏时钟。
// 返回的函数在每次读取 round 之后调用（readRound 的结果，可以是 null）：
// 游戏时钟必须一直在走，并且不超过一局的时间
function followRoundClock(label) {
  let secondsLeft = Infinity;
  let movedAt = Date.now();
  return (round) => {
    if (round !== null) {
      assert.ok(round.elapsedSeconds < LONGEST_ROUND_SECONDS, `${label}: the round ends within its time limit`);
      if (round.secondsLeft < secondsLeft) movedAt = Date.now();
      secondsLeft = round.secondsLeft;
    }
    assert.ok(Date.now() - movedAt < STALL_MILLISECONDS, `${label}: the round clock moves until the result screen shows`);
  };
}

// 不操作，一步一步推进到这一局的结算画面，然后让游戏自己的循环继续
async function stepToRoundEnd(page, label) {
  const stepper = await takeOverTime(page);
  await stepToResult(stepper, label);
  await stepper.resume();
}

// playerIndex 从 0 开始：0 是玩家 1
const waitForActCount = (target, count, playerIndex = 0) =>
  waitForGame(
    target,
    `${ACT} ${count} of player ${playerIndex + 1} starts`,
    ([expected, index]) => window.describeRound().players[index].actCount === expected,
    [count, playerIndex],
  );

// 动作键现在有作用：一局刚刚开始的那段时间与喷嚏之后的冷却时间都已经过去
const waitForActReady = (target, playerIndex = 0) =>
  waitForGame(target, `player ${playerIndex + 1} can ${ACT} again`, (index) => window.describeRound().players[index].canAct, playerIndex);

// 按住动作键或者第二根手指之后，等到玩家吸了 seconds 秒的气
const waitForBreath = (target, seconds, playerIndex = 0) =>
  waitForGame(
    target,
    `player ${playerIndex + 1} breathes in for ${seconds} seconds`,
    ([index, wanted]) => window.describeRound().players[index].breathSeconds >= wanted && window.describeRound().players[index].breathSeconds !== null,
    [playerIndex, seconds],
  );

// 按住方向键、手指或鼠标按钮之后，等到玩家从 startX 出发移动了超过 SMALLEST_TRAVEL。side 是 1（向右）或 -1（向左）
const SMALLEST_TRAVEL = 40;
const waitForTravel = (target, label, startX, side = 1, playerIndex = 0) =>
  waitForGame(
    target,
    `${label}: player ${playerIndex + 1} moves more than ${SMALLEST_TRAVEL} world px`,
    ([from, direction, index, travel]) => (window.describeRound().players[index].x - from) * direction > travel,
    [startX, side, playerIndex, SMALLEST_TRAVEL],
  );

// 静音控件显示的 texture：sound-on 或 sound-off
const readMuteTexture = (target, sceneKey) =>
  target.evaluate((key) => window.game.scene.getScene(key).muteControl.texture.key, sceneKey);

const waitForMuteTexture = (target, sceneKey, textureKey) =>
  waitForGame(
    target,
    `the mute control of the ${sceneKey} scene shows ${textureKey}`,
    ([key, expected]) => window.game.scene.getScene(key).muteControl.texture.key === expected,
    [sceneKey, textureKey],
  );

// scene 上某个控件中心的 world 坐标
const readControlCenter = (target, sceneKey, controlName) =>
  target.evaluate(
    ([key, name]) => {
      const center = window.game.scene.getScene(key)[name].getCenter();
      return { x: center.x, y: center.y };
    },
    [sceneKey, controlName],
  );

// world 坐标换算成页面坐标；canvasBox 是 canvas 在页面里的位置与尺寸
const toPagePoint = (canvasBox, worldX, worldY) => ({
  x: canvasBox.x + (worldX / WORLD.width) * canvasBox.width,
  y: canvasBox.y + (worldY / WORLD.height) * canvasBox.height,
});

// 通过 CDP 发送真实的触摸事件。触摸点用 world 坐标给出：{ x, y, id }。
// 游戏嵌入 frame 时，canvasOwner 是那个 frame
async function createTouch(context, page, canvasOwner = page) {
  const devtools = await context.newCDPSession(page);
  const canvasBox = await canvasOwner.locator('canvas').boundingBox();
  const fingers = (type, worldPoints) =>
    devtools.send('Input.dispatchTouchEvent', {
      type,
      touchPoints: worldPoints.map(({ x, y, id }) => ({ ...toPagePoint(canvasBox, x, y), id })),
    });
  // 按下与抬起一起发送，浏览器按顺序处理它们。这样处理器很忙的时候，手指停留的时间仍然在 tapMilliseconds 以内
  const tap = (worldX, worldY) => Promise.all([fingers('touchStart', [{ x: worldX, y: worldY, id: 1 }]), fingers('touchEnd', [])]);
  return { fingers, tap };
}

// heldFinger 按住不放，另一根手指点按暂停控件。touchEnd 里写出的触摸点抬起，其他的继续按住
async function pauseWithHeldFinger(page, { fingers }, heldFinger) {
  const pauseFinger = { ...(await readControlCenter(page, 'play', 'pauseControl')), id: heldFinger.id + 1 };
  await fingers('touchStart', [heldFinger]);
  await page.waitForTimeout(TUNING.input.tapMilliseconds + 100);
  await fingers('touchStart', [heldFinger, pauseFinger]);
  await fingers('touchEnd', [pauseFinger]);
  await waitForScene(page, 'pause');
}

// 另一根手指在暂停控件上抬起之后、游戏走出下一步之前，heldFinger 按下：这一局在下一步才停下。
// 游戏自己的循环在这期间停着，所以两个触摸事件一定在同一步之前到达
async function pauseBeforeHeldFinger(page, { fingers }, heldFinger) {
  const pauseFinger = { ...(await readControlCenter(page, 'play', 'pauseControl')), id: heldFinger.id + 1 };
  const stepper = await takeOverTime(page);
  await fingers('touchStart', [pauseFinger]);
  await fingers('touchEnd', [pauseFinger]);
  await fingers('touchStart', [heldFinger]);
  await stepper.waitForScene('pause');
  await stepper.resume();
}

// 暂停画面出现的时候 heldFinger 按着。它抬起之后，这一局仍然暂停着
async function checkLiftKeepsPause(page, { fingers }, heldFinger) {
  await fingers('touchEnd', [heldFinger]);
  await page.waitForTimeout(300);
  assert.equal(await sceneIsActive(page, 'pause'), true, 'a finger held into the pause leaves the round paused when it lifts');
}

const fillText = (text, values) => text.replace(/\{\{(\w+)\}\}/g, (match, name) => String(values[name]));

// 玩家 index 此刻应该看到的教学：他还没有做到的第一项；全部做到之后没有文字，返回 null
function expectedLesson(locale, input, playerCount, index, { learned }) {
  const lesson = LESSONS.find(({ id }) => !learned.includes(id));
  if (lesson === undefined) return null;
  const texts = resources[locale].translation;
  const controls = input === 'touch' ? LESSON_CONTROLS.touch : LESSON_CONTROLS.keys[playerCount][index];
  return fillText(texts[lesson.textKey], { control: texts[controls[lesson.control]] });
}

// 从现在起逐帧观察教学，直到这一局结束。window.lessonRecording 里每一项是一次变化之后的样子：
// 每个玩家的 { learned, text, left, right }，text 为 null 表示没有显示
const startLessonRecording = (target) =>
  target.evaluate(() => {
    const scene = window.game.scene.getScene('play');
    const recording = [];
    window.lessonRecording = recording;
    let last = '';
    const record = () => {
      if (!window.game.scene.isActive('play')) return;
      const players = window.describeRound().players.map(({ learned, lesson }) => ({ learned, ...lesson }));
      const now = JSON.stringify(players);
      if (now !== last) recording.push(players);
      last = now;
    };
    record();
    window.game.events.on('poststep', record);
    scene.events.once('shutdown', () => window.game.events.off('poststep', record));
  });

const readLessonRecording = (target) => target.evaluate(() => window.lessonRecording);

// 每一刻，每个玩家的教学只跟随这个玩家自己做到的事，并且完整地位于这个玩家那一侧
function assertLessons(recording, label, locale, input) {
  assert.ok(recording.length > 0, `${label}: the lessons were observed`);
  for (const players of recording) {
    players.forEach((player, index) => {
      const expected = expectedLesson(locale, input, players.length, index, player);
      assert.equal(player.text, expected, `${label}: the lesson of player ${index + 1} who has learned "${player.learned.join(', ')}"`);
      if (expected === null) return;
      const sideWidth = WORLD.width / players.length;
      assert.ok(
        player.left >= index * sideWidth && player.right <= (index + 1) * sideWidth,
        `${label}: the lesson "${expected}" of player ${index + 1} lies on that player's side (x ${Math.round(player.left)}..${Math.round(player.right)})`,
      );
    });
  }
}

// 一局里玩家 index 依次看到的教学，写成一句话
const describeLessons = (recording, index) =>
  recording
    .map((players) => players[index].text)
    .filter((text, position, texts) => text !== texts[position - 1])
    .map((text) => (text === null ? 'nothing' : `"${text}"`))
    .join(', then ');

// 两个玩家时，标题画面请玩家 playerIndex 按下动作键的文字
const seatPressText = (locale, playerIndex) => {
  const texts = resources[locale].translation;
  return fillText(texts.seatPress, { key: texts[ACT_KEY_NAMES[playerIndex]] });
};

// 标题画面上每个玩家的准备情况，以及两个玩家时每一侧显示的文字
const readSeats = (target) =>
  target.evaluate(() => {
    const scene = window.game.scene.getScene('title');
    return { ready: scene.seats.map((seat) => seat.ready), texts: scene.seatButtons.map((button) => button.text) };
  });

// 很快地连续按十次 key，返回按下的次数与这段时间里创建的 OscillatorNode 数量。
// 这段时间很短，音乐在里面最多创建几个，所以数量说明这些按下有没有声音。
// 规则在一步里最多读到一次按下，所以每一次按下之后等到游戏走完两步
async function pressAndCountOscillators(page, audio, key) {
  const presses = 10;
  const countBefore = audio.oscillatorCount;
  for (let press = 0; press < presses; press += 1) {
    await page.keyboard.press(key);
    await page.evaluate(() => new Promise((resolve) => window.game.events.once('poststep', () => window.game.events.once('poststep', () => resolve()))));
  }
  await page.waitForTimeout(100);
  return { presses, oscillators: audio.oscillatorCount - countBefore };
}

// 每 50 毫秒检查一次 condition，直到它成立。用于 waitForGame 读不到的状态：浏览器报告的声音，以及没有用户手势的页面
async function waitUntil(condition, label) {
  const giveUpAt = Date.now() + STALL_MILLISECONDS;
  while (!(await condition())) {
    assert.ok(Date.now() < giveUpAt, `${label} within ${STALL_MILLISECONDS / 1000} seconds`);
    await new Promise((resolve) => setTimeout(resolve, 50));
  }
}

// 读取一个 scene 的版面：canvas 的 CSS 尺寸，每条可见文字的 CSS 字号与 world 范围，
// 每个可点按对象的 hit area 的 CSS 尺寸与 world 范围
const measureLayout = (target, sceneKey) =>
  target.evaluate((key) => {
    const scene = window.game.scene.getScene(key);
    const canvasBox = window.game.canvas.getBoundingClientRect();
    const canvasScale = canvasBox.width / window.game.config.width;
    const texts = scene.children.list
      .filter((object) => object.type === 'Text' && object.visible && object.text !== '')
      .map((object) => {
        const bounds = object.getBounds();
        return {
          name: object.text,
          fontCssPixels: parseFloat(object.style.fontSize) * object.scaleY * canvasScale,
          left: bounds.left,
          right: bounds.right,
          top: bounds.top,
          bottom: bounds.bottom,
        };
      });
    const targets = scene.children.list
      .filter((object) => object.input && object.input.enabled)
      .map((object) => {
        const area = object.input.hitArea;
        const left = object.x + (area.x - object.displayOriginX) * object.scaleX;
        const top = object.y + (area.y - object.displayOriginY) * object.scaleY;
        return {
          name: object.type === 'Text' ? object.text : object.texture.key,
          widthCssPixels: area.width * object.scaleX * canvasScale,
          heightCssPixels: area.height * object.scaleY * canvasScale,
          left,
          right: left + area.width * object.scaleX,
          top,
          bottom: top + area.height * object.scaleY,
        };
      });
    return {
      canvas: { left: canvasBox.left, top: canvasBox.top, right: canvasBox.right, bottom: canvasBox.bottom, width: canvasBox.width, height: canvasBox.height },
      viewport: { width: window.innerWidth, height: window.innerHeight },
      texts,
      targets,
    };
  }, sceneKey);

const range = (box) => `x ${Math.round(box.left)}..${Math.round(box.right)}, y ${Math.round(box.top)}..${Math.round(box.bottom)}`;
const insideWorld = (box) => box.left >= 0 && box.top >= 0 && box.right <= WORLD.width && box.bottom <= WORLD.height;

// 版面必须满足：文字不小于 14 CSS 像素，触摸目标不小于 44×44 CSS 像素，两者都完整地位于 world 以内
// canvas 完整地位于 viewport 以内，所以 world 以内的对象都在可以看到的游戏画面里
function assertLayout(layout, label, expectedTargetCount) {
  const { canvas, viewport } = layout;
  assert.ok(
    canvas.left >= 0 && canvas.top >= 0 && canvas.right <= viewport.width && canvas.bottom <= viewport.height,
    `${label}: the canvas lies inside the ${viewport.width}x${viewport.height} viewport`,
  );
  assert.ok(layout.texts.length > 0, `${label}: the scene shows text`);
  assert.equal(layout.targets.length, expectedTargetCount, `${label}: number of touch targets`);
  for (const text of layout.texts) {
    assert.ok(
      text.fontCssPixels >= SMALLEST_TEXT_CSS_PIXELS,
      `${label}: "${text.name}" is ${text.fontCssPixels.toFixed(1)} CSS px, below ${SMALLEST_TEXT_CSS_PIXELS}`,
    );
    assert.ok(insideWorld(text), `${label}: "${text.name}" reaches outside the world (${range(text)})`);
  }
  for (const control of layout.targets) {
    assert.ok(
      control.widthCssPixels >= SMALLEST_TARGET_CSS_PIXELS && control.heightCssPixels >= SMALLEST_TARGET_CSS_PIXELS,
      `${label}: the target "${control.name}" is ${control.widthCssPixels.toFixed(1)}x${control.heightCssPixels.toFixed(1)} CSS px`,
    );
    assert.ok(insideWorld(control), `${label}: the target "${control.name}" reaches outside the world (${range(control)})`);
  }
}

// 几个版面里最小的文字、最小的触摸目标与最宽的一行文字，写成一句话
function describeSizes(layouts) {
  const texts = layouts.flatMap((layout) => layout.texts);
  const targets = layouts.flatMap((layout) => layout.targets);
  const smallestText = Math.min(...texts.map((text) => text.fontCssPixels));
  const widestLine = Math.max(...texts.map((text) => text.right - text.left));
  const smallestTargetWidth = Math.min(...targets.map((control) => control.widthCssPixels));
  const smallestTargetHeight = Math.min(...targets.map((control) => control.heightCssPixels));
  return `smallest text ${smallestText.toFixed(1)} CSS px, smallest touch target ${smallestTargetWidth.toFixed(1)}x${smallestTargetHeight.toFixed(1)} CSS px, widest line ${Math.round(widestLine)} of ${WORLD.width} world px`;
}

// 一个 locale 与一个 mode 在 context 的 viewport 上的版面：用触摸依次走过标题、play、暂停与结算画面，
// 每个画面都测量并检查，返回汇总出来的一句话
async function checkLayout(context, sizeLabel, locale, mode) {
  const sizePage = await context.newPage();
  await watch(sizePage, `sizes ${sizeLabel} ${locale} ${mode}`);
  await sizePage.goto(`${baseUrl}?seed=7&lang=${locale}`);
  await waitForScene(sizePage, 'title');
  const touch = await createTouch(context, sizePage);
  const layouts = [];
  const measure = async (sceneKey, label, expectedTargetCount) => {
    const layout = await measureLayout(sizePage, sceneKey);
    assertLayout(layout, `${sizeLabel} ${locale} ${mode} ${label}`, expectedTargetCount);
    layouts.push(layout);
    return layout;
  };

  if (MODE_CHOICE_OFFERED) {
    const button = await readModeButtonCenter(sizePage, mode);
    await touch.tap(button.x, button.y);
  }
  assert.equal(await readTitleMode(sizePage), mode);
  // 标题画面的触摸目标见 TITLE_TARGET_COUNT，play scene 的是暂停控件与静音控件，暂停与结算画面的是静音控件
  await measure('title', 'title', TITLE_TARGET_COUNT);
  for (const { x, y } of startPoints(mode)) await touch.tap(x, y);
  await waitForScene(sizePage, 'play');
  await startLessonRecording(sizePage);
  await measure('play', 'play', 2);

  // 用手指带玩家 1 走一小段路，他的教学换成下一项之后再测量一次
  await walkByFinger(sizePage, touch, `${sizeLabel} ${locale} ${mode}`);
  await measure('play', 'play after the first lesson', 2);

  const pauseCenter = await readControlCenter(sizePage, 'play', 'pauseControl');
  await touch.tap(pauseCenter.x, pauseCenter.y);
  await waitForScene(sizePage, 'pause');
  await measure('pause', 'pause', 1);

  // 继续这一局，不再操作，推进到它结束
  await touch.tap(WORLD.width / 2, WORLD.height / 2);
  await waitForScene(sizePage, 'play');
  await stepToRoundEnd(sizePage, `${sizeLabel} ${locale} ${mode}`);
  const lessonRecording = await readLessonRecording(sizePage);
  assertLessons(lessonRecording, `${sizeLabel} ${locale} ${mode}`, locale, 'touch');
  assert.ok(lessonRecording.some(([first]) => first.learned.length > 0 && first.text !== null), `${sizeLabel} ${locale} ${mode}: player 1 sees the second lesson`);
  await measure('over', 'result', 1);
  await waitForAgainPrompt(sizePage);
  const promptLayout = await measure('over', 'result with the prompt', 1);
  const { again, title } = resources[locale].translation;
  assert.ok(promptLayout.texts.some((text) => text.name === again), `${sizeLabel} ${locale} ${mode}: the prompt for the next round is on screen`);
  assert.ok(promptLayout.texts.some((text) => text.name === title), `${sizeLabel} ${locale} ${mode}: the result screen names the game`);

  await sizePage.close();
  return `at ${sizeLabel} in ${locale} with mode ${mode}, every screen inside the viewport, each lesson on its player's side, the game named on the result screen: ${describeSizes(layouts)}`;
}

// 玩家 1 的教学换成下一项
const waitForFirstLesson = (target, label) =>
  waitForGame(target, `${label}: player 1 learns the first lesson`, () => window.describeRound().players[0].learned.length > 0);

// 在玩家 1 那一侧的左上角按住一根手指，直到他走过来，教学换成下一项。
// 抬起之前按住的时间超过 tap 的上限，所以抬起时玩家 1 没有动作
async function walkByFinger(target, touch, label) {
  await touch.fingers('touchStart', [{ x: WORLD.width * 0.1, y: WORLD.height * 0.3, id: 1 }]);
  await target.waitForTimeout(TUNING.input.tapMilliseconds + 100);
  await waitForFirstLesson(target, label);
  await touch.fingers('touchEnd', []);
}

// 在页面里安装逐帧记录 play scene 效果的记录器，安装完成之后返回。
// 记录从玩家 playerIndex 的 counter（describeRound 的 'actCount'、'fullCount' 或 'fullHitCount'）增加的那一帧开始，持续 milliseconds 毫秒；
// 调用方随后触发事件，再用 finishEffectRecording 取回记录。
// 每一帧记下存活的粒子数、运行中的 tween 数、镜头有没有摇晃或者闪光，以及 describeEffects 的每个效果的位置
const startEffectRecording = (target, counter, milliseconds, playerIndex = 0) =>
  target.evaluate(
    ([counterName, duration, index, frameLimit]) => {
      window.effectRecording = new Promise((resolve, reject) => {
        const scene = window.game.scene.getScene('play');
        const readPlayer = () => window.describeRound().players[index];
        const startValue = readPlayer()[counterName];
        const lastFrame = window.game.loop.frame + frameLimit;
        const ids = new Map();
        const frames = [];
        let stopAt = null;
        const step = () => {
          const now = performance.now();
          const player = readPlayer();
          if (stopAt === null && player[counterName] > startValue) stopAt = now + duration;
          if (stopAt !== null) {
            const { particleCount, effects } = window.describeEffects();
            for (const { object } of effects) if (!ids.has(object)) ids.set(object, ids.size);
            frames.push({
              particleCount,
              tweens: scene.tweens.getTweens().length,
              moves: scene.cameras.main.shakeEffect.isRunning || scene.cameras.main.flashEffect.isRunning,
              effects: effects.map(({ object, kind }) => ({
                id: ids.get(object),
                kind,
                x: object.x,
                y: object.y,
                alpha: object.alpha,
                scale: object.scaleX,
              })),
            });
            if (now >= stopAt) {
              resolve(frames);
              return;
            }
          }
          if (stopAt === null && window.game.loop.frame > lastFrame) {
            reject(new Error(`${counterName} of player ${index + 1} did not rise within ${frameLimit} game frames`));
            return;
          }
          requestAnimationFrame(step);
        };
        requestAnimationFrame(step);
      });
    },
    [counter, milliseconds, playerIndex, FRAME_LIMIT],
  );

const finishEffectRecording = (target) => target.evaluate(() => window.effectRecording);

// 等待玩家 playerIndex 身上出现动作被拒绝的标记，然后逐帧记录，直到标记消失；安装完成之后返回，用 finishRefusalRecording 取回记录。
// 每一帧记下标记与玩家之间的距离、标记的缩放、玩家的 texture 与运行中的 tween 数
const startRefusalRecording = (target, playerIndex) =>
  target.evaluate(([index, act, frameLimit]) => {
    window.refusalRecording = new Promise((resolve, reject) => {
      const scene = window.game.scene.getScene('play');
      const lastFrame = window.game.loop.frame + frameLimit;
      const frames = [];
      const step = () => {
        const { x, y, texture, refusal } = window.describeRound().players[index];
        if (refusal.shows) {
          frames.push({
            distance: Math.hypot(refusal.x - x, refusal.y - y),
            markScale: refusal.scale,
            playerTexture: texture,
            tweens: scene.tweens.getTweens().length,
          });
        } else if (frames.length > 0) {
          resolve(frames);
          return;
        }
        if (window.game.loop.frame > lastFrame) {
          reject(new Error(`a ${act} of player ${index + 1} during the cooldown shows an answer that ends within ${frameLimit} game frames (${frames.length} frames)`));
          return;
        }
        requestAnimationFrame(step);
      };
      requestAnimationFrame(step);
    });
  }, [playerIndex, ACT, FRAME_LIMIT]);

const finishRefusalRecording = (target) => target.evaluate(() => window.refusalRecording);

// 标记与玩家在同一步里移动，允许取整的误差
const REFUSAL_LAG_WORLD_PIXELS = 1;

// 玩家 playerIndex 用动作键连续动作两次：第二次在冷却中，它不增加动作次数，玩家显示冷却中的 texture 与被拒绝的标记，
// 冷却结束之后恢复平时的 texture。返回标记显示期间的逐帧记录
async function assertRefusedAct(page, key, playerIndex, label) {
  const textures = PLAYER_TEXTURES[playerIndex];
  await waitForActReady(page, playerIndex);
  const before = await readRound(page);
  const actCount = before.players[playerIndex].actCount + 1;
  await startRefusalRecording(page, playerIndex);
  await page.keyboard.press(key);
  await waitForActCount(page, actCount, playerIndex);
  await page.keyboard.press(key);
  const frames = await finishRefusalRecording(page);
  assert.equal((await readRound(page)).players[playerIndex].actCount, actCount, `${label}: the second press does not ${ACT}`);
  assert.ok(frames.some((frame) => frame.playerTexture === textures.cooling), `${label}: the player shows the cooldown`);
  assert.ok(frames.every((frame) => frame.distance < REFUSAL_LAG_WORLD_PIXELS), `${label}: the mark stays on the player`);
  await waitForActReady(page, playerIndex);
  await waitForGame(
    page,
    `${label}: the player shows ${textures.usual} after the cooldown`,
    ([index, texture]) => window.describeRound().players[index].texture === texture,
    [playerIndex, textures.usual],
  );
  return frames;
}

// 从现在起记录一局的每一步，用 readFigureRecording 取回记录。规则的状态与画出来的图形在每一步里都要一致：
//   mismatches     不一致的内容，每一项是一句话
//   seen           出现过的样子与它的步数：shield 保护的圆环，tumble 翻倒，full 吸满的头
const startFigureRecording = (target) =>
  target.evaluate((fullSeconds) => {
    const recording = { mismatches: [], seen: { shield: 0, tumble: 0, full: 0 } };
    window.figureRecording = recording;
    window.game.events.on('poststep', () => {
      if (!window.game.scene.isActive('play')) return;
      window.describeRound().players.forEach((player, index) => {
        const isFull = player.breathSeconds !== null && player.breathSeconds >= fullSeconds;
        const expect = (holds, words) => {
          if (!holds) recording.mismatches.push(`player ${index + 1}: ${words}`);
        };
        expect(player.shownGermCount === player.germs, `${player.shownGermCount} germ dots for ${player.germs} germs`);
        expect(player.showsShield === player.safeSecondsLeft > 0, `the shield shows ${player.showsShield} with ${player.safeSecondsLeft} s of protection`);
        expect((player.headTexture === 'head-full') === isFull, `${player.headTexture} with a breath of ${player.breathSeconds} s`);
        if (player.showsShield) recording.seen.shield += 1;
        if (player.tumbleSecondsLeft > 0) recording.seen.tumble += 1;
        if (isFull) recording.seen.full += 1;
      });
    });
  }, TUNING.breath.fullSeconds);

const readFigureRecording = (target) => target.evaluate(() => window.figureRecording);

function assertFigures({ mismatches, seen }, label) {
  assert.deepEqual(mismatches, [], `${label}: the figures show the state of the rules in every step`);
  for (const [name, steps] of Object.entries(seen)) assert.ok(steps > 0, `${label}: "${name}" is seen`);
}

// 从现在起记录一局里每一段新出现的 germ 的数字，用 readWordsRecording 取回记录。每一项是 { words, covered, isInside, isBelow }：
// covered 是文字出现的时候它的底板盖住它的玩家的 { hat, head, body } 各自的高度，world 像素；
// isInside 表示它从出现到消失都完整地在画面里；isBelow 表示它出现在图形的中间的下方
const startWordsRecording = (target) =>
  target.evaluate(() => {
    const recording = [];
    window.wordsRecording = recording;
    const records = new Map();
    window.game.events.on('poststep', () => {
      if (!window.game.scene.isActive('play')) return;
      const { width, height } = window.game.canvas;
      const figures = window.listFigureParts().map((parts) => {
        const boxes = Object.entries(parts).map(([name, part]) => [name, part.getBounds()]);
        const top = Math.min(...boxes.map(([, box]) => box.top));
        const bottom = Math.max(...boxes.map(([, box]) => box.bottom));
        return { boxes, top, bottom, centerX: parts.body.x };
      });
      for (const { object, kind } of window.describeEffects().effects) {
        if (!kind.endsWith('text')) continue;
        const { left, top, right, bottom, centerX, centerY } = object.getBounds();
        if (!records.has(object)) {
          // 文字从它的图形的上边缘或者下边缘开始，所以边缘离它最近的图形就是它的
          const distanceTo = (figure) =>
            Math.hypot(figure.centerX - centerX, Math.min(Math.abs(figure.top - bottom), Math.abs(figure.bottom - top)));
          const [owner] = figures.toSorted((one, other) => distanceTo(one) - distanceTo(other));
          const coveredHeight = (box) => Math.max(0, Math.min(bottom, box.bottom) - Math.max(top, box.top));
          const covered = Object.fromEntries(owner.boxes.map(([name, box]) => [name, coveredHeight(box)]));
          const record = { words: object.text, covered, isInside: true, isBelow: centerY > (owner.top + owner.bottom) / 2 };
          records.set(object, record);
          recording.push(record);
        }
        if (left < 0 || top < 0 || right > width || bottom > height) records.get(object).isInside = false;
      }
    });
  });

const readWordsRecording = (target) => target.evaluate(() => window.wordsRecording);

// 图形翻倒的那一刻，图形的边缘可以移动这么多 world 像素
const FIGURE_CHANGE_WORLD_PIXELS = 4;

function assertWordsBesideFigures(records, label) {
  assert.ok(records.length > 0, `${label}: words appear beside a player`);
  for (const { words, covered, isInside } of records) {
    for (const [part, height] of Object.entries(covered)) {
      assert.ok(height <= FIGURE_CHANGE_WORLD_PIXELS, `${label}: "${words}" leaves the ${part} of its player in view (${height.toFixed(1)} world px of it are covered)`);
    }
    assert.ok(isInside, `${label}: "${words}" stays inside the screen`);
  }
}

// 从现在起记录每一个飞行的 germ，用 readFlightRecording 取回记录：
//   givenCount  送出去的 germ 的数字（"-5"）的总和
//   flights     每个飞行的 germ 一项 { from, to }，是它在第一步与最后一步里离每个玩家的帽子有多远，world 像素，按玩家编号排列
const startFlightRecording = (target) =>
  target.evaluate(() => {
    const recording = { givenCount: 0, flights: [] };
    window.flightRecording = recording;
    const seenWords = new Set();
    const flightOf = new Map();
    window.game.events.on('poststep', () => {
      if (!window.game.scene.isActive('play')) return;
      for (const { object, kind } of window.describeEffects().effects) {
        if (kind !== 'gain text' || seenWords.has(object)) continue;
        seenWords.add(object);
        recording.givenCount -= Number(object.text);
      }
      const hats = window.listFigures().players;
      for (const germ of window.listFlyingGerms()) {
        const distances = hats.map(({ x, y }) => Math.hypot(germ.x - x, germ.y - y));
        if (!flightOf.has(germ)) {
          flightOf.set(germ, { from: distances });
          recording.flights.push(flightOf.get(germ));
        }
        flightOf.get(germ).to = distances;
      }
    });
  });

const readFlightRecording = (target) => target.evaluate(() => window.flightRecording);

// 逐帧记录每个玩家的位置，持续 milliseconds 毫秒，并且至少记录 SMALLEST_RECORDING 帧；
// 安装完成之后返回，用 finishMotionRecording 取回记录
const SMALLEST_RECORDING = 10;
const startMotionRecording = (target, milliseconds) =>
  target.evaluate(
    ([duration, smallestCount]) => {
      const frames = [];
      window.motionFrames = frames;
      window.motionRecording = new Promise((resolve) => {
        const stopAt = performance.now() + duration;
        const step = () => {
          frames.push(window.describeRound().players.map(({ x, y }) => ({ x, y })));
          if (performance.now() >= stopAt && frames.length >= smallestCount) resolve(frames);
          else requestAnimationFrame(step);
        };
        requestAnimationFrame(step);
      });
    },
    [milliseconds, SMALLEST_RECORDING],
  );

const finishMotionRecording = (target) => target.evaluate(() => window.motionRecording);

// 两个玩家在同一帧里各自朝自己的方向移动的帧数。directions[index] 是 { x, y }，分量为 -1、0 或 1
function countFramesMovingApart(frames, directions) {
  let count = 0;
  for (let index = 1; index < frames.length; index += 1) {
    const together = directions.every((direction, player) => {
      const dx = frames[index][player].x - frames[index - 1][player].x;
      const dy = frames[index][player].y - frames[index - 1][player].y;
      return dx * direction.x + dy * direction.y > 0;
    });
    if (together) count += 1;
  }
  return count;
}

// 两个玩家在记录到的帧间隔里至少有一半是同时朝各自的方向移动。用比例判断，结果与每秒的帧数无关
function movedTogetherMostly(count, frames) {
  return count >= 2 && count >= (frames.length - 1) / 2;
}

// 按住 keys 里的全部按键 milliseconds 毫秒，并且至少按到 SMALLEST_RECORDING 帧记录完成，返回这段时间的逐帧记录
async function holdKeysAndRecord(page, target, keys, milliseconds) {
  await startMotionRecording(target, milliseconds + 100);
  for (const key of keys) await page.keyboard.down(key);
  await page.waitForTimeout(milliseconds);
  await waitForGame(target, `${SMALLEST_RECORDING} frames are recorded`, (count) => window.motionFrames.length >= count, SMALLEST_RECORDING);
  for (const key of keys) await page.keyboard.up(key);
  return finishMotionRecording(target);
}

// 标题画面上 mode 按钮中心的 world 坐标
const readModeButtonCenter = (target, mode) =>
  target.evaluate((key) => {
    const center = window.game.scene.getScene('title').modeButtons[key].getCenter();
    return { x: center.x, y: center.y };
  }, mode);

const readTitleMode = (target) => target.evaluate(() => window.game.scene.getScene('title').mode);

// 结算画面上的全部文字
const readOverTexts = (target) =>
  target.evaluate(() =>
    window.game.scene.getScene('over').children.list.filter((object) => object.type === 'Text').map((object) => object.text),
  );

// 结算画面写出每个玩家的成绩，以及胜负：germ 少的玩家获胜，一样多时由最后一次打中决定，没有人打中过时是平局。
// result 是 readResult 的返回值，texts 是一种语言的全部文字。返回写出胜负的那一句
async function assertVerdict(page, { players, winner }, texts) {
  const names = PLAYER_NAME_KEYS.map((key) => texts[key]);
  const overTexts = await readOverTexts(page);
  for (const [index, player] of players.entries()) {
    assert.ok(overTexts.includes(fillText(texts.resultPlayer, { name: names[index], ...player })), `the result screen shows ${names[index]}`);
  }
  const [first, second] = players.map(({ germs }) => germs);
  if (first !== second) assert.equal(winner, first < second ? 0 : 1, 'the player with fewer germs wins');
  const verdict = winner === null ? texts.resultDraw : fillText(first === second ? texts.resultLastHit : texts.resultWinner, { name: names[winner] });
  assert.ok(overTexts.includes(verdict), `the result screen says "${verdict}"`);
  assert.ok(overTexts.includes(texts.modeDuo), 'the result screen shows the mode');
  return verdict;
}

// 两个玩家各自的动作键：按下一个玩家的键，只有这个玩家动作
async function assertOwnActKeys(page, target, label) {
  for (const [index, key] of DUO_ACT_KEYS.entries()) {
    await waitForActReady(target, 0);
    await waitForActReady(target, 1);
    const before = await readRound(target);
    await page.keyboard.press(key);
    await waitForActCount(target, before.players[index].actCount + 1, index);
    const after = await readRound(target);
    const other = 1 - index;
    assert.equal(after.players[other].actCount, before.players[other].actCount, `${label}: ${key} ${ACTS} only player ${index + 1}`);
  }
}

// 玩家 1 用自己的键走一小段路，玩家 2 不动：玩家 1 的教学换成下一项，玩家 2 的教学留在原处
async function assertOneLessonEnds(page, locale) {
  const label = 'the first walk of player 1';
  await page.keyboard.down(DUO_KEYS[0].right);
  await waitForFirstLesson(page, label);
  await page.keyboard.up(DUO_KEYS[0].right);
  const recording = await readLessonRecording(page);
  assertLessons(recording, label, locale, 'keys');
  const [before, after] = [recording[0], recording.at(-1)];
  assert.notEqual(after[0].text, before[0].text, `${label} ends the first lesson of player 1`);
  assert.deepEqual(after[1].learned, [], 'player 2 has learned nothing');
  assert.deepEqual(after[1], before[1], `${label} leaves the lesson of player 2 in place`);
  passed(`with real keys, ${label} turns "${before[0].text}" into "${after[0].text}", and player 2 still reads "${after[1].text}"`);
}

// 玩家 2 一步没走就按自己的动作键：他的教学从 walk 换到 hold，玩家 1 的教学留在原处
async function assertPressEndsWalkLesson(page, locale) {
  const label = `the first ${ACT} of player 2 before any walk`;
  const before = (await readLessonRecording(page)).at(-1);
  assert.deepEqual(before[1].learned, [], `${label}: player 2 starts from the first lesson`);
  await page.keyboard.press(DUO_ACT_KEYS[1]);
  await waitForGame(page, `${label}: player 2 learns walk`, () => window.describeRound().players[1].learned.includes('walk'));
  const recording = await readLessonRecording(page);
  assertLessons(recording, label, locale, 'keys');
  const after = recording.at(-1);
  assert.equal(after[1].text, expectedLesson(locale, 'keys', 2, 1, { learned: ['walk'] }), `${label} shows the lesson hold`);
  assert.deepEqual(after[0], before[0], `${label} leaves the lesson of player 1 in place`);
  passed(`with real keys, ${label} turns "${before[1].text}" into "${after[1].text}"`);
}

// 两个玩家在同一时刻动作。actTogether 让两个玩家同时动作一次；每一次之后两个玩家的动作次数都加一，
// 并且游戏继续产生新的帧、这一局的时钟继续走。page error 由 watch 接住
async function assertActsTogether(target, times, label, actTogether) {
  for (let time = 1; time <= times; time += 1) {
    await waitForActReady(target, 0);
    await waitForActReady(target, 1);
    const before = await readRound(target);
    await actTogether();
    for (const index of [0, 1]) await waitForActCount(target, before.players[index].actCount + 1, index);
    await waitForGame(
      target,
      `${label}, time ${time}: the round clock goes on`,
      (secondsBefore) => window.describeRound().secondsLeft < secondsBefore - 0.1,
      before.secondsLeft,
    );
    assert.equal(await sceneIsActive(target, 'play'), true, `${label}, time ${time}: the round goes on`);
  }
}

// 减少动态效果时，记录下来的每一帧都必须没有粒子、没有 tween、镜头不动，每个效果从出现到消失都停在原处
function assertStillEffects(frames, label, expectedKinds) {
  const firstSeen = new Map();
  for (const frame of frames) {
    assert.equal(frame.particleCount, 0, `${label}: no live particle`);
    assert.equal(frame.tweens, 0, `${label}: no running tween`);
    assert.equal(frame.moves, false, `${label}: the camera neither shakes nor flashes`);
    for (const effect of frame.effects) {
      if (!firstSeen.has(effect.id)) firstSeen.set(effect.id, effect);
      assert.deepEqual(effect, firstSeen.get(effect.id), `${label}: a ${effect.kind} stays exactly as it first appeared`);
    }
  }
  const seenKinds = new Set([...firstSeen.values()].map((effect) => effect.kind));
  for (const kind of expectedKinds) assert.ok(seenKinds.has(kind), `${label}: a ${kind} shows what happened`);
}

// 两个 bot 用真实的按键玩到结算画面，时间一步一步推进，同时在每一步之后观察 play scene。
// 返回观察到的步数、这段时间里打中对手的大喷嚏，以及出现过 germ 的数字、静止爆发图形、云、camera shake、camera flash、粒子、tween 的步数
async function watchBotsUntilResult(page) {
  await page.evaluate(() => {
    const scene = window.game.scene.getScene('play');
    const seen = {
      steps: 0,
      fullHits: 0,
      lossTextSteps: 0,
      stillBurstSteps: 0,
      cloudSteps: 0,
      shakeSteps: 0,
      flashSteps: 0,
      particleSteps: 0,
      tweenSteps: 0,
    };
    window.seenUntilResult = seen;
    window.game.events.on('poststep', () => {
      if (!window.game.scene.isActive('play')) return;
      const camera = scene.cameras.main;
      const { particleCount, effects } = window.describeEffects();
      seen.steps += 1;
      seen.fullHits = window.describeRound().players.reduce((sum, { fullHitCount }) => sum + fullHitCount, 0);
      if (camera.shakeEffect.isRunning) seen.shakeSteps += 1;
      if (camera.flashEffect.isRunning) seen.flashSteps += 1;
      if (particleCount > 0) seen.particleSteps += 1;
      if (scene.tweens.getTweens().length > 0) seen.tweenSteps += 1;
      if (effects.some(({ kind }) => kind === 'loss text')) seen.lossTextSteps += 1;
      if (effects.some(({ kind }) => kind === 'still burst')) seen.stillBurstSteps += 1;
      if (effects.some(({ kind }) => kind === 'cloud')) seen.cloudSteps += 1;
    });
  });
  const stepper = await takeOverTime(page);
  await playToEnd(page, stepper.step);
  await stepper.resume();
  return page.evaluate(() => window.seenUntilResult);
}

// 一个 scene 里运行中的 tween 数，以及每个对象的 alpha 与 texture
const readSceneMotion = (target, sceneKey) =>
  target.evaluate((key) => {
    const scene = window.game.scene.getScene(key);
    const objects = scene.children.list;
    return {
      tweens: scene.tweens.getTweens().length,
      alphas: objects.map((object) => object.alpha),
      textures: objects.map((object) => object.texture?.key ?? null),
    };
  }, sceneKey);

// 减少动态效果时，这个 scene 没有 tween，每个对象都完全不透明，并且过一段时间仍然如此
async function assertSceneStandsStill(page, sceneKey, label) {
  const motion = await readSceneMotion(page, sceneKey);
  await page.waitForTimeout(400);
  assert.equal(motion.tweens, 0, `${label}: no tween runs`);
  assert.ok(motion.alphas.every((alpha) => alpha === 1), `${label}: every object is fully visible`);
  assert.deepEqual(await readSceneMotion(page, sceneKey), motion, `${label}: the screen stands still`);
}

// 用 frame 包含游戏的宿主页面
const hostPage = (frameAttributes) => `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Host page</title>
</head>
<body>
<p>A page that shows the game in a frame.</p>
<iframe name="game" src="${baseUrl}?seed=7&lang=en" width="960" height="540" ${frameAttributes}></iframe>
<p>Text of the host page below the frame.</p>
</body>
</html>`;

const FRAME_VARIANTS = { plain: '', sandboxed: 'sandbox="allow-scripts allow-same-origin"' };

const readSelectedText = (target) => target.evaluate(() => window.getSelection().toString());

try {
  // ---------- 桌面：键盘 ----------
  const page = await browser.newPage({ viewport: { width: 1280, height: 720 } });
  await watch(page, 'desktop');
  const { audio: desktopAudio } = await watchAudio(page.context(), page);
  await page.goto(`${baseUrl}?seed=7&lang=en`);
  await waitForScene(page, 'title');
  passed('the build boots to the title scene');

  // 等到标题画面用新语言重新创建完成（语言控件显示出新语言的名字）再按下一次 L
  for (const locale of ['ja', 'zh-Hans', 'en']) {
    await page.keyboard.press('KeyL');
    await waitForGame(
      page,
      `the title screen shows ${locale}`,
      ([expectedLocale, expectedName]) =>
        document.documentElement.lang === expectedLocale &&
        window.game.scene.isActive('title') &&
        window.game.scene.getScene('title').languageText.text.includes(expectedName),
      [locale, LOCALE_NAMES[locale]],
    );
  }
  passed('L switches the language to ja, zh-Hans and back to en');

  // 按一次 M 之后立刻按下另一个键，三个键盘事件在两次 game step 之间到达。K 在游戏里没有绑定任何动作
  const keyPressTrials = 6;
  for (let trial = 0; trial < keyPressTrials; trial += 1) {
    const textureBefore = await readMuteTexture(page, 'title');
    await page.keyboard.press('KeyM');
    await page.keyboard.down('KeyK');
    const textureAfter = await readMuteTexture(page, 'title');
    await page.keyboard.up('KeyK');
    assert.notEqual(textureAfter, textureBefore, 'one press of M toggles the sound once when another key follows at once');
  }
  passed(`one press of M toggles the sound exactly once when another key follows at once (${keyPressTrials} presses)`);

  await waitForMuteTexture(page, 'title', 'sound-on');
  await page.keyboard.press('KeyM');
  await waitForMuteTexture(page, 'title', 'sound-off');
  passed('M on the title screen mutes, and the mute control shows sound off');

  const titleTweens = (await readSceneMotion(page, 'title')).tweens;
  assert.ok(titleTweens > 0, 'by default the start prompt on the title screen blinks');

  assert.equal(await readTitleMode(page), DEFAULT_MODE, `the first offered mode, ${DEFAULT_MODE}, is the default`);
  if (MODE_CHOICE_OFFERED) {
    for (const mode of [...OFFERED_MODES.slice(1), DEFAULT_MODE]) {
      await chooseModeByKey(page, mode);
      assert.equal(await readTitleMode(page), mode, `the key ${OFFERED_MODES.indexOf(mode) + 1} chooses ${mode}`);
    }
    passed(`${DEFAULT_MODE} is the default, and the keys 1 to ${OFFERED_MODES.length} choose ${OFFERED_MODES.join(', ')}`);
  }

  const playerCount = MODE_PLAYER_COUNTS[DEFAULT_MODE];
  await pressStartKeys(page);
  await waitForScene(page, 'play');
  await startLessonRecording(page);
  assert.equal((await readRound(page)).players.length, playerCount, `the round has ${playerCount} players`);
  passed(`${PLAYER_KEYS[DEFAULT_MODE].map((keys) => keys.act).join(' and ')} starts a round with ${DEFAULT_MODE}`);

  await waitForMuteTexture(page, 'play', 'sound-off');
  await page.keyboard.press('KeyM');
  await waitForMuteTexture(page, 'play', 'sound-on');
  passed('the round starts with the sound still off, and M during play turns it back on');

  const [playerBeforeMove] = (await readRound(page)).players;
  await page.keyboard.down(PLAYER_ONE_KEYS.right);
  await page.waitForTimeout(400);
  await waitForTravel(page, `holding ${PLAYER_ONE_KEYS.right}`, playerBeforeMove.x);
  await page.keyboard.up(PLAYER_ONE_KEYS.right);
  const [playerAfterMove] = (await readRound(page)).players;
  assert.ok(playerAfterMove.x > playerBeforeMove.x + SMALLEST_TRAVEL, `holding ${PLAYER_ONE_KEYS.right} moves player 1 right`);
  passed(`holding ${PLAYER_ONE_KEYS.right} moves player 1 right`);

  const { act } = PLAYER_ONE_KEYS;
  await waitForActReady(page);
  const [beforeBreath] = (await readRound(page)).players;
  await page.keyboard.down(act);
  await waitForBreath(page, TUNING.breath.fullSeconds * 0.6);
  const [halfBreath] = (await readRound(page)).players;
  assert.equal(halfBreath.actCount, beforeBreath.actCount, `${act} still held does not ${ACT}`);
  assert.ok(halfBreath.headScale > beforeBreath.headScale, 'the head grows while the player breathes in');
  assert.notEqual(halfBreath.headTexture, beforeBreath.headTexture, 'the head changes its colour while the player breathes in');
  await waitForBreath(page, TUNING.breath.fullSeconds);
  const [fullBreath] = (await readRound(page)).players;
  assert.ok(fullBreath.headScale > halfBreath.headScale, 'the head goes on growing until the breath is full');
  assert.equal(fullBreath.headTexture, 'head-full', 'a full breath has its own sign on the head');
  assert.equal(fullBreath.texture, PLAYER_TEXTURES[0].acting, 'a full breath has its own sign on the hat');
  await startEffectRecording(page, 'fullCount', 300);
  await page.keyboard.up(act);
  const livelyFrames = await finishEffectRecording(page);
  assert.ok(livelyFrames.some((frame) => frame.moves), `by default a full ${ACT} shakes the picture`);
  assert.ok(livelyFrames.some((frame) => frame.effects.some(({ kind }) => kind === 'cloud')), `a full ${ACT} shows its cloud`);
  assert.equal((await readRound(page)).players[0].breathSeconds, null, `the ${ACT} ends the breath`);
  passed(`by default the start prompt blinks; ${act} held swells the head until it shows the full sign, and ${act} let go ${ACTS} with a cloud and a shake`);

  const refusalFrames = await assertRefusedAct(page, act, 0, 'player 1');
  assert.ok(refusalFrames.some((frame) => frame.markScale > 1), `by default the mark of a refused ${ACT} moves`);
  passed(`a ${ACT} pressed during the cooldown is refused: player 1 shows the cooldown and a mark for ${refusalFrames.length} frames, and is itself again afterwards`);

  // 'refuse' 是两个音，所以每一次被拒绝的按下创建两个 OscillatorNode
  const actCountBefore = (await readRound(page)).players[0].actCount;
  const refusals = await pressAndCountOscillators(page, desktopAudio, act);
  const refusedPresses = refusals.presses - ((await readRound(page)).players[0].actCount - actCountBefore);
  assert.ok(refusedPresses >= refusals.presses / 2, `most presses in a row are refused (${refusedPresses} of ${refusals.presses})`);
  assert.ok(
    refusals.oscillators >= refusedPresses * 2,
    `each refused ${ACT} plays its two notes (${refusals.oscillators} oscillators for ${refusedPresses} refused presses)`,
  );
  passed(`${refusedPresses} refused ${ACTS} in a row each play their sound (${refusals.oscillators} oscillators)`);
  await waitForActReady(page);

  await page.keyboard.press('KeyP');
  await waitForScene(page, 'pause');
  const secondsLeftWhenPaused = (await readRound(page)).secondsLeft;
  // 暂停画面的静音控件覆盖在 play scene 的静音控件上面，两个控件显示同一个状态
  await page.keyboard.press('KeyM');
  await waitForMuteTexture(page, 'pause', 'sound-off');
  await waitForMuteTexture(page, 'play', 'sound-off');
  await page.keyboard.press('KeyM');
  await waitForMuteTexture(page, 'pause', 'sound-on');
  await waitForMuteTexture(page, 'play', 'sound-on');
  await page.waitForTimeout(300);
  assert.equal(await sceneIsActive(page, 'pause'), true, 'M keeps the round paused');
  const secondsLeftLater = (await readRound(page)).secondsLeft;
  assert.equal(secondsLeftLater, secondsLeftWhenPaused, 'the round clock stands still while paused');
  await page.keyboard.press('KeyP');
  await waitForScene(page, 'play');
  passed('P pauses and resumes the round, and M mutes and unmutes while the round is paused');

  // 用实际时间玩完的一局：每个玩家由一个 bot 操作
  await startResultRecording(page);
  const hold = createKeyHolder(page);
  const checkClock = followRoundClock(`a round with ${DEFAULT_MODE}`);
  const bots = createBots(7);
  while (!(await sceneIsActive(page, 'over'))) {
    const round = await readRound(page);
    checkClock(round);
    if (round) {
      const codes = PLAYER_KEYS[DEFAULT_MODE].flatMap((keys, index) => {
        const decision = bots[index](round, index);
        return [...directionKeys(keys, decision), ...(decision.act ? [keys.act] : [])];
      });
      await hold(new Set(codes));
    }
    await page.waitForTimeout(50);
  }
  await hold(new Set());
  const result = await readResult(page);
  assert.equal(result.mode, DEFAULT_MODE, 'the round was played in the default mode');
  const fullHits = result.players.map((player) => player.fullHits);
  assert.ok(fullHits[0] + fullHits[1] > 0, `a full ${ACT} hits with real keys during the round`);
  const verdict = await assertVerdict(page, result, resources.en.translation);
  passed(
    `a full round in real time reaches the result screen: ${result.players.map(({ germs }) => germs).join(' and ')} germs after ${fullHits.join(' and ')} full hits, "${verdict}" (${result.reason})`,
  );
  const lessonRecording = await readLessonRecording(page);
  assertLessons(lessonRecording, `a round with ${DEFAULT_MODE}`, 'en', 'keys');
  passed(`the lesson of player 1 reads ${describeLessons(lessonRecording, 0)}`);

  // 停留时间里按下动作键并一直按住：提示出现之后，这个键的重复事件不开始下一局
  await page.keyboard.down(act);
  await waitForAgainPrompt(page);
  await page.keyboard.down(act);
  await page.waitForTimeout(300);
  assert.equal(await sceneIsActive(page, 'over'), true, 'a key held through the hold does not start the next round');
  await page.keyboard.up(act);
  await waitForMuteTexture(page, 'over', 'sound-on');
  await page.keyboard.press('KeyM');
  await waitForMuteTexture(page, 'over', 'sound-off');
  await page.keyboard.press('KeyM');
  await waitForMuteTexture(page, 'over', 'sound-on');
  await page.waitForTimeout(300);
  assert.equal(await sceneIsActive(page, 'over'), true, 'M keeps the result screen');
  passed('M on the result screen mutes and unmutes, and the result screen stays');
  const resultRecording = await readResultRecording(page);
  const holdFrameCount = assertResultHold(resultRecording, 'by default', false);
  passed(
    `the result stays ${Math.round(resultRecording.holdMilliseconds)} ms of the game clock before the prompt shows, and three dots light up one after the other in its place (${holdFrameCount} frames observed)`,
  );

  await page.keyboard.press(act);
  await waitForScene(page, 'play');
  passed(`a ${act} key held through the hold of the result screen starts nothing, and a new press of ${act} starts the next round`);
  await page.close();

  // ---------- 桌面：没有用户手势的开始 ----------
  // gamepad 的按钮调用同一个 startRound()。这里在没有手势的页面里调用它，然后按下在游戏里没有动作的 K
  const quietContext = await browser.newContext({ viewport: { width: 1280, height: 720 } });
  const quietPage = await quietContext.newPage();
  await watch(quietPage, 'start without a gesture');
  const quiet = await watchAudio(quietContext, quietPage);
  await quietPage.goto(`${baseUrl}?seed=7&lang=en`);
  await waitUntil(() => quiet.evaluate("Boolean(window.game?.scene.isActive('title'))"), 'the title screen shows');
  await quiet.evaluate("void window.game.scene.getScene('title').startRound()");
  await waitUntil(() => quiet.evaluate("window.game.scene.isActive('play')"), 'a round starts without a gesture');
  assert.equal(await quiet.evaluate('navigator.userActivation.hasBeenActive'), false, 'the browser has counted no gesture');
  assert.equal(quiet.audio.state, 'suspended', 'without a gesture the browser keeps the sound suspended');
  const quietNodeCount = quiet.audio.nodeCount;
  await quietPage.keyboard.press('KeyK');
  await waitUntil(() => quiet.audio.state === 'running' && quiet.audio.nodeCount > quietNodeCount, 'the first key press starts the sound');
  assert.equal(await quiet.evaluate("window.game.scene.isActive('play')"), true, 'the round goes on when the sound joins');
  passed('a round starts without a gesture, and the first key press after that starts the sound');
  await quietContext.close();

  // ---------- 桌面：两个玩家，键盘（提供 duo 时） ----------
  if (DUO_OFFERED) {
    const duoPage = await browser.newPage({ viewport: { width: 1280, height: 720 } });
    await watch(duoPage, 'two players, keyboard');
    await duoPage.goto(`${baseUrl}?seed=7&lang=en`);
    await waitForScene(duoPage, 'title');
    await chooseModeByKey(duoPage, 'duo');
    assert.deepEqual((await readSeats(duoPage)).ready, [false, false], 'no player is ready before a press');

    // 玩家 1 按两次，标题画面不变；玩家 2 按下之后一局才开始
    const english = resources.en.translation;
    const seatsAfterPlayerOne = { ready: [true, false], texts: [english.seatReady, seatPressText('en', 1)] };
    for (let press = 1; press <= 2; press += 1) {
      await duoPage.keyboard.press(DUO_ACT_KEYS[0]);
      await duoPage.waitForTimeout(300);
      assert.equal(await sceneIsActive(duoPage, 'title'), true, `press ${press} of player 1 alone starts no round for two`);
      assert.deepEqual(await readSeats(duoPage), seatsAfterPlayerOne, 'the side of player 1 shows that player as ready');
    }
    await duoPage.keyboard.press(DUO_ACT_KEYS[1]);
    await waitForScene(duoPage, 'play');
    passed('with two players, one press alone starts no round and shows that player as ready, and the round begins when the other player presses too');

    await startLessonRecording(duoPage);
    const duoStart = await readRound(duoPage);
    assert.equal(duoStart.mode, 'duo');
    assert.equal(duoStart.players.length, 2, 'the round has two players');
    assert.ok(duoStart.players[0].x < WORLD.width / 2 && duoStart.players[1].x > WORLD.width / 2, 'player 1 starts left, player 2 right');

    const apartFrames = await holdKeysAndRecord(duoPage, duoPage, [DUO_KEYS[0].right, DUO_KEYS[1].left], 400);
    const apartCount = countFramesMovingApart(apartFrames, [{ x: 1, y: 0 }, { x: -1, y: 0 }]);
    const verticalFrames = await holdKeysAndRecord(duoPage, duoPage, [DUO_KEYS[0].up, DUO_KEYS[1].down], 400);
    const verticalCount = countFramesMovingApart(verticalFrames, [{ x: 0, y: -1 }, { x: 0, y: 1 }]);
    assert.ok(
      movedTogetherMostly(apartCount, apartFrames),
      `D and ArrowLeft held together move both players in the same frames (${apartCount} of ${apartFrames.length})`,
    );
    assert.ok(
      movedTogetherMostly(verticalCount, verticalFrames),
      `W and ArrowDown held together move both players in the same frames (${verticalCount} of ${verticalFrames.length})`,
    );
    passed(
      `with two players, D + ArrowLeft move player 1 right and player 2 left in ${apartCount} of ${apartFrames.length} frames, W + ArrowDown move them up and down in ${verticalCount} of ${verticalFrames.length} frames`,
    );

    await assertOwnActKeys(duoPage, duoPage, 'two players');
    passed(`with two players, ${DUO_ACT_KEYS[0]} ${ACTS} only player 1 and ${DUO_ACT_KEYS[1]} only player 2`);

    await assertRefusedAct(duoPage, DUO_ACT_KEYS[1], 1, 'player 2');
    passed(`with two players, a ${ACT} of player 2 during the cooldown shows the cooldown and the mark on player 2`);

    // 两个 bot 同时用键盘玩，时间由检查推进，每 3 步决定一次操作
    const duoHold = createKeyHolder(duoPage);
    const duoBots = createBots(7);
    const pressBothActKeys = async () => {
      for (const key of DUO_ACT_KEYS) await duoPage.keyboard.press(key);
    };
    await startResultRecording(duoPage);
    const { step, resume } = await takeOverTime(duoPage);
    for (let round = await readRound(duoPage); round !== null; round = await readRound(duoPage)) {
      // 最后一秒里两个玩家不停地按动作键，结算画面出现之后继续按
      const isLastSecond = round.secondsLeft < 1;
      const decisions = duoBots.map((bot, index) => bot(round, index));
      await duoHold(
        new Set(
          decisions.flatMap((decision, index) => [
            ...directionKeys(DUO_KEYS[index], decision),
            ...(decision.act && !isLastSecond ? [DUO_ACT_KEYS[index]] : []),
          ]),
        ),
      );
      if (isLastSecond) await pressBothActKeys();
      await step(3);
    }
    assert.equal(await sceneIsActive(duoPage, 'over'), true, 'the round for two reaches the result screen');
    await pressBothActKeys();
    await duoHold(new Set());
    await resume();
    const duoResult = await readResult(duoPage);
    const duoVerdict = await assertVerdict(duoPage, duoResult, english);
    passed(`with two players, the result screen gives ${duoResult.players.map(({ germs }) => germs).join(' and ')} germs and "${duoVerdict}" (${duoResult.reason})`);

    const duoLessons = await readLessonRecording(duoPage);
    assertLessons(duoLessons, 'two players', 'en', 'keys');
    assert.ok(
      duoLessons.some(([first, second]) => first.learned.length !== second.learned.length),
      'one player learns a lesson before the other',
    );
    passed(
      `with two players, every change of a lesson follows that player's own action, on that player's side: player 1 reads ${describeLessons(duoLessons, 0)}; player 2 reads ${describeLessons(duoLessons, 1)}`,
    );

    // 两个玩家继续不停地按动作键，直到下一局开始
    const pressUntilNextRound = async () => {
      while ((await readResultRecording(duoPage)).nextRoundAt === null) {
        await pressBothActKeys();
        await duoPage.waitForTimeout(50);
      }
    };
    await Promise.all([
      waitForGame(duoPage, 'a new press starts the next round after the hold', () => window.resultRecording.nextRoundAt !== null),
      pressUntilNextRound(),
    ]);
    const recording = await readResultRecording(duoPage);
    assertResultHold(recording, 'two players', false);
    const { shownAt, promptAt, nextRoundAt, pressTimes } = recording;
    const pressesInHold = pressTimes.filter((pressedAt) => pressedAt > shownAt && pressedAt < promptAt);
    const pressesAfterPrompt = pressTimes.filter((pressedAt) => pressedAt >= promptAt && pressedAt <= nextRoundAt);
    assert.ok(pressesInHold.length > 0, `both players pressed their ${ACT} keys during the hold`);
    assert.ok(pressesAfterPrompt.length > 0, 'the next round starts by a press that began after the hold');
    passed(
      `while both players keep pressing their ${ACT} keys, the result stays ${Math.round(nextRoundAt - shownAt)} ms: ${pressesInHold.length} presses during the hold start nothing, and a new press after the prompt starts the next round`,
    );
    await duoPage.close();

    // 两个玩家在同一时刻动作：真实的按键，以及同一个 game step 里的两次 performAct()（Phaser 在 game step 里发送 gamepad 的 down 事件）
    const togetherPage = await browser.newPage({ viewport: { width: 1280, height: 720 } });
    await watch(togetherPage, `two players ${ACT} together`);
    await togetherPage.goto(`${baseUrl}?seed=7&lang=en`);
    await waitForScene(togetherPage, 'title');
    await chooseModeByKey(togetherPage, 'duo');

    // 玩家 2 先按下，换一次语言，他仍然是准备好的样子；玩家 1 按下之后一局开始
    await togetherPage.keyboard.press(DUO_ACT_KEYS[1]);
    await waitForGame(togetherPage, 'player 2 is ready', () => window.game.scene.getScene('title').seats[1].ready);
    await togetherPage.keyboard.press('KeyL');
    const japanese = resources.ja.translation;
    const expectedSeats = { ready: [false, true], texts: [seatPressText('ja', 0), japanese.seatReady] };
    await waitForGame(
      togetherPage,
      'the title screen shows in the next language',
      (text) => window.game.scene.isActive('title') && window.game.scene.getScene('title').seatButtons[1].text === text,
      japanese.seatReady,
    );
    assert.deepEqual(await readSeats(togetherPage), expectedSeats, 'a player who is ready stays ready when the language changes');
    await togetherPage.keyboard.press(DUO_ACT_KEYS[0]);
    await waitForScene(togetherPage, 'play');
    passed('with two players, player 2 can press first, stays ready through a change of language, and the press of player 1 starts the round');

    await startLessonRecording(togetherPage);
    await assertOneLessonEnds(togetherPage, 'ja');
    await assertPressEndsWalkLesson(togetherPage, 'ja');
    const keyTimes = 8;
    await assertActsTogether(togetherPage, keyTimes, `${DUO_ACT_KEYS.join(' and ')} together`, () =>
      Promise.all(DUO_ACT_KEYS.map((key) => togetherPage.keyboard.press(key))),
    );
    const stepTimes = 3;
    await assertActsTogether(togetherPage, stepTimes, `two ${ACTS} in one game step`, () =>
      togetherPage.evaluate(() => {
        window.game.events.once('step', () => {
          window.performAct(0);
          window.performAct(1);
        });
      }),
    );
    passed(
      `both players ${ACT} at the same moment ${keyTimes} times by ${DUO_ACT_KEYS.join(' and ')} and ${stepTimes} times inside one game step, and the round goes on each time`,
    );

    // 结算画面的提示出现之后，玩家 1 按下，下一局开始；玩家 2 紧接着按下，这次按下属于新的一局。
    // 时间由检查推进，所以玩家 2 的按下一定在 OPENING_SECONDS 以内
    if (OPENING_SECONDS > 0) {
      const stepper = await takeOverTime(togetherPage);
      const { step } = stepper;
      const readPlayers = async (name) => (await readRound(togetherPage)).players.map((player) => player[name]);
      await stepToResult(stepper);
      await step(Math.ceil((TUNING.input.resultHoldSeconds + 0.1) * 60));
      await togetherPage.keyboard.press(DUO_ACT_KEYS[0]);
      await stepper.waitForScene('play');
      await togetherPage.keyboard.press(DUO_ACT_KEYS[1]);
      await step();
      assert.deepEqual(await readPlayers('actCount'), [0, 0], `the second press after a result is no ${ACT}`);
      assert.deepEqual((await readPlayers('refusal')).map(({ shows }) => shows), [false, true], 'the player who pressed second sees the mark');
      assert.deepEqual(await readPlayers('texture'), PLAYER_TEXTURES.map(({ cooling }) => cooling), `both players show that they cannot ${ACT} yet`);
      await stepUntilAllCanAct(stepper);
      const openedAfter = (await readRound(togetherPage)).elapsedSeconds;
      assert.deepEqual(await readPlayers('texture'), PLAYER_TEXTURES.map(({ usual }) => usual), 'both players look as usual once the opening is over');
      // 按下与放开在同一步之前到达：一步吸气，下一步打喷嚏
      for (const key of DUO_ACT_KEYS) await togetherPage.keyboard.press(key);
      await step(2);
      assert.deepEqual(await readPlayers('actCount'), [1, 1], `the next press of each player is a ${ACT}`);
      passed(
        `after a result the press of player 1 starts the next round, and a press of player 2 right after it is no ${ACT} and shows the mark; ${openedAfter.toFixed(2)} s into the round both players ${ACT}`,
      );
    }
    await togetherPage.close();
  }

  // ---------- 桌面：游戏嵌入别的页面的 frame，键盘与鼠标 ----------
  for (const [variant, frameAttributes] of Object.entries(FRAME_VARIANTS)) {
    const host = await browser.newPage({ viewport: { width: 1280, height: 720 } });
    await watch(host, `${variant} frame`);
    await host.setContent(hostPage(frameAttributes));
    const frame = host.frame({ name: 'game' });
    await waitForScene(frame, 'title');
    const frameHasFocus = () => frame.evaluate(() => document.hasFocus());
    // 加载时调用 window.focus() 的游戏，在 plain frame 里会在点击之前就得到焦点，在 sandboxed frame 里会产生 console error
    assert.equal(await frameHasFocus(), false, `${variant} frame: the game takes no focus before the player acts`);

    const canvasBox = await frame.locator('canvas').boundingBox();
    for (const point of startPoints()) {
      const { x, y } = toPagePoint(canvasBox, point.x, point.y);
      await host.mouse.click(x, y);
    }
    await waitForScene(frame, 'play');
    assert.equal(await frameHasFocus(), true, `${variant} frame: the first click gives the frame keyboard focus`);

    const [beforeKey] = (await readRound(frame)).players;
    await host.keyboard.down(PLAYER_ONE_KEYS.right);
    await host.waitForTimeout(400);
    await waitForTravel(frame, `${variant} frame, holding ${PLAYER_ONE_KEYS.right}`, beforeKey.x);
    await host.keyboard.up(PLAYER_ONE_KEYS.right);
    const [afterKey] = (await readRound(frame)).players;
    const keyTravel = Math.round(afterKey.x - beforeKey.x);
    assert.ok(keyTravel > SMALLEST_TRAVEL, `${variant} frame: holding ${PLAYER_ONE_KEYS.right} moves player 1 right (moved ${keyTravel})`);
    await waitForActReady(frame);
    await host.keyboard.press(PLAYER_ONE_KEYS.act);
    await waitForActCount(frame, afterKey.actCount + 1);
    passed(
      `in a ${variant} frame the first click gives the game keyboard focus: ${PLAYER_ONE_KEYS.right} moves player 1 ${keyTravel} world px and ${PLAYER_ONE_KEYS.act} ${ACTS}`,
    );

    // 鼠标：按住是转向，拖动不选中任何文字，快速点击是动作。指针的位置选择在玩家 1 的区域里，朝区域中心的一侧
    await waitForActReady(frame);
    const [beforeSteer] = (await readRound(frame)).players;
    const { x: steerX, side: steerSide } = pointerBeside(beforeSteer.x, 300);
    const steerPoint = toPagePoint(canvasBox, steerX, beforeSteer.y);
    await host.mouse.move(steerPoint.x, steerPoint.y);
    await host.mouse.down();
    await host.waitForTimeout(600);
    await waitForTravel(frame, `${variant} frame, a held mouse button`, beforeSteer.x, steerSide);
    const [afterSteer] = (await readRound(frame)).players;
    const steerTravel = Math.round((afterSteer.x - beforeSteer.x) * steerSide);
    assert.ok(steerTravel > SMALLEST_TRAVEL, `${variant} frame: a held mouse button steers the player toward the pointer (moved ${steerTravel})`);
    const dragEnd = toPagePoint(canvasBox, pointerBeside(steerX, 80).x, beforeSteer.y + 60);
    await host.mouse.move(dragEnd.x, dragEnd.y, { steps: 8 });
    assert.equal(await readSelectedText(frame), '', `${variant} frame: a drag selects no text in the game`);
    assert.equal(await readSelectedText(host), '', `${variant} frame: a drag selects no text in the host page`);
    await host.mouse.up();
    await host.waitForTimeout(100);
    const [afterRelease] = (await readRound(frame)).players;
    assert.equal(afterRelease.actCount, beforeSteer.actCount, `${variant} frame: a held mouse button does not ${ACT}`);

    const clickPoint = toPagePoint(canvasBox, pointerBeside(afterRelease.x, 200).x, afterRelease.y);
    await host.mouse.click(clickPoint.x, clickPoint.y);
    await waitForActCount(frame, afterRelease.actCount + 1);
    passed(`in a ${variant} frame a held mouse button steers (${steerTravel} world px), a drag selects no text and a quick click ${ACTS}`);
    await host.close();
  }

  // ---------- 桌面：两个玩家，游戏嵌入别的页面的 frame（提供 duo 时） ----------
  for (const [variant, frameAttributes] of DUO_OFFERED ? Object.entries(FRAME_VARIANTS) : []) {
    const host = await browser.newPage({ viewport: { width: 1280, height: 720 } });
    await watch(host, `${variant} frame, two players`);
    await host.setContent(hostPage(frameAttributes));
    const frame = host.frame({ name: 'game' });
    await waitForScene(frame, 'title');
    assert.equal(await frame.evaluate(() => document.hasFocus()), false, `${variant} frame: no focus before the player acts`);

    // 有选择时，第一次点击的位置在 "2 players" 按钮上：它选择两个玩家，同时让 frame 得到键盘焦点，然后两个玩家用按键开始。
    // 只提供 duo 时，第一次点击的位置在玩家 1 那一侧，然后玩家 2 用按键开始
    const canvasBox = await frame.locator('canvas').boundingBox();
    const firstClick = MODE_CHOICE_OFFERED ? await readModeButtonCenter(frame, 'duo') : startPoints('duo')[0];
    const clickPoint = toPagePoint(canvasBox, firstClick.x, firstClick.y);
    await host.mouse.click(clickPoint.x, clickPoint.y);
    assert.equal(await frame.evaluate(() => document.hasFocus()), true, `${variant} frame: the first click gives the frame keyboard focus`);
    if (MODE_CHOICE_OFFERED) {
      assert.equal(await readTitleMode(frame), 'duo', `${variant} frame: a click on the button chooses two players`);
    }
    await pressStartKeys(host, 'duo');
    await waitForScene(frame, 'play');

    const frames = await holdKeysAndRecord(host, frame, [DUO_KEYS[0].right, DUO_KEYS[1].left], 400);
    const together = countFramesMovingApart(frames, [{ x: 1, y: 0 }, { x: -1, y: 0 }]);
    const travel = frames.at(-1).map((point, index) => Math.round(Math.abs(point.x - frames[0][index].x)));
    assert.ok(
      movedTogetherMostly(together, frames),
      `${variant} frame: D and ArrowLeft move both players in the same frames (${together} of ${frames.length})`,
    );
    await assertOwnActKeys(host, frame, `${variant} frame`);
    passed(
      `in a ${variant} frame with two players the first click gives keyboard focus: D moves player 1 ${travel[0]} and ArrowLeft player 2 ${travel[1]} world px, together in ${together} frames, and ${DUO_ACT_KEYS.join(' and ')} ${ACT} each player`,
    );

    // 玩家 1 吸气的时候，一次在宿主页面文字上的点击拿走 frame 的焦点；回到游戏的点击在玩家 2 那一侧
    const [, secondStart] = startPoints('duo');
    const secondSide = toPagePoint(canvasBox, secondStart.x, secondStart.y);
    const { act } = DUO_KEYS[0];
    await waitForActReady(frame);
    const [beforeBlur] = (await readRound(frame)).players;
    await host.keyboard.down(act);
    await waitForBreath(frame, 0.3);
    await host.getByText('Text of the host page below the frame.').click();
    assert.equal(await frame.evaluate(() => document.hasFocus()), false, `${variant} frame: a click on the host page takes the focus`);
    await waitForGame(frame, 'the lost focus ends the breath', () => window.describeRound().players[0].breathSeconds === null);
    await host.mouse.click(secondSide.x, secondSide.y);
    assert.equal(await frame.evaluate(() => document.hasFocus()), true, `${variant} frame: a click gives the focus back`);
    await host.keyboard.down(act);
    await host.waitForTimeout(300);
    const [held] = (await readRound(frame)).players;
    assert.equal(held.breathSeconds, null, `${variant} frame: ${act} still held starts no new breath`);
    await host.keyboard.up(act);
    await host.waitForTimeout(100);
    const [afterBlur] = (await readRound(frame)).players;
    assert.equal(afterBlur.actCount, beforeBlur.actCount, `${variant} frame: a lost focus during a breath sends no ${ACT}`);
    await waitForActReady(frame);
    await host.keyboard.press(act);
    await waitForActCount(frame, beforeBlur.actCount + 1);
    passed(`in a ${variant} frame a lost focus with ${act} held sends no ${ACT}; the held key starts nothing after the focus is back, and a new press ${ACTS}`);
    await host.close();
  }

  // ---------- 触屏：游戏嵌入别的页面的 frame ----------
  const tablet = await browser.newContext({ viewport: { width: 1024, height: 768 }, hasTouch: true, isMobile: true });
  for (const [variant, frameAttributes] of Object.entries(FRAME_VARIANTS)) {
    const host = await tablet.newPage();
    await watch(host, `${variant} frame, touch`);
    await host.setContent(hostPage(frameAttributes));
    const frame = host.frame({ name: 'game' });
    await waitForScene(frame, 'title');
    const touch = await createTouch(tablet, host, frame);
    for (const { x, y } of startPoints()) await touch.tap(x, y);
    await waitForScene(frame, 'play');

    // 键盘焦点在这里只测量并报告：README 的 Still open 记录了触摸 tap 之后 frame 的键盘焦点状态
    const hasFocusAfterTap = await frame.evaluate(() => document.hasFocus());
    const [beforeKey] = (await readRound(frame)).players;
    await host.keyboard.down(PLAYER_ONE_KEYS.right);
    await host.waitForTimeout(400);
    await host.keyboard.up(PLAYER_ONE_KEYS.right);
    const [afterKey] = (await readRound(frame)).players;
    const keyTravel = Math.round(afterKey.x - beforeKey.x);

    const finger = pointerBeside(afterKey.x, 300);
    await touch.fingers('touchStart', [{ x: finger.x, y: afterKey.y, id: 1 }]);
    await host.waitForTimeout(600);
    await waitForTravel(frame, `${variant} frame, a held finger`, afterKey.x, finger.side);
    const [afterFinger] = (await readRound(frame)).players;
    await touch.fingers('touchEnd', []);
    const fingerTravel = Math.round((afterFinger.x - afterKey.x) * finger.side);
    assert.ok(fingerTravel > SMALLEST_TRAVEL, `${variant} frame: a held finger steers player 1 toward it (moved ${fingerTravel})`);
    passed(
      `in a ${variant} frame on a touch screen a tap starts the round and a held finger steers (${fingerTravel} world px); measured after the tap: keyboard focus ${hasFocusAfterTap}, ${PLAYER_ONE_KEYS.right} moves player 1 ${keyTravel} world px`,
    );
    await host.close();
  }
  await tablet.close();

  // 两个玩家都不动的一局，与横屏版面的检查同时进行
  const playDrawRound = async () => {
    const drawPage = await browser.newPage({ viewport: { width: 1280, height: 720 } });
    await watch(drawPage, 'a round without input');
    await drawPage.goto(`${baseUrl}?seed=7&lang=en`);
    await waitForScene(drawPage, 'title');
    await pressStartKeys(drawPage);
    await waitForScene(drawPage, 'play');
    await stepToRoundEnd(drawPage, 'a round without input');
    const result = await readResult(drawPage);
    const texts = await readOverTexts(drawPage);
    await drawPage.close();
    return { result, texts };
  };

  // ---------- 桌面：玩家要求减少动态效果 ----------
  const calmContext = await browser.newContext({ viewport: { width: 1280, height: 720 }, reducedMotion: 'reduce' });
  const calmPage = await calmContext.newPage();
  await watch(calmPage, 'reduced motion');
  await calmPage.goto(`${baseUrl}?seed=7&lang=en`);
  await waitForScene(calmPage, 'title');
  await assertSceneStandsStill(calmPage, 'title', 'reduced motion, title screen');

  await pressStartKeys(calmPage);
  await waitForScene(calmPage, 'play');
  await waitForActReady(calmPage);
  await calmPage.keyboard.down(PLAYER_ONE_KEYS.act);
  await waitForBreath(calmPage, TUNING.breath.fullSeconds);
  const [calmFull] = (await readRound(calmPage)).players;
  assert.equal(calmFull.headTexture, 'head-full', 'reduced motion: a full breath shows the full head');
  await startEffectRecording(calmPage, 'fullCount', 450);
  await calmPage.keyboard.up(PLAYER_ONE_KEYS.act);
  const actFrames = await finishEffectRecording(calmPage);
  assertStillEffects(actFrames, `reduced motion, full ${ACT}`, ['cloud']);
  passed(`with reduced motion the title screen stands still, and a full ${ACT} shows a still cloud with no particle and no tween (${actFrames.length} frames observed)`);

  const calmRefusalFrames = await assertRefusedAct(calmPage, PLAYER_ONE_KEYS.act, 0, 'reduced motion, player 1');
  assert.ok(
    calmRefusalFrames.every((frame) => frame.markScale === 1 && frame.tweens === 0),
    `reduced motion: the mark of a refused ${ACT} keeps its size and runs no tween`,
  );
  passed(`with reduced motion a refused ${ACT} shows a still mark on the player (${calmRefusalFrames.length} frames observed)`);

  // 两个 bot 玩到这一局结束：打中对手的时候画面不摇晃、不闪光，结算画面同样静止
  await startResultRecording(calmPage);
  const calmRound = await watchBotsUntilResult(calmPage);
  assert.ok(calmRound.fullHits > 0, `reduced motion: a full ${ACT} hits while the round is watched`);
  assert.ok(calmRound.lossTextSteps > 0, 'reduced motion: a player who gets germs sees their number');
  assert.ok(calmRound.stillBurstSteps > 0, 'reduced motion: a hit shows a still burst');
  assert.ok(calmRound.cloudSteps > 0, `reduced motion: a ${ACT} shows its cloud`);
  for (const effect of ['shakeSteps', 'flashSteps', 'particleSteps', 'tweenSteps']) {
    assert.equal(calmRound[effect], 0, `reduced motion: ${effect} over ${calmRound.steps} steps`);
  }
  await waitForAgainPrompt(calmPage);
  const calmHoldFrameCount = assertResultHold(await readResultRecording(calmPage), 'reduced motion', true);
  await assertSceneStandsStill(calmPage, 'over', 'reduced motion, result screen with the prompt');
  passed(`with reduced motion the three dots of the result screen stand still until the prompt takes their place (${calmHoldFrameCount} frames observed)`);
  passed(
    `with reduced motion ${calmRound.fullHits} hits show the number of germs, a still burst and a cloud, with no camera shake, flash, particle or tween (${calmRound.steps} steps observed), and the result screen stands still`,
  );
  await calmContext.close();

  // ---------- 手机横屏与 1280×800：每个画面的版面，三种语言与每个提供的 mode 各用一个页面，同时进行 ----------
  const phone = await browser.newContext({ viewport: { width: 844, height: 390 }, hasTouch: true, isMobile: true });
  const desktopTouch = await browser.newContext({ viewport: { width: 1280, height: 800 }, hasTouch: true });
  const layoutRuns = [
    ...LOCALES.flatMap((locale) => OFFERED_MODES.map((mode) => [phone, '844x390', locale, mode])),
    ...OFFERED_MODES.map((mode) => [desktopTouch, '1280x800', 'en', mode]),
  ];
  const [draw, ...sizeSummaries] = await Promise.all([playDrawRound(), ...layoutRuns.map((run) => checkLayout(...run))]);
  for (const summary of sizeSummaries) passed(summary);
  await desktopTouch.close();

  // 两个玩家都不动：两人的 germ 一样多，没有人打中过，结算画面写出平局
  const [firstGerms, secondGerms] = draw.result.players.map(({ germs }) => germs);
  assert.ok(firstGerms > TUNING.germs.start, 'the germs of a player who does nothing grow');
  assert.equal(firstGerms, secondGerms, 'both players end with the same germs');
  assert.equal(draw.result.winner, null, 'a draw has no winner');
  assert.ok(draw.texts.includes(resources.en.translation.resultDraw), 'the result screen names the draw');
  passed(`when nobody plays, both players end with ${firstGerms} germs and the result screen names a draw (${draw.result.reason})`);

  // ---------- 手机横屏：触摸 ----------
  const touchPage = await phone.newPage();
  await watch(touchPage, 'touch');
  const { audio: touchAudio } = await watchAudio(phone, touchPage);
  await touchPage.goto(`${baseUrl}?seed=7&lang=en`);
  await waitForScene(touchPage, 'title');
  const { fingers, tap } = await createTouch(phone, touchPage);

  const titleMute = await readControlCenter(touchPage, 'title', 'muteControl');
  assert.equal(touchAudio.state, 'suspended', 'the sound waits for the first tap');
  await tap(titleMute.x, titleMute.y);
  await waitForMuteTexture(touchPage, 'title', 'sound-off');
  await waitUntil(() => touchAudio.state === 'running', 'the first tap, on the mute control, starts the audio context');
  const startedByMuteTap = await touchPage.evaluate(() => window.game.scene.getScene('title').starting);
  assert.equal(startedByMuteTap, false, 'a tap on the mute control does not start the round');

  for (const { x, y } of startPoints()) await tap(x, y);
  await waitForScene(touchPage, 'play');
  passed(`${DEFAULT_IS_SOLO ? 'a tap starts' : 'a tap on each side starts'} a round`);

  // 每个玩家的动作键都有作用之后才点按静音控件、按住手指，这样它们误触发的动作会留在 actCount 里。
  // 两个玩家时静音控件在玩家 2 的那一半，所以比较的是全部玩家
  const readActCounts = async () => (await readRound(touchPage)).players.map((player) => player.actCount);
  await waitForMuteTexture(touchPage, 'play', 'sound-off');
  for (const index of (await readActCounts()).keys()) await waitForActReady(touchPage, index);
  const actCountsBeforeMute = await readActCounts();
  const playMute = await readControlCenter(touchPage, 'play', 'muteControl');
  await tap(playMute.x, playMute.y);
  await waitForMuteTexture(touchPage, 'play', 'sound-on');
  assert.deepEqual(await readActCounts(), actCountsBeforeMute, `a tap on the mute control does not ${ACT}`);
  passed('a tap on the mute control turns the sound off on the title screen and back on during play');

  const [beforeSteer] = (await readRound(touchPage)).players;
  const steerPlace = pointerBeside(beforeSteer.x, 400);
  const steerFinger = { x: steerPlace.x, y: beforeSteer.y, id: 1 };
  await fingers('touchStart', [steerFinger]);
  await touchPage.waitForTimeout(600);
  await waitForTravel(touchPage, 'a held finger', beforeSteer.x, steerPlace.side);
  const [afterSteer] = (await readRound(touchPage)).players;
  assert.ok((afterSteer.x - beforeSteer.x) * steerPlace.side > SMALLEST_TRAVEL, 'a held finger steers player 1 toward it');
  assert.deepEqual(await readActCounts(), actCountsBeforeMute, `a held finger does not ${ACT}`);
  passed(`a held finger steers without a ${ACT}`);

  await waitForActReady(touchPage);
  // 第二根手指按住时吸气，抬起时打喷嚏；第一根手指一直按着
  const sneezeFinger = { x: 200, y: 500, id: 2 };
  await fingers('touchStart', [steerFinger, sneezeFinger]);
  await waitForBreath(touchPage, TUNING.breath.fullSeconds);
  const [fullByFinger] = (await readRound(touchPage)).players;
  assert.equal(fullByFinger.headTexture, 'head-full', 'a second finger held for a full breath shows the full head');
  assert.equal(fullByFinger.actCount, afterSteer.actCount, `a second finger still held does not ${ACT}`);
  await fingers('touchEnd', [sneezeFinger]);
  await waitForActCount(touchPage, afterSteer.actCount + 1);
  assert.equal((await readRound(touchPage)).players[0].fullCount, afterSteer.fullCount + 1, `the ${ACT} of a full breath is a full one`);
  await fingers('touchEnd', []);
  passed(`a second finger held breathes in until the head is full, and ${ACTS} when it lifts, while the first one stays on the screen`);

  await waitForActReady(touchPage);
  const [beforeTap] = (await readRound(touchPage)).players;
  assert.equal(beforeTap.actCount, afterSteer.actCount + 1, `a second finger ${ACTS} once`);
  // tap 的位置在玩家 1 的区域里，朝区域中心的一侧
  await tap(pointerBeside(beforeTap.x, 200).x, beforeTap.y);
  await waitForActCount(touchPage, beforeTap.actCount + 1);
  passed(`a quick tap ${ACTS}`);

  const pauseControl = await readControlCenter(touchPage, 'play', 'pauseControl');
  await tap(pauseControl.x, pauseControl.y);
  await waitForScene(touchPage, 'pause');
  const pauseMute = await readControlCenter(touchPage, 'pause', 'muteControl');
  await tap(pauseMute.x, pauseMute.y);
  await waitForMuteTexture(touchPage, 'pause', 'sound-off');
  await waitForMuteTexture(touchPage, 'play', 'sound-off');
  await touchPage.waitForTimeout(300);
  assert.equal(await sceneIsActive(touchPage, 'pause'), true, 'a tap on the mute control keeps the round paused');
  await tap(WORLD.width / 2, WORLD.height / 2);
  await waitForScene(touchPage, 'play');
  passed('the pause control pauses, a tap on the mute control mutes while the round stays paused, and a tap elsewhere resumes');

  await pauseWithHeldFinger(touchPage, { fingers }, steerFinger);
  await checkLiftKeepsPause(touchPage, { fingers }, steerFinger);
  await tap(WORLD.width / 2, WORLD.height / 2);
  await waitForScene(touchPage, 'play');
  passed('a finger held into the pause leaves the round paused when it lifts, and the next tap resumes');

  // 不再操作，推进到这一局结束
  await stepToRoundEnd(touchPage, 'touch');
  // 停留时间里按下的手指，在提示出现之后才抬起
  await fingers('touchStart', [{ x: WORLD.width / 2, y: WORLD.height / 2, id: 1 }]);
  await waitForAgainPrompt(touchPage);
  await fingers('touchEnd', []);
  await touchPage.waitForTimeout(300);
  assert.equal(await sceneIsActive(touchPage, 'over'), true, 'a finger held through the hold does not start the next round');
  const resultMute = await readControlCenter(touchPage, 'over', 'muteControl');
  await tap(resultMute.x, resultMute.y);
  await waitForMuteTexture(touchPage, 'over', 'sound-on');
  await touchPage.waitForTimeout(300);
  assert.equal(await sceneIsActive(touchPage, 'over'), true, 'a tap on the mute control keeps the result screen');
  await tap(WORLD.width / 2, WORLD.height / 2);
  await waitForScene(touchPage, 'play');
  passed('on the result screen a finger held through the hold starts nothing, a tap on the mute control unmutes, and a tap elsewhere starts the next round');

  // ---------- 手机横屏：两个玩家，触摸（提供 duo 时；按钮的检查只在有选择时进行） ----------
  if (DUO_OFFERED) {
    const duoTouchPage = await phone.newPage();
    await watch(duoTouchPage, 'two players, touch');
    await duoTouchPage.goto(`${baseUrl}?seed=7&lang=en`);
    await waitForScene(duoTouchPage, 'title');
    const duoTouch = await createTouch(phone, duoTouchPage);
    if (MODE_CHOICE_OFFERED) {
      const duoButtonCenter = await readModeButtonCenter(duoTouchPage, 'duo');
      for (const mode of [...OFFERED_MODES.filter((offered) => offered !== 'duo'), 'duo']) {
        const button = mode === 'duo' ? duoButtonCenter : await readModeButtonCenter(duoTouchPage, mode);
        await duoTouch.tap(button.x, button.y);
        assert.equal(await readTitleMode(duoTouchPage), mode, `a tap on the button chooses ${mode}`);
        assert.equal(await sceneIsActive(duoTouchPage, 'title'), true, 'a tap on a mode button does not start the round');
      }
    }
    // 玩家 2 先点按自己那一侧：标题画面留着，直到玩家 1 也点按
    const [leftStart, rightStart] = startPoints('duo');
    await duoTouch.tap(rightStart.x, rightStart.y);
    await duoTouchPage.waitForTimeout(300);
    assert.equal(await sceneIsActive(duoTouchPage, 'title'), true, 'a tap of player 2 alone starts no round for two');
    assert.deepEqual((await readSeats(duoTouchPage)).ready, [false, true], 'a tap on the right half belongs to player 2');
    await duoTouch.tap(leftStart.x, leftStart.y);
    await waitForScene(duoTouchPage, 'play');
    assert.equal((await readRound(duoTouchPage)).players.length, 2, 'the round started by tap has two players');
    passed(
      `${MODE_CHOICE_OFFERED ? 'a tap on a mode button chooses that mode without starting, ' : ''}a tap on one half alone starts no round for two, and a tap on each half starts it`,
    );

    // 动作键有作用之后，两根手指同时按下：左半边的一根在玩家 1 的左边，右半边的一根在玩家 2 的右边
    for (const index of [0, 1]) await waitForActReady(duoTouchPage, index);
    const beforeTwoFingers = (await readRound(duoTouchPage)).players;
    const leftFinger = { x: 80, y: beforeTwoFingers[0].y, id: 1 };
    const rightFinger = { x: WORLD.width - 80, y: beforeTwoFingers[1].y, id: 2 };
    await duoTouch.fingers('touchStart', [leftFinger, rightFinger]);
    await duoTouchPage.waitForTimeout(600);
    await waitForTravel(duoTouchPage, 'a finger held in the left half', beforeTwoFingers[0].x, -1, 0);
    await waitForTravel(duoTouchPage, 'a finger held in the right half', beforeTwoFingers[1].x, 1, 1);
    const afterTwoFingers = (await readRound(duoTouchPage)).players;
    const leftTravel = Math.round(beforeTwoFingers[0].x - afterTwoFingers[0].x);
    const rightTravel = Math.round(afterTwoFingers[1].x - beforeTwoFingers[1].x);
    assert.ok(leftTravel > SMALLEST_TRAVEL, `a finger held in the left half steers player 1 toward it (moved ${leftTravel})`);
    assert.ok(rightTravel > SMALLEST_TRAVEL, `a finger held in the right half steers player 2 toward it (moved ${rightTravel})`);
    assert.deepEqual(afterTwoFingers.map((player) => player.actCount), [0, 0], `held fingers do not ${ACT}`);
    passed(`two fingers held at once steer both players: player 1 ${leftTravel} world px left, player 2 ${rightTravel} world px right`);

    // 两根手指还按着，右半边再按下一根手指：只有玩家 2 吸气；抬起这根手指，只有玩家 2 打喷嚏
    for (const index of [0, 1]) await waitForActReady(duoTouchPage, index);
    const sneezeFinger = { x: WORLD.width * 0.75, y: WORLD.height * 0.8, id: 3 };
    await duoTouch.fingers('touchStart', [leftFinger, rightFinger, sneezeFinger]);
    await waitForBreath(duoTouchPage, 0.5, 1);
    const [withoutBreath, withBreath] = (await readRound(duoTouchPage)).players;
    assert.equal(withoutBreath.breathSeconds, null, 'a second finger in the right half gives player 1 no breath');
    assert.equal(withBreath.actCount, 0, `a finger still held does not ${ACT}`);
    await duoTouch.fingers('touchEnd', [sneezeFinger]);
    await waitForActCount(duoTouchPage, 1, 1);
    await duoTouch.fingers('touchEnd', []);
    const afterThirdFinger = (await readRound(duoTouchPage)).players;
    assert.equal(afterThirdFinger[0].actCount, 0, `a second finger in the right half does not ${ACT} player 1`);

    // 左半边一次快速 tap：只有玩家 1 动作
    await duoTouch.tap(WORLD.width * 0.25, WORLD.height * 0.8);
    await waitForActCount(duoTouchPage, 1, 0);
    const afterLeftTap = (await readRound(duoTouchPage)).players;
    assert.equal(afterLeftTap[1].actCount, 1, `a tap in the left half does not ${ACT} player 2`);
    passed(`a second finger in the right half ${ACTS} only player 2, and a quick tap in the left half only player 1`);

    // 玩家 1 的手指按着的时候这一局暂停，他在暂停画面上抬起手指。继续之后，按住右半边的手指只为玩家 2 转向，
    // 先向左，再向右：如果它也为玩家 1 转向，玩家 1 会向右移动
    for (const { pause, fingerX, side } of [
      { pause: pauseWithHeldFinger, fingerX: WORLD.width * 0.55, side: -1 },
      { pause: pauseBeforeHeldFinger, fingerX: WORLD.width - 80, side: 1 },
    ]) {
      await pause(duoTouchPage, duoTouch, leftFinger);
      await checkLiftKeepsPause(duoTouchPage, duoTouch, leftFinger);
      await duoTouch.tap(leftStart.x, leftStart.y);
      await waitForScene(duoTouchPage, 'play');
      const beforeRightFinger = (await readRound(duoTouchPage)).players;
      await duoTouch.fingers('touchStart', [{ x: fingerX, y: beforeRightFinger[1].y, id: 1 }]);
      await duoTouchPage.waitForTimeout(600);
      await waitForTravel(duoTouchPage, 'after the pause, a finger held in the right half', beforeRightFinger[1].x, side, 1);
      const afterRightFinger = (await readRound(duoTouchPage)).players;
      await duoTouch.fingers('touchEnd', []);
      const strayTravel = Math.round(afterRightFinger[0].x - beforeRightFinger[0].x);
      assert.ok(strayTravel < SMALLEST_TRAVEL, `${pause.name}: after the pause, a finger in the right half leaves player 1 alone (moved ${strayTravel} toward it)`);
    }
    passed('after a pause with a held finger, or with a finger pressed in the frame of the pause, a finger in the right half steers player 2 alone');
    await duoTouchPage.close();
  }

  // ---------- 手机竖屏：canvas 完整显示；文字与触摸目标的尺寸只测量并报告 ----------
  await touchPage.setViewportSize({ width: 390, height: 844 });
  await waitForGame(touchPage, 'the canvas follows the portrait viewport', () => document.querySelector('canvas').getBoundingClientRect().width <= window.innerWidth);
  const portrait = await measureLayout(touchPage, 'play');
  assert.ok(
    portrait.canvas.width <= 390 && portrait.canvas.width > 300 && portrait.canvas.height <= 844,
    'the canvas fits a portrait phone',
  );
  passed(
    `the canvas fits a portrait phone: at 390x844 it is ${Math.round(portrait.canvas.width)}x${Math.round(portrait.canvas.height)} CSS px, ${describeSizes([portrait])}`,
  );

  // ---------- 手机竖屏：横过来的提示，三种语言 ----------
  const readTurnHint = (target) =>
    target.evaluate(() => {
      const hint = document.getElementById('turn-hint');
      const box = hint.getBoundingClientRect();
      return {
        visible: !hint.hidden && box.width > 0 && box.height > 0,
        text: hint.textContent,
        fontCssPixels: parseFloat(getComputedStyle(hint).fontSize),
      };
    });
  const turnSummaries = [];
  for (const locale of LOCALES) {
    const turnPage = await phone.newPage();
    await watch(turnPage, `turn hint ${locale}`);
    await turnPage.goto(`${baseUrl}?seed=7&lang=${locale}`);
    await waitForScene(turnPage, 'title');
    assert.equal((await readTurnHint(turnPage)).visible, false, `${locale}: no turn hint at 844x390`);
    const turnTouch = await createTouch(phone, turnPage);
    for (const { x, y } of startPoints()) await turnTouch.tap(x, y);
    await waitForScene(turnPage, 'play');

    await turnPage.setViewportSize({ width: 390, height: 844 });
    await waitForScene(turnPage, 'pause');
    const portraitHint = await readTurnHint(turnPage);
    assert.equal(portraitHint.visible, true, `${locale}: the turn hint shows at 390x844`);
    assert.equal(portraitHint.text, resources[locale].translation.turnHint, `${locale}: the turn hint is in the page language`);
    assert.ok(portraitHint.fontCssPixels >= SMALLEST_TEXT_CSS_PIXELS, `${locale}: the turn hint is ${portraitHint.fontCssPixels} CSS px`);
    const secondsWhenTurned = (await readRound(turnPage)).secondsLeft;
    await turnPage.waitForTimeout(400);
    const secondsLater = (await readRound(turnPage)).secondsLeft;
    assert.equal(secondsLater, secondsWhenTurned, `${locale}: the round clock stands still while the device is upright`);

    await turnPage.setViewportSize({ width: 844, height: 390 });
    await waitForScene(turnPage, 'play');
    assert.equal(await sceneIsActive(turnPage, 'pause'), false, `${locale}: the pause screen is gone after the turn`);
    assert.equal((await readTurnHint(turnPage)).visible, false, `${locale}: the turn hint is gone at 844x390`);
    await waitForGame(
      turnPage,
      `${locale}: the round continues after the turn`,
      (seconds) => window.describeRound().secondsLeft < seconds,
      secondsLater,
    );
    turnSummaries.push(`${locale} ${portraitHint.fontCssPixels} CSS px`);
    await turnPage.close();
  }
  passed(
    `on a touch phone held upright (390x844) the turn hint shows as page text (${turnSummaries.join(', ')}) and the round pauses; at 844x390 the hint is gone and the round continues`,
  );

  // ---------- 桌面：由检查推进的一局，玩家 1 吸满了气的时候暂停 ----------
  if (DUO_OFFERED) {
    const breathPage = await browser.newPage({ viewport: { width: 1280, height: 720 } });
    await watch(breathPage, 'a pause during a breath');
    const stepper = await openStepped(breathPage, `${baseUrl}?seed=7&lang=en`);
    const { step, stepUntil, waitForScene: stepToScene } = stepper;
    await startRound(breathPage, stepper, 'duo');
    const [{ right, act }] = DUO_KEYS;
    const readPlayers = async () => (await readRound(breathPage)).players;
    const germLead = ([first, second]) => first.germs - second.germs;
    const stepToFullBreath = () =>
      stepUntil('player 1 is full', 3, (seconds) => window.describeRound().players[0].breathSeconds >= seconds, TUNING.breath.fullSeconds);

    // 玩家 1 走到玩家 2 的面前，放开动作键的喷嚏一定能打中
    await breathPage.keyboard.down(right);
    await stepUntil('player 1 stands before player 2', 3, () => {
      const [first, second] = window.describeRound().players;
      return second.x - first.x < 120;
    });
    await breathPage.keyboard.up(right);
    await stepUntilAllCanAct(stepper);

    await breathPage.keyboard.down(act);
    await stepToFullBreath();
    await breathPage.keyboard.press('KeyP');
    await stepToScene('pause');
    await breathPage.keyboard.press('KeyP');
    await stepToScene('play');
    // 再次发送同一个 down：按住不放的键产生的重复事件
    await breathPage.keyboard.down(act);
    await step(30);
    const resumed = await readPlayers();
    assert.equal(resumed[0].breathSeconds, null, `the pause ends the breath, and ${act} still held starts no new one`);
    await breathPage.keyboard.up(act);
    await step(5);
    const afterPause = await readPlayers();
    assert.deepEqual(afterPause.map(({ actCount }) => actCount), [0, 0], `a pause with ${act} held sends no ${ACT}`);
    assert.equal(germLead(afterPause), 0, 'a pause with a full breath hands over no germ');

    await startFlightRecording(breathPage);
    await breathPage.keyboard.down(act);
    await stepToFullBreath();
    await breathPage.keyboard.up(act);
    await step(2);
    const afterSneeze = await readPlayers();
    assert.equal(afterSneeze[0].fullHitCount, 1, `a new press of ${act} after the pause starts a breath that hits`);
    assert.equal(germLead(afterSneeze), -2 * TUNING.germs.full, 'the hit hands over the germs of a full sneeze');
    passed(`with ${act} held and a full breath, P and P again send no ${ACT} and hand over no germ; the held key starts nothing, and a new press works`);

    // tween 跟随实际时间，所以 germ 飞行的时候由游戏自己的循环推进
    await stepper.resume();
    await waitForGame(breathPage, 'the germs have arrived', () => window.listFlyingGerms().length === 0);
    await takeOverTime(breathPage);
    const { flights } = await readFlightRecording(breathPage);
    assert.equal(flights.length, TUNING.germs.full, 'one flying germ for each germ that a full hit moves');
    for (const { from, to } of flights) {
      assert.ok(from[0] < from[1], `a germ starts at the player who sneezed (${from.map(Math.round).join(' and ')} world px from the hats)`);
      assert.ok(to[1] < to[0], `a germ arrives at the player who was hit (${to.map(Math.round).join(' and ')} world px from the hats)`);
    }
    passed(`a full hit sends ${flights.length} germs flying from the body of player 1 to player 2`);

    // gamepad 的动作按钮：按住吸气，放开打喷嚏；暂停之后一直按着的按钮要重新按下
    await stepUntilAllCanAct(stepper);
    await breathPage.evaluate(() => window.pressAct(1));
    await stepUntil('player 2 is full', 3, (seconds) => window.describeRound().players[1].breathSeconds >= seconds, TUNING.breath.fullSeconds);
    assert.equal((await readPlayers())[1].actCount, 0, `a held button does not ${ACT}`);
    await breathPage.evaluate(() => window.releaseAct(1));
    await step(2);
    const [, afterRelease] = await readPlayers();
    assert.deepEqual([afterRelease.actCount, afterRelease.fullCount], [1, 1], `the release of the button is a full ${ACT}`);
    await stepUntilAllCanAct(stepper);
    await breathPage.evaluate(() => window.pressAct(1));
    await step(30);
    await breathPage.keyboard.press('KeyP');
    await stepToScene('pause');
    await breathPage.keyboard.press('KeyP');
    await stepToScene('play');
    await step(10);
    assert.equal((await readPlayers())[1].breathSeconds, null, 'a pause ends the breath of a held button');
    await breathPage.evaluate(() => window.releaseAct(1));
    await step(2);
    assert.equal((await readPlayers())[1].actCount, 1, `the button let go after the pause does not ${ACT}`);
    passed(`the functions behind the gamepad button hold a breath until it is full and ${ACT} on release, and a pause ends the breath without a ${ACT}`);
    await breathPage.close();
  }

  // ---------- 桌面：由检查推进的一局，两个玩家在上面的墙边吸满气。粒子散开，germ 的数字不盖住头与身体 ----------
  if (DUO_OFFERED) {
    const wallPage = await browser.newPage({ viewport: { width: 1280, height: 720 } });
    await watch(wallPage, 'full breaths at the top wall');
    const stepper = await openStepped(wallPage, `${baseUrl}?seed=7&lang=en`);
    const { step, stepUntil } = stepper;
    await startRound(wallPage, stepper, 'duo');
    await startWordsRecording(wallPage);
    const [first, second] = DUO_KEYS;
    const readParticleCount = () => wallPage.evaluate(() => window.describeEffects().particleCount);
    const stepUntilNoParticle = () => stepUntil('the last particle is gone', 1, () => window.describeEffects().particleCount === 0);

    // 两个玩家走到上面的墙，玩家 1 同时走到玩家 2 的旁边，最后面朝着他
    for (const code of [first.up, first.right, second.up]) await wallPage.keyboard.down(code);
    await stepUntil('both players stand at the top wall', 3, (top) => window.describeRound().players.every(({ y }) => y === top), TUNING.field.top);
    for (const code of [first.up, second.up]) await wallPage.keyboard.up(code);
    await stepUntil('player 1 stands beside player 2', 3, () => {
      const [one, other] = window.describeRound().players;
      return other.x - one.x < 120;
    });
    await wallPage.keyboard.up(first.right);

    for (const { act } of DUO_KEYS) await wallPage.keyboard.down(act);
    await step(5);
    await stepUntilNoParticle();
    await stepUntil('both players are full', 3, (seconds) => window.describeRound().players.every(({ breathSeconds }) => breathSeconds >= seconds), TUNING.breath.fullSeconds);
    const fullParticleCount = await readParticleCount();
    assert.ok(fullParticleCount > 0, 'by default a full breath sends out particles');

    // 两个人都忍着的时候，每个人多长出一个 germ；粒子消失之后玩家 1 打中玩家 2
    await stepUntil('a germ grows', 1.5, () => window.wordsRecording.length > 0);
    const heads = (await readRound(wallPage)).players.map(({ headTexture }) => headTexture);
    assert.deepEqual(heads, ['head-full', 'head-full'], 'the germs grow while both players hold a full breath');
    await stepUntilNoParticle();
    await wallPage.keyboard.up(first.act);
    await step(2);
    assert.equal((await readRound(wallPage)).players[0].fullHitCount, 1, `the full ${ACT} at the wall hits`);
    const hitParticleCount = await readParticleCount();
    assert.ok(hitParticleCount > 0, 'by default a hit sends out particles');
    await wallPage.keyboard.up(second.act);
    passed(`by default a full breath sends out particles (${fullParticleCount} for two players), and a hit as well (${hitParticleCount})`);

    const wallWords = await readWordsRecording(wallPage);
    assert.deepEqual(
      wallWords.map(({ words }) => words).toSorted(),
      ['+1', '+1', `+${TUNING.germs.full}`, `-${TUNING.germs.full}`].toSorted(),
      'the growth and the hit show their numbers',
    );
    assertWordsBesideFigures(wallWords, 'at the top wall');
    assert.ok(wallWords.every(({ isBelow }) => isBelow), 'at the top wall the numbers stand below the figures');
    passed(`at the top wall ${wallWords.map(({ words }) => words).join(', ')} leave the hat, the full head and the body of their player in view`);
    await wallPage.close();
  }

  // ---------- 桌面：由检查推进的一局，每一步都画出来与只计算不画，结果相同。germ 的数字出现在玩家的图形旁边 ----------
  const steppedResults = [];
  const steppedWords = [];
  const flownCounts = [];
  for (const stepsPerDrawing of [1, Infinity]) {
    const steppedPage = await browser.newPage({ viewport: { width: 1280, height: 720 } });
    await watch(steppedPage, `one step in ${stepsPerDrawing} drawn`);
    const stepper = await openStepped(steppedPage, `${baseUrl}?seed=1&lang=en`, stepsPerDrawing);
    await startRound(steppedPage, stepper);
    await startWordsRecording(steppedPage);
    await startFigureRecording(steppedPage);
    await startFlightRecording(steppedPage);
    await playToEnd(steppedPage, stepper.step);
    const { givenCount, flights } = await readFlightRecording(steppedPage);
    assert.ok(givenCount > 0, 'germs change their owner during the round');
    assert.equal(flights.length, givenCount, 'as many germs fly as change their owner');
    flownCounts.push(flights.length);
    steppedResults.push(await readResult(steppedPage));
    steppedWords.push(...(await readWordsRecording(steppedPage)));
    assertFigures(await readFigureRecording(steppedPage), `one step in ${stepsPerDrawing} drawn`);
    await steppedPage.close();
  }
  const [drawnResult, computedResult] = steppedResults;
  assert.deepEqual(computedResult, drawnResult, 'a round in stepped time ends the same with every step drawn and with none drawn');
  passed(
    `seed 1 with ${CHECKED_MODE} ends the same with every step drawn and with none drawn: ${drawnResult.players.map((player) => player.germs).join(' and ')} germs (${drawnResult.reason})`,
  );
  passed('in every step of two rounds the germ dots, the ring of protection and the full head show the state of the rules');
  passed(`in two stepped rounds one germ flies for each germ that changes its owner (${flownCounts.join(' and ')})`);
  assertWordsBesideFigures(steppedWords, 'two stepped rounds');
  const belowCount = steppedWords.filter(({ isBelow }) => isBelow).length;
  passed(`in two stepped rounds ${steppedWords.length} gains and losses appear beside the figure of their player and stay inside the screen, ${belowCount} of them below it`);

  console.log('\nbrowser checks passed: no page errors, console errors or failed requests along the way');
} finally {
  await browser.close();
  await server.close();
}
