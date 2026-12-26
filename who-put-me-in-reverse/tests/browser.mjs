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
import { OFFERED_MODES } from '../src/modes.js';
import { TUNING } from '../src/tuning.js';
import {
  ACT,
  ACT_COOLDOWN_SECONDS,
  ACT_KEY_NAMES,
  ACTS,
  createBots,
  LESSON_CONTROLS,
  LONGEST_ROUND_SECONDS,
  PLAYER_KEYS,
  PLAYER_TEXTURES,
  readResult,
  readRound,
} from './game.mjs';
import { openStepped, takeOverTime, watch, watchAudio } from './page.mjs';
import { createKeyHolder, directionKeys, playToEnd, startRound, stepToResult, stepUntilAllCanAct } from './play.mjs';

const root = fileURLToPath(new URL('..', import.meta.url));
const server = await preview({ root, preview: { host: '127.0.0.1', port: 8201 } });
const baseUrl = server.resolvedUrls.local[0];
const browser = await chromium.launch();

const WORLD = TUNING.view;
const [MODE] = OFFERED_MODES;
const KEYS = PLAYER_KEYS[MODE];
const ACT_KEYS = KEYS.map((keys) => keys.act);
const PLAYERS = KEYS.map((keys, index) => index);
// 功能性文字与触摸目标在 844×390 的横屏手机上的尺寸下限
const SMALLEST_TEXT_CSS_PIXELS = 14;
const SMALLEST_TARGET_CSS_PIXELS = 44;
// 标题画面的触摸目标：语言控件与静音控件。一局进行时是暂停控件与静音控件，暂停与结算画面是静音控件
const TARGET_COUNTS = { title: 2, play: 2, pause: 1, over: 1 };
// 游戏对一次输入的回答需要几帧，与机器的快慢无关。处理器很忙的时候一帧可以长达几秒，
// 所以等待的限度按游戏的帧计算。600 帧是每秒 60 帧时的十秒
const FRAME_LIMIT = 600;
// 页面没有载入，声音没有开始，游戏不再产生帧，或者一局的时钟不再走的时候，等待在这么多毫秒之后结束
const STALL_MILLISECONDS = 120000;
const RESULT_HOLD_MILLISECONDS = TUNING.input.resultHoldSeconds * 1000;
const RESULT_HOLD_STEPS = Math.ceil((TUNING.input.resultHoldSeconds + 0.1) * 60);
const ENGLISH = resources.en.translation;
const passed = (label) => console.log(`ok   ${label}`);

// 用点按或点击开始一局的位置，world 坐标：每个玩家在自己那一侧各一个，这个高度上没有别的控件
const START_POINTS = PLAYERS.map((index) => ({ x: WORLD.width * (0.25 + index * 0.5), y: WORLD.height * 0.7 }));
// 玩家 index 的手指按住这里时向 side（-1 左，1 右）转向
const steerPoint = (index, side) => ({ x: WORLD.width * (0.25 + index * 0.5 + side * 0.15), y: WORLD.height * 0.6 });

const fillText = (text, values) => text.replace(/\{\{(\w+)\}\}/g, (match, name) => String(values[name]));

// 开始一局：每个玩家各按一次自己的动作键
async function pressStartKeys(page) {
  for (const key of ACT_KEYS) await page.keyboard.press(key);
}

// ---- 读取游戏状态。target 可以是 page，也可以是 page 里包含游戏的 frame ----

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

// 每 50 毫秒检查一次 condition，直到它成立。用于 waitForGame 读不到的状态：浏览器报告的声音，以及没有用户手势的页面
async function waitUntil(condition, label) {
  const giveUpAt = Date.now() + STALL_MILLISECONDS;
  while (!(await condition())) {
    assert.ok(Date.now() < giveUpAt, `${label} within ${STALL_MILLISECONDS / 1000} seconds`);
    await new Promise((resolve) => setTimeout(resolve, 50));
  }
}

const readActCounts = async (target) => (await readRound(target)).players.map((player) => player.actCount);

const waitForActCount = (target, count, index) =>
  waitForGame(
    target,
    `${ACT} ${count} of player ${index + 1} starts`,
    ([expected, player]) => window.describeRound().players[player].actCount === expected,
    [count, index],
  );

// 玩家 index 的动作键能拉动拉杆：键已经有作用，车顶也有鸭子
const waitForActReady = (target, index) =>
  waitForGame(
    target,
    `player ${index + 1} can ${ACT}`,
    (player) => {
      const { canAct, ducks } = window.describeRound().players[player];
      return canAct && ducks > 0;
    },
    index,
  );

// 等到每个玩家的转向等于 steers 里自己的一项：-1 左，0 直行，1 右
const waitForSteer = (target, label, steers) =>
  waitForGame(
    target,
    `${label}: the players steer ${steers.join(' and ')}`,
    (expected) => window.describeRound().players.every(({ steer }, index) => steer === expected[index]),
    steers,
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

// 标题画面上每个玩家的准备情况，以及每一侧显示的文字
const readSeats = (target) =>
  target.evaluate(() => {
    const scene = window.game.scene.getScene('title');
    return { ready: scene.seats.map((seat) => seat.ready), texts: scene.seatButtons.map((button) => button.text) };
  });

// 标题画面请玩家 index 按下动作键的文字
const seatPressText = (locale, index) => {
  const texts = resources[locale].translation;
  return fillText(texts.seatPress, { key: texts[ACT_KEY_NAMES[index]] });
};

const readOverTexts = (target) =>
  target.evaluate(() =>
    window.game.scene.getScene('over').children.list.filter((object) => object.type === 'Text').map((object) => object.text),
  );

const readSelectedText = (target) => target.evaluate(() => window.getSelection().toString());

// 结算画面写出每个玩家的成绩与胜负，胜负与成绩一致。返回写出胜负的那一行
async function assertVerdict(target, label, locale = 'en') {
  const { players, winner } = await readResult(target);
  const texts = await readOverTexts(target);
  const words = resources[locale].translation;
  const names = PLAYER_NAME_KEYS.map((key) => words[key]);
  players.forEach((player, index) => {
    assert.ok(texts.includes(fillText(words.resultPlayer, { name: names[index], ...player })), `${label}: the result screen shows ${names[index]}`);
  });
  const [first, second] = players;
  const isHigher = (name) => (first[name] > second[name] ? 0 : 1);
  let expected = { winner: null, text: words.resultDraw };
  if (first.points !== second.points) expected = { winner: isHigher('points'), text: words.resultPoints };
  else if (first.pulls !== second.pulls) expected = { winner: isHigher('pulls'), text: words.resultPulls };
  assert.equal(winner, expected.winner, `${label}: the winner follows from points and pulls`);
  const verdict = fillText(expected.text, { name: names[winner] });
  assert.ok(texts.includes(verdict), `${label}: the result screen says "${verdict}"`);
  return verdict;
}

// ---- 记录器，在页面里逐帧观察 ----

// 从现在起记录结算画面的经过。holdMilliseconds 是提示出现之前经过的游戏时间，也就是每一帧的 delta 之和。
// frames 每一帧一项：提示是否显示，显示的圆点数，亮起的圆点数，运行中的 tween 数
const startResultRecording = (target) =>
  target.evaluate((texts) => {
    const recording = { holdMilliseconds: 0, frames: [] };
    window.resultRecording = recording;
    window.game.events.on('poststep', (time, delta) => {
      if (!window.game.scene.isActive('over')) return;
      const over = window.game.scene.getScene('over');
      const visible = over.children.list.filter((object) => object.visible);
      const promptShows = visible.some((object) => object.type === 'Text' && texts.includes(object.text));
      if (!recording.frames.some((frame) => frame.promptShows)) recording.holdMilliseconds += delta;
      const dotTextures = visible.filter((object) => object.type === 'Image').map((image) => image.texture.key);
      const litDots = dotTextures.filter((key) => key === 'wait-dot-lit').length;
      const dots = litDots + dotTextures.filter((key) => key === 'wait-dot').length;
      recording.frames.push({ promptShows, dots, litDots, tweens: over.tweens.getTweens().length });
    });
  }, LOCALES.map((locale) => resources[locale].translation.again));

const waitForAgainPrompt = (target) =>
  waitForGame(target, 'the prompt for the next round shows', () => window.game.scene.isActive('over') && window.game.scene.getScene('over').againText.visible);

// 结算画面停留 resultHoldSeconds 之后才显示提示。停留时间里三个圆点在提示的位置上，
// 默认设置下一个接一个亮起，减少动态效果时一直静止；提示出现时圆点消失。返回停留时间里的帧数
async function assertResultHold(target, label, reducedMotion) {
  const { holdMilliseconds, frames } = await target.evaluate(() => window.resultRecording);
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

// 从现在起逐帧观察教学，直到这一局结束。window.lessonRecording 里每一项是一次变化之后的样子：
// 每个玩家的 { hasPulled, learned, text, left, right }，text 为 null 表示没有显示
const startLessonRecording = (target) =>
  target.evaluate(() => {
    const recording = [];
    window.lessonRecording = recording;
    let last = '';
    const record = () => {
      if (!window.game.scene.isActive('play')) return;
      const players = window.describeRound().players.map(({ pulls, learned, lesson }) => ({ hasPulled: pulls > 0, learned, ...lesson }));
      const now = JSON.stringify(players);
      if (now !== last) recording.push(players);
      last = now;
    };
    record();
    window.game.events.on('poststep', record);
    window.game.scene.getScene('play').events.once('shutdown', () => window.game.events.off('poststep', record));
  });

// 每一刻，每个玩家的教学是他自己还没有做到的第一项，写着他自己的控件，并且完整地位于他那一侧。返回每个玩家依次看到的文字
async function assertLessons(target, label, locale, input) {
  const recording = await target.evaluate(() => window.lessonRecording);
  const texts = resources[locale].translation;
  assert.ok(recording.length > 0, `${label}: the lessons were observed`);
  for (const players of recording) {
    players.forEach(({ hasPulled, learned, text, left, right }, index) => {
      const name = `${label}: the lesson of player ${index + 1} who has learned "${learned.join(', ')}"`;
      assert.equal(learned.includes('pull'), hasPulled, `${name} follows the pulls of that player`);
      const lesson = LESSONS.find(({ id }) => !learned.includes(id));
      const controls = input === 'touch' ? LESSON_CONTROLS.touch : LESSON_CONTROLS.keys[players.length][index];
      const expected = lesson === undefined ? null : fillText(texts[lesson.textKey], { control: texts[controls[lesson.control]] });
      assert.equal(text, expected, name);
      if (expected === null) return;
      const sideWidth = WORLD.width / players.length;
      assert.ok(left >= index * sideWidth && right <= (index + 1) * sideWidth, `${name} lies on that player's side (x ${Math.round(left)}..${Math.round(right)})`);
    });
  }
  return PLAYERS.map((index) =>
    recording
      .map((players) => players[index].text)
      .filter((text, position, all) => text !== all[position - 1])
      .map((text) => (text === null ? 'nothing' : `"${text}"`))
      .join(', then '),
  );
}

// 从现在起观察一局里的每一帧：shake、flash、粒子、tween、静止的爆发图形与文字各出现在多少帧里，
// moved 列出出现之后改变了位置、大小或者 alpha 的效果
const startEffectRecording = (target) =>
  target.evaluate(() => {
    const seen = { frames: 0, shake: 0, flash: 0, particles: 0, tweens: 0, stillBurst: 0, gainText: 0, largestMark: 1, moved: [] };
    window.effectRecording = seen;
    const firstSeen = new Map();
    window.game.events.on('poststep', () => {
      if (!window.game.scene.isActive('play')) return;
      const scene = window.game.scene.getScene('play');
      const { particleCount, effects } = window.describeEffects();
      seen.frames += 1;
      if (scene.cameras.main.shakeEffect.isRunning) seen.shake += 1;
      if (scene.cameras.main.flashEffect.isRunning) seen.flash += 1;
      if (particleCount > 0) seen.particles += 1;
      if (scene.tweens.getTweens().length > 0) seen.tweens += 1;
      for (const { object, kind } of effects) {
        if (kind === 'still burst') seen.stillBurst += 1;
        if (kind === 'gain text') seen.gainText += 1;
        const now = JSON.stringify([object.x, object.y, object.scaleX, object.alpha]);
        if (!firstSeen.has(object)) firstSeen.set(object, now);
        if (firstSeen.get(object) !== now) seen.moved.push(kind);
      }
      for (const { refusal, noDuck } of window.describeRound().players) {
        for (const { shows, scale } of [refusal, noDuck]) if (shows) seen.largestMark = Math.max(seen.largestMark, scale);
      }
    });
  });

const readEffectRecording = (target) => target.evaluate(() => window.effectRecording);

// 从现在起记录一局里每一段新出现的文字："+1" 与鸭子的数量。每一项是 { words, covered, isInside }：
// covered 是文字出现的时候它的底板盖住它的玩家的车的高度，world 像素；isInside 表示它从出现到消失都完整地在画面里
const startWordsRecording = (target) =>
  target.evaluate(() => {
    const recording = [];
    window.wordsRecording = recording;
    const records = new Map();
    let before = window.describeRound().players;
    window.game.events.on('poststep', () => {
      if (!window.game.scene.isActive('play')) return;
      const { width, height } = window.game.canvas;
      const boxes = window.listFigures().players.map((car) => car.getBounds());
      const now = window.describeRound().players;
      for (const { object, kind } of window.describeEffects().effects) {
        if (kind !== 'gain text') continue;
        const { left, top, right, bottom } = object.getBounds();
        if (!records.has(object)) {
          const counter = object.text.startsWith('+') ? 'points' : 'ducksTaken';
          const coveredHeights = boxes
            .filter((box, index) => now[index][counter] > before[index][counter])
            .map((box) => Math.max(0, Math.min(bottom, box.bottom) - Math.max(top, box.top)));
          const record = { words: object.text, covered: Math.min(...coveredHeights), isInside: true };
          records.set(object, record);
          recording.push(record);
        }
        if (left < 0 || top < 0 || right > width || bottom > height) records.get(object).isInside = false;
      }
      before = now;
    });
  });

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
async function assertSceneStandsStill(page, step, sceneKey, label) {
  const motion = await readSceneMotion(page, sceneKey);
  await step(30);
  assert.equal(motion.tweens, 0, `${label}: no tween runs`);
  assert.ok(motion.alphas.every((alpha) => alpha === 1), `${label}: every object is fully visible`);
  assert.deepEqual(await readSceneMotion(page, sceneKey), motion, `${label}: the screen stands still`);
}

// ---- 触摸与 frame ----

// world 坐标换算成页面坐标；canvasBox 是 canvas 在页面里的位置与尺寸
const toPagePoint = (canvasBox, { x, y }) => ({
  x: canvasBox.x + (x / WORLD.width) * canvasBox.width,
  y: canvasBox.y + (y / WORLD.height) * canvasBox.height,
});

// 通过 CDP 发送真实的触摸事件。触摸点用 world 坐标给出：{ x, y, id }。
// 游戏嵌入 frame 时，canvasOwner 是那个 frame
async function createTouch(context, page, canvasOwner = page) {
  const devtools = await context.newCDPSession(page);
  const canvasBox = await canvasOwner.locator('canvas').boundingBox();
  const fingers = (type, worldPoints) =>
    devtools.send('Input.dispatchTouchEvent', {
      type,
      touchPoints: worldPoints.map((point) => ({ ...toPagePoint(canvasBox, point), id: point.id })),
    });
  // 按下与抬起一起发送，浏览器按顺序处理它们。这样处理器很忙的时候，手指停留的时间仍然在 tapMilliseconds 以内
  const tap = ({ x, y }) => Promise.all([fingers('touchStart', [{ x, y, id: 1 }]), fingers('touchEnd', [])]);
  return { fingers, tap };
}

const SCREEN_CENTER = { x: WORLD.width / 2, y: WORLD.height / 2 };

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

// 版面必须满足：文字不小于 14 CSS 像素，触摸目标不小于 44×44 CSS 像素，两者都完整地位于 world 以内，canvas 完整地位于 viewport 以内
function assertLayout(layout, label, expectedTargetCount) {
  const { canvas, viewport } = layout;
  assert.ok(
    canvas.left >= 0 && canvas.top >= 0 && canvas.right <= viewport.width && canvas.bottom <= viewport.height,
    `${label}: the canvas lies inside the ${viewport.width}x${viewport.height} viewport`,
  );
  assert.ok(layout.texts.length > 0, `${label}: the scene shows text`);
  assert.equal(layout.targets.length, expectedTargetCount, `${label}: number of touch targets`);
  for (const text of layout.texts) {
    assert.ok(text.fontCssPixels >= SMALLEST_TEXT_CSS_PIXELS, `${label}: "${text.name}" is ${text.fontCssPixels.toFixed(1)} CSS px`);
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
  const smallestTarget = Math.min(...targets.flatMap((control) => [control.widthCssPixels, control.heightCssPixels]));
  return `smallest text ${smallestText.toFixed(1)} CSS px, smallest side of a touch target ${smallestTarget.toFixed(1)} CSS px, widest line ${Math.round(widestLine)} of ${WORLD.width} world px`;
}

// 一个 locale 在 context 的 viewport 上的版面：用触摸依次走过标题、play、暂停与结算画面，每个画面都测量并检查
async function checkLayout(context, sizeLabel, locale) {
  const label = `${sizeLabel} ${locale}`;
  const page = await context.newPage();
  await watch(page, `sizes ${label}`);
  await page.goto(`${baseUrl}?seed=7&lang=${locale}`);
  await waitForScene(page, 'title');
  const { fingers, tap } = await createTouch(context, page);
  const layouts = [];
  const measure = async (sceneKey, moment = sceneKey) => {
    const layout = await measureLayout(page, sceneKey);
    assertLayout(layout, `${label} ${moment}`, TARGET_COUNTS[sceneKey]);
    layouts.push(layout);
    return layout;
  };

  await measure('title');
  for (const point of START_POINTS) await tap(point);
  await waitForScene(page, 'play');
  await startLessonRecording(page);
  await measure('play');

  // 玩家 1 用手指转向，他的教学换成下一项之后再测量一次
  await fingers('touchStart', [{ ...steerPoint(0, 1), id: 1 }]);
  await waitForGame(page, `${label}: player 1 learns to steer`, () => window.describeRound().players[0].learned.includes('steer'));
  await page.waitForTimeout(TUNING.input.tapMilliseconds + 100);
  await fingers('touchEnd', []);
  await measure('play', 'play after the first lesson');

  await tap(await readControlCenter(page, 'play', 'pauseControl'));
  await waitForScene(page, 'pause');
  await measure('pause');
  await tap(SCREEN_CENTER);
  await waitForScene(page, 'play');
  await waitForActReady(page, 0);
  await tap(START_POINTS[0]);
  await waitForActCount(page, 1, 0);

  const stepper = await takeOverTime(page);
  await stepToResult(stepper, label);
  const lessons = await assertLessons(page, label, locale, 'touch');
  assert.ok(lessons[0].endsWith('nothing'), `${label}: player 1 finishes the lessons by touch (${lessons[0]})`);
  await measure('over', 'result');
  await stepper.step(RESULT_HOLD_STEPS);
  const { texts } = await measure('over', 'result with the prompt');
  const { again, title } = resources[locale].translation;
  for (const text of [again, title]) assert.ok(texts.some(({ name }) => name === text), `${label}: the result screen shows "${text}"`);
  await page.close();
  return `at ${sizeLabel} in ${locale}, every screen inside the viewport, player 1 reads ${lessons[0]}: ${describeSizes(layouts)}`;
}

// ---- 各个部分 ----

// 键盘，实际时间：标题、语言、静音、两个人开始、暂停、两个 bot 玩完一局、结算画面、下一局
async function checkKeyboardRound() {
  const page = await browser.newPage({ viewport: { width: 1280, height: 720 } });
  await watch(page, 'desktop');
  await page.goto(`${baseUrl}?seed=7&lang=en`);
  await waitForScene(page, 'title');
  assert.equal(await page.evaluate((text) => window.game.scene.getScene('title').children.list.some((object) => object.text === text), ENGLISH.tagline), true, 'the title explains the goal');
  passed('the build boots to the title scene, and the title explains the goal in one line');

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
  for (let trial = 0; trial < 6; trial += 1) {
    const textureBefore = await readMuteTexture(page, 'title');
    await page.keyboard.press('KeyM');
    await page.keyboard.down('KeyK');
    assert.notEqual(await readMuteTexture(page, 'title'), textureBefore, 'one press of M toggles the sound once when another key follows at once');
    await page.keyboard.up('KeyK');
  }
  await page.keyboard.press('KeyM');
  await waitForMuteTexture(page, 'title', 'sound-off');
  passed('one press of M toggles the sound once, and the mute control on the title screen shows it');

  // 玩家 1 按两次，标题画面不变；玩家 2 按下之后一局才开始
  assert.ok((await readSceneMotion(page, 'title')).tweens > 0, 'by default the start prompt blinks');
  for (let press = 1; press <= 2; press += 1) {
    await page.keyboard.press(ACT_KEYS[0]);
    await page.waitForTimeout(300);
    assert.equal(await sceneIsActive(page, 'title'), true, `press ${press} of player 1 alone starts no round`);
    assert.deepEqual(await readSeats(page), { ready: [true, false], texts: [ENGLISH.seatReady, seatPressText('en', 1)] });
  }
  await page.keyboard.press(ACT_KEYS[1]);
  await waitForScene(page, 'play');
  await startLessonRecording(page);
  passed('one press alone starts no round and shows that player as ready, and the round begins when the other player presses too');

  await waitForMuteTexture(page, 'play', 'sound-off');
  await page.keyboard.press('KeyM');
  await waitForMuteTexture(page, 'play', 'sound-on');
  await page.keyboard.press('KeyP');
  await waitForScene(page, 'pause');
  const { secondsLeft } = await readRound(page);
  await page.keyboard.press('KeyM');
  for (const sceneKey of ['pause', 'play']) await waitForMuteTexture(page, sceneKey, 'sound-off');
  await page.keyboard.press('KeyM');
  for (const sceneKey of ['pause', 'play']) await waitForMuteTexture(page, sceneKey, 'sound-on');
  await page.waitForTimeout(300);
  assert.equal(await sceneIsActive(page, 'pause'), true, 'M keeps the round paused');
  assert.equal((await readRound(page)).secondsLeft, secondsLeft, 'the round clock stands still while paused');
  await page.keyboard.press('KeyP');
  await waitForScene(page, 'play');
  passed('P pauses and resumes the round, and M mutes and unmutes in the round and while it is paused');

  // 一局用游戏时钟计时，处理器很忙的时候它比实际时间慢，所以这里跟随游戏时钟：它必须一直在走
  await startResultRecording(page);
  await startEffectRecording(page);
  const hold = createKeyHolder(page);
  const bots = createBots(7);
  let lastSecondsLeft = Infinity;
  let movedAt = Date.now();
  for (let round = await readRound(page); round !== null; round = await readRound(page)) {
    if (round.secondsLeft < lastSecondsLeft) movedAt = Date.now();
    lastSecondsLeft = round.secondsLeft;
    assert.ok(Date.now() - movedAt < STALL_MILLISECONDS && round.elapsedSeconds < LONGEST_ROUND_SECONDS, 'the round clock moves until the result screen shows');
    const decisions = bots.map((bot, index) => bot(round, index));
    await hold(new Set(decisions.flatMap((decision, index) => directionKeys(KEYS[index], decision))));
    for (const index of PLAYERS) if (decisions[index].act) await page.keyboard.press(ACT_KEYS[index]);
    await page.waitForTimeout(30);
  }
  await hold(new Set());
  const { players, reason, mode } = await readResult(page);
  assert.equal(mode, MODE);
  assert.ok(players.every(({ pulls, ducks }) => pulls > 0 && ducks > 0), 'both players pull and take ducks with real keys');
  const verdict = await assertVerdict(page, 'a full round');
  passed(`a full round in real time reaches the result screen (${reason}, points ${players.map(({ points }) => points).join('/')}): "${verdict}"`);
  const lessons = await assertLessons(page, 'a full round', 'en', 'keys');
  passed(`each lesson follows that player's own action, on that player's side: player 1 reads ${lessons[0]}; player 2 reads ${lessons[1]}`);
  const seen = await readEffectRecording(page);
  for (const effect of ['shake', 'flash', 'particles', 'tweens', 'gainText']) assert.ok(seen[effect] > 0, `by default a round shows ${effect}`);
  passed(`by default pulls, ducks and splashes show particles, words, a shake and a flash (${seen.frames} frames observed)`);

  // 停留时间里按下动作键并一直按住：提示出现之后，这个键的重复事件不开始下一局
  await page.keyboard.down(ACT_KEYS[0]);
  await waitForAgainPrompt(page);
  await page.keyboard.down(ACT_KEYS[0]);
  await page.keyboard.press('KeyM');
  await waitForMuteTexture(page, 'over', 'sound-off');
  await page.waitForTimeout(300);
  assert.equal(await sceneIsActive(page, 'over'), true, 'a key held through the hold and M start no round');
  await page.keyboard.up(ACT_KEYS[0]);
  const holdFrames = await assertResultHold(page, 'by default', false);
  await page.keyboard.press(ACT_KEYS[0]);
  await waitForScene(page, 'play');
  passed(`three dots light up for the hold of the result screen (${holdFrames} frames), a held key starts nothing, and a new press starts the next round`);
  await page.close();
}

// 键盘，由检查推进：自己的键、休息、没有鸭子、同一步里的两次按下、上下键，以及下一局的开场
async function checkActs() {
  const page = await browser.newPage({ viewport: { width: 1280, height: 720 } });
  await watch(page, 'acts');
  const { audio } = await watchAudio(page.context(), page);
  const stepper = await openStepped(page, `${baseUrl}?seed=7&lang=en`);
  const { step, stepUntil, waitForScene: stepToScene } = stepper;

  // 玩家 2 先按下，换一次语言，他仍然是准备好的样子；玩家 1 按下之后一局开始
  await page.keyboard.press(ACT_KEYS[1]);
  await step();
  await page.keyboard.press('KeyL');
  await waitUntil(async () => {
    await step();
    return (await readSeats(page)).texts[1] === resources.ja.translation.seatReady;
  }, 'the title screen shows in the next language');
  assert.deepEqual((await readSeats(page)).ready, [false, true], 'a player who is ready stays ready when the language changes');
  await page.keyboard.press(ACT_KEYS[0]);
  await stepToScene('play');
  passed('player 2 can press first, stays ready through a change of language, and the press of player 1 starts the round');

  const hold = createKeyHolder(page);
  await hold(new Set([KEYS[0].left, KEYS[1].right]));
  await step(3);
  assert.deepEqual((await readRound(page)).players.map(({ steer }) => steer), [-1, 1], 'both players steer in the same step');
  await hold(new Set(KEYS.flatMap(({ up, down }) => [up, down])));
  await step(3);
  assert.deepEqual((await readRound(page)).players.map(({ steer }) => steer), [0, 0], 'up and down steer nothing');
  await hold(new Set());
  passed('both players steer at once with their own keys, and up and down do nothing');

  // 玩家 1 拉动：两辆车的方向与箭头都换过来，拉杆亮着并显示玩家 1。休息里的第二次按下没有作用；玩家 2 的键照样有作用
  await stepUntilAllCanAct(stepper);
  const before = await readRound(page);
  await page.keyboard.press(ACT_KEYS[0]);
  await step();
  const pulled = await readRound(page);
  assert.deepEqual(pulled.players.map(({ gear }) => gear), before.players.map(({ gear }) => -gear), 'a pull exchanges both gears');
  assert.deepEqual(pulled.players.map(({ ducks }) => ducks), [2, 3], 'a pull costs its player one duck');
  assert.deepEqual(pulled.players.map(({ shownDuckCount }) => shownDuckCount), [2, 3], 'each roof shows its ducks');
  assert.deepEqual(pulled.shownGlowPlayers, [0], 'the lever shows who pulled');
  assert.equal(pulled.players[0].texture, PLAYER_TEXTURES[0].cooling, 'the car of the puller shows the rest');
  for (const { arrowAngle, heading, gear } of pulled.players) {
    assert.ok(Math.cos(arrowAngle - heading) * gear > 0.99, 'the arrow points where the car goes');
  }
  await page.keyboard.press(ACT_KEYS[0]);
  await page.keyboard.press(ACT_KEYS[1]);
  await step();
  const answered = await readRound(page);
  assert.deepEqual(answered.players.map(({ actCount }) => actCount), [1, 1], 'the second press rests, and the other player pulls back');
  assert.deepEqual(answered.players.map(({ refusal }) => refusal.shows), [true, false], 'the refused player sees the mark');
  assert.deepEqual(answered.shownGlowPlayers, [1]);
  assert.deepEqual(answered.players.map(({ gear }) => gear), before.players.map(({ gear }) => gear));
  passed(`${ACT_KEYS[0]} ${ACTS} for player 1 alone, a second press in the rest of ${ACT_COOLDOWN_SECONDS} s shows the mark, and ${ACT_KEYS[1]} ${ACTS} back`);

  // 两个人在同一步里拉动，直到车顶没有鸭子
  const actTogether = async () => {
    for (const key of ACT_KEYS) await page.keyboard.press(key);
    await step();
  };
  await stepUntilAllCanAct(stepper);
  await actTogether();
  const together = await readRound(page);
  assert.deepEqual(together.players.map(({ actCount }) => actCount), [2, 2], 'both pulls count');
  assert.deepEqual(together.players.map(({ gear }) => gear), answered.players.map(({ gear }) => gear), 'two pulls in one step leave the gears');
  assert.deepEqual(together.shownGlowPlayers, [0, 1], 'the lever shows both players');
  passed('two presses in one step both count and leave the gears, and the lever shows both players');

  // 玩家 1 的车顶没有鸭子的时候：没有拉动，车叫一声，记号显示在车的旁边
  await stepUntil('player 1 uses the last duck', 30, (key) => {
    const [player] = window.describeRound().players;
    if (player.ducks === 0) return true;
    if (player.canAct) window.performAct(0);
    return false;
  });
  const empty = await readRound(page);
  const oscillatorsBefore = audio.oscillatorCount;
  await page.keyboard.press(ACT_KEYS[0]);
  await step();
  const quacked = await readRound(page);
  assert.equal(quacked.players[0].actCount, empty.players[0].actCount, 'without a duck nothing is pulled');
  assert.deepEqual(quacked.players.map(({ gear }) => gear), empty.players.map(({ gear }) => gear), 'without a duck the gears stay');
  assert.equal(quacked.players[0].noDuck.shows, true, 'the sign shows that the roof holds no duck');
  assert.equal(quacked.players[0].shownDuckCount, 0);
  await waitUntil(() => audio.oscillatorCount >= oscillatorsBefore + 2, 'the quack sounds');
  passed('a press without a duck pulls nothing, quacks and shows the sign beside the car');

  // 结算画面的提示出现之后，玩家 1 按下，下一局开始；玩家 2 紧接着按下，这次按下属于新的一局
  await stepToResult(stepper);
  await assertVerdict(page, 'after the acts', 'ja');
  await step(RESULT_HOLD_STEPS);
  await page.keyboard.press(ACT_KEYS[0]);
  await stepToScene('play');
  await page.keyboard.press(ACT_KEYS[1]);
  await step();
  const opening = await readRound(page);
  assert.deepEqual(opening.players.map(({ actCount, ducks }) => [actCount, ducks]), [[0, 3], [0, 3]], 'the next round starts anew, and the late press is no pull');
  assert.deepEqual(opening.players.map(({ refusal }) => refusal.shows), [false, true], 'the player who pressed second sees the mark');
  assert.deepEqual(opening.players.map(({ texture }) => texture), PLAYER_TEXTURES.map(({ cooling }) => cooling));
  await stepUntilAllCanAct(stepper);
  const opened = await readRound(page);
  assert.deepEqual(opened.players.map(({ texture }) => texture), PLAYER_TEXTURES.map(({ usual }) => usual));
  await actTogether();
  assert.deepEqual(await readActCounts(page), [1, 1], 'the next press of each player is a pull');
  passed(`a press right after the restart is no ${ACT} and shows the mark; ${opened.elapsedSeconds.toFixed(2)} s into the round both keys work`);
  await page.close();
}

// 结算画面的三种胜负里，bot 的一局不一定出现的两种：分数相同时拉动次数多的玩家获胜，以及平局
async function checkEqualPoints() {
  const page = await browser.newPage({ viewport: { width: 1280, height: 720 } });
  await watch(page, 'equal points');
  const stepper = await openStepped(page, `${baseUrl}?seed=7&lang=en`);
  await startRound(page, stepper);
  await stepUntilAllCanAct(stepper);
  await page.keyboard.press(ACT_KEYS[1]);
  await stepper.step(2);
  await page.evaluate(() => window.endRound('timeUp'));
  await stepper.waitForScene('over');
  const byPulls = await assertVerdict(page, 'equal points');
  assert.equal(byPulls, fillText(ENGLISH.resultPulls, { name: ENGLISH.playerTwo }));

  await stepper.step(RESULT_HOLD_STEPS);
  await page.keyboard.press(ACT_KEYS[0]);
  await stepper.waitForScene('play');
  await page.evaluate(() => window.endRound('timeUp'));
  await stepper.waitForScene('over');
  const draw = await assertVerdict(page, 'a draw');
  assert.equal(draw, ENGLISH.resultDraw);
  passed(`with equal points the result screen says "${byPulls}" or "${draw}"`);
  await page.close();
}

// 没有用户手势的开始：gamepad 的按钮调用同一个 startRound()。这里在没有手势的页面里调用它，然后按下在游戏里没有动作的 K
async function checkStartWithoutGesture() {
  const context = await browser.newContext({ viewport: { width: 1280, height: 720 } });
  const page = await context.newPage();
  await watch(page, 'start without a gesture');
  const { audio, evaluate } = await watchAudio(context, page);
  await page.goto(`${baseUrl}?seed=7&lang=en`);
  await waitUntil(() => evaluate("Boolean(window.game?.scene.isActive('title'))"), 'the title screen shows');
  await evaluate("void window.game.scene.getScene('title').startRound()");
  await waitUntil(() => evaluate("window.game.scene.isActive('play')"), 'a round starts without a gesture');
  assert.equal(await evaluate('navigator.userActivation.hasBeenActive'), false, 'the browser has counted no gesture');
  assert.equal(audio.state, 'suspended', 'without a gesture the browser keeps the sound suspended');
  const { nodeCount } = audio;
  await page.keyboard.press('KeyK');
  await waitUntil(() => audio.state === 'running' && audio.nodeCount > nodeCount, 'the first key press starts the sound');
  assert.equal(await evaluate("window.game.scene.isActive('play')"), true, 'the round goes on when the sound joins');
  passed('a round starts without a gesture, and the first key press after that starts the sound');
  await context.close();
}

// 游戏嵌入别的页面的 frame，键盘与鼠标：玩家 1 用鼠标，两个玩家用键盘
async function checkFrame(variant, frameAttributes) {
  const host = await browser.newPage({ viewport: { width: 1280, height: 720 } });
  await watch(host, `${variant} frame`);
  await host.setContent(hostPage(frameAttributes));
  const frame = host.frame({ name: 'game' });
  await waitForScene(frame, 'title');
  const frameHasFocus = () => frame.evaluate(() => document.hasFocus());
  // 加载时调用 window.focus() 的游戏，在 plain frame 里会在点击之前就得到焦点，在 sandboxed frame 里会产生 console error
  assert.equal(await frameHasFocus(), false, `${variant} frame: the game takes no focus before the player acts`);
  const canvasBox = await frame.locator('canvas').boundingBox();
  const clickAt = (point) => {
    const { x, y } = toPagePoint(canvasBox, point);
    return host.mouse.click(x, y);
  };
  await clickAt(START_POINTS[0]);
  assert.equal(await frameHasFocus(), true, `${variant} frame: the first click gives the frame keyboard focus`);
  await host.keyboard.press(ACT_KEYS[1]);
  await waitForScene(frame, 'play');

  for (const [key, steers] of [[KEYS[0].right, [1, 0]], [KEYS[1].left, [0, -1]]]) {
    await host.keyboard.down(key);
    await waitForSteer(frame, `${variant} frame, ${key}`, steers);
    await host.keyboard.up(key);
  }
  for (const [index, key] of ACT_KEYS.entries()) {
    await waitForActReady(frame, index);
    const expected = await readActCounts(frame);
    expected[index] += 1;
    await host.keyboard.press(key);
    await waitForActCount(frame, expected[index], index);
    assert.deepEqual(await readActCounts(frame), expected, `${variant} frame: ${key} ${ACTS} for player ${index + 1} alone`);
  }

  // 鼠标：按住是转向，拖动不选中任何文字，快速点击是拉动
  const [pullsBefore] = await readActCounts(frame);
  const pressPoint = toPagePoint(canvasBox, steerPoint(0, -1));
  await host.mouse.move(pressPoint.x, pressPoint.y);
  await host.mouse.down();
  await waitForSteer(frame, `${variant} frame, a mouse button held on the left`, [-1, 0]);
  const dragPoint = toPagePoint(canvasBox, steerPoint(0, 1));
  await host.mouse.move(dragPoint.x, dragPoint.y, { steps: 8 });
  await waitForSteer(frame, `${variant} frame, the mouse dragged to the right`, [1, 0]);
  await host.waitForTimeout(TUNING.input.tapMilliseconds + 100);
  for (const target of [frame, host]) assert.equal(await readSelectedText(target), '', `${variant} frame: a drag selects no text`);
  await host.mouse.up();
  await waitForSteer(frame, `${variant} frame, the mouse button released`, [0, 0]);
  await waitForActReady(frame, 0);
  assert.equal((await readActCounts(frame))[0], pullsBefore, `${variant} frame: a held mouse button does not ${ACT}`);
  await clickAt(START_POINTS[0]);
  await waitForActCount(frame, pullsBefore + 1, 0);
  passed(`in a ${variant} frame the first click gives keyboard focus, the keys of both players steer and ${ACT}, a held mouse button steers, a drag selects no text, and a quick click ${ACTS}`);
  await host.close();
}

async function checkTouchFrame(context, variant, frameAttributes) {
  const host = await context.newPage();
  await watch(host, `${variant} frame, touch`);
  await host.setContent(hostPage(frameAttributes));
  const frame = host.frame({ name: 'game' });
  await waitForScene(frame, 'title');
  const { fingers, tap } = await createTouch(context, host, frame);
  for (const point of START_POINTS) await tap(point);
  await waitForScene(frame, 'play');
  // 键盘焦点在这里只测量并报告：README 的 Still open 记录了触摸 tap 之后 frame 的键盘焦点状态
  const hasFocus = await frame.evaluate(() => document.hasFocus());
  await fingers('touchStart', [{ ...steerPoint(0, 1), id: 1 }]);
  await waitForSteer(frame, `${variant} frame, a held finger`, [1, 0]);
  await fingers('touchEnd', []);
  passed(`in a ${variant} frame on a touch screen a tap on each side starts the round and a held finger steers; keyboard focus after the taps: ${hasFocus}`);
  await host.close();
}

// 玩家要求减少动态效果：两个 bot 玩完一局，画面不摇晃、不闪光，没有粒子与 tween，每个效果都停在原处
async function checkReducedMotion() {
  const context = await browser.newContext({ viewport: { width: 1280, height: 720 }, reducedMotion: 'reduce' });
  const page = await context.newPage();
  await watch(page, 'reduced motion');
  const stepper = await openStepped(page, `${baseUrl}?seed=7&lang=en`);
  const { step } = stepper;
  await assertSceneStandsStill(page, step, 'title', 'reduced motion, title screen');
  await page.keyboard.press(ACT_KEYS[0]);
  await step();
  await assertSceneStandsStill(page, step, 'title', 'reduced motion, title screen with one player ready');
  await page.keyboard.press(ACT_KEYS[1]);
  await stepper.waitForScene('play');
  await startEffectRecording(page);
  await startResultRecording(page);
  await page.keyboard.press(ACT_KEYS[0]);
  await step();
  assert.equal((await readRound(page)).players[0].refusal.shows, true, 'reduced motion: a refused press shows its mark');
  await playToEnd(page, step, { seed: 7 });
  const seen = await readEffectRecording(page);
  for (const effect of ['shake', 'flash', 'particles', 'tweens']) assert.equal(seen[effect], 0, `reduced motion: ${effect} over ${seen.frames} frames`);
  assert.deepEqual(seen.moved, [], 'reduced motion: every effect stays exactly as it first appeared');
  assert.equal(seen.largestMark, 1, 'reduced motion: the marks keep their size');
  assert.ok(seen.stillBurst > 0 && seen.gainText > 0, 'reduced motion: still bursts and words show what happened');
  await step(RESULT_HOLD_STEPS);
  await assertResultHold(page, 'reduced motion', true);
  await assertSceneStandsStill(page, step, 'over', 'reduced motion, result screen with the prompt');
  passed(`with reduced motion a round shows still bursts, words and marks, with no shake, flash, particle or tween (${seen.frames} frames), and the title and the result screen stand still`);
  await context.close();
}

// 触摸：静音控件、转向、第二根手指、tap、暂停、按住手指时的暂停，以及结算画面
async function checkTouch(context) {
  const page = await context.newPage();
  await watch(page, 'touch');
  const { audio } = await watchAudio(context, page);
  await page.goto(`${baseUrl}?seed=7&lang=en`);
  await waitForScene(page, 'title');
  const touch = await createTouch(context, page);
  const { fingers, tap } = touch;
  const tapMute = async (sceneKey) => tap(await readControlCenter(page, sceneKey, 'muteControl'));

  assert.equal(audio.state, 'suspended', 'the sound waits for the first tap');
  await tapMute('title');
  await waitForMuteTexture(page, 'title', 'sound-off');
  await waitUntil(() => audio.state === 'running', 'the first tap, on the mute control, starts the audio context');
  assert.deepEqual((await readSeats(page)).ready, [false, false], 'a tap on the mute control starts nothing');
  await tap(START_POINTS[1]);
  await page.waitForTimeout(300);
  assert.equal(await sceneIsActive(page, 'title'), true, 'a tap of player 2 alone starts no round');
  assert.deepEqual((await readSeats(page)).ready, [false, true], 'a tap on the right half belongs to player 2');
  await tap(START_POINTS[0]);
  await waitForScene(page, 'play');
  passed('the first tap starts the sound, a tap on one half alone starts no round, and a tap on each half starts it');

  for (const index of PLAYERS) await waitForActReady(page, index);
  await tapMute('play');
  await waitForMuteTexture(page, 'play', 'sound-on');
  const held = [{ ...steerPoint(0, -1), id: 1 }, { ...steerPoint(1, 1), id: 2 }];
  await fingers('touchStart', held);
  await waitForSteer(page, 'a finger held in each half', [-1, 1]);
  await page.waitForTimeout(TUNING.input.tapMilliseconds + 100);
  assert.deepEqual(await readActCounts(page), [0, 0], `held fingers and the mute control do not ${ACT}`);
  passed('two fingers held at once steer both players, each by the side of its half');

  // 两根手指还按着，右半边再按下一根手指：只有玩家 2 拉动
  await fingers('touchStart', [...held, { ...START_POINTS[1], id: 3 }]);
  await waitForActCount(page, 1, 1);
  await fingers('touchEnd', []);
  await waitForActReady(page, 0);
  await tap(START_POINTS[0]);
  await waitForActCount(page, 1, 0);
  assert.deepEqual(await readActCounts(page), [1, 1], 'a second finger and a quick tap act once, for the player of their half');
  passed(`a second finger in the right half ${ACTS} only player 2, and a quick tap in the left half only player 1`);

  await tap(await readControlCenter(page, 'play', 'pauseControl'));
  await waitForScene(page, 'pause');
  await tapMute('pause');
  for (const sceneKey of ['pause', 'play']) await waitForMuteTexture(page, sceneKey, 'sound-off');
  await page.waitForTimeout(300);
  assert.equal(await sceneIsActive(page, 'pause'), true, 'a tap on the mute control keeps the round paused');
  await tap(SCREEN_CENTER);
  await waitForScene(page, 'play');
  passed('the pause control pauses, a tap on the mute control mutes while the round stays paused, and a tap elsewhere resumes');

  // 玩家 1 的手指按着的时候这一局暂停，他在暂停画面上抬起手指。继续之后，按住右半边的手指只为玩家 2 转向
  for (const pause of [pauseWithHeldFinger, pauseBeforeHeldFinger]) {
    await pause(page, touch, held[0]);
    await fingers('touchEnd', [held[0]]);
    await page.waitForTimeout(300);
    assert.equal(await sceneIsActive(page, 'pause'), true, `${pause.name}: a finger held into the pause leaves the round paused when it lifts`);
    await tap(START_POINTS[0]);
    await waitForScene(page, 'play');
    await fingers('touchStart', [{ ...steerPoint(1, -1), id: 1 }]);
    await waitForSteer(page, `${pause.name}, then a finger in the right half`, [0, -1]);
    await page.waitForTimeout(TUNING.input.tapMilliseconds + 100);
    await fingers('touchEnd', []);
  }
  passed('after a pause with a held finger, or with a finger pressed in the frame of the pause, a finger in the right half steers player 2 alone');

  // 停留时间里按下的手指，在提示出现之后才抬起
  const stepper = await takeOverTime(page);
  await stepToResult(stepper, 'touch');
  await stepper.resume();
  await fingers('touchStart', [{ ...SCREEN_CENTER, id: 1 }]);
  await waitForAgainPrompt(page);
  await fingers('touchEnd', []);
  await tapMute('over');
  await waitForMuteTexture(page, 'over', 'sound-on');
  await page.waitForTimeout(300);
  assert.equal(await sceneIsActive(page, 'over'), true, 'a finger held through the hold and a tap on the mute control start no round');
  await tap(SCREEN_CENTER);
  await waitForScene(page, 'play');
  passed('on the result screen a finger held through the hold starts nothing, and a new tap starts the next round');

  await page.setViewportSize({ width: 390, height: 844 });
  await waitForGame(page, 'the canvas follows the portrait viewport', () => document.querySelector('canvas').getBoundingClientRect().width <= window.innerWidth);
  const { canvas } = await measureLayout(page, 'play');
  assert.ok(canvas.width <= 390 && canvas.width > 300 && canvas.height <= 844, 'the canvas fits a portrait phone');
  passed(`the canvas fits a portrait phone: at 390x844 it is ${Math.round(canvas.width)}x${Math.round(canvas.height)} CSS px`);
  await page.close();
}

// 竖着拿的手机：横过来的提示出现，这一局暂停；横过来之后提示消失，这一局继续
async function checkTurnHint(context, locale) {
  const page = await context.newPage();
  await watch(page, `turn hint ${locale}`);
  await page.goto(`${baseUrl}?seed=7&lang=${locale}`);
  await waitForScene(page, 'title');
  const readHint = () =>
    page.evaluate(() => {
      const hint = document.getElementById('turn-hint');
      const box = hint.getBoundingClientRect();
      return { visible: !hint.hidden && box.width > 0 && box.height > 0, text: hint.textContent, fontCssPixels: parseFloat(getComputedStyle(hint).fontSize) };
    });
  assert.equal((await readHint()).visible, false, `${locale}: no turn hint at 844x390`);
  const { tap } = await createTouch(context, page);
  for (const point of START_POINTS) await tap(point);
  await waitForScene(page, 'play');

  await page.setViewportSize({ width: 390, height: 844 });
  await waitForScene(page, 'pause');
  const { visible, text, fontCssPixels } = await readHint();
  assert.equal(visible, true, `${locale}: the turn hint shows at 390x844`);
  assert.equal(text, resources[locale].translation.turnHint, `${locale}: the turn hint is in the page language`);
  assert.ok(fontCssPixels >= SMALLEST_TEXT_CSS_PIXELS, `${locale}: the turn hint is ${fontCssPixels} CSS px`);
  const { secondsLeft } = await readRound(page);
  await page.waitForTimeout(400);
  assert.equal((await readRound(page)).secondsLeft, secondsLeft, `${locale}: the round clock stands still while the device is upright`);

  await page.setViewportSize({ width: 844, height: 390 });
  await waitForScene(page, 'play');
  assert.equal(await sceneIsActive(page, 'pause'), false, `${locale}: the pause screen is gone after the turn`);
  assert.equal((await readHint()).visible, false, `${locale}: the turn hint is gone at 844x390`);
  await waitForGame(page, `${locale}: the round continues`, (seconds) => window.describeRound().secondsLeft < seconds, secondsLeft);
  await page.close();
  return `${locale} ${fontCssPixels} CSS px`;
}

// 由检查推进的一局，每一步都画出来与只计算不画，结果相同。文字出现在得到分数或者鸭子的车旁边
async function checkSteppedRounds() {
  const results = [];
  const words = [];
  for (const stepsPerDrawing of [1, Infinity]) {
    const page = await browser.newPage({ viewport: { width: 1280, height: 720 } });
    await watch(page, `one step in ${stepsPerDrawing} drawn`);
    const stepper = await openStepped(page, `${baseUrl}?seed=1&lang=en`, stepsPerDrawing);
    await startRound(page, stepper);
    await startWordsRecording(page);
    await playToEnd(page, stepper.step);
    results.push(await readResult(page));
    words.push(...(await page.evaluate(() => window.wordsRecording)));
    await page.close();
  }
  assert.deepEqual(results[1], results[0], 'a round in stepped time ends the same with every step drawn and with none drawn');
  assert.ok(words.length > 0, 'the stepped rounds show words beside a car');
  for (const { words: text, covered, isInside } of words) {
    assert.ok(covered <= 1, `"${text}" leaves the car of its player in view (${covered.toFixed(1)} world px of the car are covered)`);
    assert.ok(isInside, `"${text}" stays inside the screen`);
  }
  passed(`seed 1 ends the same with every step drawn and with none drawn (points ${results[0].players.map(({ points }) => points).join('/')}), and ${words.length} words appear beside the car of their player and stay inside the screen`);
}

try {
  await checkKeyboardRound();
  await checkActs();
  await checkEqualPoints();
  await checkStartWithoutGesture();
  for (const [variant, frameAttributes] of Object.entries(FRAME_VARIANTS)) await checkFrame(variant, frameAttributes);
  const tablet = await browser.newContext({ viewport: { width: 1024, height: 768 }, hasTouch: true, isMobile: true });
  for (const [variant, frameAttributes] of Object.entries(FRAME_VARIANTS)) await checkTouchFrame(tablet, variant, frameAttributes);
  await tablet.close();
  await checkReducedMotion();

  const phone = await browser.newContext({ viewport: { width: 844, height: 390 }, hasTouch: true, isMobile: true });
  const desktopTouch = await browser.newContext({ viewport: { width: 1280, height: 800 }, hasTouch: true });
  const sizeSummaries = await Promise.all([...LOCALES.map((locale) => checkLayout(phone, '844x390', locale)), checkLayout(desktopTouch, '1280x800', 'en')]);
  for (const summary of sizeSummaries) passed(summary);
  await desktopTouch.close();

  await checkTouch(phone);
  const hints = [];
  for (const locale of LOCALES) hints.push(await checkTurnHint(phone, locale));
  passed(`on a phone held upright the turn hint shows as page text (${hints.join(', ')}) and the round pauses; turned sideways the round continues`);
  await phone.close();
  await checkSteppedRounds();
  console.log('\nbrowser checks passed: no page errors, console errors or failed requests along the way');
} finally {
  await browser.close();
  await server.close();
}
