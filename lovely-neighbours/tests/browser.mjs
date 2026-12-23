// 用真实的键盘、鼠标与触摸事件驱动 build 出来的游戏（先运行 npm run build）。
// 通过说明：build 能运行，一局能够完成，三种语言与触屏操作可用，frame 里的第一次鼠标点击带来键盘焦点，
// 画出来的场地与规则的 round 一致，静音、减少动态效果、横屏手机上的文字与触摸目标尺寸都符合要求。它证明不了游戏好玩。
// 第一个页面里的一局用实际时间玩完；其他只需要等到结束的一局，由检查一步一步推进（page.mjs 的 takeOverTime）。
// 这个游戏自己的名称都在 game.mjs 里。
import assert from 'node:assert/strict';
import { fileURLToPath } from 'node:url';
import { chromium } from 'playwright';
import { preview } from 'vite';
import { LESSONS } from '../src/lessons.js';
import { LOCALE_NAMES, LOCALES, resources } from '../src/locales.js';
import { LOOKS } from '../src/looks/index.js';
import { keyEffect } from '../src/rules.js';
import { TUNING } from '../src/tuning.js';
import { ACT_KEY_NAMES, createBots, KEY_TEXTURES, LAST_COUNT_SECONDS, LESSON_CONTROLS, PLAYER_KEYS, PLAYER_TEXTURES, readResult, readRound } from './game.mjs';
import { openStepped, takeOverTime, watch, watchAudio } from './page.mjs';
import { createKeyHolder, directionKeys, playToEnd, startRound } from './play.mjs';

const root = fileURLToPath(new URL('..', import.meta.url));
const server = await preview({ root, preview: { host: '127.0.0.1', port: 8201 } });
const baseUrl = server.resolvedUrls.local[0];
const browser = await chromium.launch();

const WORLD = TUNING.view;
const DESKTOP = { width: 1280, height: 720 };
// 功能性文字与触摸目标在 844×390 的横屏手机上的尺寸下限
const SMALLEST_TEXT_CSS_PIXELS = 14;
const SMALLEST_TARGET_CSS_PIXELS = 44;
// 游戏对一次输入的回答需要几帧，与机器的快慢无关。处理器很忙的时候一帧可以长达几秒，
// 所以等待的限度按游戏的帧计算。600 帧是每秒 60 帧时的十秒
const FRAME_LIMIT = 600;
// 页面没有载入，声音没有开始，游戏不再产生帧，或者一局的时钟不再走的时候，等待在这么多毫秒之后结束
const STALL_MILLISECONDS = 120000;
const RESULT_HOLD_MILLISECONDS = TUNING.input.resultHoldSeconds * 1000;
// 减少动态效果时，静止图形与文字停留的时间都比它短
const EFFECT_MILLISECONDS = 450;
const [PLAYER_ONE_KEYS, PLAYER_TWO_KEYS] = PLAYER_KEYS.duo;
const ACT_KEYS = PLAYER_KEYS.duo.map((keys) => keys.act);
const passed = (label) => console.log(`ok   ${label}`);

// 用点按或点击开始一局的位置，world 坐标：每个玩家在自己那一侧各一个，这个高度上没有别的控件
const START_POINTS = [0.25, 0.75].map((fraction) => ({ x: WORLD.width * fraction, y: WORLD.height * 0.7 }));

// 开始一局：每个玩家各按一次自己的动作键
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

// 每 50 毫秒检查一次 condition，直到它成立。用于 waitForGame 读不到的状态：浏览器报告的声音，以及没有用户手势的页面
async function waitUntil(condition, label) {
  const giveUpAt = Date.now() + STALL_MILLISECONDS;
  while (!(await condition())) {
    assert.ok(Date.now() < giveUpAt, `${label} within ${STALL_MILLISECONDS / 1000} seconds`);
    await new Promise((resolve) => setTimeout(resolve, 50));
  }
}

const waitForScene = (target, key) =>
  waitForGame(target, `the ${key} scene shows`, (sceneKey) => Boolean(window.game?.scene.isActive(sceneKey)), key);

const sceneIsActive = (target, key) => target.evaluate((sceneKey) => window.game.scene.isActive(sceneKey), key);

// 打开一个页面，等到标题画面出现
async function openTitle(context, name, parameters = 'seed=7&lang=en') {
  const page = await context.newPage();
  await watch(page, name);
  await page.goto(`${baseUrl}?${parameters}`);
  await waitForScene(page, 'title');
  return page;
}

// ---- 结算画面的停留时间 ----

// 结算画面上开始下一局的提示，每个 locale 一条
const AGAIN_TEXTS = LOCALES.map((locale) => resources[locale].translation.again);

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

// 一局用游戏时钟计时，帧数低的时候它比实际时间慢，所以用实际时间玩的一局跟随游戏时钟。
// 返回的函数在每次读取 round 之后调用（readRound 的结果，可以是 null）：游戏时钟必须一直在走，直到最后一个黎明
function followRoundClock(label) {
  let secondsLeft = Infinity;
  let movedAt = Date.now();
  return (round) => {
    if (round !== null && round.secondsLeft < secondsLeft) {
      movedAt = Date.now();
      secondsLeft = round.secondsLeft;
    }
    assert.ok(Date.now() - movedAt < STALL_MILLISECONDS, `${label}: the round clock moves until the result screen shows`);
  };
}

const ROUND_SECONDS_LIMIT = TUNING.roundSeconds + LAST_COUNT_SECONDS + 1;

// 不操作，一步一步推进到这一局的结算画面，然后让游戏自己的循环继续
async function stepToRoundEnd(page, label) {
  const { stepUntil, resume } = await takeOverTime(page);
  await stepUntil(`${label}: the result screen shows`, ROUND_SECONDS_LIMIT, () => window.game.scene.isActive('over'));
  await resume();
}

// ---- 玩家的动作与移动，playerIndex 从 0 开始：0 是玩家 1 ----

const waitForActCount = (target, count, playerIndex = 0) =>
  waitForGame(
    target,
    `action ${count} of player ${playerIndex + 1} starts`,
    ([expected, index]) => window.describeRound().players[index].actCount === expected,
    [count, playerIndex],
  );

// 按住方向键、手指或鼠标按钮之后，等到玩家从 startX 出发移动了超过 SMALLEST_TRAVEL。side 是 1（向右）或 -1（向左）
const SMALLEST_TRAVEL = 40;
const waitForTravel = (target, label, startX, side, playerIndex = 0) =>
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

// 逐帧记录每个玩家的位置，持续 milliseconds 毫秒，并且至少记录 SMALLEST_RECORDING 帧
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

// 按住 keys 里的全部按键 milliseconds 毫秒，返回这段时间的逐帧记录
async function holdKeysAndRecord(page, target, keys, milliseconds) {
  await startMotionRecording(target, milliseconds + 100);
  for (const key of keys) await page.keyboard.down(key);
  await page.waitForTimeout(milliseconds);
  await waitForGame(target, `${SMALLEST_RECORDING} frames are recorded`, (count) => window.motionFrames.length >= count, SMALLEST_RECORDING);
  for (const key of keys) await page.keyboard.up(key);
  return target.evaluate(() => window.motionRecording);
}

// 两个玩家在至少一半的帧里同时朝各自的方向移动。directions[index] 是 { x, y }，分量为 -1、0 或 1。返回这样的帧数
function assertMovedTogether(frames, directions, label) {
  let count = 0;
  for (let index = 1; index < frames.length; index += 1) {
    const together = directions.every((direction, player) => {
      const dx = frames[index][player].x - frames[index - 1][player].x;
      const dy = frames[index][player].y - frames[index - 1][player].y;
      return dx * direction.x + dy * direction.y > 0;
    });
    if (together) count += 1;
  }
  assert.ok(count >= 2 && count >= (frames.length - 1) / 2, `${label} move both players in the same frames (${count} of ${frames.length})`);
  return count;
}

// 两个玩家各自的动作键：按下一个玩家的键，只有这个玩家动作
async function assertOwnActKeys(page, target, label) {
  for (const [index, key] of ACT_KEYS.entries()) {
    const before = await readRound(target);
    await page.keyboard.press(key);
    await waitForActCount(target, before.players[index].actCount + 1, index);
    const after = await readRound(target);
    assert.equal(after.players[1 - index].actCount, before.players[1 - index].actCount, `${label}: ${key} acts only for player ${index + 1}`);
  }
}

// 两个玩家在同一时刻动作。actTogether 让两个玩家同时动作一次；每一次之后两个玩家的动作次数都加一，一局的时钟继续走
async function assertActsTogether(target, times, label, actTogether) {
  for (let time = 1; time <= times; time += 1) {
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

// ---- 教学 ----

const fillText = (text, values) => text.replace(/\{\{(\w+)\}\}/g, (match, name) => String(values[name]));

// 玩家 index 此刻应该看到的教学：白天或夜晚的事里，他还没有做到的第一项；全部做到之后没有文字，返回 null
function expectedLesson(locale, input, index, isDay, { learned }) {
  const lesson = LESSONS.find((candidate) => candidate.isDay === isDay && !learned.includes(candidate.id));
  if (lesson === undefined) return null;
  const texts = resources[locale].translation;
  const controls = input === 'touch' ? LESSON_CONTROLS.touch : LESSON_CONTROLS.keys[index];
  return fillText(texts[lesson.textKey], { control: texts[controls[lesson.control]] });
}

// 每个玩家的教学只跟随这个玩家自己做到的事，并且完整地位于这个玩家那一侧
function assertLessons({ players, isDay }, label, locale, input) {
  players.forEach((player, index) => {
    const expected = expectedLesson(locale, input, index, isDay, player);
    const { text, left, right } = player.lesson;
    assert.equal(text, expected, `${label}: the lesson of player ${index + 1} who has learned "${player.learned.join(', ')}"`);
    if (expected === null) return;
    const sideWidth = WORLD.width / players.length;
    assert.ok(
      left >= index * sideWidth && right <= (index + 1) * sideWidth,
      `${label}: the lesson "${expected}" of player ${index + 1} lies on that player's side (x ${Math.round(left)}..${Math.round(right)})`,
    );
  });
}

// 标题画面请玩家 playerIndex 按下动作键的文字
const seatPressText = (locale, playerIndex) => {
  const texts = resources[locale].translation;
  return fillText(texts.seatPress, { key: texts[ACT_KEY_NAMES[playerIndex]] });
};

const readSeats = (target) =>
  target.evaluate(() => {
    const scene = window.game.scene.getScene('title');
    return { ready: scene.seats.map((seat) => seat.ready), texts: scene.seatButtons.map((button) => button.text) };
  });

const readOverTexts = (target) =>
  target.evaluate(() =>
    window.game.scene.getScene('over').children.list.filter((object) => object.type === 'Text').map((object) => object.text),
  );

// ---- 版面 ----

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
    const { left, top, right, bottom, width, height } = canvasBox;
    return { canvas: { left, top, right, bottom, width, height }, viewport: { width: window.innerWidth, height: window.innerHeight }, texts, targets };
  }, sceneKey);

const range = (box) => `x ${Math.round(box.left)}..${Math.round(box.right)}, y ${Math.round(box.top)}..${Math.round(box.bottom)}`;
const insideWorld = (box) => box.left >= 0 && box.top >= 0 && box.right <= WORLD.width && box.bottom <= WORLD.height;
const overlaps = (first, second) => first.left < second.right && second.left < first.right && first.top < second.bottom && second.top < first.bottom;

// 版面必须满足：文字不小于 14 CSS 像素，触摸目标不小于 44×44 CSS 像素，两者都完整地位于 world 以内，文字之间没有重叠。
// canvas 完整地位于 viewport 以内，所以 world 以内的对象都在可以看到的游戏画面里
function assertLayout(layout, label, expectedTargetCount) {
  const { canvas, viewport, texts, targets } = layout;
  assert.ok(
    canvas.left >= 0 && canvas.top >= 0 && canvas.right <= viewport.width && canvas.bottom <= viewport.height,
    `${label}: the canvas lies inside the ${viewport.width}x${viewport.height} viewport`,
  );
  assert.ok(texts.length > 0, `${label}: the scene shows text`);
  assert.equal(targets.length, expectedTargetCount, `${label}: number of touch targets`);
  for (const [index, text] of texts.entries()) {
    assert.ok(text.fontCssPixels >= SMALLEST_TEXT_CSS_PIXELS, `${label}: "${text.name}" is ${text.fontCssPixels.toFixed(1)} CSS px, below ${SMALLEST_TEXT_CSS_PIXELS}`);
    assert.ok(insideWorld(text), `${label}: "${text.name}" reaches outside the world (${range(text)})`);
    for (const other of texts.slice(index + 1)) {
      assert.ok(!overlaps(text, other), `${label}: "${text.name}" (${range(text)}) and "${other.name}" (${range(other)}) overlap`);
    }
  }
  for (const control of targets) {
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

// 按住一根手指，把玩家 1 带到推车旁边，直到他得到第一只袜子
async function takeSockByFinger(target, touch) {
  await touch.fingers('touchStart', [{ x: TUNING.fence.x - 15, y: TUNING.cart.y, id: 1 }]);
  await waitForGame(target, 'player 1 takes a sock from the cart', () => window.describeRound().players[0].received > 0);
  await target.waitForTimeout(TUNING.input.tapMilliseconds + 100);
  await touch.fingers('touchEnd', []);
}

// 一个 locale 在 context 的 viewport 上的版面：用触摸依次走过标题、play、暂停与结算画面，
// 每个画面都测量并检查，返回汇总出来的一句话
async function checkLayout(context, sizeLabel, locale) {
  const label = `${sizeLabel} ${locale}`;
  const page = await openTitle(context, `sizes ${label}`, `seed=7&lang=${locale}`);
  const touch = await createTouch(context, page);
  const layouts = [];
  const measure = async (sceneKey, place, expectedTargetCount) => {
    const layout = await measureLayout(page, sceneKey);
    assertLayout(layout, `${label} ${place}`, expectedTargetCount);
    layouts.push(layout);
    return layout;
  };

  // 标题画面的触摸目标是语言控件与静音控件，play scene 的是暂停控件与静音控件，暂停与结算画面的是静音控件
  await measure('title', 'title', 2);
  for (const { x, y } of START_POINTS) await touch.tap(x, y);
  await waitForScene(page, 'play');
  await measure('play', 'play', 2);
  assertLessons(await readRound(page), label, locale, 'touch');
  await takeSockByFinger(page, touch);
  await measure('play', 'play after the first sock', 2);
  const afterSock = await readRound(page);
  assertLessons(afterSock, label, locale, 'touch');
  assert.deepEqual(afterSock.players[0].learned, ['receive'], `${label}: a held finger brings player 1 the first sock`);

  const pauseCenter = await readControlCenter(page, 'play', 'pauseControl');
  await touch.tap(pauseCenter.x, pauseCenter.y);
  await waitForScene(page, 'pause');
  await measure('pause', 'pause', 1);
  await touch.tap(WORLD.width / 2, WORLD.height / 2);
  await waitForScene(page, 'play');

  // 不再操作，推进到这一局结束。白天与夜晚交替时的文字与其他文字之间没有重叠
  const { step, stepUntil, resume } = await takeOverTime(page);
  for (const textKey of ['night', 'morning']) {
    const words = resources[locale].translation[textKey];
    await stepUntil(`"${words}" shows`, TUNING.nightSeconds + 1, (content) => window.describeRound().notice === content, words);
    await measure('play', textKey, 2);
  }
  await stepUntil(`${label}: the result screen shows`, ROUND_SECONDS_LIMIT, () => window.game.scene.isActive('over'));
  await step();
  await resume();
  await measure('over', 'result', 1);
  await waitForAgainPrompt(page);
  const promptLayout = await measure('over', 'result with the prompt', 1);
  const { again, title } = resources[locale].translation;
  assert.ok(promptLayout.texts.some((text) => text.name === again), `${label}: the prompt for the next round is on screen`);
  assert.ok(promptLayout.texts.some((text) => text.name === title), `${label}: the result screen names the game`);
  await page.close();
  return `at ${sizeLabel} in ${locale}, every screen inside the viewport, no two texts overlap, each lesson on its player's side, the game named on the result screen: ${describeSizes(layouts)}`;
}

// 标题与音量的那一行之间没有重叠，每个 look 与每种语言各看一次
async function checkTitleBesideVolume() {
  const gaps = [];
  for (const { id } of LOOKS) {
    for (const locale of LOCALES) {
      const page = await openTitle(browser, `title ${id} ${locale}`, `look=${id}&lang=${locale}`);
      await page.keyboard.press('Minus');
      const { title, volume } = resources[locale].translation;
      const notice = fillText(volume, { level: 7, highest: 10 });
      await waitForGame(
        page,
        `"${notice}" shows`,
        (words) => window.game.scene.getScene('title').children.list.some((object) => object.type === 'Text' && object.visible && object.text === words),
        notice,
      );
      const { texts } = await measureLayout(page, 'title');
      const find = (words) => texts.find(({ name }) => name === words);
      assert.ok(insideWorld(find(title)), `${id}, ${locale}: the title lies inside the world (${range(find(title))})`);
      const gap = find(title).top - find(notice).bottom;
      assert.ok(gap > 0, `${id}, ${locale}: the title (${range(find(title))}) lies below the volume line (${range(find(notice))})`);
      gaps.push(gap);
      await page.close();
    }
  }
  return Math.min(...gaps);
}

// ---- 画面效果 ----

// 从玩家 playerIndex 的下一次动作起逐帧记录 play scene 的效果，持续 EFFECT_MILLISECONDS 毫秒；
// 调用方随后按下动作键，再用 finishEffectRecording 取回记录
const startEffectRecording = (target, playerIndex) =>
  target.evaluate(
    ([duration, index]) => {
      window.effectRecording = new Promise((resolve) => {
        const scene = window.game.scene.getScene('play');
        const startValue = window.describeRound().players[index].actCount;
        const ids = new Map();
        const frames = [];
        let stopAt = null;
        const step = () => {
          const now = performance.now();
          const player = window.describeRound().players[index];
          if (stopAt === null && player.actCount > startValue) stopAt = now + duration;
          if (stopAt !== null) {
            const { particleCount, effects } = window.describeEffects();
            for (const { object } of effects) if (!ids.has(object)) ids.set(object, ids.size);
            frames.push({
              particleCount,
              tweens: scene.tweens.getTweens().length,
              playerScale: player.scale,
              effects: effects.map(({ object, kind }) => ({ id: ids.get(object), kind, x: object.x, y: object.y, alpha: object.alpha, scale: object.scaleX })),
            });
            if (now >= stopAt) {
              resolve(frames);
              return;
            }
          }
          requestAnimationFrame(step);
        };
        requestAnimationFrame(step);
      });
    },
    [EFFECT_MILLISECONDS, playerIndex],
  );

const finishEffectRecording = (target) => target.evaluate(() => window.effectRecording);

// 减少动态效果时，记录下来的每一帧都必须没有粒子、没有 tween、player 不缩放，每个效果从出现到消失都停在原处
function assertStillEffects(frames, label) {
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
  assert.ok([...firstSeen.values()].some(({ kind }) => kind === 'still burst'), `${label}: a still burst shows what happened`);
}

// 从现在起，在每一步之后观察 play scene，记下出现过每一种效果的步数。用 page.evaluate(() => window.seenEffects) 取回
const startEffectCount = (page) =>
  page.evaluate(() => {
    const scene = window.game.scene.getScene('play');
    const seen = { steps: 0, gainText: 0, stillBurst: 0, shake: 0, flash: 0, particles: 0, tweens: 0, largerPlayer: 0 };
    window.seenEffects = seen;
    window.game.events.on('poststep', () => {
      if (!window.game.scene.isActive('play')) return;
      const camera = scene.cameras.main;
      const { particleCount, effects } = window.describeEffects();
      seen.steps += 1;
      if (camera.shakeEffect.isRunning) seen.shake += 1;
      if (camera.flashEffect.isRunning) seen.flash += 1;
      if (particleCount > 0) seen.particles += 1;
      if (scene.tweens.getTweens().length > 0) seen.tweens += 1;
      if (scene.playerSprites.some((sprite) => sprite.scaleX > 1)) seen.largerPlayer += 1;
      if (effects.some(({ kind }) => kind === 'gain text')) seen.gainText += 1;
      if (effects.some(({ kind }) => kind === 'still burst')) seen.stillBurst += 1;
    });
  });

// 画出来的场地与规则的 round 一致：玩家的样子、头上的小图画、手里与院子里的袜子、推车与教学
function assertDrawn(round, label) {
  round.players.forEach((player, index) => {
    const { usual, night } = PLAYER_TEXTURES[index];
    assert.equal(player.texture, round.isDay ? usual : night, `${label}: player ${index + 1} by ${round.isDay ? 'day' : 'night'}`);
    assert.equal(player.picture, KEY_TEXTURES[keyEffect(round, index, TUNING)], `${label}: the picture above player ${index + 1} shows what the key does now`);
    assert.equal(player.carriedCount, player.socks, `${label}: the socks in the arms of player ${index + 1}`);
    assert.ok(player.shownScore <= player.score, `${label}: the count of player ${index + 1} rises to the score`);
  });
  assert.equal(round.sockImageCount, round.yards.flat().length, `${label}: the socks in the yards`);
  assert.equal(round.isCartShown, round.isDay && round.cartSocks > 0, `${label}: the cart`);
  assertLessons(round, label, 'en', 'keys');
}

// 一局由检查推进，两个 bot 用按键玩完。返回结果、画面上出现过的样子，以及出现过每一种效果的步数。
// stepsPerDrawing 说明见 page.mjs；isChecked 为 true 时，每一次决定之后都比较画面与 round
async function playSteppedRound(context, name, { stepsPerDrawing = 60, isChecked }) {
  const page = await context.newPage();
  await watch(page, name);
  const stepper = await openStepped(page, `${baseUrl}?seed=1&lang=en`, stepsPerDrawing);
  await startRound(page, stepper);
  await startEffectCount(page);
  const seen = { pictures: new Set(), notices: new Set(), lessons: [[], []] };
  let lastRound = null;
  await playToEnd(page, async (count) => {
    await stepper.step(count);
    if (!isChecked) return;
    const round = await readRound(page);
    if (round === null) return;
    assertDrawn(round, `${name}, ${round.secondsLeft.toFixed(1)} s left`);
    round.players.forEach(({ picture, lesson }, index) => {
      seen.pictures.add(picture);
      if (lesson.text !== seen.lessons[index].at(-1)) seen.lessons[index].push(lesson.text);
    });
    if (round.notice !== null) seen.notices.add(round.notice);
    lastRound = round;
  });
  if (isChecked) {
    for (const [index, { shownScore, score }] of lastRound.players.entries()) {
      assert.equal(shownScore, score, `${name}: the whole score of player ${index + 1} is counted before the result screen`);
    }
  }
  const result = await readResult(page);
  const effects = await page.evaluate(() => window.seenEffects);
  const texts = await readOverTexts(page);
  await page.close();
  return { result, seen, effects, texts };
}

// 结算画面写出的胜负与两个分数一致，每个玩家一行成绩
function assertResultTexts(result, texts) {
  const english = resources.en.translation;
  const [first, second] = result.players.map(({ score }) => score);
  const expectedLeader = first === second ? null : first > second ? 0 : 1;
  assert.equal(result.leader, expectedLeader, 'the leader is the player with the higher score');
  const verdict = expectedLeader === null ? english.resultTie : fillText(english.resultLeader, { number: expectedLeader + 1 });
  assert.ok(texts.includes(verdict), `the result screen says "${verdict}"`);
  for (const [index, player] of result.players.entries()) {
    assert.ok(texts.includes(fillText(english.resultPlayer, { number: index + 1, ...player })), `the result screen shows player ${index + 1}`);
  }
  return verdict;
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
  const page = await browser.newPage({ viewport: DESKTOP });
  await watch(page, 'desktop');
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
  assert.ok((await readSceneMotion(page, 'title')).tweens > 0, 'by default the start prompt on the title screen blinks');

  // 玩家 1 按两次，标题画面不变；玩家 2 按下之后一局才开始
  assert.deepEqual((await readSeats(page)).ready, [false, false], 'no player is ready before a press');
  const seatsAfterPlayerOne = { ready: [true, false], texts: [resources.en.translation.seatReady, seatPressText('en', 1)] };
  for (let press = 1; press <= 2; press += 1) {
    await page.keyboard.press(ACT_KEYS[0]);
    await page.waitForTimeout(300);
    assert.equal(await sceneIsActive(page, 'title'), true, `press ${press} of player 1 alone starts no round`);
    assert.deepEqual(await readSeats(page), seatsAfterPlayerOne, 'the side of player 1 shows that player as ready');
  }
  await page.keyboard.press(ACT_KEYS[1]);
  await waitForScene(page, 'play');
  const start = await readRound(page);
  assert.equal(start.mode, 'duo');
  assert.ok(start.players[0].x < WORLD.width / 2 && start.players[1].x > WORLD.width / 2, 'player 1 starts left, player 2 right');
  passed('one press alone starts no round and shows that player as ready, and the round begins when the other player presses too');

  await waitForMuteTexture(page, 'play', 'sound-off');
  await page.keyboard.press('KeyM');
  await waitForMuteTexture(page, 'play', 'sound-on');
  passed('M on the title screen mutes, the round starts with the sound still off, and M during play turns it back on');

  const apartFrames = await holdKeysAndRecord(page, page, [PLAYER_ONE_KEYS.left, PLAYER_TWO_KEYS.right], 400);
  const apartCount = assertMovedTogether(apartFrames, [{ x: -1, y: 0 }, { x: 1, y: 0 }], 'A and ArrowRight held together');
  const verticalFrames = await holdKeysAndRecord(page, page, [PLAYER_ONE_KEYS.up, PLAYER_TWO_KEYS.down], 400);
  const verticalCount = assertMovedTogether(verticalFrames, [{ x: 0, y: -1 }, { x: 0, y: 1 }], 'W and ArrowDown held together');
  passed(
    `A + ArrowRight move the players apart in ${apartCount} of ${apartFrames.length} frames, W + ArrowDown move them up and down in ${verticalCount} of ${verticalFrames.length} frames`,
  );
  await assertOwnActKeys(page, page, 'keyboard');
  passed(`${ACT_KEYS[0]} acts only for player 1 and ${ACT_KEYS[1]} only for player 2`);

  await startEffectRecording(page, 0);
  await page.keyboard.press(ACT_KEYS[0]);
  const livelyFrames = await finishEffectRecording(page);
  assert.ok(livelyFrames.some((frame) => frame.particleCount > 0), 'by default a lunge sends out particles');
  assert.ok(livelyFrames.some((frame) => frame.playerScale > 1), 'by default the player grows during a lunge');
  passed('by default the start prompt blinks, and a lunge shows particles and a larger player');

  await page.keyboard.press('KeyP');
  await waitForScene(page, 'pause');
  const secondsLeftWhenPaused = (await readRound(page)).secondsLeft;
  // 暂停画面的静音控件覆盖在 play scene 的静音控件上面，两个控件显示同一个状态
  for (const texture of ['sound-off', 'sound-on']) {
    await page.keyboard.press('KeyM');
    await waitForMuteTexture(page, 'pause', texture);
    await waitForMuteTexture(page, 'play', texture);
  }
  await page.waitForTimeout(300);
  assert.equal(await sceneIsActive(page, 'pause'), true, 'M keeps the round paused');
  assert.equal((await readRound(page)).secondsLeft, secondsLeftWhenPaused, 'the round clock stands still while paused');
  await page.keyboard.press('KeyP');
  await waitForScene(page, 'play');
  passed('P pauses and resumes the round, and M mutes and unmutes while the round is paused');

  // 用实际时间玩完的一局，两个玩家由 bot 操作
  await startResultRecording(page);
  const hold = createKeyHolder(page);
  const bots = createBots(7);
  const checkClock = followRoundClock('a round in actual time');
  while (!(await sceneIsActive(page, 'over'))) {
    const round = await readRound(page);
    checkClock(round);
    if (round !== null && !round.finished) {
      const decisions = bots.map((bot, index) => bot(round, index));
      await hold(new Set(decisions.flatMap((decision, index) => directionKeys(PLAYER_KEYS.duo[index], decision))));
      for (const [index, { act }] of decisions.entries()) if (act) await page.keyboard.press(ACT_KEYS[index]);
    }
    await page.waitForTimeout(30);
  }
  await hold(new Set());
  const result = await readResult(page);
  for (const [index, { score, hung }] of result.players.entries()) assert.ok(score > 0 && hung > 0, `player ${index + 1} hangs socks and scores with real keys`);
  assert.ok(result.players.some(({ snatched }) => snatched > 0), 'a sock is snatched with real keys');
  const verdict = assertResultTexts(result, await readOverTexts(page));
  passed(`a full round in actual time reaches the result screen: ${result.players.map(({ score, hung, snatched, caught }) => `score ${score}, hung ${hung}, snatched ${snatched}, caught ${caught}`).join('; ')}; "${verdict}"`);

  // 停留时间里两个玩家不停地按动作键，玩家 1 最后按住它：提示出现之后，这个键的重复事件不开始下一局
  while ((await readResultRecording(page)).holdMilliseconds < RESULT_HOLD_MILLISECONDS / 2) await pressStartKeys(page);
  await page.keyboard.down(ACT_KEYS[0]);
  await waitForAgainPrompt(page);
  await page.keyboard.down(ACT_KEYS[0]);
  await page.waitForTimeout(300);
  assert.equal(await sceneIsActive(page, 'over'), true, 'a key held through the hold does not start the next round');
  await page.keyboard.up(ACT_KEYS[0]);
  for (const texture of ['sound-off', 'sound-on']) {
    await page.keyboard.press('KeyM');
    await waitForMuteTexture(page, 'over', texture);
  }
  await page.waitForTimeout(300);
  assert.equal(await sceneIsActive(page, 'over'), true, 'M keeps the result screen');
  const recording = await readResultRecording(page);
  const holdFrameCount = assertResultHold(recording, 'by default', false);
  const pressesInHold = recording.pressTimes.filter((pressedAt) => pressedAt > recording.shownAt && pressedAt < recording.promptAt);
  assert.ok(pressesInHold.length > 2, 'both players pressed their action keys during the hold');
  await page.keyboard.press(ACT_KEYS[1]);
  await waitForScene(page, 'play');
  assert.deepEqual((await readRound(page)).players.map(({ score }) => score), [0, 0], 'the next round starts from 0');
  passed(
    `the result stays ${Math.round(recording.holdMilliseconds)} ms of the game clock while three dots light up (${holdFrameCount} frames), ${pressesInHold.length} presses and a held key start nothing, and a new press starts the next round`,
  );
  await page.close();

  // ---------- 桌面：没有用户手势的开始 ----------
  // gamepad 的按钮调用同一个 startRound()。这里在没有手势的页面里调用它，然后按下在游戏里没有动作的 K
  const quietContext = await browser.newContext({ viewport: DESKTOP });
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

  // ---------- 桌面：玩家 2 先准备好，换一次语言；然后两个玩家在同一时刻动作 ----------
  const togetherPage = await openTitle(browser, 'both players act together');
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
  assert.deepEqual(
    await readSeats(togetherPage),
    { ready: [false, true], texts: [seatPressText('ja', 0), japanese.seatReady] },
    'a player who is ready stays ready when the language changes',
  );
  await togetherPage.keyboard.press(ACT_KEYS[0]);
  await waitForScene(togetherPage, 'play');
  passed('player 2 can press first, stays ready through a change of language, and the press of player 1 starts the round');

  const keyTimes = 8;
  await assertActsTogether(togetherPage, keyTimes, `${ACT_KEYS.join(' and ')} together`, () =>
    Promise.all(ACT_KEYS.map((key) => togetherPage.keyboard.press(key))),
  );
  // 同一个 game step 里的两次 performAct()：Phaser 在 game step 里发送 gamepad 的 down 事件
  const stepTimes = 3;
  await assertActsTogether(togetherPage, stepTimes, 'two actions in one game step', () =>
    togetherPage.evaluate(() => {
      window.game.events.once('step', () => {
        window.performAct(0);
        window.performAct(1);
      });
    }),
  );
  passed(`both players act at the same moment ${keyTimes} times by their keys and ${stepTimes} times inside one game step, and the round goes on each time`);
  await togetherPage.close();

  // ---------- 桌面：游戏嵌入别的页面的 frame，键盘与鼠标 ----------
  for (const [variant, frameAttributes] of Object.entries(FRAME_VARIANTS)) {
    const host = await browser.newPage({ viewport: DESKTOP });
    await watch(host, `${variant} frame`);
    await host.setContent(hostPage(frameAttributes));
    const frame = host.frame({ name: 'game' });
    await waitForScene(frame, 'title');
    const frameHasFocus = () => frame.evaluate(() => document.hasFocus());
    // 加载时调用 window.focus() 的游戏，在 plain frame 里会在点击之前就得到焦点，在 sandboxed frame 里会产生 console error
    assert.equal(await frameHasFocus(), false, `${variant} frame: the game takes no focus before the player acts`);

    // 第一次点击在玩家 1 那一侧，玩家 2 用按键开始
    const canvasBox = await frame.locator('canvas').boundingBox();
    const startPoint = toPagePoint(canvasBox, START_POINTS[0].x, START_POINTS[0].y);
    await host.mouse.click(startPoint.x, startPoint.y);
    assert.equal(await frameHasFocus(), true, `${variant} frame: the first click gives the frame keyboard focus`);
    await host.keyboard.press(ACT_KEYS[1]);
    await waitForScene(frame, 'play');

    const frames = await holdKeysAndRecord(host, frame, [PLAYER_ONE_KEYS.left, PLAYER_TWO_KEYS.right], 400);
    const together = assertMovedTogether(frames, [{ x: -1, y: 0 }, { x: 1, y: 0 }], `${variant} frame: A and ArrowRight`);
    await assertOwnActKeys(host, frame, `${variant} frame`);
    passed(`in a ${variant} frame the first click gives the game keyboard focus: A and ArrowRight move the players together in ${together} frames, and ${ACT_KEYS.join(' and ')} act for each player`);

    // 鼠标：按住是转向，拖动不选中任何文字，快速点击是动作
    const [beforeSteer] = (await readRound(frame)).players;
    const steerPoint = toPagePoint(canvasBox, 60, beforeSteer.y);
    await host.mouse.move(steerPoint.x, steerPoint.y);
    await host.mouse.down();
    await waitForTravel(frame, `${variant} frame, a held mouse button`, beforeSteer.x, -1);
    const dragEnd = toPagePoint(canvasBox, 140, beforeSteer.y + 60);
    await host.mouse.move(dragEnd.x, dragEnd.y, { steps: 8 });
    await host.waitForTimeout(TUNING.input.tapMilliseconds);
    assert.equal(await readSelectedText(frame), '', `${variant} frame: a drag selects no text in the game`);
    assert.equal(await readSelectedText(host), '', `${variant} frame: a drag selects no text in the host page`);
    await host.mouse.up();
    await host.waitForTimeout(100);
    const [afterRelease] = (await readRound(frame)).players;
    assert.equal(afterRelease.actCount, beforeSteer.actCount, `${variant} frame: a held mouse button does not act`);
    const clickPoint = toPagePoint(canvasBox, 400, afterRelease.y);
    await host.mouse.click(clickPoint.x, clickPoint.y);
    await waitForActCount(frame, afterRelease.actCount + 1);
    passed(`in a ${variant} frame a held mouse button steers, a drag selects no text and a quick click acts`);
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
    const [before] = (await readRound(frame)).players;
    await touch.fingers('touchStart', [{ x: 60, y: before.y, id: 1 }]);
    await waitForTravel(frame, `${variant} frame, a held finger`, before.x, -1);
    await touch.fingers('touchEnd', []);
    passed(`in a ${variant} frame on a touch screen a tap on each side starts the round and a held finger steers`);
    await host.close();
  }
  await tablet.close();

  // ---------- 桌面：由检查推进的几局，与玩家要求减少动态效果 ----------
  const desktopContext = await browser.newContext({ viewport: DESKTOP });
  const calmContext = await browser.newContext({ viewport: DESKTOP, reducedMotion: 'reduce' });
  // 两个玩家都不动的一局
  const playTieRound = async () => {
    const tiePage = await openTitle(desktopContext, 'a tie');
    await pressStartKeys(tiePage);
    await waitForScene(tiePage, 'play');
    await stepToRoundEnd(tiePage, 'a tie');
    const tie = { result: await readResult(tiePage), texts: await readOverTexts(tiePage) };
    await tiePage.close();
    return tie;
  };
  const [drawn, computed, calm, tie] = await Promise.all([
    playSteppedRound(desktopContext, 'every step drawn', { stepsPerDrawing: 1, isChecked: true }),
    playSteppedRound(desktopContext, 'no step drawn', { stepsPerDrawing: Infinity, isChecked: false }),
    playSteppedRound(calmContext, 'reduced motion', { isChecked: true }),
    playTieRound(),
  ]);
  const { night, morning } = resources.en.translation;
  assert.deepEqual([...drawn.seen.pictures].sort(), Object.values(KEY_TEXTURES).sort(), 'each picture of the action key shows during a round');
  assert.deepEqual([...drawn.seen.notices].sort(), [morning, night].sort(), 'a text names each night and each morning');
  passed('in a round of two bots the drawn field follows the rules at every decision: day and night figures, pictures of the key, socks, cart, scores and lessons');
  drawn.seen.lessons.forEach((lessons, index) => passed(`player ${index + 1} reads ${lessons.map((text) => (text === null ? 'nothing' : `"${text}"`)).join(', then ')}`));
  for (const effect of ['gainText', 'shake', 'flash', 'particles', 'tweens', 'largerPlayer']) assert.ok(drawn.effects[effect] > 0, `by default ${effect} shows during a round`);
  assert.deepEqual(computed.result, drawn.result, 'a round in stepped time ends the same with every step drawn and with none drawn');
  assertResultTexts(drawn.result, drawn.texts);
  passed(`seed 1 ends the same with every step drawn and with none drawn: ${drawn.result.players.map(({ score }) => score).join(' and ')}`);

  assert.deepEqual(tie.result.players.map(({ score }) => score), [0, 0], 'two players who do nothing end with 0');
  assertResultTexts(tie.result, tie.texts);
  assert.ok(tie.texts.includes(resources.en.translation.resultTie), 'the result screen names the tie');
  passed('with equal scores the result screen names a tie');

  for (const effect of ['shake', 'flash', 'particles', 'tweens', 'largerPlayer']) assert.equal(calm.effects[effect], 0, `reduced motion: ${effect} over ${calm.effects.steps} steps`);
  for (const effect of ['gainText', 'stillBurst']) assert.ok(calm.effects[effect] > 0, `reduced motion: ${effect} shows what happened`);
  passed(`with reduced motion a whole round shows still bursts and still texts, with no camera shake, flash, particle, tween or change of size (${calm.effects.steps} steps observed)`);

  const calmPage = await openTitle(calmContext, 'reduced motion, still screens');
  await assertSceneStandsStill(calmPage, 'title', 'reduced motion, title screen');
  await calmPage.keyboard.press(ACT_KEYS[0]);
  await waitForGame(calmPage, 'player 1 is ready', () => window.game.scene.getScene('title').seats[0].ready);
  await assertSceneStandsStill(calmPage, 'title', 'reduced motion, title screen with one player ready');
  await calmPage.keyboard.press(ACT_KEYS[1]);
  await waitForScene(calmPage, 'play');
  for (const [index, key] of ACT_KEYS.entries()) {
    await startEffectRecording(calmPage, index);
    await calmPage.keyboard.press(key);
    assertStillEffects(await finishEffectRecording(calmPage), `reduced motion, a lunge of player ${index + 1}`);
  }
  await startResultRecording(calmPage);
  await stepToRoundEnd(calmPage, 'reduced motion');
  await waitForAgainPrompt(calmPage);
  assertResultHold(await readResultRecording(calmPage), 'reduced motion', true);
  await assertSceneStandsStill(calmPage, 'over', 'reduced motion, result screen with the prompt');
  passed('with reduced motion the title and the result screen stand still, and a lunge of each player shows a still burst');
  await calmContext.close();
  await desktopContext.close();

  // ---------- 标题与音量的那一行 ----------
  const smallestGap = await checkTitleBesideVolume();
  passed(`the title keeps clear of the volume line in ${LOOKS.length} looks and ${LOCALES.length} languages (smallest gap ${Math.round(smallestGap)} world px)`);

  // ---------- 手机横屏与 1280×800：每个画面的版面，每种语言各用一个页面，同时进行 ----------
  const phone = await browser.newContext({ viewport: { width: 844, height: 390 }, hasTouch: true, isMobile: true });
  const desktopTouch = await browser.newContext({ viewport: { width: 1280, height: 800 }, hasTouch: true });
  const summaries = await Promise.all([...LOCALES.map((locale) => checkLayout(phone, '844x390', locale)), checkLayout(desktopTouch, '1280x800', 'en')]);
  for (const summary of summaries) passed(summary);
  await desktopTouch.close();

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
  assert.deepEqual((await readSeats(touchPage)).ready, [false, false], 'a tap on the mute control makes no player ready');

  // 玩家 2 先点按自己那一侧：标题画面留着，直到玩家 1 也点按
  await tap(START_POINTS[1].x, START_POINTS[1].y);
  await touchPage.waitForTimeout(300);
  assert.equal(await sceneIsActive(touchPage, 'title'), true, 'a tap of player 2 alone starts no round');
  assert.deepEqual((await readSeats(touchPage)).ready, [false, true], 'a tap on the right half belongs to player 2');
  await tap(START_POINTS[0].x, START_POINTS[0].y);
  await waitForScene(touchPage, 'play');
  passed('a tap on one half alone starts no round, and a tap on each half starts it');

  await waitForMuteTexture(touchPage, 'play', 'sound-off');
  const playMute = await readControlCenter(touchPage, 'play', 'muteControl');
  await tap(playMute.x, playMute.y);
  await waitForMuteTexture(touchPage, 'play', 'sound-on');
  const beforeFingers = (await readRound(touchPage)).players;
  assert.deepEqual(beforeFingers.map(({ actCount }) => actCount), [0, 0], 'a tap on the mute control does not act');
  passed('a tap on the mute control turns the sound off on the title screen and back on during play');

  // 两根手指同时按下，每个玩家走向自己那一侧的手指。右半边再按下一根手指，只有玩家 2 动作
  const leftFinger = { x: 80, y: beforeFingers[0].y, id: 1 };
  const rightFinger = { x: WORLD.width - 80, y: beforeFingers[1].y, id: 2 };
  await fingers('touchStart', [leftFinger, rightFinger]);
  await waitForTravel(touchPage, 'a finger held in the left half', beforeFingers[0].x, -1, 0);
  await waitForTravel(touchPage, 'a finger held in the right half', beforeFingers[1].x, 1, 1);
  await touchPage.waitForTimeout(TUNING.input.tapMilliseconds);
  assert.deepEqual((await readRound(touchPage)).players.map(({ actCount }) => actCount), [0, 0], 'held fingers do not act');
  await fingers('touchStart', [leftFinger, rightFinger, { x: WORLD.width * 0.75, y: WORLD.height * 0.8, id: 3 }]);
  await waitForActCount(touchPage, 1, 1);
  await fingers('touchEnd', []);
  await touchPage.waitForTimeout(100);
  assert.deepEqual((await readRound(touchPage)).players.map(({ actCount }) => actCount), [0, 1], 'a second finger in the right half acts only for player 2');
  await tap(WORLD.width * 0.25, WORLD.height * 0.8);
  await waitForActCount(touchPage, 1, 0);
  assert.equal((await readRound(touchPage)).players[1].actCount, 1, 'a tap in the left half does not act for player 2');
  passed('two fingers held at once steer both players, a second finger acts for the player of its half, and a quick tap acts');

  const pauseControl = await readControlCenter(touchPage, 'play', 'pauseControl');
  await tap(pauseControl.x, pauseControl.y);
  await waitForScene(touchPage, 'pause');
  const pauseMute = await readControlCenter(touchPage, 'pause', 'muteControl');
  await tap(pauseMute.x, pauseMute.y);
  await waitForMuteTexture(touchPage, 'pause', 'sound-off');
  await touchPage.waitForTimeout(300);
  assert.equal(await sceneIsActive(touchPage, 'pause'), true, 'a tap on the mute control keeps the round paused');
  await tap(WORLD.width / 2, WORLD.height / 2);
  await waitForScene(touchPage, 'play');
  passed('the pause control pauses, a tap on the mute control mutes while the round stays paused, and a tap elsewhere resumes');

  // 玩家 1 按住手指的时候，玩家 2 点按暂停，玩家 1 在暂停期间抬起。继续之后，玩家 2 的手指只带走玩家 2
  const heldFinger = { x: WORLD.width * 0.25, y: WORLD.height * 0.8, id: 1 };
  const pauseFinger = { ...pauseControl, id: 2 };
  await fingers('touchStart', [heldFinger]);
  await touchPage.waitForTimeout(TUNING.input.tapMilliseconds + 100);
  await fingers('touchStart', [heldFinger, pauseFinger]);
  await fingers('touchEnd', [pauseFinger]);
  await waitForScene(touchPage, 'pause');
  await fingers('touchEnd', [heldFinger]);
  await touchPage.waitForTimeout(300);
  assert.equal(await sceneIsActive(touchPage, 'pause'), true, 'a finger held since before the pause does not end it when it lifts');
  await tap(WORLD.width / 2, WORLD.height / 2);
  await waitForScene(touchPage, 'play');
  const [stillPlayer, steeredPlayer] = (await readRound(touchPage)).players;
  await fingers('touchStart', [{ x: WORLD.width * 0.55, y: steeredPlayer.y, id: 1 }]);
  await waitForTravel(touchPage, 'after the pause, a finger held in the right half', steeredPlayer.x, -1, 1);
  const afterSteering = (await readRound(touchPage)).players[0];
  await fingers('touchEnd', []);
  assert.deepEqual([afterSteering.x, afterSteering.y], [stillPlayer.x, stillPlayer.y], 'the finger of player 2 leaves player 1 where they stand');
  passed('a finger held into a pause ends neither the pause nor the control of its half: after it each finger steers its own player');

  // 不再操作，推进到这一局结束。停留时间里按下的手指，在提示出现之后才抬起
  await stepToRoundEnd(touchPage, 'touch');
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

  // ---------- 手机竖屏：canvas 完整显示；文字与触摸目标的尺寸只测量并报告 ----------
  await touchPage.setViewportSize({ width: 390, height: 844 });
  await waitForGame(touchPage, 'the canvas follows the portrait viewport', () => document.querySelector('canvas').getBoundingClientRect().width <= window.innerWidth);
  const portrait = await measureLayout(touchPage, 'play');
  assert.ok(portrait.canvas.width <= 390 && portrait.canvas.width > 300 && portrait.canvas.height <= 844, 'the canvas fits a portrait phone');
  passed(`the canvas fits a portrait phone: at 390x844 it is ${Math.round(portrait.canvas.width)}x${Math.round(portrait.canvas.height)} CSS px, ${describeSizes([portrait])}`);
  await touchPage.close();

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
  for (const locale of LOCALES) {
    const turnPage = await openTitle(phone, `turn hint ${locale}`, `seed=7&lang=${locale}`);
    assert.equal((await readTurnHint(turnPage)).visible, false, `${locale}: no turn hint at 844x390`);
    const turnTouch = await createTouch(phone, turnPage);
    for (const { x, y } of START_POINTS) await turnTouch.tap(x, y);
    await waitForScene(turnPage, 'play');

    await turnPage.setViewportSize({ width: 390, height: 844 });
    await waitForScene(turnPage, 'pause');
    const portraitHint = await readTurnHint(turnPage);
    assert.equal(portraitHint.visible, true, `${locale}: the turn hint shows at 390x844`);
    assert.equal(portraitHint.text, resources[locale].translation.turnHint, `${locale}: the turn hint is in the page language`);
    assert.ok(portraitHint.fontCssPixels >= SMALLEST_TEXT_CSS_PIXELS, `${locale}: the turn hint is ${portraitHint.fontCssPixels} CSS px`);
    const secondsWhenTurned = (await readRound(turnPage)).secondsLeft;
    await turnPage.waitForTimeout(400);
    assert.equal((await readRound(turnPage)).secondsLeft, secondsWhenTurned, `${locale}: the round clock stands still while the device is upright`);

    await turnPage.setViewportSize({ width: 844, height: 390 });
    await waitForScene(turnPage, 'play');
    assert.equal((await readTurnHint(turnPage)).visible, false, `${locale}: the turn hint is gone at 844x390`);
    await waitForGame(turnPage, `${locale}: the round continues after the turn`, (seconds) => window.describeRound().secondsLeft < seconds, secondsWhenTurned);
    await turnPage.close();
  }
  passed('on a touch phone held upright (390x844) the turn hint shows as page text in each language and the round pauses; at 844x390 the hint is gone and the round continues');

  console.log('\nbrowser checks passed: no page errors, console errors or failed requests along the way');
} finally {
  await browser.close();
  await server.close();
}
