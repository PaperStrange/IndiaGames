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
import { LOCALE_NAMES, LOCALES, resources } from '../src/locales.js';
import { tornSampler } from '../src/looks/torn-sampler.js';
import { leaderOf, tenthsOf } from '../src/rules.js';
import { TUNING } from '../src/tuning.js';
import {
  ACT,
  ACT_COOLDOWN_SECONDS,
  ACT_KEY_NAMES,
  ACTS,
  createBots,
  describeTally,
  lessonDue,
  LONGEST_ROUND_SECONDS,
  PLAYER_KEYS,
  PLAYER_TEXTURES,
  readResult,
  readRound,
} from './game.mjs';
import { FLOORS, measureFigure, PHONE_VIEWPORT } from './look-measures.mjs';
import { openStepped, takeOverTime, watch, watchAudio } from './page.mjs';
import {
  assertBuildIsCurrent,
  CHECKED_MODE,
  createKeyHolder,
  directionKeys,
  fillText,
  isSceneActive,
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
const FULL_RUN_UP_STEPS = Math.ceil(TUNING.runUp.fullSeconds * 60) + 1;
const passed = (label) => console.log(`ok   ${label}`);

// 标题画面的触摸目标：语言控件与静音控件
const TITLE_TARGET_COUNT = 2;
// 玩家 1 的 pointer 区域是左半边
const PLAYER_ONE_AREA = { left: 0, right: WORLD.width / 2 };
const POINTER_EDGE_MARGIN = 20;
const KEYS = PLAYER_KEYS[CHECKED_MODE];
const ACT_KEYS = KEYS.map((keys) => keys.act);
const [PLAYER_ONE_KEYS] = KEYS;
// 英语里两个玩家的名字，按玩家编号排列
const PLAYER_NAMES = ['Green', 'Blue'];
// 用点按或点击开始一局的位置，world 坐标：每个玩家在自己那一侧各一个，这个高度上没有别的控件
const START_POINTS = KEYS.map((keys, index) => ({ x: WORLD.width * (0.25 + index * 0.5), y: WORLD.height * 0.7 }));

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

// 每个玩家各按一次自己的动作键，一局开始
async function pressStartKeys(page) {
  for (const key of ACT_KEYS) await page.keyboard.press(key);
}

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

// 结算画面上开始下一局的提示，每个 locale 一条
const AGAIN_TEXTS = LOCALES.map((locale) => resources[locale].translation.again);

// 结算画面是否显示着开始下一局的提示，在页面里执行
const showsAgainPrompt = (texts) =>
  window.game.scene.isActive('over') &&
  window.game.scene.getScene('over').children.list.some((object) => object.type === 'Text' && object.visible && texts.includes(object.text));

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
  }, [AGAIN_TEXTS, ACT_KEYS]);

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

// playerIndex 从 0 开始：0 是玩家 1
const waitForActCount = (target, count, playerIndex = 0) =>
  waitForGame(
    target,
    `${ACT} ${count} of player ${playerIndex + 1} starts`,
    ([expected, index]) => window.describeRound().players[index].actCount === expected,
    [count, playerIndex],
  );

// 上一次动作已经结束，动作键现在能够开始蓄力
const waitForActReady = (target, playerIndex = 0) =>
  waitForGame(target, `player ${playerIndex + 1} can ${ACT} again`, (index) => window.describeRound().players[index].canAct, playerIndex);

// 按住方向键、手指或鼠标按钮之后，等到玩家从 startX 出发移动了超过 SMALLEST_TRAVEL。side 是 1（向右）或 -1（向左）
const SMALLEST_TRAVEL = 40;
const waitForTravel = (target, label, startX, side = 1, playerIndex = 0, travel = SMALLEST_TRAVEL) =>
  waitForGame(
    target,
    `${label}: player ${playerIndex + 1} moves more than ${travel} world px`,
    ([from, direction, index, distance]) => (window.describeRound().players[index].x - from) * direction > distance,
    [startX, side, playerIndex, travel],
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

const waitPastTap = (page) => page.waitForTimeout(TUNING.input.tapMilliseconds + 100);

// heldFinger 按住不放，另一根手指点按暂停控件。touchEnd 里写出的触摸点抬起，其他的继续按住
async function pauseWithHeldFinger(page, { fingers }, heldFinger) {
  const pauseFinger = { ...(await readControlCenter(page, 'play', 'pauseControl')), id: heldFinger.id + 1 };
  await fingers('touchStart', [heldFinger]);
  await waitPastTap(page);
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
  assert.equal(await isSceneActive(page, 'pause'), true, 'a finger held into the pause leaves the round paused when it lifts');
}

// 从现在起逐帧观察教学，直到这一局结束。window.lessonRecording 里每一项是一次变化之后的样子：
// 每个玩家的 { state, clashesLostInARow, learned, text, left, right }，text 为 null 表示没有显示
const startLessonRecording = (target) =>
  target.evaluate(() => {
    const scene = window.game.scene.getScene('play');
    const recording = [];
    window.lessonRecording = recording;
    let last = '';
    const record = () => {
      if (!window.game.scene.isActive('play')) return;
      const players = window
        .describeRound()
        .players.map(({ state, clashesLostInARow, redFacesLessonSecondsLeft, learned, lesson }) => ({ state, clashesLostInARow, redFacesLessonSecondsLeft, learned, ...lesson }));
      const now = JSON.stringify(players);
      if (now !== last) recording.push(players);
      last = now;
    };
    record();
    window.game.events.on('poststep', record);
    scene.events.once('shutdown', () => window.game.events.off('poststep', record));
  });

const readLessonRecording = (target) => target.evaluate(() => window.lessonRecording);

// 每一刻，每个玩家的教学只跟随这个玩家自己做到的事与规则记在他身上的状态，并且完整地位于这个玩家那一侧
function assertLessons(recording, label, locale, input) {
  assert.ok(recording.length > 0, `${label}: the lessons were observed`);
  const sideWidth = WORLD.width / KEYS.length;
  for (const players of recording) {
    players.forEach((player, index) => {
      const { state, clashesLostInARow, learned, text, left, right } = player;
      const lesson = lessonDue(player);
      const expected = lesson === undefined ? null : lessonWords(lesson, locale, input, players.length, index);
      const situation = `who has learned "${learned.join(', ')}", has lost ${clashesLostInARow} clashes in a row and is in the state "${state}"`;
      assert.equal(text, expected, `${label}: the lesson of player ${index + 1}, ${situation}`);
      if (expected === null) return;
      assert.ok(
        left >= index * sideWidth && right <= (index + 1) * sideWidth,
        `${label}: the lesson "${expected}" of player ${index + 1} lies on that player's side (x ${Math.round(left)}..${Math.round(right)})`,
      );
    });
  }
}

// 一局里玩家 index 依次看到的教学，写成一句话
const describeLessons = (recording, index) =>
  recording
    .map((players) => players[index].text)
    .filter((text, position, texts) => text !== texts[position - 1])
    .map((text) => (text === null ? 'nothing' : `"${text.replaceAll('\n', ' ')}"`))
    .filter((text, position, texts) => texts.indexOf(text) === position)
    .join(', then ');

// 标题画面请玩家 playerIndex 按下动作键的文字
const seatPressText = (locale, playerIndex) => {
  const texts = resources[locale].translation;
  return fillText(texts.seatPress, { key: texts[ACT_KEY_NAMES[playerIndex]] });
};

// 标题画面上每个玩家的准备情况，以及每一侧显示的文字
const readSeats = (target) =>
  target.evaluate(() => {
    const scene = window.game.scene.getScene('title');
    return { ready: scene.seats.map((seat) => seat.ready), texts: scene.seatButtons.map((button) => button.text) };
  });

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
        const { left, right, top, bottom } = object.getBounds();
        return { name: object.text, fontCssPixels: parseFloat(object.style.fontSize) * object.scaleY * canvasScale, left, right, top, bottom };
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

// 时间由检查推进的时候，玩家 1 用两根手指冲撞：第一根放在图形上，所以图形留在原处；第二根按住，直到脸变红，然后两根一起抬起
async function bigDashByFingers(page, { step }, { fingers }) {
  const [{ x, y, fullDashes }] = (await readRound(page)).players;
  const steerFinger = { x, y, id: 1 };
  await fingers('touchStart', [steerFinger]);
  await fingers('touchStart', [steerFinger, { x: 200, y: 500, id: 2 }]);
  await step(FULL_RUN_UP_STEPS);
  await waitPastTap(page);
  await fingers('touchEnd', []);
  await step();
  const [after] = (await readRound(page)).players;
  assert.equal(after.fullDashes, fullDashes + 1, 'a second finger held until the face is red and lifted gives a long dash');
}

// 一个 locale 在 context 的 viewport 上的版面：用触摸依次走过标题、play、暂停与结算画面，
// 每个画面都测量并检查，返回汇总出来的一句话。这样的页面有许多个同时打开，
// 所以时间从标题画面开始就由检查推进，每个页面只画出少数几步
async function checkLayout(context, sizeLabel, locale) {
  const sizePage = await context.newPage();
  const name = `${sizeLabel} ${locale}`;
  await watch(sizePage, `sizes ${name}`);
  await sizePage.goto(`${baseUrl}?seed=7&lang=${locale}`);
  await waitForScene(sizePage, 'title');
  const stepper = await takeOverTime(sizePage);
  const touch = await createTouch(context, sizePage);
  const layouts = [];
  const measure = async (sceneKey, label, expectedTargetCount) => {
    const layout = await measureLayout(sizePage, sceneKey);
    assertLayout(layout, `${name} ${label}`, expectedTargetCount);
    layouts.push(layout);
    return layout;
  };

  // play scene 的触摸目标是暂停控件与静音控件，暂停与结算画面的是静音控件
  await measure('title', 'title', TITLE_TARGET_COUNT);
  for (const { x, y } of START_POINTS) await touch.tap(x, y);
  await stepper.waitForScene('play');
  await startLessonRecording(sizePage);
  await measure('play', 'play', 2);

  // 玩家 1 冲撞一次，没有撞到对手，他的教学留在第一项，再测量一次
  await bigDashByFingers(sizePage, stepper, touch);
  await measure('play', `play after the first long ${ACT}`, 2);

  const pauseCenter = await readControlCenter(sizePage, 'play', 'pauseControl');
  await touch.tap(pauseCenter.x, pauseCenter.y);
  await stepper.waitForScene('pause');
  await measure('pause', 'pause', 1);

  // 继续这一局，不再操作，推进到它结束，之后推进到结算画面的提示出现
  await touch.tap(WORLD.width / 2, WORLD.height / 2);
  await stepper.waitForScene('play');
  await stepToResult(stepper, name);
  const lessonRecording = await readLessonRecording(sizePage);
  assertLessons(lessonRecording, name, locale, 'touch');
  assert.ok(lessonRecording.every(([first]) => !first.learned.includes('hold') && first.text !== null), `${name}: a long ${ACT} that hits nobody leaves the first lesson of player 1 in place`);
  await measure('over', 'result', 1);
  await stepUntilAgainPrompt(stepper);
  const promptLayout = await measure('over', 'result with the prompt', 1);
  const { again, title, goalDuo } = resources[locale].translation;
  for (const words of [again, title, goalDuo]) {
    assert.ok(promptLayout.texts.some((text) => text.name === words), `${name}: the result screen shows "${words}"`);
  }

  await sizePage.close();
  return `at ${sizeLabel} in ${locale}, every screen inside the viewport, each lesson on its player's side, the game and its goal named on the result screen: ${describeSizes(layouts)}`;
}

// 时间由检查推进的时候，从此刻起前进 stepCount 步，返回此刻与每一步之后 play scene 的效果。
// 每一项记下存活的粒子数、运行中的 tween 数、玩家 playerIndex 的 texture，以及 describeEffects 的每个效果的位置。
// 玩家身上的时钟跟着图形走，所以不在里面
async function recordEffects(target, { step }, stepCount, playerIndex) {
  await target.evaluate((index) => {
    const { game } = window;
    const scene = game.scene.getScene('play');
    const ids = new Map();
    const frames = [];
    const record = () => {
      const { particleCount, effects } = window.describeEffects();
      const shown = effects.filter(({ kind }) => kind !== 'clock');
      for (const { object } of shown) if (!ids.has(object)) ids.set(object, ids.size);
      frames.push({
        particleCount,
        tweens: scene.tweens.getTweens().length,
        playerTexture: window.describeRound().players[index].texture,
        effects: shown.map(({ object, kind }) => ({
          id: ids.get(object),
          kind,
          words: object.text ?? null,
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

const wordsIn = (frames) => new Set(frames.flatMap(({ effects }) => effects.map(({ words }) => words)));

const readActCount = async (target, playerIndex) => (await readRound(target)).players[playerIndex].actCount;

// 时间由检查推进的时候，等到动作键有作用，玩家 playerIndex 快速地按一次自己的键 key，这一步里短的冲撞开始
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

// 玩家 playerIndex 在冲撞之后站住的时候按下动作键：它不增加动作次数，玩家显示喘气的 texture 与被拒绝的标记，
// 之后恢复平时的 texture。返回标记显示期间的逐帧记录。时间由检查推进，每一步都画出来并且记录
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
  assert.ok(frames.length > 0, `${label}: a refused press shows a mark`);
  assert.equal(await readActCount(page, playerIndex), actCount, `${label}: the second press does not ${ACT}`);
  assert.ok(frames.some((frame) => frame.playerTexture === textures.tired), `${label}: the player stands bent over`);
  assert.ok(frames.every((frame) => frame.distance < 1), `${label}: the mark stays on the player`);
  await stepUntilCanAct(stepper, playerIndex);
  assert.equal((await readRefusalFrame(page, playerIndex)).playerTexture, textures.usual, `${label}: the player shows ${textures.usual} afterwards`);
  await stepper.resume();
  return frames;
}

// 按住动作键：脸一点一点变红，满的时候出现 "LET GO!"；松开是一次长的冲撞。按得太久，喘不过气，没有冲撞
async function assertRunUp(page, key, playerIndex, texts) {
  const stepper = await takeOverTime(page);
  const readPlayer = async () => (await readRound(page)).players[playerIndex];
  await stepUntilCanAct(stepper, playerIndex);
  const before = await readPlayer();
  await page.keyboard.down(key);
  await stepper.step(FULL_RUN_UP_STEPS / 2);
  const half = await readPlayer();
  const fullFrames = await recordEffects(page, stepper, FULL_RUN_UP_STEPS / 2 + 2, playerIndex);
  const full = await readPlayer();
  // 玩家看到的是 texture 与 tint 合起来的样子
  assert.equal(new Set([before, half, full].map(({ faceTexture, faceTint }) => `${faceTexture} ${faceTint}`)).size, 3, 'the face follows the run-up');
  assert.ok(wordsIn(fullFrames).has(texts.signFull), `a full run-up shows "${texts.signFull}"`);
  await page.keyboard.up(key);
  await stepper.step();
  const dashing = await readPlayer();
  assert.deepEqual([dashing.fullDashes, dashing.isActing], [before.fullDashes + 1, true], 'letting go with a red face is a long dash');

  await stepUntilCanAct(stepper, playerIndex);
  const rested = await readPlayer();
  await page.keyboard.down(key);
  const longestSteps = Math.ceil((TUNING.runUp.fullSeconds + TUNING.runUp.staysFullSeconds) * 60) + 3;
  const longFrames = await recordEffects(page, stepper, longestSteps, playerIndex);
  const breathless = await readPlayer();
  assert.ok(wordsIn(longFrames).has(texts.signBreathless), `a key held for too long shows "${texts.signBreathless}"`);
  assert.deepEqual([breathless.state, breathless.actCount], ['standing', rested.actCount], 'a key held for too long gives no dash');
  await page.keyboard.up(key);
  await stepper.resume();
  passed(
    `player ${playerIndex + 1} holds ${key}: the face turns red over ${TUNING.runUp.fullSeconds} s, "${texts.signFull}" shows, letting go is a long dash, and a hold of ${(longestSteps / 60).toFixed(1)} s ends in "${texts.signBreathless}"`,
  );
}

// 从现在起记录一局的每一步，用 readRoundRecording 取回记录：
//   seconds   每一步 { secondsLeft, warm, clocks, pausedClocks, warmTexts, isLeading, openings, holes }，中间的几项按玩家编号排列
//   words     每一段玩家上面的文字：{ words, owner, covered, coveredOther, isInside }。owner 是它所属玩家的编号，两个人共有的是 null；
//             covered 是它盖住自己玩家图形的高度（共有的文字按两个图形里较大的算），coveredOther 是盖住另一个图形的高度，只用于输出。
//             片刻显示的文字量它出现的那一步；走着撞墙时停着的文字（gapSigns）量它显示的每一步，取最大值。isInside 表示它一直在画面里
//   motion    出现过 camera shake、camera flash、粒子、tween、静止的爆发图形的步数
const startRoundRecording = (target) =>
  target.evaluate((englishTexts) => {
    const play = window.game.scene.getScene('play');
    const recording = { seconds: [], words: [], motion: { shake: 0, flash: 0, particles: 0, tweens: 0, stillBursts: 0 } };
    window.roundRecording = recording;
    const records = new Map();
    // 一段文字属于谁，由让它出现的那件事决定，与文字放在哪里无关。检查在真实的 report 外面记下每件事创建的文字
    const owners = new Map();
    const ownerOf = ({ id, winner, isFullClash, player }, words, texts) => {
      if (id !== 'clash') return player;
      if (winner === null) return null;
      return isFullClash && words === texts.signLonger ? winner : 1 - winner;
    };
    // 记录开始之前已经在画面上的文字不在记录里
    const earlier = new Set(window.describeEffects().effects.map(({ object }) => object));
    const report = play.report;
    play.report = function (event) {
      const before = new Set(this.children.list);
      report.call(this, event);
      for (const object of this.children.list) {
        if (object.type === 'Text' && !before.has(object)) owners.set(object, ownerOf(event, object.text, englishTexts));
      }
    };
    const onStep = () => {
      if (!window.game.scene.isActive('play')) return;
      const { players, openings, secondsLeft } = window.describeRound();
      const { particleCount, effects } = window.describeEffects();
      const camera = play.cameras.main;
      const { motion } = recording;
      if (camera.shakeEffect.isRunning) motion.shake += 1;
      if (camera.flashEffect.isRunning) motion.flash += 1;
      if (particleCount > 0) motion.particles += 1;
      if (play.tweens.getTweens().length > 0) motion.tweens += 1;
      if (effects.some(({ kind }) => kind === 'still burst')) motion.stillBursts += 1;
      recording.seconds.push({
        secondsLeft,
        warm: players.map(({ warmSeconds }) => warmSeconds),
        clocks: players.map(({ clock }) => clock),
        pausedClocks: play.pausedClocks.map(({ visible }) => visible),
        warmTexts: players.map(({ warmText }) => warmText),
        isLeading: players.map(({ isLeading }) => isLeading),
        openings: openings.length,
        holes: play.holes.length,
      });
      const { width, height } = window.game.canvas;
      const figures = window.listFigures().players.map((figure) => figure.getBounds());
      for (const { object, kind } of effects) {
        if (kind !== 'words' || earlier.has(object)) continue;
        const { left, top, right, bottom } = object.getBounds();
        const standingFor = play.gapSigns.indexOf(object);
        const isStanding = standingFor !== -1;
        if (!records.has(object) || isStanding) {
          const owner = isStanding ? standingFor : owners.get(object);
          if (owner === undefined) throw new Error(`No player owns the words "${object.text}"`);
          // 图形与文字都高出或低于对方时算作没有盖住
          const coverOf = (box) => (right > box.left && left < box.right ? Math.max(0, Math.min(bottom, box.bottom) - Math.max(top, box.top)) : 0);
          const covers = figures.map(coverOf);
          const covered = owner === null ? Math.max(...covers) : covers[owner];
          const coveredOther = owner === null ? 0 : covers[1 - owner];
          if (!records.has(object)) {
            records.set(object, { words: object.text, owner, covered: 0, coveredOther: 0, isStanding, isInside: true });
            recording.words.push(records.get(object));
          }
          const record = records.get(object);
          record.covered = Math.max(record.covered, covered);
          record.coveredOther = Math.max(record.coveredOther, coveredOther);
        }
        if (left < 0 || top < 0 || right > width || bottom > height) records.get(object).isInside = false;
      }
    };
    window.game.events.on('poststep', onStep);
    play.events.once('shutdown', () => {
      window.game.events.off('poststep', onStep);
      delete play.report;
    });
  }, resources.en.translation);

const readRoundRecording = (target) => target.evaluate(() => window.roundRecording);

// 时间走着的那一步，正好一个玩家身上有时钟，时间是他的；没有人的时间走着的时候，两个停住的时钟都显示。
// HUD 写出每个玩家的时间与领先的玩家。每个洞在墙上留到一局结束。返回有人的时间在走的步数
function assertClocks({ seconds }, label) {
  let runningSteps = 0;
  for (let step = 1; step < seconds.length; step += 1) {
    const [before, now] = [seconds[step - 1], seconds[step]];
    // 一局结束之后的停顿里，时钟留在最后一刻的样子
    if (now.secondsLeft === before.secondsLeft) continue;
    const running = now.warm.map((warm, index) => warm > before.warm[index]);
    assert.deepEqual(now.clocks.map((clock) => clock !== null), running, `${label}, step ${step}: the clock shows on the figure of the player whose time runs`);
    assert.deepEqual(now.pausedClocks, running.map(() => !running.includes(true)), `${label}, step ${step}: both clocks are paused while no time runs`);
    const warmTexts = now.warm.map((warm, index) => fillText(resources.en.translation.playerWarm, { name: PLAYER_NAMES[index], seconds: tenthsOf(warm) }));
    assert.deepEqual(now.warmTexts, warmTexts, `${label}, step ${step}: the top line shows the warm seconds of both players`);
    const leader = leaderOf(now.warm.map((warmSeconds) => ({ warmSeconds })), TUNING);
    assert.deepEqual(now.isLeading, now.warm.map((warm, index) => index === leader), `${label}, step ${step}: the top line names the leader`);
    assert.equal(now.holes, now.openings - TUNING.doorways.length, `${label}, step ${step}: every hole shows`);
    if (running.includes(true)) runningSteps += 1;
  }
  assert.ok(runningSteps > 0, `${label}: a time runs`);
  return runningSteps;
}

// 文字出现时最多盖住图形这么多 world 像素
const LARGEST_COVER_WORLD_PIXELS = 4;
function assertWords({ words }, label) {
  assert.ok(words.length > 0, `${label}: words show beside the players`);
  for (const { words: content, owner, covered, isInside } of words) {
    const whose = owner === null ? 'both figures' : `the figure of player ${owner + 1}`;
    assert.ok(covered <= LARGEST_COVER_WORLD_PIXELS, `${label}: "${content}" leaves ${whose} in view (${covered.toFixed(1)} world px are covered)`);
    assert.ok(isInside, `${label}: "${content}" stays inside the screen`);
  }
  const largest = (values) => Math.max(...values).toFixed(1);
  return `${[...new Set(words.map(({ words: content }) => `"${content}"`))].join(', ')}; the largest cover of the own figure is ${largest(words.map(({ covered }) => covered))} world px (limit ${LARGEST_COVER_WORLD_PIXELS}), of the other figure ${largest(words.map(({ coveredOther }) => coveredOther))}`;
}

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

// 按住 keys 里的全部按键 HOLD_STEPS 步，返回按下之前与每一步之后每个玩家的位置。
// 时间由检查推进。在这段时间里，从开始的位置出发的玩家还没有走到墙与场地的边缘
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

// 结算画面上的全部文字
const readOverTexts = (target) =>
  target.evaluate(() =>
    window.game.scene.getScene('over').children.list.filter((object) => object.type === 'Text').map((object) => object.text),
  );

// 两个玩家各自的动作键：按下一个玩家的键，只有这个玩家动作
async function assertOwnActKeys(page, target, label) {
  for (const [index, key] of ACT_KEYS.entries()) {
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

// 玩家 1 用自己的键穿过两个门洞之间的地板，走到玩家 2 的面前，每一项是一个键与按住它的步数
const WALK_TO_PLAYER_TWO = [
  [PLAYER_ONE_KEYS.right, 88],
  [PLAYER_ONE_KEYS.down, 40],
  [PLAYER_ONE_KEYS.right, 40],
];

// 玩家 1 用自己的键第一次把对手扔出去，玩家 2 不动：玩家 1 的教学换成下一项，玩家 2 的教学留在原处
async function assertOneLessonEnds(page, locale) {
  const label = 'the first throw of player 1';
  const { step, stepUntil, resume } = await takeOverTime(page);
  for (const [key, stepCount] of WALK_TO_PLAYER_TWO) {
    await page.keyboard.down(key);
    await step(stepCount);
    await page.keyboard.up(key);
  }
  await page.keyboard.down(ACT_KEYS[0]);
  await step(FULL_RUN_UP_STEPS);
  await page.keyboard.up(ACT_KEYS[0]);
  await step(20);
  assert.equal((await readRound(page)).players[0].allThrows, 1, `${label} hits player 2`);
  await stepUntil('player 2 gets up from the snow', 4, () => window.describeRound().players[1].state === 'foot');
  const recording = await readLessonRecording(page);
  await resume();
  assertLessons(recording, label, locale, 'keys');
  const [before, after] = [recording[0], recording.at(-1)];
  assert.notEqual(after[0].text, before[0].text, `${label} ends the first lesson of player 1`);
  assert.equal(after[1].text, before[1].text, `${label} leaves the lesson of player 2 in place`);
  passed(`with real keys, ${label} ends that player's lesson, and player 2 still reads "${after[1].text.replaceAll('\n', ' ')}"`);
}

// 两个玩家在火的下面面对面站好
const FACE_TO_FACE = [
  { x: TUNING.fire.x - 130, y: TUNING.fire.y + 70, facing: { x: 1, y: 0 } },
  { x: TUNING.fire.x + 130, y: TUNING.fire.y + 70, facing: { x: -1, y: 0 } },
];

// 没有把对手扔出去的一次冲撞在画面上写出自己的原因。places 按玩家编号写出冲撞之前的位置与状态；
// holdSteps[index] 是玩家 index 用真实的按键蓄力多少步，两个玩家在同一步里松开，0 表示不按
async function dashFrom(page, stepper, places, holdSteps) {
  await holdAndRelease(page, stepper, places, holdSteps);
  const frames = await recordEffects(page, stepper, 40, 0);
  return { frames, words: wordsIn(frames) };
}

// 把两个玩家放到 places，用真实的按键按住 holdSteps 步，再在同一步里松开
async function holdAndRelease(page, stepper, places, holdSteps) {
  await page.evaluate((changes) => {
    const scene = window.game.scene.getScene('play');
    const rested = { state: 'foot', stateSecondsLeft: 0, safeSecondsLeft: 0, runUpSeconds: 0 };
    scene.state = { ...scene.state, players: scene.state.players.map((player, index) => ({ ...player, ...rested, ...changes[index] })) };
  }, places);
  const longest = Math.max(...holdSteps);
  const starts = holdSteps.map((count, index) => ({ key: ACT_KEYS[index], at: longest - count })).filter(({ at }) => at < longest);
  starts.sort((one, other) => one.at - other.at);
  for (const [order, { key, at }] of starts.entries()) {
    await page.keyboard.down(key);
    await stepper.step((starts[order + 1]?.at ?? longest) - at);
  }
  for (const { key } of starts) await page.keyboard.up(key);
}

// 逐步走过一次有胜负的相撞，返回图形停在原地、而规则里输的人已经飞走的最长连续步数
async function countStillSteps(page, stepper, stepCount) {
  let [longest, current, previous] = [0, 0];
  for (let step = 0; step < stepCount; step += 1) {
    await stepper.step();
    const now = await page.evaluate(() => {
      const scene = window.game.scene.getScene('play');
      const { state, x } = scene.state.players[1];
      return { isFlying: state === 'flying', drawnAt: scene.people.map(({ body }) => `${body.x},${body.y}`).join(), x };
    });
    current = now.isFlying && previous?.drawnAt === now.drawnAt && previous.x !== now.x ? current + 1 : 0;
    longest = Math.max(longest, current);
    previous = now;
  }
  return longest;
}

// 在写着两份蓄力的文字出现的那一步，记下每种颜色的像素数与它们横坐标的平均值，写进 window.inkPlaces。
// 文字的淡出是 Phaser 的 tween，tween 按 Date.now() 前进，与 stepper 的步数无关，所以文字在它出现的那一步里读取
const recordInkPlaces = (page, inks) =>
  page.evaluate((colors) => {
    const scene = window.game.scene.getScene('play');
    window.inkPlaces = null;
    const readSign = () => {
      const sign = scene.children.list.find((object) => object.type === 'Text' && /\d\.\d\d.*\d\.\d\d/.test(object.text));
      if (!sign) return;
      scene.events.off('postupdate', readSign);
      const { data, width } = sign.context.getImageData(0, 0, sign.canvas.width, sign.canvas.height);
      window.inkPlaces = colors.map((color) => {
        const wanted = [1, 3, 5].map((start) => Number.parseInt(color.slice(start, start + 2), 16));
        const columns = [];
        for (let index = 0; index < data.length; index += 4) {
          if (wanted.every((value, channel) => data[index + channel] === value)) columns.push((index / 4) % width);
        }
        return { count: columns.length, meanX: columns.reduce((sum, column) => sum + column, 0) / columns.length };
      });
    };
    scene.events.on('postupdate', readSign);
  }, inks);

// 朝着没有开口的墙走：说明走开口的那段文字在走着撞墙的整段时间里停在图形上面，松开键或者转身走开就消失
// 隔着墙叠在一起的两个人。inside 是屋里人的位置，outside 是对手的位置
const COVERED_PLACES = [
  { wall: 'the top wall', inside: { x: 640, y: 270 }, outside: { x: 640, y: 267.5 } },
  { wall: 'the left wall', inside: { x: 461, y: 400 }, outside: { x: 458.5, y: 400 } },
];

// 屋里的那个人整个画在对手上面，头旁挂着标记；两个人分开后标记收起，depth 复原
async function assertInsideOnTop(baseUrl) {
  const page = await browser.newPage({ viewport: { width: 1280, height: 720 } });
  await watch(page, 'inside on top');
  const stepper = await openStepped(page, `${baseUrl}?seed=7&lang=en`);
  await startRound(page, stepper);
  const place = async (places) => {
    await page.evaluate((changes) => {
      const scene = window.game.scene.getScene('play');
      // 对手带着保护圈：屋里人也要画在它上面
      scene.state = { ...scene.state, players: scene.state.players.map((player, index) => ({ ...player, ...changes[index] })) };
    }, places);
    await stepper.step();
    return page.evaluate(() => {
      const scene = window.game.scene.getScene('play');
      const boxOf = (object) => {
        const { x, y, width, height } = object.getBounds();
        return { x, y, width, height };
      };
      return {
        people: scene.people.map(({ body, face }, index) => ({
          depths: [body.depth, face.depth],
          markDepths: [scene.shields[index].depth, scene.refusalMarks[index].depth],
          body: boxOf(body),
          face: boxOf(face),
        })),
        sign: { shows: scene.insideSign.visible, texture: scene.insideSign.texture.key, depth: scene.insideSign.depth, box: boxOf(scene.insideSign) },
        clocks: scene.clocks.filter((clock) => clock.visible).map(boxOf),
      };
    });
  };
  const overlaps = (one, other) =>
    one.x < other.x + other.width && other.x < one.x + one.width && one.y < other.y + other.height && other.y < one.y + one.height;
  const measured = [];
  for (const { wall, inside, outside } of COVERED_PLACES) {
    for (const seat of [0, 1]) {
      const label = `player ${seat + 1} inside at ${wall}`;
      const covered = [inside, { ...outside, safeSecondsLeft: 0.5 }];
      const { people, sign, clocks } = await place(seat === 0 ? covered : covered.toReversed());
      const [own, rival] = [people[seat], people[1 - seat]];
      const rivalTop = Math.max(...rival.depths, ...rival.markDepths);
      assert.ok([...own.depths, ...own.markDepths].every((depth) => depth > rivalTop), `${label}: every part is above the rival`);
      assert.ok(sign.shows, `${label}: the sign shows`);
      assert.equal(sign.texture, `inside-${seat === 0 ? 'one' : 'two'}`, `${label}: the sign is this player's`);
      assert.ok(sign.depth > rivalTop, `${label}: the sign is above the rival`);
      const { x, y, width, height } = sign.box;
      assert.ok(x >= 0 && y >= 0 && x + width <= WORLD.width && y + height <= WORLD.height, `${label}: the sign is inside the screen`);
      const covering = [own.face, rival.face, own.body, rival.body, ...clocks].filter((box) => overlaps(sign.box, box));
      assert.deepEqual(covering, [], `${label}: the sign covers no face, figure or clock`);
      measured.push(`${label}: depths ${own.depths[0]} over ${rivalTop}, sign ${x},${y} ${width}x${height}`);

      const apart = [inside, { x: outside.x - 200, y: outside.y - 80, safeSecondsLeft: 0 }];
      const after = await place(seat === 0 ? apart : apart.toReversed());
      assert.equal(after.sign.shows, false, `${label}: apart, the sign is hidden`);
      assert.deepEqual(after.people[0].depths, after.people[1].depths, `${label}: apart, both figures share one depth`);
      assert.deepEqual(after.people[seat].markDepths, after.people[1 - seat].markDepths, `${label}: apart, both marks share one depth`);
      assert.ok(after.people[seat].depths[0] < rivalTop, `${label}: apart, the depth is back to normal`);
    }
  }
  passed(`a player inside and covered by the rival across a wall is drawn on top with a house beside the head (${measured.join('; ')})`);
  await page.close();
}

// 玩家 1 蓄满扔出玩家 2：两个杯子立刻抬起一针，MUG_BACK_STEPS 步 (0.2 秒) 之后回到原处。减少动态效果时不动
const MUG_BACK_STEPS = 12;
async function assertMugs(baseUrl, reducedMotion) {
  const label = reducedMotion ? 'reduced motion' : 'default';
  const page = await browser.newPage({ viewport: { width: 1280, height: 720 }, reducedMotion: reducedMotion ? 'reduce' : 'no-preference' });
  await watch(page, `mugs, ${label}`);
  const stepper = await openStepped(page, `${baseUrl}?seed=7&lang=en`);
  await startRound(page, stepper);
  const read = () =>
    page.evaluate(() => {
      const scene = window.game.scene.getScene('play');
      return { mugs: scene.mugs.map(({ y }) => y), throws: scene.state.players[0].allThrows };
    });
  const home = (await read()).mugs;
  const near = [FACE_TO_FACE[0], { ...FACE_TO_FACE[1], x: FACE_TO_FACE[0].x + 90 }];
  await holdAndRelease(page, stepper, near, [FULL_RUN_UP_STEPS, 0]);
  let now = await read();
  for (let count = 0; now.throws === 0 && count < 60; count += 1) {
    await stepper.step();
    now = await read();
  }
  assert.equal(now.throws, 1, `${label}: player 1 throws player 2`);
  if (reducedMotion) {
    assert.deepEqual(now.mugs, home, `${label}: the mugs stay still`);
    passed('with reduced motion a throw leaves both mugs still');
  } else {
    assert.deepEqual(now.mugs, home.map((y) => y - 6), `${label}: both mugs are one stitch up right after the throw`);
    let steps = 0;
    while (now.mugs[0] !== home[0] && steps < MUG_BACK_STEPS) {
      await stepper.step();
      steps += 1;
      now = await read();
    }
    assert.deepEqual(now.mugs, home, `${label}: both mugs are back within 0.2 s`);
    passed(`a throw lifts both mugs from y ${home.join(' and ')} by 6 px, and they are back after ${steps} steps of 1/60 s`);
  }
  await page.close();
}

// 屋里每一件东西上面站一个人时的对比度。每一项是玩家中心的位置
const PART_PLACES = [
  { part: 'the coats', x: 537, y: 304 },
  { part: 'the mugs and the shelf', x: 730, y: 304 },
  { part: 'the slippers', x: 537, y: 464 },
  { part: 'the pencil marks', x: 483, y: 394 },
];

async function assertFiguresOnParts(baseUrl) {
  const page = await browser.newPage({ viewport: { width: 1280, height: 720 } });
  await watch(page, 'figures on the parts of the room');
  const stepper = await openStepped(page, `${baseUrl}?seed=7&lang=en`);
  await startRound(page, stepper);
  const measured = [];
  for (const { part, x, y } of PART_PLACES) {
    for (const player of [0, 1]) {
      const pictures = await page.evaluate(
        ([place, index]) => {
          const scene = window.game.scene.getScene('play');
          const players = scene.state.players.map((other, seat) => ({ ...other, ...(seat === index ? place : { x: 200, y: 540 }) }));
          scene.state = { ...scene.state, players };
          scene.showRound();
          const { game } = window;
          const { gl } = game.renderer;
          const { body, face } = scene.people[index];
          const bounds = body.getBounds();
          const [left, top] = [Math.floor(bounds.x) - 12, Math.floor(bounds.y) - 12];
          const [width, height] = [Math.ceil(bounds.width) + 24, Math.ceil(bounds.height) + 24];
          const read = () => {
            game.step(game.loop.time, 0);
            // WebGL 从最下面的一行开始数
            const upward = new Uint8Array(width * height * 4);
            gl.readPixels(left, game.canvas.height - top - height, width, height, gl.RGBA, gl.UNSIGNED_BYTE, upward);
            return Array.from({ length: height }, (unused, row) => [...upward.subarray((height - 1 - row) * width * 4, (height - row) * width * 4)]).flat();
          };
          const shown = read();
          for (const object of [body, face]) scene.cameras.main.ignore(object);
          const ground = read();
          for (const object of [body, face]) object.cameraFilter &= ~scene.cameras.main.id;
          const box = { x: bounds.x - left, y: bounds.y - top, width: bounds.width, height: bounds.height };
          return { width, height, box, shown, ground };
        },
        [{ x, y, state: 'foot' }, player],
      );
      const { width, height, box, shown, ground } = pictures;
      const contrast = measureFigure({ width, height, data: shown }, { width, height, data: ground }, box);
      assert.ok(contrast >= FLOORS.figureContrast, `player ${player + 1} in front of ${part}: ${contrast.toFixed(2)} to 1`);
      measured.push(`${part} ${player + 1}: ${contrast.toFixed(2)}`);
    }
  }
  passed(`a figure in front of each part of the room keeps ${FLOORS.figureContrast} to 1 or more (${measured.join(', ')})`);
  await page.close();
}

// 玩家 2 在标题画面按下 Enter 并一直按住：一局开始之后，这个键的重复事件开始他的蓄力，松开就是一次冲撞。
// 暂停时按着的键在继续之后只送来重复事件，它不开始蓄力
async function assertHeldStart(baseUrl) {
  const page = await browser.newPage({ viewport: { width: 1280, height: 720 } });
  await watch(page, 'a key held from the title screen');
  await page.goto(`${baseUrl}?seed=7&lang=en`);
  await waitForScene(page, 'title');
  await page.keyboard.press(ACT_KEYS[0]);
  await page.keyboard.down(ACT_KEYS[1]);
  await waitForScene(page, 'play');
  assert.deepEqual((await readRound(page)).players.map(({ runUpSeconds }) => runUpSeconds), [0, 0], 'the round opens without a run-up');
  // Playwright 对已经按住的键再调用一次 down，就发送一个 repeat 为 true 的 keydown
  await page.keyboard.down(ACT_KEYS[1]);
  await waitForGame(page, 'the key held from the title loads player 2', () => window.describeRound().players[1].runUpSeconds > 0);
  assert.equal((await readRound(page)).players[0].runUpSeconds, 0, 'the held key loads player 2 only');
  await page.keyboard.up(ACT_KEYS[1]);
  await waitForActCount(page, 1, 1);
  await waitForActReady(page, 1);

  await page.keyboard.down(ACT_KEYS[1]);
  await waitForGame(page, 'a new press loads player 2', () => window.describeRound().players[1].runUpSeconds > 0);
  await page.keyboard.press('KeyP');
  await waitForScene(page, 'pause');
  await page.keyboard.press('KeyP');
  await waitForScene(page, 'play');
  await page.keyboard.down(ACT_KEYS[1]);
  await page.waitForTimeout(200);
  assert.equal((await readRound(page)).players[1].runUpSeconds, 0, 'a key held through a pause starts no run-up');
  await page.keyboard.up(ACT_KEYS[1]);
  await page.close();
  passed('a key held from the title screen into the round starts the run-up of its player, and a key held through a pause starts none');
}

async function assertGapSign(baseUrl, texts) {
  const page = await browser.newPage({ viewport: { width: 1280, height: 720 } });
  await watch(page, 'the sign of a walk against a wall');
  await page.goto(`${baseUrl}?seed=7&lang=en`);
  await waitForScene(page, 'title');
  await pressStartKeys(page);
  await waitForScene(page, 'play');
  // 这里用游戏自己的循环：片刻显示的文字按实际时间淡出
  // 场上内容是 missWall 并且清楚可见的文字，每一段是它与玩家 1 的图形的相对位置
  const readSigns = () =>
    page.evaluate((words) => {
      const scene = window.game.scene.getScene('play');
      const body = scene.people[0].body.getBounds();
      return scene.children.list
        .filter((object) => object.type === 'Text' && object.visible && object.alpha === 1 && object.text === words)
        .map((sign) => ({ offsetX: Math.round(sign.getBounds().centerX - body.centerX), isAbove: sign.getBounds().bottom <= body.top + 1 }));
    }, texts.missWall);
  const overFigure = [{ offsetX: 0, isAbove: true }];
  const walkIntoWall = async () => {
    await page.keyboard.down(PLAYER_ONE_KEYS.right);
    await waitForGame(page, 'player 1 stops at the wall', () => window.describeRound().players[0].blockedSeconds > 0);
    await page.waitForTimeout(600);
    await waitForGame(page, 'player 1 has stood at the wall for 0.6 s', () => window.describeRound().players[0].blockedSeconds >= 0.6);
    assert.deepEqual(await readSigns(), overFigure, `0.6 s after the stop "${texts.missWall}" stands over the figure`);
  };

  await startRoundRecording(page);
  // 从开始的位置向下走到开口以下，再一直向右走到墙边
  await page.keyboard.down(PLAYER_ONE_KEYS.down);
  await waitForGame(page, 'player 1 is below the doorway', (y) => window.describeRound().players[0].y >= y, TUNING.doorways[0].y + 70);
  await page.keyboard.up(PLAYER_ONE_KEYS.down);
  await walkIntoWall();
  await page.waitForTimeout(2000);
  assert.deepEqual(await readSigns(), overFigure, `2 s later, with the key down, "${texts.missWall}" still stands over the figure`);
  await page.keyboard.up(PLAYER_ONE_KEYS.right);
  await waitForGame(page, 'player 1 stops steering', () => window.describeRound().players[0].blockedSeconds === 0);
  await page.waitForTimeout(100);
  assert.deepEqual(await readSigns(), [], `soon after the key is up "${texts.missWall}" is gone`);

  await walkIntoWall();
  await page.keyboard.up(PLAYER_ONE_KEYS.right);
  await page.keyboard.down(PLAYER_ONE_KEYS.left);
  await waitForGame(page, 'player 1 walks away', () => window.describeRound().players[0].blockedSeconds === 0);
  await page.waitForTimeout(100);
  assert.deepEqual(await readSigns(), [], `a walk away from the wall ends "${texts.missWall}"`);
  await page.keyboard.up(PLAYER_ONE_KEYS.left);
  const recording = await readRoundRecording(page);
  assert.ok(recording.words.some(({ isStanding }) => isStanding), `the standing "${texts.missWall}" was measured`);
  const measured = assertWords(recording, 'a walk against a wall');
  await page.close();
  passed(`with real keys, "${texts.missWall}" stands over the figure for as long as it walks against the closed wall, and goes when the key is up or the figure walks away: ${measured}`);
}

async function assertLostReasons(baseUrl, texts) {
  const page = await browser.newPage({ viewport: { width: 1280, height: 720 } });
  await watch(page, 'the reason of a lost throw');
  await page.goto(`${baseUrl}?seed=7&lang=en`);
  await waitForScene(page, 'title');
  await pressStartKeys(page);
  await waitForScene(page, 'play');
  const stepper = await takeOverTime(page, 1);
  const holdsPattern = new RegExp(`^${fillText(texts.signHolds, { longer: '(\\d\\.\\d\\d)', shorter: '(\\d\\.\\d\\d)' })}$`);
  const readLoserLesson = async () => (await readRound(page)).players[1].lesson.text;
  // 记下整个过程里画面上出现过的图形
  await page.evaluate(() => {
    const scene = window.game.scene.getScene('play');
    window.seenTextures = new Set();
    scene.events.on('postupdate', () => {
      for (const { type, visible, texture } of scene.children.list) if (type === 'Image' && visible) window.seenTextures.add(texture.key);
    });
  });

  await startRoundRecording(page);
  await startLessonRecording(page);
  // 规则只说给输的一方：它显示在玩家 2 自己那一侧，赢的玩家 1 读不到
  const assertOnlyLoserReads = async (rule, label) => {
    const [winner, loser] = (await readRound(page)).players.map(({ lesson }) => lesson);
    assert.equal(loser.text, rule, `${label}: the loser reads the rule`);
    assert.ok(loser.left >= WORLD.width / 2 && loser.right <= WORLD.width, `${label}: the rule lies on the loser's side (x ${Math.round(loser.left)}..${Math.round(loser.right)})`);
    assert.ok(![texts.lessonLonger, texts.lessonAside].includes(winner.text), `${label}: the winner does not read the rule (${winner.text})`);
  };
  const lessonsOfLoser = [await readLoserLesson()];
  for (let clash = 1; clash <= 2; clash += 1) {
    const { words } = await dashFrom(page, stepper, FACE_TO_FACE, [FULL_RUN_UP_STEPS + 20, FULL_RUN_UP_STEPS + 4]);
    const [, longer, shorter] = [...words].map((word) => holdsPattern.exec(word)).find((match) => match !== null) ?? assert.fail(`clash ${clash} writes both holds: ${[...words].join(', ')}`);
    assert.ok(Number(longer) > Number(shorter), `clash ${clash}: ${longer} is longer than ${shorter}`);
    assert.ok(words.has(texts.signLonger), `clash ${clash} says "${texts.signLonger}" at the winner`);
    await stepper.stepUntil('player 2 gets up from the snow', 4, () => window.describeRound().players[1].state === 'foot');
    // 两张红脸带来的那几秒过去之后，规则还在，因为他输了这次相撞
    await stepper.stepUntil('the lesson of the red faces runs out', TUNING.lessons.redFacesSeconds + 1, () =>
      window.describeRound().players.every(({ redFacesLessonSecondsLeft }) => redFacesLessonSecondsLeft === 0),
    );
    lessonsOfLoser.push(await readLoserLesson());
    await assertOnlyLoserReads(clash === 1 ? texts.lessonLonger : texts.lessonAside, `after clash ${clash}`);
  }
  assertLessons(await readLessonRecording(page), 'two lost clashes', 'en', 'keys');
  assert.deepEqual(lessonsOfLoser.slice(1), [texts.lessonLonger, texts.lessonAside], 'the loser reads about the longer hold, then about the step aside');

  await holdAndRelease(page, stepper, FACE_TO_FACE, [FULL_RUN_UP_STEPS + 20, FULL_RUN_UP_STEPS + 4]);
  await recordInkPlaces(page, [tornSampler.inks.green, tornSampler.inks.blue]);
  const stillSteps = await countStillSteps(page, stepper, 30);
  // 0.15 秒是 9 步
  assert.ok(stillSteps >= 8 && stillSteps <= 9, `in a clash with a longer hold both figures stand still for 0.15 s: ${stillSteps} steps`);
  const [green, blue] = await page.evaluate(() => window.inkPlaces);
  assert.ok(green.count > 30 && blue.count > 30 && green.meanX < blue.meanX, `the number of each player has that player's colour: ${JSON.stringify({ green, blue })}`);
  passed(`with real keys, a clash with a longer hold keeps both figures still for ${stillSteps} steps, and its numbers are green (${green.count} px) and blue (${blue.count} px)`);
  await stepper.stepUntil('player 2 gets up from the snow', 4, () => window.describeRound().players[1].state === 'foot');

  const full = FULL_RUN_UP_STEPS + 4;
  const { words: sameWords } = await dashFrom(page, stepper, FACE_TO_FACE, [full, full]);
  assert.ok(sameWords.has(texts.signSame), `two equal holds say "${texts.signSame}"`);

  const [left, right] = FACE_TO_FACE;
  const snow = { ...right, state: 'snow', stateSecondsLeft: 5 };
  const field = { x: 200, y: 540, facing: { x: 1, y: 0 } };
  const reasons = [
    { row: 4, sign: texts.missDown, places: [field, { ...snow, x: 380, y: 540 }] },
    { row: 4, sign: texts.missSafe, places: [left, { ...right, safeSecondsLeft: 5 }] },
    { row: 6, sign: texts.missWall, places: [{ x: TUNING.walls.left - 60, y: TUNING.fire.y, facing: { x: 1, y: 0 } }, right] },
    { row: 7, sign: texts.missNobody, places: [field, { ...right, x: 1100, y: 540 }] },
  ];
  for (const { row, sign, places } of reasons) {
    const { words } = await dashFrom(page, stepper, places, [full, 0]);
    assert.ok(words.has(sign), `row ${row} says "${sign}": ${[...words].join(', ')}`);
  }

  // 第 9 行：站住的时候圆环逐步合上；这时按下并一直按住的键，在圆环合上之后开始蓄力
  await dashFrom(page, stepper, [field, { ...right, x: 1100, y: 540 }], [2, 0]);
  await stepUntilCanAct(stepper, 0);
  await pressToAct(page, stepper, ACT_KEYS[0], 0);
  await stepper.stepUntil('player 1 stands', 1, () => window.describeRound().players[0].state === 'standing');
  await page.keyboard.down(ACT_KEYS[0]);
  const ringTextures = new Set();
  const readRing = () =>
    page.evaluate(() => {
      const [ring] = window.game.scene.getScene('play').standRings;
      return { shows: ring.visible, texture: ring.texture.key };
    });
  for (let ring = await readRing(); ring.shows; ring = await readRing()) {
    ringTextures.add(ring.texture);
    await stepper.step();
  }
  assert.equal(ringTextures.size, 4, `the ring closes in four steps: ${[...ringTextures].join(', ')}`);
  await stepper.step(3);
  assert.ok((await readRound(page)).players[0].runUpSeconds > 0, 'a held key starts the run-up when the ring is closed');
  await page.keyboard.up(ACT_KEYS[0]);
  // 第 1、2、4、6、9 行各自的图形
  const signTextures = ['ring', 'star', 'puff', 'player-flat', 'ring-close-1', 'ring-close-4'];
  const seen = await page.evaluate((keys) => keys.filter((key) => window.seenTextures.has(key)), signTextures);
  assert.deepEqual(seen, signTextures, 'each of the rows 1, 2, 4, 6 and 9 shows its picture');
  const measured = assertWords(await readRoundRecording(page), 'the reason of a lost throw');
  passed(`words beside two figures that stand close: ${measured}`);
  await page.close();
  passed(
    `with real keys a lost throw names its reason: "${texts.signLonger}" with both holds, "${texts.signSame}", ${reasons.map(({ sign }) => `"${sign}"`).join(', ')} and a ring that closes in ${ringTextures.size} steps; the loser of two clashes reads "${lessonsOfLoser[1].replaceAll('\n', ' ')}" and then "${lessonsOfLoser[2].replaceAll('\n', ' ')}"`,
  );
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

// 减少动态效果时，记录下来的每一帧都必须没有粒子、没有 tween，每个效果从出现到消失都停在原处
function assertStillEffects(frames, label, expectedKinds) {
  const firstSeen = new Map();
  for (const frame of frames) {
    assert.equal(frame.particleCount, 0, `${label}: no live particle`);
    assert.equal(frame.tweens, 0, `${label}: no running tween`);
    for (const effect of frame.effects) {
      if (!firstSeen.has(effect.id)) firstSeen.set(effect.id, effect);
      assert.deepEqual(effect, firstSeen.get(effect.id), `${label}: a ${effect.kind} stays exactly as it first appeared`);
    }
  }
  const seenKinds = new Set([...firstSeen.values()].map((effect) => effect.kind));
  for (const kind of expectedKinds) assert.ok(seenKinds.has(kind), `${label}: a ${kind} shows what happened`);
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

const english = resources.en.translation;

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

  await pressStartKeys(page);
  await waitForScene(page, 'play');
  await startLessonRecording(page);
  assert.equal((await readRound(page)).players.length, KEYS.length, `the round has ${KEYS.length} players`);
  passed(`${ACT_KEYS.join(' and ')} start a round`);

  await waitForMuteTexture(page, 'play', 'sound-off');
  await page.keyboard.press('KeyM');
  await waitForMuteTexture(page, 'play', 'sound-on');
  passed('the round starts with the sound still off, and M during play turns it back on');

  const [playerBeforeMove] = (await readRound(page)).players;
  await page.keyboard.down(PLAYER_ONE_KEYS.right);
  await page.waitForTimeout(400);
  await waitForTravel(page, `holding ${PLAYER_ONE_KEYS.right}`, playerBeforeMove.x);
  await page.keyboard.up(PLAYER_ONE_KEYS.right);
  passed(`holding ${PLAYER_ONE_KEYS.right} moves player 1 right`);

  const { act } = PLAYER_ONE_KEYS;
  const livelyFrames = await recordAct(page, act, 18, 0);
  assert.ok(livelyFrames.some((frame) => frame.particleCount > 0), `by default a ${ACT} sends out particles`);
  assert.ok(livelyFrames.some((frame) => frame.playerTexture === PLAYER_TEXTURES[0].acting), `the player shows the figure of a ${ACT}`);
  assert.ok(wordsIn(livelyFrames).has(english.missSmall), `a short press says "${english.missSmall}"`);
  passed(`by default the start prompt blinks, and a short press of ${act} ${ACTS} with particles and "${english.missSmall}"`);

  await assertRunUp(page, act, 0, english);

  const refusalFrames = await assertRefusedAct(page, act, 0, 'player 1');
  assert.ok(refusalFrames.some((frame) => frame.markScale > 1), 'by default the mark of a refused press moves');
  passed(`a press while player 1 stands after a ${ACT} is refused: the player stands bent over with a mark for ${refusalFrames.length} frames, and is itself again afterwards`);

  // 第一次按下之后的几次都在冲撞与站住的时间里，所以全部被拒绝。'refuse' 是两个音，每一次被拒绝的按下至少创建两个 OscillatorNode
  const pressStepper = await takeOverTime(page);
  await pressToAct(page, pressStepper, act, 0);
  const actCountInARow = await readActCount(page, 0);
  const refusalNotes = [];
  for (let press = 0; press < 9; press += 1) refusalNotes.push(await pressAndCountOscillators(act));
  assert.equal(await readActCount(page, 0), actCountInARow, 'every later press in a row is refused');
  await pressStepper.resume();
  assert.ok(refusalNotes.every((count) => count >= 2), `each refused press plays its two notes (oscillators of each press: ${refusalNotes.join(', ')})`);
  passed(`${refusalNotes.length} refused presses in a row each play their sound (oscillators of each press: ${refusalNotes.join(', ')})`);
  await waitForActReady(page);

  // 按住动作键的时候暂停：蓄力放下，继续之后也没有冲撞
  const pauseStepper = await takeOverTime(page);
  const actCountBeforePause = await readActCount(page, 0);
  await page.keyboard.down(act);
  await pauseStepper.step(20);
  assert.ok((await readRound(page)).players[0].runUpSeconds > 0, 'the run-up is under way before the pause');
  await page.keyboard.press('KeyP');
  await pauseStepper.waitForScene('pause');
  await pauseStepper.resume();
  const secondsLeftWhenPaused = (await readRound(page)).secondsLeft;
  // 暂停画面的静音控件覆盖在 play scene 的静音控件上面，两个控件显示同一个状态
  await page.keyboard.press('KeyM');
  await waitForMuteTexture(page, 'pause', 'sound-off');
  await waitForMuteTexture(page, 'play', 'sound-off');
  await page.keyboard.press('KeyM');
  await waitForMuteTexture(page, 'pause', 'sound-on');
  await waitForMuteTexture(page, 'play', 'sound-on');
  await page.waitForTimeout(300);
  assert.equal(await isSceneActive(page, 'pause'), true, 'M keeps the round paused');
  assert.equal((await readRound(page)).secondsLeft, secondsLeftWhenPaused, 'the round clock stands still while paused');
  await page.keyboard.press('KeyP');
  await waitForScene(page, 'play');
  await page.waitForTimeout(200);
  await page.keyboard.up(act);
  await page.waitForTimeout(200);
  const [afterPause] = (await readRound(page)).players;
  assert.deepEqual([afterPause.runUpSeconds, afterPause.actCount], [0, actCountBeforePause], 'a pause drops the run-up, and the key gives no dash afterwards');
  passed('P pauses and resumes the round, drops a run-up without a dash, and M mutes and unmutes while the round is paused');

  // 用实际时间玩完的一局，两个玩家由 bot 操作。bot 多久决定一次跟随机器的快慢，每次的成绩都不同；
  // 用真实的按键得到成绩，由最后几局由检查推进的 seed 1 证明
  await startResultRecording(page);
  await sleepWhenResultShows(page);
  const hold = createKeyHolder(page);
  const checkClock = followRoundClock('a round in real time');
  const bots = createBots(7);
  while (!(await isSceneActive(page, 'over'))) {
    const round = await readRound(page);
    checkClock(round);
    if (round) {
      const wanted = new Set();
      for (const [index, keys] of KEYS.entries()) {
        const decision = bots[index](round, index);
        for (const code of directionKeys(keys, decision)) wanted.add(code);
        if (decision.act) wanted.add(keys.act);
      }
      await hold(wanted);
    }
    await page.waitForTimeout(50);
  }
  await hold(new Set());
  const result = await readResult(page);
  assert.equal(result.mode, CHECKED_MODE);
  passed(`a full round in real time reaches the result screen (${result.reason}; ${result.players.map(describeTally).join(' / ')})`);
  const lessonRecording = await readLessonRecording(page);
  assertLessons(lessonRecording, 'a round in real time', 'en', 'keys');
  passed(`the lessons of player 1 read ${describeLessons(lessonRecording, 0)}`);

  // 停留时间里按下动作键并一直按住：提示出现之后，这个键的重复事件不开始下一局
  const resultStepper = await takeOverTime(page);
  await page.keyboard.down(act);
  await stepUntilAgainPrompt(resultStepper);
  await page.keyboard.down(act);
  await resultStepper.step(18);
  assert.equal(await isSceneActive(page, 'over'), true, 'a key held through the hold does not start the next round');
  await page.keyboard.up(act);
  await resultStepper.resume();
  await waitForMuteTexture(page, 'over', 'sound-on');
  await page.keyboard.press('KeyM');
  await waitForMuteTexture(page, 'over', 'sound-off');
  await page.keyboard.press('KeyM');
  await waitForMuteTexture(page, 'over', 'sound-on');
  await page.waitForTimeout(300);
  assert.equal(await isSceneActive(page, 'over'), true, 'M keeps the result screen');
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
  // gamepad 的按钮调用同一个 pressStart()。这里在没有手势的页面里调用它，然后按下在游戏里没有动作的 K
  const quietContext = await browser.newContext({ viewport: { width: 1280, height: 720 } });
  const quietPage = await quietContext.newPage();
  await watch(quietPage, 'start without a gesture');
  const quiet = await watchAudio(quietContext, quietPage);
  await quietPage.goto(`${baseUrl}?seed=7&lang=en`);
  await waitUntil(() => quiet.evaluate("Boolean(window.game?.scene.isActive('title'))"), 'the title screen shows');
  await quiet.evaluate("for (const index of [0, 1]) window.game.scene.getScene('title').pressStart(index, 'pad')");
  await waitUntil(() => quiet.evaluate("window.game.scene.isActive('play')"), 'a round starts without a gesture');
  assert.equal(await quiet.evaluate('navigator.userActivation.hasBeenActive'), false, 'the browser has counted no gesture');
  assert.equal(quiet.audio.state, 'suspended', 'without a gesture the browser keeps the sound suspended');
  const quietNodeCount = quiet.audio.nodeCount;
  await quietPage.keyboard.press('KeyK');
  await waitUntil(() => quiet.audio.state === 'running' && quiet.audio.nodeCount > quietNodeCount, 'the first key press starts the sound');
  assert.equal(await quiet.evaluate("window.game.scene.isActive('play')"), true, 'the round goes on when the sound joins');
  passed('a round starts without a gesture, and the first key press after that starts the sound');
  await quietContext.close();

  // ---------- 桌面：两个玩家的键 ----------
  const duoPage = await browser.newPage({ viewport: { width: 1280, height: 720 } });
  await watch(duoPage, 'two players, keyboard');
  await duoPage.goto(`${baseUrl}?seed=7&lang=en`);
  await waitForScene(duoPage, 'title');
  assert.deepEqual((await readSeats(duoPage)).ready, [false, false], 'no player is ready before a press');

  // 玩家 1 按两次，标题画面不变；玩家 2 按下之后一局才开始
  const seatsAfterPlayerOne = { ready: [true, false], texts: [english.seatReady, seatPressText('en', 1)] };
  for (let press = 1; press <= 2; press += 1) {
    await duoPage.keyboard.press(ACT_KEYS[0]);
    await duoPage.waitForTimeout(300);
    assert.equal(await isSceneActive(duoPage, 'title'), true, `press ${press} of player 1 alone starts no round`);
    assert.deepEqual(await readSeats(duoPage), seatsAfterPlayerOne, 'the side of player 1 shows that player as ready');
  }
  await duoPage.keyboard.press(ACT_KEYS[1]);
  await waitForScene(duoPage, 'play');
  passed('one press alone starts no round and shows that player as ready, and the round begins when the other player presses too');

  await startLessonRecording(duoPage);
  const duoStart = await readRound(duoPage);
  assert.ok(duoStart.players[0].x < WORLD.width / 2 && duoStart.players[1].x > WORLD.width / 2, 'player 1 starts left, player 2 right');

  const apartFrames = await holdKeysAndRecord(duoPage, duoPage, [KEYS[0].right, KEYS[1].left]);
  const apartCount = countFramesMovingApart(apartFrames, [{ x: 1, y: 0 }, { x: -1, y: 0 }]);
  const verticalFrames = await holdKeysAndRecord(duoPage, duoPage, [KEYS[0].up, KEYS[1].down]);
  const verticalCount = countFramesMovingApart(verticalFrames, [{ x: 0, y: -1 }, { x: 0, y: 1 }]);
  assert.deepEqual([apartCount, verticalCount], [HOLD_STEPS, HOLD_STEPS], 'keys of both players held together move both players in every step');
  passed(`D + ArrowLeft move player 1 right and player 2 left, W + ArrowDown move them up and down, both in each of ${HOLD_STEPS} steps`);

  await assertOwnActKeys(duoPage, duoPage, 'two players');
  passed(`${ACT_KEYS[0]} ${ACTS} only player 1 and ${ACT_KEYS[1]} only player 2`);

  await assertRunUp(duoPage, ACT_KEYS[1], 1, english);
  await assertRefusedAct(duoPage, ACT_KEYS[1], 1, 'player 2');
  passed(`a press of player 2 while standing after a ${ACT} shows the bent figure and the mark on player 2`);

  // 两个 bot 用键盘玩到这一局结束，时间由检查推进。最后一秒里两个玩家不停地按动作键，结算画面出现之后继续按
  const pressBothActKeys = async () => {
    for (const key of ACT_KEYS) await duoPage.keyboard.press(key);
  };
  await startResultRecording(duoPage);
  const duoHold = createKeyHolder(duoPage);
  const duoBots = createBots(3);
  const duoStepper = await takeOverTime(duoPage);
  for (let round = await readRound(duoPage); round !== null; round = await readRound(duoPage)) {
    const isLastSecond = round.secondsLeft < 1;
    const wanted = new Set();
    for (const [index, keys] of KEYS.entries()) {
      const decision = duoBots[index](round, index);
      for (const code of directionKeys(keys, decision)) wanted.add(code);
      if (decision.act && !isLastSecond) wanted.add(keys.act);
    }
    await duoHold(wanted);
    if (isLastSecond) await pressBothActKeys();
    await duoStepper.step(3);
  }
  assert.equal(await isSceneActive(duoPage, 'over'), true, 'the round reaches the result screen');
  await pressBothActKeys();
  await duoHold(new Set());
  await duoStepper.resume();
  const duoResult = await readResult(duoPage);
  const expectedLeader = leaderOf(duoResult.players, TUNING);
  assert.equal(duoResult.leader, expectedLeader, 'the winner is the player with more warm seconds');
  const overTexts = await readOverTexts(duoPage);
  for (const [index, { warmSeconds, throws }] of duoResult.players.entries()) {
    const line = fillText(english.resultPlayer, { name: PLAYER_NAMES[index], seconds: tenthsOf(warmSeconds), throws });
    assert.ok(overTexts.includes(line), `the result screen shows "${line}"`);
  }
  const verdict = expectedLeader === null ? english.resultTie : fillText(english.resultLeader, { name: PLAYER_NAMES[expectedLeader] });
  assert.ok(overTexts.includes(verdict) && overTexts.includes(english.goalDuo), `the result screen says "${verdict}" and how a round is won`);
  passed(`the result screen gives ${duoResult.players.map(describeTally).join(' / ')}, "${verdict}" and the goal of the round`);

  const duoLessons = await readLessonRecording(duoPage);
  assertLessons(duoLessons, 'two players', 'en', 'keys');
  passed(
    `every change of a lesson follows that player's own action, on that player's side: player 1 reads ${describeLessons(duoLessons, 0)}; player 2 reads ${describeLessons(duoLessons, 1)}`,
  );

  // 两个玩家继续不停地按动作键，直到下一局开始
  while ((await readResultRecording(duoPage)).nextRoundAt === null) {
    await pressBothActKeys();
    await duoPage.waitForTimeout(50);
  }
  const duoResultRecording = await readResultRecording(duoPage);
  assertResultHold(duoResultRecording, 'two players', false);
  const { shownAt, promptAt, nextRoundAt, pressTimes } = duoResultRecording;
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

  // 玩家 2 先按下，换一次语言，他仍然是准备好的样子；玩家 1 按下之后一局开始
  await togetherPage.keyboard.press(ACT_KEYS[1]);
  await waitForGame(togetherPage, 'player 2 is ready', () => window.game.scene.getScene('title').seats[1].ready);
  await togetherPage.keyboard.press('KeyL');
  const japanese = resources.ja.translation;
  await waitForGame(
    togetherPage,
    'the title screen shows in the next language',
    (text) => window.game.scene.isActive('title') && window.game.scene.getScene('title').seatButtons[1].text === text,
    japanese.seatReady,
  );
  const expectedSeats = { ready: [false, true], texts: [seatPressText('ja', 0), japanese.seatReady] };
  assert.deepEqual(await readSeats(togetherPage), expectedSeats, 'a player who is ready stays ready when the language changes');
  await togetherPage.keyboard.press(ACT_KEYS[0]);
  await waitForScene(togetherPage, 'play');
  passed('player 2 can press first, stays ready through a change of language, and the press of player 1 starts the round');

  await startLessonRecording(togetherPage);
  await assertOneLessonEnds(togetherPage, 'ja');
  const keyTimes = 8;
  await assertActsTogether(togetherPage, keyTimes, `${ACT_KEYS.join(' and ')} together`, () =>
    Promise.all(ACT_KEYS.map((key) => togetherPage.keyboard.press(key))),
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
    `both players ${ACT} at the same moment ${keyTimes} times by ${ACT_KEYS.join(' and ')} and ${stepTimes} times inside one game step, and the round goes on each time`,
  );
  await togetherPage.close();

  await assertLostReasons(baseUrl, english);
  await assertGapSign(baseUrl, english);
  await assertHeldStart(baseUrl);
  await assertInsideOnTop(baseUrl);
  await assertMugs(baseUrl, false);
  await assertMugs(baseUrl, true);
  await assertFiguresOnParts(baseUrl);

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

    // 第一次点击在玩家 1 那一侧，它让 frame 得到键盘焦点，然后玩家 2 用按键开始
    const canvasBox = await frame.locator('canvas').boundingBox();
    const startPoint = toPagePoint(canvasBox, START_POINTS[0].x, START_POINTS[0].y);
    await host.mouse.click(startPoint.x, startPoint.y);
    assert.equal(await frameHasFocus(), true, `${variant} frame: the first click gives the frame keyboard focus`);
    await host.keyboard.press(ACT_KEYS[1]);
    await waitForScene(frame, 'play');

    const frames = await holdKeysAndRecord(host, frame, [KEYS[0].right, KEYS[1].left]);
    assert.equal(countFramesMovingApart(frames, [{ x: 1, y: 0 }, { x: -1, y: 0 }]), HOLD_STEPS, `${variant} frame: D and ArrowLeft move both players in every step`);
    await assertOwnActKeys(host, frame, `${variant} frame`);
    passed(`in a ${variant} frame the first click gives the game keyboard focus: D and ArrowLeft move both players in each of ${HOLD_STEPS} steps, and ${ACT_KEYS.join(' and ')} ${ACT} each player`);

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

  // ---------- 触屏：游戏嵌入别的页面的 frame ----------
  const tablet = await browser.newContext({ viewport: { width: 1024, height: 768 }, hasTouch: true, isMobile: true });
  for (const [variant, frameAttributes] of Object.entries(FRAME_VARIANTS)) {
    const host = await tablet.newPage();
    await watch(host, `${variant} frame, touch`);
    await host.setContent(hostPage(frameAttributes));
    const frame = host.frame({ name: 'game' });
    await waitForScene(frame, 'title');
    const touch = await createTouch(tablet, host, frame);
    for (const { x, y } of START_POINTS) await touch.tap(x, y);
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
    passed(
      `in a ${variant} frame on a touch screen a tap on each side starts the round and a held finger steers (${fingerTravel} world px); measured after the tap: keyboard focus ${hasFocusAfterTap}, ${PLAYER_ONE_KEYS.right} moves player 1 ${keyTravel} world px`,
    );
    await host.close();
  }
  await tablet.close();

  // ---------- 桌面：玩家要求减少动态效果 ----------
  const calmContext = await browser.newContext({ viewport: { width: 1280, height: 720 }, reducedMotion: 'reduce' });
  const calmPage = await calmContext.newPage();
  await watch(calmPage, 'reduced motion');
  await calmPage.goto(`${baseUrl}?seed=7&lang=en`);
  await waitForScene(calmPage, 'title');
  await assertSceneStandsStill(calmPage, 'title', 'reduced motion, title screen');
  await calmPage.keyboard.press(ACT_KEYS[0]);
  await waitForGame(calmPage, 'player 1 is ready', () => window.game.scene.getScene('title').seats[0].ready);
  await assertSceneStandsStill(calmPage, 'title', 'reduced motion, title screen with one player ready');
  await calmPage.keyboard.press(ACT_KEYS[1]);
  await waitForScene(calmPage, 'play');
  const [calmOne, calmTwo] = (await readRound(calmPage)).players;
  assert.notEqual(calmTwo.texture, calmOne.texture, 'the two players look different');
  for (const [index, key] of ACT_KEYS.entries()) {
    const actFrames = await recordAct(calmPage, key, 27, index);
    assertStillEffects(actFrames, `reduced motion, ${ACT} of player ${index + 1}`, ['still burst', 'words']);
    assert.ok(actFrames.some((frame) => frame.playerTexture === PLAYER_TEXTURES[index].acting), `reduced motion: player ${index + 1} shows the figure of a ${ACT}`);
  }
  const calmRefusalFrames = await assertRefusedAct(calmPage, ACT_KEYS[0], 0, 'reduced motion, player 1');
  assert.ok(
    calmRefusalFrames.every((frame) => frame.markScale === 1 && frame.tweens === 0),
    'reduced motion: the mark of a refused press keeps its size and runs no tween',
  );
  passed(`with reduced motion the title screen stands still, a ${ACT} shows a still burst and still words, and a refused press a still mark (${calmRefusalFrames.length} frames observed)`);

  // 两个 bot 玩到这一局结束：画面不摇晃、不闪光，没有粒子与 tween，结算画面同样静止
  await startResultRecording(calmPage);
  await startRoundRecording(calmPage);
  const calmStepper = await takeOverTime(calmPage);
  await playToEnd(calmPage, calmStepper.step, { seed: 2 });
  await stepUntilAgainPrompt(calmStepper);
  await calmStepper.resume();
  const calmRecording = await readRoundRecording(calmPage);
  const { stillBursts: calmBurstSteps, ...calmMotion } = calmRecording.motion;
  assert.deepEqual(calmMotion, { shake: 0, flash: 0, particles: 0, tweens: 0 }, 'reduced motion: a whole round shows no moving effect');
  assert.ok(calmBurstSteps > 0, 'reduced motion: the events show still bursts');
  assertClocks(calmRecording, 'reduced motion');
  const calmWords = assertWords(calmRecording, 'reduced motion');
  const calmHoldFrameCount = assertResultHold(await readResultRecording(calmPage), 'reduced motion', true);
  await assertSceneStandsStill(calmPage, 'over', 'reduced motion, result screen with the prompt');
  passed(
    `with reduced motion a round of ${calmRecording.seconds.length} steps shows ${calmWords} and still bursts, with no camera shake, flash, particle or tween, and the result screen stands still (${calmHoldFrameCount} frames of the hold observed)`,
  );
  await calmContext.close();

  // ---------- 手机横屏与 1280×800：每个画面的版面，三种语言各用一个页面，同时进行。还有两个玩家都不动的一局 ----------
  const phone = await browser.newContext({ viewport: PHONE_VIEWPORT, hasTouch: true, isMobile: true });
  const desktopTouch = await browser.newContext({ viewport: { width: 1280, height: 800 }, hasTouch: true });
  const playDraw = async () => {
    const drawPage = await browser.newPage({ viewport: { width: 1280, height: 720 } });
    await watch(drawPage, 'a draw');
    const stepper = await openStepped(drawPage, `${baseUrl}?seed=7&lang=en`);
    await startRound(drawPage, stepper);
    await stepToResult(stepper, 'a draw');
    const draw = { result: await readResult(drawPage), texts: await readOverTexts(drawPage) };
    await drawPage.close();
    return draw;
  };
  const [draw, ...sizeSummaries] = await Promise.all([
    playDraw(),
    ...LOCALES.map((locale) => checkLayout(phone, '844x390', locale)),
    checkLayout(desktopTouch, '1280x800', 'en'),
  ]);
  for (const summary of sizeSummaries) passed(summary);
  await desktopTouch.close();
  assert.deepEqual(draw.result.players.map(({ warmSeconds }) => warmSeconds), [0, 0], 'two players who stand still get no warm second');
  assert.equal(draw.result.leader, null, 'a draw has no winner');
  assert.ok(draw.texts.includes(english.resultTie), 'the result screen names the draw');
  passed(`two players who stand still end with "${english.resultTie}"`);

  // ---------- 手机横屏：触摸 ----------
  const touchPage = await phone.newPage();
  await watch(touchPage, 'touch');
  const { audio: touchAudio } = await watchAudio(phone, touchPage);
  await touchPage.goto(`${baseUrl}?seed=7&lang=en`);
  await waitForScene(touchPage, 'title');
  const touch = await createTouch(phone, touchPage);
  const { fingers, tap } = touch;

  const titleMute = await readControlCenter(touchPage, 'title', 'muteControl');
  assert.equal(touchAudio.state, 'suspended', 'the sound waits for the first tap');
  await tap(titleMute.x, titleMute.y);
  await waitForMuteTexture(touchPage, 'title', 'sound-off');
  await waitUntil(() => touchAudio.state === 'running', 'the first tap, on the mute control, starts the audio context');
  assert.deepEqual((await readSeats(touchPage)).ready, [false, false], 'a tap on the mute control makes no player ready');

  // 玩家 2 先点按自己那一侧：标题画面留着，直到玩家 1 也点按
  await tap(START_POINTS[1].x, START_POINTS[1].y);
  await touchPage.waitForTimeout(300);
  assert.equal(await isSceneActive(touchPage, 'title'), true, 'a tap of player 2 alone starts no round');
  assert.deepEqual((await readSeats(touchPage)).ready, [false, true], 'a tap on the right half belongs to player 2');
  await tap(START_POINTS[0].x, START_POINTS[0].y);
  await waitForScene(touchPage, 'play');
  passed('a tap on one half alone starts no round, and a tap on each half starts it');

  // 误触发的动作会留在 actCount 里。静音控件在玩家 2 的那一半，所以比较的是全部玩家
  const readActCounts = async () => (await readRound(touchPage)).players.map((player) => player.actCount);
  await waitForMuteTexture(touchPage, 'play', 'sound-off');
  const playMute = await readControlCenter(touchPage, 'play', 'muteControl');
  await tap(playMute.x, playMute.y);
  await waitForMuteTexture(touchPage, 'play', 'sound-on');
  assert.deepEqual(await readActCounts(), [0, 0], `a tap on the mute control does not ${ACT}`);
  passed('a tap on the mute control turns the sound off on the title screen and back on during play');

  // 两根手指同时按下：左半边的一根在玩家 1 的左边，右半边的一根在玩家 2 的右边
  const beforeTwoFingers = (await readRound(touchPage)).players;
  const leftFinger = { x: 80, y: beforeTwoFingers[0].y, id: 1 };
  const rightFinger = { x: WORLD.width - 80, y: beforeTwoFingers[1].y, id: 2 };
  await fingers('touchStart', [leftFinger, rightFinger]);
  await touchPage.waitForTimeout(600);
  await waitForTravel(touchPage, 'a finger held in the left half', beforeTwoFingers[0].x, -1, 0);
  await waitForTravel(touchPage, 'a finger held in the right half', beforeTwoFingers[1].x, 1, 1);
  assert.deepEqual(await readActCounts(), [0, 0], `held fingers do not ${ACT}`);
  passed('two fingers held at once steer both players to their own sides, without a dash');

  // 右半边再按下一根手指并按住：只有玩家 2 蓄力，抬起时他冲撞
  const holdFinger = { x: WORLD.width * 0.75, y: WORLD.height * 0.75, id: 3 };
  const fingerStepper = await takeOverTime(touchPage);
  await fingers('touchStart', [leftFinger, rightFinger, holdFinger]);
  await fingerStepper.step(FULL_RUN_UP_STEPS);
  const holding = (await readRound(touchPage)).players;
  assert.deepEqual(holding.map(({ runUpSeconds }) => runUpSeconds >= TUNING.runUp.fullSeconds - 1e-6), [false, true], 'a second finger in the right half loads player 2 only');
  await fingers('touchEnd', [holdFinger]);
  await fingerStepper.step();
  assert.deepEqual((await readRound(touchPage)).players.map(({ fullDashes }) => fullDashes), [0, 1], 'lifting the second finger is a long dash of player 2 only');
  await fingers('touchEnd', []);
  await fingerStepper.resume();
  passed(`a second finger in the right half holds until the face of player 2 is red, and lifting it ${ACTS} only player 2`);

  // 左半边一次快速 tap：只有玩家 1 动作
  await waitForActReady(touchPage);
  await waitForActReady(touchPage, 1);
  await tap(WORLD.width * 0.25, WORLD.height * 0.75);
  await waitForActCount(touchPage, 1);
  assert.deepEqual(await readActCounts(), [1, 1], `a quick tap in the left half ${ACTS} only player 1`);
  passed(`a quick tap in the left half ${ACTS} only player 1`);

  const pauseControl = await readControlCenter(touchPage, 'play', 'pauseControl');
  await tap(pauseControl.x, pauseControl.y);
  await waitForScene(touchPage, 'pause');
  const pauseMute = await readControlCenter(touchPage, 'pause', 'muteControl');
  await tap(pauseMute.x, pauseMute.y);
  await waitForMuteTexture(touchPage, 'pause', 'sound-off');
  await waitForMuteTexture(touchPage, 'play', 'sound-off');
  await touchPage.waitForTimeout(300);
  assert.equal(await isSceneActive(touchPage, 'pause'), true, 'a tap on the mute control keeps the round paused');
  await tap(WORLD.width / 2, WORLD.height / 2);
  await waitForScene(touchPage, 'play');
  passed('the pause control pauses, a tap on the mute control mutes while the round stays paused, and a tap elsewhere resumes');

  // 玩家 1 的手指按着的时候这一局暂停，他在暂停画面上抬起手指。继续之后，按住右半边的手指只为玩家 2 转向，
  // 先向左，再向右：如果它也为玩家 1 转向，玩家 1 会向右移动
  for (const { pause, fingerX, side, travel } of [
    { pause: pauseWithHeldFinger, fingerX: 700, side: -1, travel: 160 },
    { pause: pauseBeforeHeldFinger, fingerX: 1200, side: 1, travel: SMALLEST_TRAVEL },
  ]) {
    await pause(touchPage, touch, leftFinger);
    await checkLiftKeepsPause(touchPage, touch, leftFinger);
    await tap(START_POINTS[0].x, START_POINTS[0].y);
    await waitForScene(touchPage, 'play');
    const before = (await readRound(touchPage)).players;
    await fingers('touchStart', [{ x: fingerX, y: before[1].y, id: 1 }]);
    await touchPage.waitForTimeout(400);
    await waitForTravel(touchPage, 'after the pause, a finger held in the right half', before[1].x, side, 1, travel);
    const after = (await readRound(touchPage)).players;
    await fingers('touchEnd', []);
    const strayTravel = Math.round(after[0].x - before[0].x);
    assert.ok(strayTravel < SMALLEST_TRAVEL, `${pause.name}: after the pause, a finger in the right half leaves player 1 alone (moved ${strayTravel} toward it)`);
  }
  passed('after a pause with a held finger, or with a finger pressed in the frame of the pause, the round stays paused when it lifts, and a finger in the right half steers player 2 alone');

  // 玩家 1 用按键走到火旁边，玩家 2 由 bot 用按键操作，直到他把玩家 1 扔进雪里；玩家 1 用点按把自己挖出来，每一次点按挖一下
  const digStepper = await takeOverTime(touchPage);
  const [walkingBot, throwingBot] = createBots(5);
  const throwerHold = createKeyHolder(touchPage);
  for (let round = await readRound(touchPage); round.players[0].state !== 'snow'; round = await readRound(touchPage)) {
    const decision = throwingBot(round, 1);
    const steering = directionKeys(KEYS[0], walkingBot(round, 0));
    await throwerHold(new Set([...steering, ...directionKeys(KEYS[1], decision), ...(decision.act ? [KEYS[1].act] : [])]));
    await digStepper.step(3);
    assert.ok(await isSceneActive(touchPage, 'play'), 'player 2 throws player 1 before the round ends');
  }
  await throwerHold(new Set());
  const [thrown] = (await readRound(touchPage)).players;
  assert.equal(thrown.texture, PLAYER_TEXTURES[0].snow, 'the thrown player sticks in the snow');
  assert.equal(thrown.lesson.text, fillText(english.lessonDig, { control: english.fingerTap }), 'the lesson in the snow tells to dig');
  for (let press = 0; press < 3; press += 1) {
    await tap(WORLD.width * 0.25, WORLD.height * 0.75);
    await digStepper.step(2);
  }
  assert.equal((await readRound(touchPage)).players[0].digs, thrown.digs + 3, 'each tap digs once');
  passed('player 2 throws player 1 into the snow, the lesson tells to dig, and each of three taps digs once');

  // 不再操作，推进到这一局结束
  await stepToResult(digStepper, 'touch');
  // 停留时间里按下的手指，在提示出现之后才抬起
  await fingers('touchStart', [{ x: WORLD.width / 2, y: WORLD.height / 2, id: 1 }]);
  await stepUntilAgainPrompt(digStepper);
  await fingers('touchEnd', []);
  await digStepper.step(18);
  assert.equal(await isSceneActive(touchPage, 'over'), true, 'a finger held through the hold does not start the next round');
  await digStepper.resume();
  const resultMute = await readControlCenter(touchPage, 'over', 'muteControl');
  await tap(resultMute.x, resultMute.y);
  await waitForMuteTexture(touchPage, 'over', 'sound-on');
  await touchPage.waitForTimeout(300);
  assert.equal(await isSceneActive(touchPage, 'over'), true, 'a tap on the mute control keeps the result screen');
  await tap(WORLD.width / 2, WORLD.height / 2);
  await waitForScene(touchPage, 'play');
  passed('on the result screen a finger held through the hold starts nothing, a tap on the mute control unmutes, and a tap elsewhere starts the next round');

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
    for (const { x, y } of START_POINTS) await turnTouch.tap(x, y);
    await waitForScene(turnPage, 'play');

    await turnPage.setViewportSize({ width: 390, height: 844 });
    await waitForScene(turnPage, 'pause');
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
    assert.equal(await isSceneActive(turnPage, 'pause'), false, `${locale}: the pause screen is gone after the turn`);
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
  await phone.close();

  // ---------- 桌面：由检查推进的一局，两个玩家用真实的按键把对方扔出去。
  // 它玩两次，每 7 步画出一步与只计算不画，结果相同。7 与每次决定的 3 步、一秒的 60 步没有公因数，
  // 所以画出来的步轮流经过决定之间与一秒里的每一个位置 ----------
  const results = [];
  for (const stepsPerDrawing of [Infinity, 7]) {
    const label = `seed 1, one step in ${stepsPerDrawing} drawn`;
    const steppedPage = await browser.newPage({ viewport: { width: 1280, height: 720 } });
    await watch(steppedPage, label);
    const stepper = await openStepped(steppedPage, `${baseUrl}?seed=1&lang=en`, stepsPerDrawing);
    await startRound(steppedPage, stepper);
    await startRoundRecording(steppedPage);
    await startLessonRecording(steppedPage);
    await playToEnd(steppedPage, stepper.step);
    results.push(await readResult(steppedPage));
    const recording = await readRoundRecording(steppedPage);
    assertLessons(await readLessonRecording(steppedPage), label, 'en', 'keys');
    const runningSteps = assertClocks(recording, label);
    const words = assertWords(recording, label);
    const holeCount = recording.seconds.at(-1).holes;
    assert.ok(holeCount > 0, `${label}: a thrown player leaves a hole`);
    assert.ok(recording.motion.shake > 0 && recording.motion.particles > 0, `${label}: by default the camera shakes and particles fly`);
    await steppedPage.close();
    if (stepsPerDrawing !== Infinity) continue;
    const [first] = results;
    for (const [index, player] of first.players.entries()) {
      assert.ok(player.warmSeconds > 0 && player.throws > 0, `seed 1: player ${index + 1} gets warm and throws with real keys`);
    }
    passed(`seed 1, moved by real keys, ends with ${first.players.map(describeTally).join(' / ')} and ${holeCount} new holes (${first.reason})`);
    passed(`in ${recording.seconds.length} steps the clock shows on the figure of the one player inside (${runningSteps} steps), both clocks are paused in the others, and the top line names both times and the leader`);
    passed(`in this round ${recording.words.length} signs show beside the figures and stay inside the screen: ${words}`);
  }
  assert.deepEqual(results[1], results[0], 'seed 1 ends the same with one step in seven drawn and with none drawn');
  passed('seed 1 ends the same with one step in seven drawn and with none drawn');

  console.log('\nbrowser checks passed: no page errors, console errors or failed requests along the way');
} finally {
  await browser.close();
  await server.close();
}
