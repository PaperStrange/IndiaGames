// 用真实的键盘、鼠标与触摸事件驱动 build 出来的游戏（先运行 npm run build）。
// 通过说明：build 能运行，一局能够完成，三种语言与触屏操作可用，frame 里的第一次鼠标点击带来键盘焦点，
// 静音、减少动态效果、横屏手机上的文字与触摸目标尺寸都符合要求。它证明不了游戏好玩。
// 第一个页面里的一局用实际时间玩完。其他只需要等到结束的一局，以及结果取决于两次操作之间经过多少游戏时间的检查，
// 由检查一步一步推进（page.mjs 的 takeOverTime），所以它们在慢的机器上得到同样的结果。
// 这个游戏自己的名称都在 game.mjs 里。
import assert from 'node:assert/strict';
import { fileURLToPath } from 'node:url';
import { chromium } from 'playwright';
import { preview } from 'vite';
import { LESSONS } from '../src/lessons.js';
import { LOCALE_NAMES, LOCALES, resources } from '../src/locales.js';
import { MODE_PLAYER_COUNTS, OFFERED_MODES } from '../src/modes.js';
import { ROUND_PHASES } from '../src/rules.js';
import { STEPS_PER_SECOND } from '../src/steps.js';
import { TUNING } from '../src/tuning.js';
import {
  ACT,
  ACT_COOLDOWN_SECONDS,
  ACT_KEY_NAMES,
  ACTS,
  COLLECTING_BOT,
  describeTally,
  GOAL,
  goalCount,
  goalsOf,
  LONGEST_ROUND_SECONDS,
  LOSING_BOT,
  OPENING_SECONDS,
  PLAYER_KEYS,
  PLAYER_TEXTURES,
  readResult,
  readRound,
} from './game.mjs';
import { FLOORS, PHONE_VIEWPORT } from './look-measures.mjs';
import { checkOnPages, openStepped, takeOverTime, watch, watchAudio } from './page.mjs';
import {
  assertBuildIsCurrent,
  CHECKED_MODE,
  createKeyHolder,
  directionKeys,
  fillText,
  lessonWords,
  playToEnd,
  startRound,
  stepToResult,
  stepUntilAllCanAct,
  stepUntilCanAct,
} from './play.mjs';

assertBuildIsCurrent('dist');
const root = fileURLToPath(new URL('..', import.meta.url));
const server = await preview({ root, preview: { host: '127.0.0.1', port: 8201 } });
const baseUrl = server.resolvedUrls.local[0];
const browser = await chromium.launch();

const WORLD = TUNING.view;
// 触摸目标在 PHONE_VIEWPORT 这样的横屏手机上的尺寸下限；文字的下限是 FLOORS.textCssPixels
const SMALLEST_TARGET_CSS_PIXELS = 44;
// 游戏对一次输入的回答需要几帧，与机器的快慢无关。处理器很忙的时候一帧可以长达几秒，
// 所以等待的限度按游戏的帧计算。600 帧是每秒 60 帧时的十秒
const FRAME_LIMIT = 600;
// 页面没有载入，声音没有开始，游戏不再产生帧，或者一局的时钟不再走的时候，等待在这么多毫秒之后结束
const STALL_MILLISECONDS = 120000;
const RESULT_HOLD_MILLISECONDS = TUNING.input.resultHoldSeconds * 1000;
const passed = (label) => console.log(`ok   ${label}`);

// 检查跟随 src/modes.js 的 OFFERED_MODES：选择 mode 的检查只在提供两个以上 mode 时运行，
// 只为某个 mode 写的检查只在这个 mode 被提供时运行。其他检查都在 MAIN_MODE 里进行，它是提供的第一个 mode，操作的对象是玩家 1
const MAIN_MODE = OFFERED_MODES[0];
const MODE_CHOICE_OFFERED = OFFERED_MODES.length > 1;
const MAIN_IS_SOLO = MODE_PLAYER_COUNTS[MAIN_MODE] === 1;
// 标题画面的触摸目标：每个 mode 按钮（只在有选择时出现），语言、文字尺寸、全屏与静音的控件
const TITLE_TARGET_COUNT = (MODE_CHOICE_OFFERED ? OFFERED_MODES.length : 0) + 4;
// 玩家 1 的 pointer 区域：一个玩家时是整个 world，两个玩家时是左半边
const PLAYER_ONE_AREA = { left: 0, right: MAIN_IS_SOLO ? WORLD.width : WORLD.width / 2 };
const POINTER_EDGE_MARGIN = 20;
// 右上角暂停与静音控件的 hit area 合在一起的左边缘与下边缘，留出几个 world 像素的余量（见 src/controls.js 的 CONTROL_POSITIONS）
const CORNER_CONTROLS_LEFT_X = 1080;
const CORNER_CONTROLS_BOTTOM_Y = 100;
const DUO_OFFERED = OFFERED_MODES.includes('duo');
// MAIN_MODE 里玩家 1 的按键，以及两个玩家时每个玩家的按键与动作键
const PLAYER_ONE_KEYS = PLAYER_KEYS[MAIN_MODE][0];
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

// 在标题画面选中 mode 之后开始一局：每个玩家各按一次自己的动作键
async function pressStartKeys(page, mode) {
  for (const { act } of PLAYER_KEYS[mode]) await page.keyboard.press(act);
}

// 选中 mode 之后，用点按或点击开始一局的位置，world 坐标：每个玩家在自己那一侧各一个，这个高度上没有别的控件
const startPoints = (mode) => {
  const count = MODE_PLAYER_COUNTS[mode];
  return Array.from({ length: count }, (unused, index) => ({ x: (WORLD.width * (index + 0.5)) / count, y: WORLD.height * 0.7 }));
};

// 只用点按或点击开始 MAIN_MODE 的一局的全部位置：有选择的时候先是这个 mode 的按钮
const readMainStartPoints = async (target) => [
  ...(MODE_CHOICE_OFFERED ? [await readModeButtonCenter(target, MAIN_MODE)] : []),
  ...startPoints(MAIN_MODE),
];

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

// 结算画面是否显示着开始下一局的提示，在页面里执行
const showsAgainPrompt = (texts) =>
  window.game.scene.isActive('over') &&
  window.game.scene.getScene('over').children.list.some((object) => object.type === 'Text' && object.visible && texts.includes(object.text));

// 等到结算画面显示出开始下一局的提示
const waitForAgainPrompt = (target) => waitForGame(target, 'the prompt for the next round shows', showsAgainPrompt, AGAIN_TEXTS);

// 一步一步前进，直到结算画面显示出开始下一局的提示
const stepUntilAgainPrompt = ({ stepUntil }) =>
  stepUntil('the prompt for the next round shows', Math.ceil(TUNING.input.resultHoldSeconds + 0.1), showsAgainPrompt, AGAIN_TEXTS);

// 游戏自己的循环在结算画面出现的那一帧停下，停留时间从这时起由检查推进
const sleepWhenResultShows = (target) =>
  target.evaluate(() => {
    const { game } = window;
    const sleepAtResult = () => {
      if (!game.scene.isActive('over')) return;
      game.events.off('poststep', sleepAtResult);
      game.loop.sleep();
    };
    game.events.on('poststep', sleepAtResult);
  });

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

// 上一次动作已经结束，动作键现在有作用：一局刚刚开始的那段时间与冷却时间都已经过去
const waitForActReady = (target, playerIndex = 0) =>
  waitForGame(
    target,
    `player ${playerIndex + 1} can ${ACT} again`,
    (index) => {
      const player = window.describeRound().players[index];
      return !player.isActing && player.canAct;
    },
    playerIndex,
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

const nearest = (origin, objects) =>
  objects
    .map((object) => ({ ...object, distance: Math.hypot(object.x - origin.x, object.y - origin.y) }))
    .sort((first, second) => first.distance - second.distance)[0];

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

// 玩家 index 此刻应该看到的教学：他还没有做到的第一项；全部做到或者出局之后没有文字，返回 null
function expectedLesson(locale, input, playerCount, index, { isIn, learned }) {
  const lesson = LESSONS.find(({ id }) => !learned.includes(id));
  return isIn && lesson !== undefined ? lessonWords(lesson, locale, input, playerCount, index) : null;
}

// 从现在起逐帧观察教学，直到这一局结束。window.lessonRecording 里每一项是一次变化之后的样子：
// 每个玩家的 { isIn, lives, gainCount, learned, text, left, right }，text 为 null 表示没有显示
const startLessonRecording = (target) =>
  target.evaluate(() => {
    const scene = window.game.scene.getScene('play');
    const recording = [];
    window.lessonRecording = recording;
    let last = '';
    const record = () => {
      if (!window.game.scene.isActive('play')) return;
      const players = window.describeRound().players.map(({ isIn, lives, gainCount, learned, lesson }) => ({ isIn, lives, gainCount, learned, ...lesson }));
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
      const { learned, lives } = player;
      assert.equal(player.text, expected, `${label}: the lesson of player ${index + 1} who has learned "${learned.join(', ')}" and has ${lives} lives`);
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

// 时间由检查推进的时候，玩家 playerIndex 连续按十次自己的动作键 key，每一次按下之后游戏前进一步。
// 每一次按下返回一项：isAct 表示它增加了动作次数，oscillators 是游戏因此创建的 OscillatorNode 数量，音乐的不在里面。
// pressAndCountOscillators 来自这个页面的 watchAudio
async function pressInARow(page, pressAndCountOscillators, key, playerIndex) {
  const presses = [];
  for (let press = 0; press < 10; press += 1) {
    const actCountBefore = await readActCount(page, playerIndex);
    const oscillators = await pressAndCountOscillators(key);
    presses.push({ isAct: (await readActCount(page, playerIndex)) > actCountBefore, oscillators });
  }
  return presses;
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
      text.fontCssPixels >= FLOORS.textCssPixels,
      `${label}: "${text.name}" is ${text.fontCssPixels.toFixed(1)} CSS px, below ${FLOORS.textCssPixels}`,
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
// 每个画面都测量并检查，返回汇总出来的一句话。这样的页面有许多个同时打开，
// 所以时间从标题画面开始就由检查推进，每个页面只画出少数几步
async function checkLayout(context, sizeLabel, locale, mode) {
  const sizePage = await context.newPage();
  await watch(sizePage, `sizes ${sizeLabel} ${locale} ${mode}`);
  await sizePage.goto(`${baseUrl}?seed=7&lang=${locale}`);
  await waitForScene(sizePage, 'title');
  const stepper = await takeOverTime(sizePage);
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
  // 标题画面的触摸目标见 TITLE_TARGET_COUNT，play scene 的是暂停控件与静音控件，暂停画面的是静音控件与回到标题的控件。
  // 结算画面一开始只有静音控件，停留时间过去之后也有回到标题的控件
  await measure('title', 'title', TITLE_TARGET_COUNT);
  for (const { x, y } of startPoints(mode)) await touch.tap(x, y);
  await stepper.waitForScene('play');
  await startLessonRecording(sizePage);
  await measure('play', 'play', 2);

  // 用手指带玩家 1 得到一个 GOAL，他的教学换成下一项之后再测量一次
  await scoreByFinger(sizePage, stepper, touch);
  await measure('play', `play after the first ${GOAL}`, 2);

  const pauseCenter = await readControlCenter(sizePage, 'play', 'pauseControl');
  await touch.tap(pauseCenter.x, pauseCenter.y);
  await stepper.waitForScene('pause');
  await measure('pause', 'pause', 2);

  // 继续这一局，不再操作，推进到它结束，之后推进到结算画面的提示出现
  await touch.tap(WORLD.width / 2, WORLD.height / 2);
  await stepper.waitForScene('play');
  await stepToResult(stepper, `${sizeLabel} ${locale} ${mode}`);
  const lessonRecording = await readLessonRecording(sizePage);
  assertLessons(lessonRecording, `${sizeLabel} ${locale} ${mode}`, locale, 'touch');
  assert.ok(lessonRecording.some(([first]) => first.gainCount > 0 && first.text !== null), `${sizeLabel} ${locale} ${mode}: player 1 sees the lesson after the first ${GOAL}`);
  await measure('over', 'result', 1);
  await stepUntilAgainPrompt(stepper);
  const promptLayout = await measure('over', 'result with the prompt', 2);
  const { again, title } = resources[locale].translation;
  assert.ok(promptLayout.texts.some((text) => text.name === again), `${sizeLabel} ${locale} ${mode}: the prompt for the next round is on screen`);
  assert.ok(promptLayout.texts.some((text) => text.name === title), `${sizeLabel} ${locale} ${mode}: the result screen names the game`);

  await sizePage.close();
  return `at ${sizeLabel} in ${locale} with mode ${mode}, every screen inside the viewport, each lesson on its player's side, the game named on the result screen: ${describeSizes(layouts)}`;
}

// 右上角的暂停与静音控件会接住按在它们上面的 pointer
const isUnderCornerControls = ({ x, y }) => x >= CORNER_CONTROLS_LEFT_X && y <= CORNER_CONTROLS_BOTTOM_Y;

// 按住一根手指，跟着玩家 1 那一侧最近的 GOAL 移动，直到玩家 1 得到一个，得分的数字也已经消失。
// 时间由检查推进，手指每 3 步移动一次。抬起之前按住的时间超过 tap 的上限，所以抬起时玩家 1 没有动作。
// 数字的 tween 跟随实际时间，所以数字消失之前一步一步前进；一局结束的时候它也消失，这里的循环一定会结束
async function scoreByFinger(target, { step }, touch) {
  const area = WORLD.width / (await readRound(target)).players.length;
  const inReach = (point) => point.x < area && !isUnderCornerControls(point);
  const pressedAt = Date.now();
  let type = 'touchStart';
  for (let round = await readRound(target); round.players[0].gainCount === 0; round = await readRound(target)) {
    const goal = nearest(round.players[0], goalsOf(round).filter(inReach)) ?? round.players[0];
    await touch.fingers(type, [{ x: goal.x, y: goal.y, id: 1 }]);
    type = 'touchMove';
    await step(3);
  }
  await target.waitForTimeout(Math.max(0, pressedAt + TUNING.input.tapMilliseconds + 100 - Date.now()));
  await touch.fingers('touchEnd', []);
  const showsGain = () => target.evaluate(() => window.describeEffects().effects.some(({ kind }) => kind === 'gain text'));
  while (await showsGain()) await step();
}

// 时间由检查推进的时候，从此刻起前进 stepCount 步，返回此刻与每一步之后 play scene 的效果。
// 每一项记下存活的粒子数、运行中的 tween 数、玩家 playerIndex 的缩放与 texture，以及 describeEffects 的每个效果的位置
async function recordEffects(target, { step }, stepCount, playerIndex) {
  await target.evaluate((index) => {
    const { game } = window;
    const scene = game.scene.getScene('play');
    const ids = new Map();
    const frames = [];
    const record = () => {
      const player = window.describeRound().players[index];
      const { particleCount, effects } = window.describeEffects();
      for (const { object } of effects) if (!ids.has(object)) ids.set(object, ids.size);
      frames.push({
        particleCount,
        tweens: scene.tweens.getTweens().length,
        playerScale: player.scale,
        playerTexture: player.texture,
        effects: effects.map(({ object, kind }) => ({
          id: ids.get(object),
          kind,
          x: object.x,
          y: object.y,
          alpha: object.alpha,
          scale: object.scaleX,
        })),
      });
    };
    record();
    game.events.on('poststep', record);
    window.finishEffectRecording = () => {
      game.events.off('poststep', record);
      return frames;
    };
  }, playerIndex);
  await step(stepCount);
  return target.evaluate(() => window.finishEffectRecording());
}

const readActCount = async (target, playerIndex) => (await readRound(target)).players[playerIndex].actCount;

// 时间由检查推进的时候，等到动作键有作用，玩家 playerIndex 按下自己的键 key，这一步里动作开始
async function pressToAct(page, stepper, key, playerIndex) {
  await stepUntilCanAct(stepper, playerIndex);
  const actCountBefore = await readActCount(page, playerIndex);
  await page.keyboard.press(key);
  await stepper.step();
  assert.equal(await readActCount(page, playerIndex), actCountBefore + 1, `${key} starts a ${ACT} of player ${playerIndex + 1}`);
}

// 玩家 playerIndex 用自己的键 key 动作一次，返回从动作开始的那一步起 stepCount 步里的效果，形状见 recordEffects
async function recordAct(page, key, stepCount, playerIndex) {
  const stepper = await takeOverTime(page);
  await pressToAct(page, stepper, key, playerIndex);
  const frames = await recordEffects(page, stepper, stepCount, playerIndex);
  await stepper.resume();
  return frames;
}

// 玩家 playerIndex 此刻的画面：动作被拒绝的标记是否显示，标记与玩家之间的距离、标记的缩放、玩家的 texture 与运行中的 tween 数
const readRefusalFrame = (target, playerIndex) =>
  target.evaluate((index) => {
    const { x, y, texture, refusal } = window.describeRound().players[index];
    return {
      markShows: refusal.shows,
      distance: Math.hypot(refusal.x - x, refusal.y - y),
      markScale: refusal.scale,
      playerTexture: texture,
      tweens: window.game.scene.getScene('play').tweens.getTweens().length,
    };
  }, playerIndex);

// physics 在 update 之后移动玩家，标记晚一步跟上。玩家在一步里最多移动这么远
const REFUSAL_LAG_WORLD_PIXELS = TUNING.player.maxSpeed / STEPS_PER_SECOND + 1;

// 玩家 playerIndex 用动作键连续动作两次：第二次在冷却中，它不增加动作次数，玩家显示冷却中的 texture 与被拒绝的标记，
// 冷却结束之后恢复平时的 texture。返回标记显示期间的逐帧记录。
// 时间由检查推进，每一步都画出来并且记录，所以每一台机器记录到同样的帧
async function assertRefusedAct(page, key, playerIndex, label) {
  const textures = PLAYER_TEXTURES[playerIndex];
  const stepper = await takeOverTime(page, 1);
  await pressToAct(page, stepper, key, playerIndex);
  const actCount = await readActCount(page, playerIndex);
  await stepper.stepUntil(`${label}: the ${ACT} ends`, Math.ceil(ACT_COOLDOWN_SECONDS), (index) => !window.describeRound().players[index].isActing, playerIndex);
  await page.keyboard.press(key);
  await stepper.step();
  const frames = [];
  for (let frame = await readRefusalFrame(page, playerIndex); frame.markShows; frame = await readRefusalFrame(page, playerIndex)) {
    frames.push(frame);
    assert.ok(frames.length < FRAME_LIMIT, `${label}: the mark of a refused ${ACT} ends within ${FRAME_LIMIT} game frames`);
    await stepper.step();
  }
  assert.equal(await readActCount(page, playerIndex), actCount, `${label}: the second press does not ${ACT}`);
  assert.ok(frames.some((frame) => frame.playerTexture === textures.cooling), `${label}: the player shows the cooldown`);
  assert.ok(frames.every((frame) => frame.distance < REFUSAL_LAG_WORLD_PIXELS), `${label}: the mark stays on the player`);
  await stepUntilCanAct(stepper, playerIndex);
  assert.equal((await readRefusalFrame(page, playerIndex)).playerTexture, textures.usual, `${label}: the player shows ${textures.usual} after the cooldown`);
  await stepper.resume();
  return frames;
}

// 从现在起记录 play scene 里有玩家出局的每一帧，用 readOutRecording 取回记录。
// 一帧是按玩家编号排列的数组，每一项是 describeRound 里这个玩家的 { isIn, lives, actCount, hudAlphas, heartCount } 与 refusalShows
const startOutRecording = (target) =>
  target.evaluate(() => {
    const frames = [];
    window.outRecording = frames;
    window.game.events.on('poststep', () => {
      if (!window.game.scene.isActive('play')) return;
      const { players } = window.describeRound();
      if (players.every((player) => player.isIn)) return;
      frames.push(
        players.map(({ isIn, lives, actCount, hudAlphas, heartCount, refusal }) => ({ isIn, lives, actCount, hudAlphas, heartCount, refusalShows: refusal.shows })),
      );
    });
  });

const readOutRecording = (target) => target.evaluate(() => window.outRecording);

// 从一个玩家出局的那一帧起，他那一侧一直是暗的，没有生命值图标，每一帧都相同；他的动作键没有作用，也没有标记。
// 还在场上的玩家那一侧保持明亮
function assertOutSign(frames, label) {
  assert.ok(frames.length > 0, `${label}: a player is out while the round is watched`);
  const firstOut = new Map();
  for (const frame of frames) {
    for (const [index, side] of frame.entries()) {
      const name = `${label}, player ${index + 1}`;
      assert.equal(side.heartCount, side.lives, `${name}: one heart for each life`);
      if (side.isIn) {
        assert.ok(side.hudAlphas.every((alpha) => alpha === 1), `${name}: the side of a player who is in stays bright (${side.hudAlphas})`);
        continue;
      }
      if (!firstOut.has(index)) firstOut.set(index, side);
      assert.ok(side.hudAlphas.every((alpha) => alpha < 0.5), `${name}: the side of a player who is out is dim (${side.hudAlphas})`);
      assert.deepEqual(side, firstOut.get(index), `${name}: the sign of a player who is out stands still, and the ${ACT} key changes nothing`);
      assert.equal(side.refusalShows, false, `${name}: a press of a player who is out shows no mark`);
    }
  }
}

// 从现在起记录一局里每一段新出现的得分与失去生命的文字，用 readWordsRecording 取回记录。每一项是 { words, covered, isInside, isBelow }：
// covered 是文字出现的时候它的底板盖住它的玩家的图形的高度，world 像素；isInside 表示它从出现到消失都完整地在画面里；
// isBelow 表示它出现在图形的下方。事件发生的那一刻，玩家的图形还在上一步的位置上，所以与上一步的图形比较
const startWordsRecording = (target) =>
  target.evaluate(() => {
    const recording = [];
    window.wordsRecording = recording;
    const records = new Map();
    let before = null;
    window.game.events.on('poststep', () => {
      if (!window.game.scene.isActive('play')) return;
      const { width, height } = window.game.canvas;
      const figures = window.listFigures().players;
      const now = window.describeRound().players.map(({ score, lives }, index) => ({ score, lives, box: figures[index]?.getBounds() ?? null }));
      for (const { object, kind } of window.describeEffects().effects) {
        if (!kind.endsWith('text')) continue;
        const { left, top, right, bottom, centerY } = object.getBounds();
        if (!records.has(object)) {
          const isOwner = (player, index) => (kind === 'gain text' ? now[index].score > player.score : now[index].lives < player.lives);
          const coveredHeight = ({ box }) => Math.max(0, Math.min(bottom, box.bottom) - Math.max(top, box.top));
          const [owner] = before.filter(isOwner).sort((one, other) => coveredHeight(one) - coveredHeight(other));
          const record = { words: object.text, covered: coveredHeight(owner), isInside: true, isBelow: centerY > owner.box.centerY };
          records.set(object, record);
          recording.push(record);
        }
        if (left < 0 || top < 0 || right > width || bottom > height) records.get(object).isInside = false;
      }
      before = now;
    });
  });

const readWordsRecording = (target) => target.evaluate(() => window.wordsRecording);

// 从现在起记录一局的背景收到的阶段，每换一个阶段记录一次，用 readPhaseRecording 取回记录
const startPhaseRecording = (target) =>
  target.evaluate(() => {
    const play = window.game.scene.getScene('play');
    const { updateGround } = play;
    const recording = [];
    window.phaseRecording = recording;
    play.updateGround = (moment) => {
      if (recording.at(-1) !== moment.phase) recording.push(moment.phase);
      updateGround(moment);
    };
  });

const readPhaseRecording = (target) => target.evaluate(() => window.phaseRecording);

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

// 两个玩家在记录到的帧间隔里至少有一半是同时朝各自的方向移动，所以走动可以在按下之后的几步里才开始
function movedTogetherMostly(count, frames) {
  return count >= (frames.length - 1) / 2;
}

// 按住 keys 里的全部按键 HOLD_STEPS 步，返回按下之前与每一步之后每个玩家的位置。
// 时间由检查推进。在这段时间里，从开始的位置出发的玩家还没有走到场地的边缘
const HOLD_STEPS = 24;
async function holdKeysAndRecord(page, target, keys) {
  const readPlaces = async () => (await readRound(target)).players.map(({ x, y }) => ({ x, y }));
  const stepper = await takeOverTime(target);
  const frames = [await readPlaces()];
  for (const key of keys) await page.keyboard.down(key);
  for (let count = 0; count < HOLD_STEPS; count += 1) {
    await stepper.step();
    frames.push(await readPlaces());
  }
  for (const key of keys) await page.keyboard.up(key);
  await stepper.resume();
  return frames;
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

// 玩家 1 用自己的键得到第一个 GOAL，玩家 2 不动：玩家 1 的教学换成下一项，玩家 2 的教学留在原处。
// 时间由检查推进，每 3 步决定一次操作
async function assertOneLessonEnds(page, locale) {
  const hold = createKeyHolder(page);
  const label = `the first ${GOAL} of player 1`;
  const { step, resume } = await takeOverTime(page);
  for (let round = await readRound(page); round.players[0].gainCount === 0; round = await readRound(page)) {
    await hold(new Set(directionKeys(DUO_KEYS[0], COLLECTING_BOT(round, 0))));
    await step(3);
  }
  await hold(new Set());
  const recording = await readLessonRecording(page);
  await resume();
  assertLessons(recording, label, locale, 'keys');
  const [before, after] = [recording[0], recording.at(-1)];
  assert.notEqual(after[0].text, before[0].text, `${label} ends the first lesson of player 1`);
  assert.equal(after[1].gainCount, 0, `player 2 has no ${GOAL}`);
  assert.deepEqual(after[1], before[1], `${label} leaves the lesson of player 2 in place`);
  passed(`with real keys, ${label} turns "${before[0].text}" into "${after[0].text}", and player 2 still reads "${after[1].text}"`);
}

// 两个玩家在同一步里动作。actTogether 让两个玩家同时动作一次；游戏前进一步之后两个玩家的动作次数都加一。
// 每一次之后这一局的时钟继续走，最后游戏自己的循环继续产生新的帧。page error 由 watch 接住
async function assertActsTogether(target, times, label, actTogether) {
  const stepper = await takeOverTime(target);
  for (let time = 1; time <= times; time += 1) {
    await stepUntilAllCanAct(stepper);
    const before = await readRound(target);
    await actTogether();
    await stepper.step();
    const after = await readRound(target);
    assert.deepEqual(
      after.players.map(({ actCount }) => actCount),
      before.players.map(({ actCount }) => actCount + 1),
      `${label}, time ${time}: both players ${ACT} in the same step`,
    );
    assert.ok(after.secondsLeft < before.secondsLeft, `${label}, time ${time}: the round goes on`);
  }
  const { secondsLeft } = await readRound(target);
  await stepper.resume();
  await waitForGame(target, `${label}: the round clock goes on`, (secondsBefore) => window.describeRound().secondsLeft < secondsBefore - 0.1, secondsLeft);
}

// 减少动态效果时，记录下来的每一帧都必须没有粒子、没有 tween、player 不缩放，每个效果从出现到消失都停在原处
function assertStillEffects(frames, label, expectedKinds) {
  const firstSeen = new Map();
  for (const frame of frames) {
    assert.equal(frame.particleCount, 0, `${label}: no live particle`);
    assert.equal(frame.tweens, 0, `${label}: no running tween`);
    assert.equal(frame.playerScale, 1, `${label}: the player keeps its size`);
    for (const effect of frame.effects) {
      if (!firstSeen.has(effect.id)) firstSeen.set(effect.id, effect);
      assert.deepEqual(effect, firstSeen.get(effect.id), `${label}: a ${effect.kind} stays exactly as it first appeared`);
    }
  }
  const seenKinds = new Set([...firstSeen.values()].map((effect) => effect.kind));
  for (const kind of expectedKinds) assert.ok(seenKinds.has(kind), `${label}: a ${kind} shows what happened`);
}

// 不操作，一步一步推进到结算画面，同时在每一步之后观察 play scene。
// 返回观察到的步数、这段时间里玩家 1 失去的生命数，出现过 "-1"、静止爆发图形、camera shake、camera flash、粒子、tween 的步数，
// 以及圆环出现过的每一种大小
async function watchUntilResult(page, label) {
  await page.evaluate(() => {
    const scene = window.game.scene.getScene('play');
    const livesAtStart = window.describeRound().players[0].lives;
    const seen = {
      steps: 0,
      livesLost: 0,
      lostLifeTextSteps: 0,
      stillBurstSteps: 0,
      shakeSteps: 0,
      flashSteps: 0,
      particleSteps: 0,
      tweenSteps: 0,
      waveScales: [],
    };
    window.seenUntilResult = seen;
    window.game.events.on('poststep', () => {
      if (!window.game.scene.isActive('play')) return;
      const camera = scene.cameras.main;
      const { particleCount, effects } = window.describeEffects();
      seen.steps += 1;
      seen.livesLost = livesAtStart - window.describeRound().players[0].lives;
      if (camera.shakeEffect.isRunning) seen.shakeSteps += 1;
      if (camera.flashEffect.isRunning) seen.flashSteps += 1;
      if (particleCount > 0) seen.particleSteps += 1;
      if (scene.tweens.getTweens().length > 0) seen.tweenSteps += 1;
      if (effects.some(({ kind }) => kind === 'loss text')) seen.lostLifeTextSteps += 1;
      if (effects.some(({ kind }) => kind === 'still burst')) seen.stillBurstSteps += 1;
      for (const { object, kind } of effects) if (kind === 'wave' && !seen.waveScales.includes(object.scale)) seen.waveScales.push(object.scale);
    });
  });
  await stepToRoundEnd(page, label);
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
  const { pressAndCountOscillators } = await watchAudio(page.context(), page);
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

  // CHECKED_MODE 是提供的 mode 里玩家最多的一个：两个人坐下来就按，得到两个人的一局
  assert.equal(await readTitleMode(page), CHECKED_MODE, `the title screen opens with ${CHECKED_MODE} chosen, the offered mode with the most players`);
  if (MODE_CHOICE_OFFERED) {
    for (const mode of [...OFFERED_MODES.slice(1), MAIN_MODE]) {
      await chooseModeByKey(page, mode);
      assert.equal(await readTitleMode(page), mode, `the key ${OFFERED_MODES.indexOf(mode) + 1} chooses ${mode}`);
    }
    passed(`the title screen opens with ${CHECKED_MODE} chosen, and the keys 1 to ${OFFERED_MODES.length} choose ${OFFERED_MODES.join(', ')}`);
  }

  const playerCount = MODE_PLAYER_COUNTS[MAIN_MODE];
  await pressStartKeys(page, MAIN_MODE);
  await waitForScene(page, 'play');
  await startLessonRecording(page);
  assert.equal((await readRound(page)).players.length, playerCount, `the round has ${playerCount} players`);
  passed(`${PLAYER_KEYS[MAIN_MODE].map((keys) => keys.act).join(' and ')} starts a round with ${MAIN_MODE}`);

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
  const livelyFrames = await recordAct(page, act, 18, 0);
  assert.ok(livelyFrames.some((frame) => frame.particleCount > 0), `by default a ${ACT} sends out particles`);
  assert.ok(livelyFrames.some((frame) => frame.playerScale > 1), `by default the player grows during a ${ACT}`);
  passed(`by default the start prompt blinks, and ${act} ${ACTS} with particles and a larger player`);

  const refusalFrames = await assertRefusedAct(page, act, 0, 'player 1');
  assert.ok(refusalFrames.some((frame) => frame.markScale > 1), `by default the mark of a refused ${ACT} moves`);
  passed(`a ${ACT} pressed during the cooldown is refused: player 1 shows the cooldown and a mark for ${refusalFrames.length} frames, and is itself again afterwards`);

  // 十次按下都在第一次动作的冷却时间里，所以后面的九次都被拒绝。'refuse' 是两个音，每一次被拒绝的按下至少创建两个 OscillatorNode
  const pressStepper = await takeOverTime(page);
  await stepUntilCanAct(pressStepper, 0);
  const [firstPress, ...laterPresses] = await pressInARow(page, pressAndCountOscillators, act, 0);
  await pressStepper.resume();
  assert.equal(firstPress.isAct, true, `the first of the presses in a row starts a ${ACT}`);
  assert.ok(laterPresses.every(({ isAct }) => !isAct), `every later press in a row is refused (${laterPresses.filter(({ isAct }) => !isAct).length} of ${laterPresses.length})`);
  const refusalNotes = laterPresses.map(({ oscillators }) => oscillators);
  assert.ok(refusalNotes.every((count) => count >= 2), `each refused ${ACT} plays its two notes (oscillators of each press: ${refusalNotes.join(', ')})`);
  passed(`${laterPresses.length} refused ${ACTS} in a row each play their sound (oscillators of each press: ${refusalNotes.join(', ')})`);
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

  // 用实际时间玩完的一局：玩家 1 由收集得分的 bot 操作。bot 多久决定一次跟随机器的快慢，每次的成绩都不同；
  // 用真实的按键得分、走到 GOAL 上面，由最后几局由检查推进的 seed 1 证明
  await startResultRecording(page);
  await sleepWhenResultShows(page);
  const hold = createKeyHolder(page);
  const checkClock = followRoundClock(`a round with ${MAIN_MODE}`);
  while (!(await sceneIsActive(page, 'over'))) {
    const round = await readRound(page);
    checkClock(round);
    if (round) {
      const decision = COLLECTING_BOT(round, 0);
      await hold(new Set(directionKeys(PLAYER_ONE_KEYS, decision)));
      if (decision.act) await page.keyboard.press(act);
    }
    await page.waitForTimeout(50);
  }
  await hold(new Set());
  const result = await readResult(page);
  const [playerOneResult] = result.players;
  assert.equal(result.mode, MAIN_MODE, `the round was played with ${MAIN_MODE}`);
  passed(`a full round reaches the result screen (${result.reason}, player 1 score ${playerOneResult.score}, ${describeTally(playerOneResult)})`);
  const lessonRecording = await readLessonRecording(page);
  assertLessons(lessonRecording, `a round with ${MAIN_MODE}`, 'en', 'keys');
  passed(`the lesson of player 1 reads ${describeLessons(lessonRecording, 0)}`);

  // 停留时间里按下动作键并一直按住：提示出现之后，这个键的重复事件不开始下一局
  const resultStepper = await takeOverTime(page);
  await page.keyboard.down(act);
  await stepUntilAgainPrompt(resultStepper);
  await page.keyboard.down(act);
  await resultStepper.step(18);
  assert.equal(await sceneIsActive(page, 'over'), true, 'a key held through the hold does not start the next round');
  await page.keyboard.up(act);
  await resultStepper.resume();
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
    const duoAudio = await watchAudio(duoPage.context(), duoPage);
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

    const apartFrames = await holdKeysAndRecord(duoPage, duoPage, [DUO_KEYS[0].right, DUO_KEYS[1].left]);
    const apartCount = countFramesMovingApart(apartFrames, [{ x: 1, y: 0 }, { x: -1, y: 0 }]);
    const verticalFrames = await holdKeysAndRecord(duoPage, duoPage, [DUO_KEYS[0].up, DUO_KEYS[1].down]);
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

    // 两个 bot 同时用键盘玩：玩家 1 的 bot 让玩家 1 出局，玩家 2 的 bot 收集得分。时间由检查推进，每 3 步决定一次操作
    const duoHold = createKeyHolder(duoPage);
    const pressBothActKeys = async () => {
      for (const key of DUO_ACT_KEYS) await duoPage.keyboard.press(key);
    };
    await startResultRecording(duoPage);
    await startOutRecording(duoPage);
    const duoBots = [LOSING_BOT, COLLECTING_BOT];
    const { step, resume } = await takeOverTime(duoPage);
    // 第一次看到有玩家出局的那一刻
    let outSeen = null;
    let outPresses = 0;
    for (let round = await readRound(duoPage); round !== null; round = await readRound(duoPage)) {
      const outIndex = round.players.findIndex((player) => !player.isIn);
      if (outIndex !== -1 && outSeen === null) {
        outSeen = { round, outIndex };
        // 另一个玩家在这些步里可以得分，所以几次按下的步里有他的声音
        const presses = await pressInARow(duoPage, duoAudio.pressAndCountOscillators, DUO_ACT_KEYS[outIndex], outIndex);
        const silentCount = presses.filter(({ oscillators }) => oscillators === 0).length;
        assert.ok(silentCount > presses.length / 2, `a ${ACT} press of a player who is out plays no sound (${silentCount} of ${presses.length} presses are silent)`);
        outPresses += presses.length;
      }
      const decisions = duoBots.map((bot, index) => bot(round, index));
      await duoHold(new Set(decisions.flatMap((decision, index) => directionKeys(DUO_KEYS[index], decision))));
      // 出局的玩家继续按自己的动作键
      if (outSeen !== null) {
        await duoPage.keyboard.press(DUO_ACT_KEYS[outSeen.outIndex]);
        outPresses += 1;
      }
      // 最后一秒里两个玩家不停地按动作键，结算画面出现之后继续按
      if (round.secondsLeft < 1) await pressBothActKeys();
      else if (decisions[1].act) await duoPage.keyboard.press(DUO_ACT_KEYS[1]);
      await step(3);
    }
    assert.equal(await sceneIsActive(duoPage, 'over'), true, 'the round for two reaches the result screen');
    await pressBothActKeys();
    await duoHold(new Set());
    await resume();
    const outFrames = await readOutRecording(duoPage);
    assert.ok(outSeen !== null, 'a player lost every life during the round');
    const outNumber = outSeen.outIndex + 1;
    const otherIndex = 1 - outSeen.outIndex;
    const [outPlayer, otherPlayer] = [outSeen.round.players[outSeen.outIndex], outSeen.round.players[otherIndex]];
    assert.equal(otherPlayer.isIn, true, `player ${otherIndex + 1} was still in when player ${outNumber} went out`);
    assert.equal(outPlayer.isShown, false, `player ${outNumber} left the field`);
    assert.equal(outPlayer.isTouchable, false, `player ${outNumber} no longer touches anything`);
    assert.equal(otherPlayer.isShown, true, `player ${otherIndex + 1} stayed on the field`);
    assert.ok(outSeen.round.secondsLeft > 0, `the round went on after player ${outNumber} was out`);
    const duoResult = await readResult(duoPage);
    const duoScores = duoResult.players.map((player) => player.score);
    assert.equal(duoResult.total, duoScores[0] + duoScores[1], 'the total is the sum of both scores');
    // 结算画面写出的胜负与两个分数一致：分数高的玩家获胜，分数相同时是平局
    const expectedLeader = duoScores[0] === duoScores[1] ? null : duoScores[0] > duoScores[1] ? 0 : 1;
    assert.equal(duoResult.leader, expectedLeader, 'the leader is the player with the higher score');
    const overTexts = await readOverTexts(duoPage);
    for (const [index, player] of duoResult.players.entries()) {
      assert.ok(overTexts.includes(fillText(english.resultPlayer, { number: index + 1, ...player })), `the result screen shows player ${index + 1}`);
    }
    assert.ok(overTexts.includes(fillText(english.resultTotal, { total: duoResult.total })), 'the result screen shows the total');
    const verdict = expectedLeader === null ? english.resultTie : fillText(english.resultLeader, { number: expectedLeader + 1 });
    assert.ok(overTexts.includes(verdict), `the result screen says "${verdict}"`);
    assert.ok(overTexts.includes(english.modeDuo), 'the result screen shows the mode');
    passed(
      `with two players, player ${outNumber} is out at ${Math.ceil(outSeen.round.secondsLeft)} s left while player ${otherIndex + 1} plays on; the result screen gives ${duoScores.join(' and ')}, the total ${duoResult.total} and "${verdict}" (${duoResult.reason})`,
    );

    const duoLessons = await readLessonRecording(duoPage);
    assertLessons(duoLessons, 'two players', 'en', 'keys');
    assert.ok(
      duoLessons.some(([firstPlayer, secondPlayer]) => (firstPlayer.gainCount === 0) !== (secondPlayer.gainCount === 0)),
      `one player has a ${GOAL} before the other`,
    );
    assert.ok(duoLessons.some((players) => !players[outSeen.outIndex].isIn), 'the lessons were observed after a player went out');
    passed(
      `with two players, every change of a lesson follows that player's own action, on that player's side: player 1 reads ${describeLessons(duoLessons, 0)}; player 2 reads ${describeLessons(duoLessons, 1)}`,
    );

    assertOutSign(outFrames, 'two players');
    passed(
      `with two players, the side of the player who is out stays dim and without hearts for ${outFrames.length} frames, and ${outPresses} presses of that player's ${ACT} key change nothing`,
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
      for (const key of DUO_ACT_KEYS) await togetherPage.keyboard.press(key);
      await step();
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
    for (const point of await readMainStartPoints(frame)) {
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

    const frames = await holdKeysAndRecord(host, frame, [DUO_KEYS[0].right, DUO_KEYS[1].left]);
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
    for (const { x, y } of await readMainStartPoints(frame)) await touch.tap(x, y);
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
  const playTieRound = async () => {
    const tiePage = await browser.newPage({ viewport: { width: 1280, height: 720 } });
    await watch(tiePage, 'two players, tie');
    await tiePage.goto(`${baseUrl}?seed=7&lang=en`);
    await waitForScene(tiePage, 'title');
    await chooseModeByKey(tiePage, 'duo');
    await pressStartKeys(tiePage, 'duo');
    await waitForScene(tiePage, 'play');
    const seen = await watchUntilResult(tiePage, 'two players, tie');
    const result = await readResult(tiePage);
    const texts = await readOverTexts(tiePage);
    await tiePage.close();
    return { result, texts, seen };
  };

  // ---------- 桌面：玩家要求减少动态效果 ----------
  const calmContext = await browser.newContext({ viewport: { width: 1280, height: 720 }, reducedMotion: 'reduce' });
  const calmPage = await calmContext.newPage();
  await watch(calmPage, 'reduced motion');
  await calmPage.goto(`${baseUrl}?seed=7&lang=en`);
  await waitForScene(calmPage, 'title');
  await assertSceneStandsStill(calmPage, 'title', 'reduced motion, title screen');

  await chooseModeByKey(calmPage, MAIN_MODE);
  await pressStartKeys(calmPage, MAIN_MODE);
  await waitForScene(calmPage, 'play');
  const actFrames = await recordAct(calmPage, PLAYER_ONE_KEYS.act, 27, 0);
  assertStillEffects(actFrames, `reduced motion, ${ACT}`, ['still burst']);
  assert.ok(
    actFrames.some((frame) => frame.playerTexture === PLAYER_TEXTURES[0].acting),
    `reduced motion: the player shows the texture of a ${ACT} during it`,
  );

  const calmRefusalFrames = await assertRefusedAct(calmPage, PLAYER_ONE_KEYS.act, 0, 'reduced motion, player 1');
  assert.ok(
    calmRefusalFrames.every((frame) => frame.markScale === 1 && frame.tweens === 0),
    `reduced motion: the mark of a refused ${ACT} keeps its size and runs no tween`,
  );
  passed(`with reduced motion a refused ${ACT} shows a still mark on the player (${calmRefusalFrames.length} frames observed)`);

  // 在一个 GOAL 上按住鼠标：游戏每一步都让玩家朝指针移动，玩家沿直线经过这个 GOAL 并得到它。
  // 两个玩家时，它所在的半边决定由哪个玩家得到它。时间由检查推进，记录得到它那一刻之后的画面。
  // 松开之前按住的时间超过 tap 的上限，所以松开时玩家没有动作
  const calmStepper = await takeOverTime(calmPage);
  const calmRoundStart = await readRound(calmPage);
  // 右上角的暂停与静音控件会接住按在它们上面的指针，那里的 GOAL 不选
  const [target] = goalsOf(calmRoundStart)
    .filter((goal) => !isUnderCornerControls(goal))
    .map((goal) => {
      const owner = MAIN_IS_SOLO || goal.x < WORLD.width / 2 ? 0 : 1;
      const player = calmRoundStart.players[owner];
      return { x: goal.x, y: goal.y, owner, distance: Math.hypot(goal.x - player.x, goal.y - player.y) };
    })
    .sort((first, second) => first.distance - second.distance);
  const calmCanvas = await calmPage.locator('canvas').boundingBox();
  const targetPoint = toPagePoint(calmCanvas, target.x, target.y);
  await calmPage.mouse.move(targetPoint.x, targetPoint.y);
  await calmPage.mouse.down();
  await calmStepper.stepUntil(
    `a held mouse button leads player ${target.owner + 1} to a ${GOAL}`,
    LONGEST_ROUND_SECONDS,
    ([owner, countBefore]) => window.describeRound().players[owner].gainCount > countBefore,
    [target.owner, calmRoundStart.players[target.owner].gainCount],
  );
  const gainFrames = await recordEffects(calmPage, calmStepper, 27, target.owner);
  await calmStepper.resume();
  await calmPage.waitForTimeout(TUNING.input.tapMilliseconds + 100);
  await calmPage.mouse.up();
  assertStillEffects(gainFrames, `reduced motion, ${GOAL}`, ['still burst', 'gain text']);
  passed(
    `with reduced motion the title screen stands still, and a ${ACT} and a ${GOAL} show a still burst and still score text with no particle and no tween (${actFrames.length + gainFrames.length} frames observed)`,
  );

  // 两个玩家，减少动态效果：玩家 2 动作时换成动作的 texture，大小不变，没有粒子。
  // 之后两个玩家都不动，推进到这一局结束。返回动作与玩家出局之后的逐帧记录
  const playCalmDuoRound = async () => {
    const calmDuoPage = await calmContext.newPage();
    await watch(calmDuoPage, 'reduced motion, two players');
    await calmDuoPage.goto(`${baseUrl}?seed=7&lang=en`);
    await waitForScene(calmDuoPage, 'title');
    await chooseModeByKey(calmDuoPage, 'duo');
    await calmDuoPage.keyboard.press(DUO_ACT_KEYS[0]);
    await waitForGame(calmDuoPage, 'player 1 is ready', () => window.game.scene.getScene('title').seats[0].ready);
    await assertSceneStandsStill(calmDuoPage, 'title', 'reduced motion, title screen with one player ready');
    await calmDuoPage.keyboard.press(DUO_ACT_KEYS[1]);
    await waitForScene(calmDuoPage, 'play');
    await startOutRecording(calmDuoPage);
    for (const index of [0, 1]) await waitForActReady(calmDuoPage, index);
    const [playerOne, playerTwo] = (await readRound(calmDuoPage)).players;
    assert.equal(playerTwo.texture, PLAYER_TEXTURES[1].usual, 'player 2 has its own texture');
    assert.notEqual(playerTwo.texture, playerOne.texture, 'the two players look different');
    const playerTwoActFrames = await recordAct(calmDuoPage, DUO_ACT_KEYS[1], 27, 1);
    await stepToRoundEnd(calmDuoPage, 'reduced motion, two players');
    const calmOutFrames = await readOutRecording(calmDuoPage);
    await calmDuoPage.close();
    return { playerTwoActFrames, calmOutFrames };
  };

  // 不再操作，玩家会失去生命：画面不摇晃、不闪光，结算画面同样静止。
  // 提供 duo 时，两个玩家的一局在另一个页面里同时进行
  await startResultRecording(calmPage);
  const [calmRound, calmDuo] = await Promise.all([watchUntilResult(calmPage, 'reduced motion'), DUO_OFFERED ? playCalmDuoRound() : null]);
  assert.ok(calmRound.livesLost > 0, 'reduced motion: the player loses a life while the round is watched');
  assert.ok(calmRound.lostLifeTextSteps > 0, 'reduced motion: a lost life shows "-1"');
  assert.ok(calmRound.stillBurstSteps > 0, 'reduced motion: a lost life shows a still burst');
  for (const effect of ['shakeSteps', 'flashSteps', 'particleSteps', 'tweenSteps']) {
    assert.equal(calmRound[effect], 0, `reduced motion: ${effect} over ${calmRound.steps} steps`);
  }
  assert.equal(calmRound.waveScales.length, 1, `reduced motion: the end of the round shows a ring of one size: ${calmRound.waveScales.join(', ')}`);
  await waitForAgainPrompt(calmPage);
  const calmHoldFrameCount = assertResultHold(await readResultRecording(calmPage), 'reduced motion', true);
  await assertSceneStandsStill(calmPage, 'over', 'reduced motion, result screen with the prompt');
  passed(`with reduced motion the three dots of the result screen stand still until the prompt takes their place (${calmHoldFrameCount} frames observed)`);
  passed(
    `with reduced motion losing ${calmRound.livesLost} lives shows "-1" and a still burst, and the end of the round a still ring, with no camera shake, flash, particle or tween (${calmRound.steps} steps observed), and the result screen stands still`,
  );

  if (DUO_OFFERED) {
    const { playerTwoActFrames, calmOutFrames } = calmDuo;
    const { acting } = PLAYER_TEXTURES[1];
    assertStillEffects(playerTwoActFrames, `reduced motion, player 2 ${ACT}`, ['still burst']);
    assert.ok(
      playerTwoActFrames.some((frame) => frame.playerTexture === acting),
      `reduced motion: player 2 shows its own texture of a ${ACT} during it`,
    );
    passed(`with reduced motion player 2's ${ACT} shows the ${acting} texture at the usual size, a still burst and no particle (${playerTwoActFrames.length} frames)`);
    assertOutSign(calmOutFrames, 'reduced motion, two players');
    passed(`with reduced motion the side of a player who is out stays dim and without hearts, and stands still (${calmOutFrames.length} frames observed)`);
  }
  await calmContext.close();

  // ---------- 手机横屏与 1280×800：每个画面的版面，三种语言与每个提供的 mode 各用一个页面 ----------
  const phone = await browser.newContext({ viewport: PHONE_VIEWPORT, hasTouch: true, isMobile: true });
  const desktopTouch = await browser.newContext({ viewport: { width: 1280, height: 800 }, hasTouch: true });
  const layoutRuns = [
    ...LOCALES.flatMap((locale) => OFFERED_MODES.map((mode) => [phone, '844x390', locale, mode])),
    ...OFFERED_MODES.map((mode) => [desktopTouch, '1280x800', 'en', mode]),
  ];
  // 平局的一局只在提供 duo 时进行
  const [tie, sizeSummaries] = await Promise.all([
    DUO_OFFERED ? playTieRound() : null,
    checkOnPages(layoutRuns, (run) => checkLayout(...run)),
  ]);
  for (const summary of sizeSummaries) passed(summary);
  await desktopTouch.close();

  // 两个玩家都不动：两人都是 0 分，结算画面写出平局
  if (DUO_OFFERED) {
    assert.deepEqual(tie.result.players.map((player) => player.score), [0, 0], 'both players end with 0');
    assert.equal(tie.result.leader, null, 'a tie has no leader');
    assert.ok(tie.texts.includes(resources.en.translation.resultTie), 'the result screen names the tie');
    passed(`with two players and equal scores the result screen names a tie (${tie.result.reason})`);

    // 这一局里没有人操作，粒子只来自失去生命
    assert.ok(tie.seen.lostLifeTextSteps > 0, 'a lost life shows "-1"');
    assert.ok(tie.seen.particleSteps > 0, 'a lost life sends out particles');
    const { waveScales } = tie.seen;
    assert.ok(waveScales.length > 1, 'the end of the round shows a ring that moves');
    assert.deepEqual(waveScales, waveScales.toSorted((first, second) => first - second), 'the ring grows from its first size to its last');
    passed(`by default a lost life shows "-1" and particles, and the end of the round a ring that grows (${tie.seen.steps} steps observed)`);
  }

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
  const startedByMuteTap = await touchPage.evaluate(() => window.game.scene.getScene('title').leaving);
  assert.equal(startedByMuteTap, false, 'a tap on the mute control does not start the round');

  for (const { x, y } of await readMainStartPoints(touchPage)) await tap(x, y);
  await waitForScene(touchPage, 'play');
  passed(`${MAIN_IS_SOLO ? 'a tap starts' : 'a tap on each side starts'} a round`);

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
  await fingers('touchStart', [steerFinger, { x: 200, y: 500, id: 2 }]);
  await waitForActCount(touchPage, afterSteer.actCount + 1);
  await fingers('touchEnd', []);
  passed(`a second finger ${ACTS} while the first one steers`);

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
  const touchStepper = await takeOverTime(touchPage);
  await stepToResult(touchStepper, 'touch');
  // 停留时间里按下的手指，在提示出现之后才抬起
  await fingers('touchStart', [{ x: WORLD.width / 2, y: WORLD.height / 2, id: 1 }]);
  await stepUntilAgainPrompt(touchStepper);
  await fingers('touchEnd', []);
  await touchStepper.step(18);
  assert.equal(await sceneIsActive(touchPage, 'over'), true, 'a finger held through the hold does not start the next round');
  await touchStepper.resume();
  const resultMute = await readControlCenter(touchPage, 'over', 'muteControl');
  await tap(resultMute.x, resultMute.y);
  await waitForMuteTexture(touchPage, 'over', 'sound-on');
  await touchPage.waitForTimeout(300);
  assert.equal(await sceneIsActive(touchPage, 'over'), true, 'a tap on the mute control keeps the result screen');
  await tap(WORLD.width / 2, WORLD.height / 2);
  await waitForScene(touchPage, 'play');
  passed('on the result screen a finger held through the hold starts nothing, a tap on the mute control unmutes, and a tap elsewhere starts the next round');
  await touchPage.close();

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

    // 两根手指还按着，右半边再按下一根手指：只有玩家 2 动作
    for (const index of [0, 1]) await waitForActReady(duoTouchPage, index);
    await duoTouch.fingers('touchStart', [leftFinger, rightFinger, { x: WORLD.width * 0.75, y: WORLD.height * 0.8, id: 3 }]);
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

  // ---------- 手机竖屏，三种语言：canvas 完整显示，横过来的提示出现，一局暂停；文字与触摸目标的尺寸只测量并报告 ----------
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
  const uprightLayouts = [];
  for (const locale of LOCALES) {
    const turnPage = await phone.newPage();
    await watch(turnPage, `turn hint ${locale}`);
    await turnPage.goto(`${baseUrl}?seed=7&lang=${locale}`);
    await waitForScene(turnPage, 'title');
    assert.equal((await readTurnHint(turnPage)).visible, false, `${locale}: no turn hint at 844x390`);
    const turnTouch = await createTouch(phone, turnPage);
    for (const { x, y } of await readMainStartPoints(turnPage)) await turnTouch.tap(x, y);
    await waitForScene(turnPage, 'play');

    await turnPage.setViewportSize({ width: 390, height: 844 });
    await waitForScene(turnPage, 'pause');
    await waitForGame(turnPage, `${locale}: the canvas follows the upright viewport`, () => window.game.canvas.getBoundingClientRect().width <= window.innerWidth);
    // 暂停画面的后面看得见停着的那一局，所以两个 scene 都测量
    for (const sceneKey of ['play', 'pause']) {
      const upright = await measureLayout(turnPage, sceneKey);
      const { width, height } = upright.canvas;
      assert.ok(width <= 390 && width > 300 && height <= 844, `${locale}: the canvas fits an upright phone, it is ${width}x${height} CSS px`);
      assert.ok(upright.texts.length > 0, `${locale}: the ${sceneKey} scene shows text on an upright phone`);
      assert.ok(upright.targets.length > 0, `${locale}: the ${sceneKey} scene has a touch target on an upright phone`);
      uprightLayouts.push(upright);
    }
    const portraitHint = await readTurnHint(turnPage);
    assert.equal(portraitHint.visible, true, `${locale}: the turn hint shows at 390x844`);
    assert.equal(portraitHint.text, resources[locale].translation.turnHint, `${locale}: the turn hint is in the page language`);
    assert.ok(portraitHint.fontCssPixels >= FLOORS.textCssPixels, `${locale}: the turn hint is ${portraitHint.fontCssPixels} CSS px`);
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
  const [{ canvas: uprightCanvas }] = uprightLayouts;
  passed(
    `the canvas fits an upright phone: at 390x844 it is ${Math.round(uprightCanvas.width)}x${Math.round(uprightCanvas.height)} CSS px, ${describeSizes(uprightLayouts)}`,
  );
  passed(
    `on a touch phone held upright (390x844) the turn hint shows as page text (${turnSummaries.join(', ')}) and the round pauses; at 844x390 the hint is gone and the round continues`,
  );

  // ---------- 桌面：每个 mode 由检查推进的一局。玩家 1 用真实的按键走到 GOAL 上面，得分的文字出现在玩家的图形旁边。
  // CHECKED_MODE 玩两次，每 7 步画出一步与只计算不画，结果相同。7 与每次决定的 3 步、一秒的 60 步没有公因数，
  // 所以画出来的步轮流经过决定之间与一秒里的每一个位置 ----------
  // 得分与失去生命的文字出现时最多盖住玩家的图形这么多 world 像素，动作改变图形大小的那一刻有这样的重叠
  const FIGURE_CHANGE_WORLD_PIXELS = 4;
  const steppedWords = [];
  for (const mode of OFFERED_MODES) {
    const results = [];
    for (const stepsPerDrawing of mode === CHECKED_MODE ? [Infinity, 7] : [Infinity]) {
      const steppedPage = await browser.newPage({ viewport: { width: 1280, height: 720 } });
      await watch(steppedPage, `${mode}, one step in ${stepsPerDrawing} drawn`);
      const stepper = await openStepped(steppedPage, `${baseUrl}?seed=1&lang=en`, stepsPerDrawing);
      await startRound(steppedPage, stepper, mode);
      await startWordsRecording(steppedPage);
      await startPhaseRecording(steppedPage);
      await playToEnd(steppedPage, stepper.step, { mode });
      results.push(await readResult(steppedPage));
      steppedWords.push(...(await readWordsRecording(steppedPage)));
      assert.deepEqual(await readPhaseRecording(steppedPage), ROUND_PHASES, `seed 1 with ${mode}: the ground of a round learns each phase once, in its order`);
      await steppedPage.close();
    }
    const [result, ...drawnResults] = results;
    const [firstPlayer] = result.players;
    assert.ok(firstPlayer.score > 0, `seed 1 with ${mode}: player 1 scores with real keys`);
    assert.ok(goalCount(firstPlayer) > 0, `seed 1 with ${mode}: player 1 reaches a ${GOAL} with real keys`);
    passed(
      `seed 1 with ${mode}, moved by real keys, ends with ${result.players.map((player) => player.score).join(' and ')} (${result.reason}), player 1 ${describeTally(firstPlayer)}`,
    );
    for (const drawnResult of drawnResults) {
      assert.deepEqual(drawnResult, result, `seed 1 with ${mode} ends the same with one step in seven drawn and with none drawn`);
      passed(`seed 1 with ${mode} ends the same with one step in seven drawn and with none drawn`);
    }
  }
  assert.ok(steppedWords.length > 0, 'the stepped rounds show words beside a player');
  for (const { words, covered, isInside } of steppedWords) {
    assert.ok(covered <= FIGURE_CHANGE_WORLD_PIXELS, `"${words}" leaves the figure of its player in view (${covered.toFixed(1)} world px of the figure are covered)`);
    assert.ok(isInside, `"${words}" stays inside the screen`);
  }
  const belowCount = steppedWords.filter(({ isBelow }) => isBelow).length;
  passed(`in ${OFFERED_MODES.length + 1} stepped rounds ${steppedWords.length} gains and losses appear beside the figure of their player and stay inside the screen, ${belowCount} of them below it`);
  passed(`the ground of each of these rounds learns its phases in their order: ${ROUND_PHASES.join(', ')}`);

  console.log('\nbrowser checks passed: no page errors, console errors or failed requests along the way');
} finally {
  await browser.close();
  await server.close();
}
