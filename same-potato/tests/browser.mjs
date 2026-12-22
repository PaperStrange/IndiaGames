// 用真实的键盘、鼠标与触摸事件驱动 build 出来的游戏（先运行 npm run build）。
// 通过说明：build 能运行，一局能够完成，三种语言与触屏操作可用，frame 里的第一次鼠标点击带来键盘焦点，
// 静音、减少动态效果、横屏手机上的文字与触摸目标尺寸都符合要求，看不见的上限在画面上没有痕迹。它证明不了游戏好玩。
// 第一个页面里的一局用实际时间玩完；其他只需要等到结束的一局，由检查一步一步推进（page.mjs 的 takeOverTime）。
// 这个游戏自己的名称都在 game.mjs 里。
import assert from 'node:assert/strict';
import { fileURLToPath } from 'node:url';
import { chromium } from 'playwright';
import { preview } from 'vite';
import { LOCALE_NAMES, LOCALES, resources } from '../src/locales.js';
import { TUNING } from '../src/tuning.js';
import {
  ACT,
  ACT_COOLDOWN_SECONDS,
  ACT_KEY_NAMES,
  ACTS,
  BOTS,
  BURST_TEXTURE,
  describeTally,
  KEY_HINT_TEXTURES,
  LOSING_BOTS,
  LOSING_SEED,
  PLAYER_TEXTURES,
  readResult,
  readRound,
} from './game.mjs';
import { openStepped, takeOverTime, watch, watchAudio } from './page.mjs';
import { CHECKED_KEYS, CHECKED_MODE, LONGEST_ROUND_SECONDS, playToEnd, startRound } from './play.mjs';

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

// 每个玩家的动作键，按玩家编号排列
const ACT_KEYS = CHECKED_KEYS.map((keys) => keys.act);
const [ACT_KEY] = ACT_KEYS;
const ALL_COINS = TUNING.player.coins * ACT_KEYS.length;
// 按键在这么多秒的游戏时间里到达页面，见 game.mjs 的 canTradeUntil
const PRESS_SECONDS = 1;
const PRESS_GROWTH = (1 + TUNING.potato.growthPerSecond) ** PRESS_SECONDS;
// 标题画面的触摸目标是语言控件与静音控件，play scene 的是暂停控件与静音控件，暂停与结算画面的是静音控件
const TARGET_COUNTS = { title: 2, play: 2, pause: 1, over: 1 };
// 用点按或点击操作的位置，world 坐标：每个玩家在自己那一侧各一个，这个高度上没有别的控件
const SIDE_POINTS = ACT_KEYS.map((key, index) => ({ x: (WORLD.width * (index + 0.5)) / ACT_KEYS.length, y: WORLD.height * 0.7 }));

const sum = (values) => values.reduce((total, value) => total + value, 0);
const coinsOf = ({ players }) => players.map((player) => player.coins);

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
      assert.ok(round.elapsedSeconds < TUNING.roundSeconds + 1, `${label}: the round ends within its time limit`);
      if (round.secondsLeft < secondsLeft) movedAt = Date.now();
      secondsLeft = round.secondsLeft;
    }
    assert.ok(Date.now() - movedAt < STALL_MILLISECONDS, `${label}: the round clock moves until the result screen shows`);
  };
}

// 不操作，一步一步推进到这一局的结算画面，然后让游戏自己的循环继续
async function stepToRoundEnd(page, label) {
  const { stepUntil, resume } = await takeOverTime(page);
  await stepUntil(`${label}: the result screen shows`, LONGEST_ROUND_SECONDS, () => window.game.scene.isActive('over'));
  await resume();
}

// playerIndex 从 0 开始：0 是玩家 1。counter 是 'pressCount' 或 'actCount'
const waitForCount = (target, counter, count, playerIndex) =>
  waitForGame(
    target,
    `${counter} of player ${playerIndex + 1} reaches ${count}`,
    ([name, expected, index]) => window.describeRound().players[index][name] === expected,
    [counter, count, playerIndex],
  );

// potato 在一只手里，下一次按键让它换手
const waitForTradeReady = (target) =>
  waitForGame(target, `the players can ${ACT}`, (growth) => window.canTradeUntil(growth), PRESS_GROWTH);

// 玩家 index 用 press 按一次：potato 换到另一只手，只有这个玩家的次数增加，coin 只在两个钱包之间移动。返回按键之前与之后的 round
async function assertTrade(target, index, label, press) {
  await waitForTradeReady(target);
  const before = await readRound(target);
  await press();
  await waitForCount(target, 'actCount', before.players[index].actCount + 1, index);
  const after = await readRound(target);
  assert.equal(after.potato.holder, 1 - before.potato.holder, `${label}: the potato moves to the other hand`);
  assert.equal(after.players[1 - index].pressCount, before.players[1 - index].pressCount, `${label}: only player ${index + 1} ${ACTS}`);
  assert.notDeepEqual(coinsOf(after), coinsOf(before), `${label}: coins change hands`);
  assert.equal(sum(coinsOf(after)), ALL_COINS, `${label}: no coin appears or disappears`);
  return { before, after };
}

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
  // 按下与抬起一起发送，浏览器按顺序处理它们
  const tap = (worldX, worldY) => Promise.all([fingers('touchStart', [{ x: worldX, y: worldY, id: 1 }]), fingers('touchEnd', [])]);
  return { fingers, tap };
}

const fillText = (text, values) => text.replace(/\{\{(\w+)\}\}/g, (match, name) => String(values[name]));

// 从现在起逐帧观察一局，直到它结束。window.roundRecording 里每一项是一次变化之后的样子：
// { players, potatoTop, hudBottom }，players 里是每个玩家的 { pressCount, coins, purseWords, keyHint }
const startRoundRecording = (target) =>
  target.evaluate(() => {
    const scene = window.game.scene.getScene('play');
    const recording = [];
    window.roundRecording = recording;
    let last = '';
    const record = () => {
      if (!window.game.scene.isActive('play')) return;
      const { players, potato, hudBottom } = window.describeRound();
      // 画出的键上下移动，只有它在哪一侧属于记录
      const seen = players.map(({ pressCount, coins, purseWords, keyHint: { shows, texture, left, right } }) => ({
        pressCount,
        coins,
        purseWords,
        keyHint: { shows, texture, left, right },
      }));
      const now = { players: seen, potatoTop: Math.round(potato.y - potato.radius), hudBottom };
      if (JSON.stringify(now) !== last) recording.push(now);
      last = JSON.stringify(now);
    };
    record();
    window.game.events.on('poststep', record);
    scene.events.once('shutdown', () => window.game.events.off('poststep', record));
  });

const readRoundRecording = (target) => target.evaluate(() => window.roundRecording);

// 每一刻：每个玩家的键画在自己那一侧，直到这个玩家自己按过 hintPresses 次；钱包显示他的 coin；
// potato 与它的价格不遮住时钟、钱包与控件。input 是玩家用来开始的输入方式
function assertRoundPicture(recording, label, input) {
  assert.ok(recording.length > 0, `${label}: the round was observed`);
  for (const { players, potatoTop, hudBottom } of recording) {
    assert.ok(potatoTop > hudBottom, `${label}: the potato (top ${potatoTop}) stays below the clock and the purses (bottom ${hudBottom})`);
    players.forEach(({ pressCount, coins, purseWords, keyHint }, index) => {
      const name = `${label}, player ${index + 1} after ${pressCount} presses`;
      assert.equal(purseWords, String(coins), `${name}: the purse shows the coins`);
      assert.equal(keyHint.shows, pressCount < TUNING.press.hintPresses, `${name}: the drawn key`);
      assert.equal(keyHint.texture, KEY_HINT_TEXTURES[input][index], `${name}: the drawn key is the one of this player`);
      const sideWidth = WORLD.width / players.length;
      assert.ok(keyHint.left >= index * sideWidth && keyHint.right <= (index + 1) * sideWidth, `${name}: the drawn key lies on that player's side`);
    });
  }
}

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

// 很快地连续按十次 key，每一次之后推进一步，返回按下的次数与这段时间里创建的 OscillatorNode 数量。
// 这段时间很短，音乐在里面最多创建几个，所以数量说明这些按下有没有声音
async function pressAndCountOscillators(page, audio, key, step) {
  const presses = 10;
  const countBefore = audio.oscillatorCount;
  for (let press = 0; press < presses; press += 1) {
    await page.keyboard.press(key);
    await step();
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
const overlaps = (first, second) => first.left < second.right && first.right > second.left && first.top < second.bottom && first.bottom > second.top;

// 版面必须满足：文字不小于 14 CSS 像素，触摸目标不小于 44×44 CSS 像素，两者都完整地位于 world 以内，文字之间没有重叠
// canvas 完整地位于 viewport 以内，所以 world 以内的对象都在可以看到的游戏画面里
function assertLayout(layout, label, expectedTargetCount) {
  const { canvas, viewport } = layout;
  assert.ok(
    canvas.left >= 0 && canvas.top >= 0 && canvas.right <= viewport.width && canvas.bottom <= viewport.height,
    `${label}: the canvas lies inside the ${viewport.width}x${viewport.height} viewport`,
  );
  assert.ok(layout.texts.length > 0, `${label}: the scene shows text`);
  assert.equal(layout.targets.length, expectedTargetCount, `${label}: number of touch targets`);
  for (const [index, text] of layout.texts.entries()) {
    assert.ok(
      text.fontCssPixels >= SMALLEST_TEXT_CSS_PIXELS,
      `${label}: "${text.name}" is ${text.fontCssPixels.toFixed(1)} CSS px, below ${SMALLEST_TEXT_CSS_PIXELS}`,
    );
    assert.ok(insideWorld(text), `${label}: "${text.name}" reaches outside the world (${range(text)})`);
    for (const other of layout.texts.slice(index + 1)) {
      assert.ok(!overlaps(text, other), `${label}: "${text.name}" (${range(text)}) overlaps "${other.name}" (${range(other)})`);
    }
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

// 一个 locale 在 context 的 viewport 上的版面：用触摸依次走过标题、play、暂停与结算画面，
// 每个画面都测量并检查，返回汇总出来的一句话
async function checkLayout(context, sizeLabel, locale) {
  const name = `${sizeLabel} ${locale}`;
  const sizePage = await context.newPage();
  await watch(sizePage, `sizes ${name}`);
  await sizePage.goto(`${baseUrl}?seed=7&lang=${locale}`);
  await waitForScene(sizePage, 'title');
  const touch = await createTouch(context, sizePage);
  const layouts = [];
  const measure = async (sceneKey, label) => {
    const layout = await measureLayout(sizePage, sceneKey);
    assertLayout(layout, `${name} ${label}`, TARGET_COUNTS[sceneKey]);
    layouts.push(layout);
    return layout;
  };

  await measure('title', 'title');
  for (const { x, y } of SIDE_POINTS) await touch.tap(x, y);
  await waitForScene(sizePage, 'play');
  await startRoundRecording(sizePage);
  const playLayout = await measure('play', 'play');
  // 一局开始的时候，画面上的文字只有价格、两个钱包与时钟。成交与爆开时出现的数字由 answers-browser.mjs 检查
  assert.equal(playLayout.texts.length, 4, `${name}: the price, the two purses and the clock are the only texts at the start of the round`);
  for (const text of playLayout.texts) assert.match(text.name, /^\d+$/, `${name}: "${text.name}" is a number`);

  // 玩家 1 用手指按键，直到他的键不再画出来，然后再测量一次
  for (let count = 1; count <= TUNING.press.hintPresses; count += 1) {
    await touch.tap(SIDE_POINTS[0].x, SIDE_POINTS[0].y);
    await waitForCount(sizePage, 'pressCount', count, 0);
  }
  await measure('play', `play after ${TUNING.press.hintPresses} presses of player 1`);

  const pauseCenter = await readControlCenter(sizePage, 'play', 'pauseControl');
  await touch.tap(pauseCenter.x, pauseCenter.y);
  await waitForScene(sizePage, 'pause');
  await measure('pause', 'pause');

  // 继续这一局，不再操作，推进到它结束
  await touch.tap(WORLD.width / 2, WORLD.height / 2);
  await waitForScene(sizePage, 'play');
  await stepToRoundEnd(sizePage, name);
  const recording = await readRoundRecording(sizePage);
  assertRoundPicture(recording, name, 'touch');
  assert.ok(recording.some(({ players: [first, second] }) => !first.keyHint.shows && second.keyHint.shows), `${name}: the key of player 1 leaves before that of player 2`);
  await measure('over', 'result');
  await waitForAgainPrompt(sizePage);
  const promptLayout = await measure('over', 'result with the prompt');
  const { again, title } = resources[locale].translation;
  assert.ok(promptLayout.texts.some((text) => text.name === again), `${name}: the prompt for the next round is on screen`);
  assert.ok(promptLayout.texts.some((text) => text.name === title), `${name}: the result screen names the game`);

  await sizePage.close();
  return `at ${sizeLabel} in ${locale}, every screen inside the viewport, four numbers and no other text at the start of the round, each drawn key on its player's side, the game named on the result screen: ${describeSizes(layouts)}`;
}

// 在页面里安装逐帧记录 play scene 效果的记录器，安装完成之后返回。
// 记录从玩家 playerIndex 的动作次数增加的那一帧开始，持续 milliseconds 毫秒；
// 调用方随后触发事件，再用 finishEffectRecording 取回记录。
// 每一帧记下存活的粒子数、运行中的 tween 数、这个玩家的手的位置与 texture，以及 describeEffects 的每个效果的位置
const startEffectRecording = (target, milliseconds, playerIndex) =>
  target.evaluate(
    ([duration, index, frameLimit, act]) => {
      window.effectRecording = new Promise((resolve, reject) => {
        const scene = window.game.scene.getScene('play');
        const readPlayer = () => window.describeRound().players[index];
        const startValue = readPlayer().actCount;
        const lastFrame = window.game.loop.frame + frameLimit;
        const ids = new Map();
        const frames = [];
        let stopAt = null;
        const step = () => {
          const now = performance.now();
          const player = readPlayer();
          if (stopAt === null && player.actCount > startValue) stopAt = now + duration;
          if (stopAt !== null) {
            const { particleCount, effects } = window.describeEffects();
            for (const { object } of effects) if (!ids.has(object)) ids.set(object, ids.size);
            frames.push({
              particleCount,
              tweens: scene.tweens.getTweens().length,
              handTravel: Math.abs(player.x - player.refusal.handX),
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
            if (now >= stopAt) {
              resolve(frames);
              return;
            }
          }
          if (stopAt === null && window.game.loop.frame > lastFrame) {
            reject(new Error(`player ${index + 1} did not ${act} within ${frameLimit} game frames`));
            return;
          }
          requestAnimationFrame(step);
        };
        requestAnimationFrame(step);
      });
    },
    [milliseconds, playerIndex, FRAME_LIMIT, ACT],
  );

const finishEffectRecording = (target) => target.evaluate(() => window.effectRecording);

// 玩家 index 按一次键，返回从这一次换手开始 450 毫秒的逐帧记录
async function recordTrade(page, index, label) {
  await waitForTradeReady(page);
  await startEffectRecording(page, 450, index);
  await page.keyboard.press(ACT_KEYS[index]);
  const frames = await finishEffectRecording(page);
  assert.ok(frames.some((frame) => frame.playerTexture === PLAYER_TEXTURES[index].pressing), `${label}: the hand of player ${index + 1} shows the press`);
  return frames;
}

// 等待玩家 playerIndex 的手上出现按键没有作用的标记，然后逐帧记录，直到标记消失；安装完成之后返回，用 finishRefusalRecording 取回记录。
// 每一帧记下标记与手之间的距离、标记的缩放、手的 texture 与运行中的 tween 数
const startRefusalRecording = (target, playerIndex) =>
  target.evaluate(([index, act, frameLimit]) => {
    window.refusalRecording = new Promise((resolve, reject) => {
      const scene = window.game.scene.getScene('play');
      const lastFrame = window.game.loop.frame + frameLimit;
      const frames = [];
      const step = () => {
        const { texture, refusal } = window.describeRound().players[index];
        if (refusal.shows) {
          frames.push({
            distance: Math.hypot(refusal.x - refusal.handX, refusal.y - refusal.handY),
            markScale: refusal.scale,
            playerTexture: texture,
            tweens: scene.tweens.getTweens().length,
          });
        } else if (frames.length > 0) {
          resolve(frames);
          return;
        }
        if (window.game.loop.frame > lastFrame) {
          reject(new Error(`a press of player ${index + 1} that cannot ${act} shows an answer that ends within ${frameLimit} game frames (${frames.length} frames)`));
          return;
        }
        requestAnimationFrame(step);
      };
      requestAnimationFrame(step);
    });
  }, [playerIndex, ACT, FRAME_LIMIT]);

const finishRefusalRecording = (target) => target.evaluate(() => window.refusalRecording);

// 玩家 playerIndex 连续按两次键：第一次让 potato 换手，第二次时它正在飞，这次按键不改变这一局，
// 玩家的手显示按下的样子与标记，之后恢复平时的样子。返回标记显示期间的逐帧记录
async function assertRefusedAct(page, playerIndex, label) {
  const { pressing } = PLAYER_TEXTURES[playerIndex];
  await waitForTradeReady(page);
  const before = await readRound(page);
  await startRefusalRecording(page, playerIndex);
  await page.keyboard.press(ACT_KEYS[playerIndex]);
  await page.keyboard.press(ACT_KEYS[playerIndex]);
  const frames = await finishRefusalRecording(page);
  const after = await readRound(page);
  const [playerBefore, playerAfter] = [before, after].map((round) => round.players[playerIndex]);
  assert.equal(playerAfter.pressCount, playerBefore.pressCount + 2, `${label}: both presses arrive`);
  assert.equal(playerAfter.actCount, playerBefore.actCount + 1, `${label}: the second press does not ${ACT}`);
  assert.equal(after.potato.holder, 1 - before.potato.holder, `${label}: the potato changes hands once`);
  assert.ok(frames.some((frame) => frame.playerTexture === pressing), `${label}: the hand shows the press`);
  assert.ok(frames.every((frame) => frame.distance === 0), `${label}: the mark stands on the hand of the player`);
  await waitForGame(
    page,
    `${label}: the hand rests again`,
    ([index, texture]) => window.describeRound().players[index].texture !== texture,
    [playerIndex, pressing],
  );
  return frames;
}

// 结算画面上的全部文字
const readOverTexts = (target) =>
  target.evaluate(() =>
    window.game.scene.getScene('over').children.list.filter((object) => object.type === 'Text').map((object) => object.text),
  );

// 每个玩家用自己的键：potato 换手，另一个玩家没有动作
async function assertOwnActKeys(page, target, label) {
  for (const [index, key] of ACT_KEYS.entries()) await assertTrade(target, index, `${label}, ${key}`, () => page.keyboard.press(key));
}

// 从现在起逐帧记下谁的手上出现过没有作用的标记：window.markRecording[玩家编号]。
// 标记只显示片刻，机器很忙的时候，检查的下一次读取可能在它消失之后才到达页面。再次调用时重新开始，在没有标记的时候调用
const startMarkRecording = (target) =>
  target.evaluate(() => {
    if (window.recordMarks) window.game.events.off('poststep', window.recordMarks);
    const readMarks = () => window.describeRound().players.map(({ refusal }) => refusal.shows);
    if (readMarks().includes(true)) throw new Error('a mark of an earlier press still shows');
    window.markRecording = [false, false];
    window.recordMarks = () => {
      readMarks().forEach((shows, index) => {
        if (shows) window.markRecording[index] = true;
      });
    };
    window.game.events.on('poststep', window.recordMarks);
  });

// 两个玩家在同一时刻按键。pressTogether 让两个玩家同时按一次；每一次之后 potato 只换手一次，另一次按键得到没有作用的回答，
// 并且游戏继续产生新的帧、这一局的时钟继续走。page error 由 watch 接住
async function assertPressesTogether(target, times, label, pressTogether) {
  for (let time = 1; time <= times; time += 1) {
    const name = `${label}, time ${time}`;
    await waitForGame(target, `${name}: the marks of earlier presses are gone`, () => window.describeRound().players.every(({ refusal }) => !refusal.shows));
    await startMarkRecording(target);
    await waitForTradeReady(target);
    const before = await readRound(target);
    await pressTogether();
    for (const index of [0, 1]) await waitForCount(target, 'pressCount', before.players[index].pressCount + 1, index);
    const after = await readRound(target);
    const trades = after.players.map((player, index) => player.actCount - before.players[index].actCount);
    assert.deepEqual(trades.toSorted(), [0, 1], `${name}: two presses make one ${ACT}`);
    const refused = trades.indexOf(0);
    await waitForGame(target, `${name}: the other press shows its mark on the hand of player ${refused + 1}`, (index) => window.markRecording[index], refused);
    await waitForGame(
      target,
      `${name}: the round clock goes on`,
      (secondsBefore) => window.describeRound().secondsLeft < secondsBefore - 0.1,
      before.secondsLeft,
    );
    assert.equal(await sceneIsActive(target, 'play'), true, `${name}: the round goes on`);
  }
}

// 减少动态效果时，记录下来的每一帧都必须没有粒子、没有 tween，手留在原处，每个效果从出现到消失都停在原处
function assertStillEffects(frames, label) {
  const firstSeen = new Map();
  for (const frame of frames) {
    assert.equal(frame.particleCount, 0, `${label}: no live particle`);
    assert.equal(frame.tweens, 0, `${label}: no running tween`);
    assert.equal(frame.handTravel, 0, `${label}: the hand keeps its place`);
    for (const effect of frame.effects) {
      if (!firstSeen.has(effect.id)) firstSeen.set(effect.id, effect);
      assert.deepEqual(effect, firstSeen.get(effect.id), `${label}: a ${effect.kind} stays exactly as it first appeared`);
    }
  }
  assert.ok(firstSeen.size > 0, `${label}: still coins show what happened`);
}

// 不操作，一步一步推进到结算画面，同时在每一步之后观察 play scene。
// 返回观察到的步数、这段时间里爆开的次数，以及出现过爆开的图形、camera shake、camera flash、粒子、tween 的步数
async function watchUntilResult(page, label) {
  await page.evaluate((burstTexture) => {
    const scene = window.game.scene.getScene('play');
    const countBursts = () => window.describeRound().players.reduce((total, player) => total + player.burstCount, 0);
    const burstsAtStart = countBursts();
    const seen = { steps: 0, bursts: 0, burstFigureSteps: 0, shakeSteps: 0, flashSteps: 0, particleSteps: 0, tweenSteps: 0 };
    window.seenUntilResult = seen;
    window.game.events.on('poststep', () => {
      if (!window.game.scene.isActive('play')) return;
      const camera = scene.cameras.main;
      seen.steps += 1;
      seen.bursts = countBursts() - burstsAtStart;
      if (window.describeRound().potato.texture === burstTexture) seen.burstFigureSteps += 1;
      if (camera.shakeEffect.isRunning) seen.shakeSteps += 1;
      if (camera.flashEffect.isRunning) seen.flashSteps += 1;
      if (window.describeEffects().particleCount > 0) seen.particleSteps += 1;
      if (scene.tweens.getTweens().length > 0) seen.tweenSteps += 1;
    });
  }, BURST_TEXTURE);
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

// 没有人按键的一局，从开始到第一个 potato 爆开之前，每一步的画面写成一段文字。
// 减少动态效果时没有 tween，所以同样的规则状态得到同样的画面。返回最初拿着 potato 的玩家与这些画面
async function followFirstPotato(context, seed) {
  const seedPage = await context.newPage();
  await watch(seedPage, `hidden limit, seed ${seed}`);
  const stepper = await openStepped(seedPage, `${baseUrl}?seed=${seed}&lang=en`);
  await startRound(seedPage, stepper);
  const { holder } = (await readRound(seedPage)).potato;
  const pictures = await seedPage.evaluate((stepLimit) => {
    const seen = [];
    while (!window.describeRound().potato.isBurst) {
      if (seen.length > stepLimit) throw new Error(`the first potato bursts within ${stepLimit} steps`);
      seen.push(window.describePicture());
      window.stepGame();
    }
    return seen;
  }, TUNING.roundSeconds * 60);
  await seedPage.close();
  return { seed, holder, pictures };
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

  await pressStartKeys(page);
  await waitForScene(page, 'play');
  await startRoundRecording(page);
  const startOfRound = await readRound(page);
  assert.equal(startOfRound.mode, CHECKED_MODE);
  assert.deepEqual(coinsOf(startOfRound), ACT_KEYS.map(() => TUNING.player.coins), 'every player starts with a full purse');
  passed(`${ACT_KEYS.join(' and ')} starts a round with ${CHECKED_MODE}, each purse holds ${TUNING.player.coins}`);

  await waitForMuteTexture(page, 'play', 'sound-off');
  await page.keyboard.press('KeyM');
  await waitForMuteTexture(page, 'play', 'sound-on');
  passed('the round starts with the sound still off, and M during play turns it back on');

  // 按键让 potato 换手，价格自己上涨，而且每一次成交之后再跳高
  const { before: beforeTrade, after: afterTrade } = await assertTrade(page, 0, ACT_KEY, () => page.keyboard.press(ACT_KEY));
  assert.ok(afterTrade.potato.price >= beforeTrade.potato.price * (1 + TUNING.potato.saleJump), `a ${ACT} raises the price`);
  await waitForGame(page, 'the potato arrives', (holder) => window.describeRound().potato.holder === holder && !window.describeRound().potato.isFlying, afterTrade.potato.holder);
  passed(`${ACT_KEY} moves the potato from player ${beforeTrade.potato.holder + 1} to player ${afterTrade.potato.holder + 1}, coins change hands and the price jumps`);

  const livelyFrames = await recordTrade(page, 0, 'by default');
  assert.ok(livelyFrames.some((frame) => frame.handTravel > 0), 'by default the hand reaches out');
  const coinPlaces = new Set(livelyFrames.flatMap((frame) => frame.effects.filter(({ id }) => id === 0).map(({ x }) => Math.round(x))));
  assert.ok(coinPlaces.size > 1, 'by default coins fly from one purse to the other');
  passed(`by default the start prompt blinks, and a ${ACT} shows a hand that reaches out and coins that fly`);

  const refusalFrames = await assertRefusedAct(page, 0, 'player 1');
  assert.ok(refusalFrames.some((frame) => frame.markScale > 1), 'by default the mark of a press without effect moves');
  passed(`a press during the flight changes nothing: player 1 shows the press and a mark for ${refusalFrames.length} frames, and the hand rests again afterwards`);

  // 'refuse' 是两个音，所以每一次没有作用的按键创建两个 OscillatorNode。时间由检查推进，十次按键都在飞行期间
  await waitForTradeReady(page);
  const refusalStepper = await takeOverTime(page);
  await page.keyboard.press(ACT_KEY);
  await refusalStepper.step();
  const beforeRow = (await readRound(page)).players[0];
  const row = await pressAndCountOscillators(page, desktopAudio, ACT_KEY, refusalStepper.step);
  const afterRow = (await readRound(page)).players[0];
  await refusalStepper.resume();
  assert.equal(afterRow.pressCount - beforeRow.pressCount, row.presses, 'every press in the row arrives');
  assert.equal(afterRow.actCount, beforeRow.actCount, `no press during the flight of ${ACT_COOLDOWN_SECONDS} s ${ACTS}`);
  assert.ok(row.oscillators >= row.presses * 2, `each press without effect plays its two notes (${row.oscillators} oscillators for ${row.presses} presses)`);
  passed(`${row.presses} presses in a row during one flight ${ACT} nothing and each play their sound (${row.oscillators} oscillators)`);

  await page.keyboard.press('KeyP');
  await waitForScene(page, 'pause');
  const whenPaused = await readRound(page);
  // 暂停画面的静音控件覆盖在 play scene 的静音控件上面，两个控件显示同一个状态
  await page.keyboard.press('KeyM');
  await waitForMuteTexture(page, 'pause', 'sound-off');
  await waitForMuteTexture(page, 'play', 'sound-off');
  await page.keyboard.press('KeyM');
  await waitForMuteTexture(page, 'pause', 'sound-on');
  await waitForMuteTexture(page, 'play', 'sound-on');
  await page.keyboard.press(ACT_KEY);
  await page.waitForTimeout(300);
  assert.equal(await sceneIsActive(page, 'pause'), true, 'M keeps the round paused');
  assert.deepEqual(await readRound(page), whenPaused, 'the clock, the price and the purses stand still while paused');
  await page.keyboard.press('KeyP');
  await waitForScene(page, 'play');
  passed(`P pauses and resumes the round, M mutes and unmutes while it is paused, and ${ACT_KEY} does nothing there`);

  // 用实际时间玩完的一局：每个玩家由自己的 bot 操作
  await startResultRecording(page);
  const checkClock = followRoundClock(`a round with ${CHECKED_MODE}`);
  while (!(await sceneIsActive(page, 'over'))) {
    const round = await readRound(page);
    checkClock(round);
    if (round !== null) {
      for (const [index, key] of ACT_KEYS.entries()) if (BOTS[index](round, index).act) await page.keyboard.press(key);
    }
    await page.waitForTimeout(50);
  }
  const result = await readResult(page);
  assert.equal(result.mode, CHECKED_MODE);
  assert.equal(sum(coinsOf(result)), ALL_COINS, 'the result holds every coin');
  assert.ok(result.players.every(({ trades }) => trades > 0), `every player ${ACTS} during the round`);
  assertRoundPicture(await readRoundRecording(page), 'a full round', 'keys');
  passed(`a full round in real time reaches the result screen (${result.reason}; ${result.players.map((player, index) => `player ${index + 1} ${describeTally(player)}`).join('; ')})`);
  passed(`each drawn key stays until the press number ${TUNING.press.hintPresses} of its player, each purse shows its coins, and the potato stays below the clock and the purses`);

  // 停留时间里按下动作键并一直按住：提示出现之后，这个键的重复事件不开始下一局
  await page.keyboard.down(ACT_KEY);
  await waitForAgainPrompt(page);
  await page.keyboard.down(ACT_KEY);
  await page.waitForTimeout(300);
  assert.equal(await sceneIsActive(page, 'over'), true, 'a key held through the hold does not start the next round');
  await page.keyboard.up(ACT_KEY);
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

  await page.keyboard.press(ACT_KEY);
  await waitForScene(page, 'play');
  passed(`a ${ACT_KEY} key held through the hold of the result screen starts nothing, and a new press of ${ACT_KEY} starts the next round`);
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

  // ---------- 桌面：两个玩家各自的键 ----------
  const duoPage = await browser.newPage({ viewport: { width: 1280, height: 720 } });
  await watch(duoPage, 'two players, keyboard');
  await duoPage.goto(`${baseUrl}?seed=7&lang=en`);
  await waitForScene(duoPage, 'title');
  assert.deepEqual((await readSeats(duoPage)).ready, [false, false], 'no player is ready before a press');

  // 玩家 1 按两次，标题画面不变；玩家 2 按下之后一局才开始
  const english = resources.en.translation;
  const seatsAfterPlayerOne = { ready: [true, false], texts: [english.seatReady, seatPressText('en', 1)] };
  for (let press = 1; press <= 2; press += 1) {
    await duoPage.keyboard.press(ACT_KEYS[0]);
    await duoPage.waitForTimeout(300);
    assert.equal(await sceneIsActive(duoPage, 'title'), true, `press ${press} of player 1 alone starts no round`);
    assert.deepEqual(await readSeats(duoPage), seatsAfterPlayerOne, 'the side of player 1 shows that player as ready');
  }
  await duoPage.keyboard.press(ACT_KEYS[1]);
  await waitForScene(duoPage, 'play');
  passed('one press alone starts no round and shows that player as ready, and the round begins when the other player presses too');

  const duoStart = await readRound(duoPage);
  assert.equal(duoStart.players.length, 2, 'the round has two players');
  assert.ok(duoStart.players[0].x < WORLD.width / 2 && duoStart.players[1].x > WORLD.width / 2, 'the hand of player 1 is left, that of player 2 right');
  await assertOwnActKeys(duoPage, duoPage, 'two players');
  passed(`${ACT_KEYS[0]} ${ACTS} for player 1 alone and ${ACT_KEYS[1]} for player 2 alone`);

  // 一个玩家一直按住自己的键：这个键只换手一次，另一个玩家的键照样有作用
  await assertTrade(duoPage, 0, `${ACT_KEYS[0]} held down`, () => duoPage.keyboard.down(ACT_KEYS[0]));
  const { after: whileHeld } = await assertTrade(duoPage, 1, `${ACT_KEYS[1]} while ${ACT_KEYS[0]} is held`, () => duoPage.keyboard.press(ACT_KEYS[1]));
  await duoPage.keyboard.down(ACT_KEYS[0]);
  await duoPage.waitForTimeout(ACT_COOLDOWN_SECONDS * 1000 + 200);
  assert.equal((await readRound(duoPage)).players[0].pressCount, whileHeld.players[0].pressCount, 'a held key counts as one press');
  await duoPage.keyboard.up(ACT_KEYS[0]);
  passed(`a held ${ACT_KEYS[0]} ${ACTS} once, and ${ACT_KEYS[1]} still ${ACTS} while it is held`);

  await assertRefusedAct(duoPage, 1, 'player 2');
  passed('a press of player 2 during the flight shows the press and the mark on the hand of player 2');
  await duoPage.close();

  // ---------- 桌面：一个玩家没有 coin 了，两个玩家不停地按键，直到下一局开始 ----------
  // 玩家 1 的 bot 花光自己的 coin。时间由检查推进，所以这个 seed 每次都这样结束
  const brokePage = await browser.newPage({ viewport: { width: 1280, height: 720 } });
  await watch(brokePage, 'a player without coins');
  const { audio: brokeAudio } = await watchAudio(brokePage.context(), brokePage);
  const brokeStepper = await openStepped(brokePage, `${baseUrl}?seed=${LOSING_SEED}&lang=en`);
  await startRound(brokePage, brokeStepper);
  await startRoundRecording(brokePage);
  await startResultRecording(brokePage);
  let last = await readRound(brokePage);
  while (!last.isOver) {
    for (const [index, key] of ACT_KEYS.entries()) if (LOSING_BOTS[index](last, index).act) await brokePage.keyboard.press(key);
    await brokeStepper.step(3);
    last = await readRound(brokePage);
  }
  assert.deepEqual(coinsOf(last), [0, ALL_COINS], 'player 1 has no coins left, and player 2 has them all');
  assert.ok(last.secondsLeft > 0, 'the round ends before the bell');

  // 最后一次成交显示到结束：potato 每一步都靠近买家，到达他的手，按下的手恢复平时的样子，数字与时钟静止
  const { holder: lastBuyer } = last.potato;
  assert.equal(last.potato.isFlying, true, 'the round ends while the potato still flies');
  const flight = [last];
  while (flight.at(-1).potato.isFlying) {
    assert.ok(flight.length <= ACT_COOLDOWN_SECONDS * 60 + 1, `the last flight ends within ${ACT_COOLDOWN_SECONDS} s`);
    await brokeStepper.step();
    flight.push(await readRound(brokePage));
  }
  const distances = flight.map(({ potato, players }) => Math.abs(potato.x - players[lastBuyer].refusal.handX));
  // 从 potato 的边缘量起，图形正在变大的 tween 不影响这段距离。飞行时间的最后一步可能只剩小数计算的余数，potato 那时已经在买家手里
  const gaps = flight.map(({ potato }, step) => Math.round(distances[step] - potato.radius));
  const landingGap = gaps.at(-1);
  for (let step = 1; step < gaps.length; step += 1) {
    assert.ok(gaps[step] < gaps[step - 1] || gaps[step - 1] === landingGap, `step ${step} of the last flight brings the potato closer to its buyer (${gaps.join(', ')})`);
  }
  const landed = flight.at(-1);
  assert.ok(distances.at(-1) < WORLD.width / 2 && distances[0] > WORLD.width / 2, 'the potato leaves the side of the seller and reaches the side of the buyer');
  assert.deepEqual(landed.players.map(({ texture }) => texture), PLAYER_TEXTURES.map(({ open, holding }, index) => (index === lastBuyer ? holding : open)), 'the buyer holds the potato, and the other hand rests');
  for (const { secondsLeft, potato, players } of flight) {
    assert.deepEqual([secondsLeft, potato.price, coinsOf({ players })], [last.secondsLeft, last.potato.price, coinsOf(last)], 'the clock, the price and the purses stand still during the last flight');
    assert.equal(potato.isBurst, false, 'the potato of the last trade stays whole');
  }
  passed(`the last trade is shown to its end: the potato flies ${flight.length - 1} steps to player ${lastBuyer + 1}, who holds it, and the pressed hand rests`);

  const silent = await pressAndCountOscillators(brokePage, brokeAudio, ACT_KEYS[0], brokeStepper.step);
  assert.ok(silent.oscillators < silent.presses, `a press after the end plays no sound (${silent.oscillators} oscillators for ${silent.presses} presses)`);
  const afterEnd = await readRound(brokePage);
  assert.deepEqual(coinsOf(afterEnd), coinsOf(last), 'a press after the end moves no coin');
  assert.deepEqual(afterEnd.players.map(({ pressCount }) => pressCount), last.players.map(({ pressCount }) => pressCount), 'a press after the end counts for nothing');
  assert.equal(afterEnd.secondsLeft, last.secondsLeft, 'the clock has stopped');
  const pressBothActKeys = async () => {
    for (const key of ACT_KEYS) await brokePage.keyboard.press(key);
  };
  while (!(await sceneIsActive(brokePage, 'over'))) {
    await pressBothActKeys();
    await brokeStepper.step(3);
  }
  await pressBothActKeys();
  await brokeStepper.resume();
  const brokeResult = await readResult(brokePage);
  assert.equal(brokeResult.reason, 'broke');
  assert.equal(brokeResult.leader, 1, 'the leader is the player with more coins');
  const overTexts = await readOverTexts(brokePage);
  for (const [index, player] of brokeResult.players.entries()) {
    assert.ok(overTexts.includes(fillText(english.resultPlayer, { number: index + 1, ...player })), `the result screen shows player ${index + 1}`);
  }
  const verdict = fillText(english.resultLeader, { number: 2 });
  for (const words of [english.broke, verdict, english.modeDuo]) assert.ok(overTexts.includes(words), `the result screen says "${words}"`);
  assertRoundPicture(await readRoundRecording(brokePage), 'a player without coins', 'keys');
  passed(
    `player 1 runs out of coins with ${Math.ceil(last.secondsLeft)} s left and the round ends at once: ${silent.presses} more presses change nothing and are silent, and the result screen gives ${coinsOf(brokeResult).join(' and ')} and "${verdict}"`,
  );

  const pressUntilNextRound = async () => {
    while ((await readResultRecording(brokePage)).nextRoundAt === null) {
      await pressBothActKeys();
      await brokePage.waitForTimeout(50);
    }
  };
  await Promise.all([
    waitForGame(brokePage, 'a new press starts the next round after the hold', () => window.resultRecording.nextRoundAt !== null),
    pressUntilNextRound(),
  ]);
  const recording = await readResultRecording(brokePage);
  assertResultHold(recording, 'two players', false);
  const { shownAt, promptAt, nextRoundAt, pressTimes } = recording;
  const pressesInHold = pressTimes.filter((pressedAt) => pressedAt > shownAt && pressedAt < promptAt);
  const pressesAfterPrompt = pressTimes.filter((pressedAt) => pressedAt >= promptAt && pressedAt <= nextRoundAt);
  assert.ok(pressesInHold.length > 0, 'both players pressed their keys during the hold');
  assert.ok(pressesAfterPrompt.length > 0, 'the next round starts by a press that began after the hold');
  passed(
    `while both players keep pressing their keys, the result stays ${Math.round(nextRoundAt - shownAt)} ms: ${pressesInHold.length} presses during the hold start nothing, and a new press after the prompt starts the next round`,
  );
  await brokePage.close();

  // ---------- 桌面：两个 gamepad，从标题画面到下一局 ----------
  // window.pressPad 调用每个 scene 回答 gamepad 按钮的函数，见 game.mjs。编号从 0 开始
  const padPage = await browser.newPage({ viewport: { width: 1280, height: 720 } });
  await watch(padPage, 'two gamepads');
  const padStepper = await openStepped(padPage, `${baseUrl}?seed=7&lang=en`);
  const pressPad = async (sceneKey, padIndex, buttonIndex) => {
    await padPage.evaluate((press) => window.pressPad(...press), [sceneKey, padIndex, buttonIndex]);
    await padStepper.step(3);
  };
  // 不属于任何玩家的按下：gamepad 1 与 2 的 B 与 START，第三个 gamepad 的 A
  const pressStrangePads = async (sceneKey) => {
    for (const [padIndex, buttonIndex] of [[0, 1], [1, 1], [0, 9], [2, 0]]) await pressPad(sceneKey, padIndex, buttonIndex);
    assert.equal(await sceneIsActive(padPage, sceneKey), true, `the ${sceneKey} screen stays after the presses that belong to nobody`);
  };

  await pressStrangePads('title');
  assert.deepEqual((await readSeats(padPage)).ready, [false, false], 'a wrong button and a third gamepad make no player ready');
  await pressPad('title', 1, 0);
  assert.deepEqual((await readSeats(padPage)).ready, [false, true], 'button A of gamepad 2 belongs to player 2');
  await pressPad('title', 0, 0);
  await padStepper.waitForScene('play');
  await startRoundRecording(padPage);

  const readPresses = async () => (await readRound(padPage)).players.map(({ pressCount }) => pressCount);
  await pressStrangePads('play');
  assert.deepEqual(await readPresses(), [0, 0], 'a wrong button and a third gamepad are no press of a player');
  for (const index of ACT_KEYS.keys()) {
    await padStepper.stepUntil('the potato is in a hand', 3, (growth) => window.canTradeUntil(growth), PRESS_GROWTH);
    const before = await readRound(padPage);
    await pressPad('play', index, 0);
    const after = await readRound(padPage);
    assert.equal(after.potato.holder, 1 - before.potato.holder, `button A of gamepad ${index + 1} moves the potato`);
    assert.deepEqual(after.players.map(({ actCount }, player) => actCount - before.players[player].actCount), index === 0 ? [1, 0] : [0, 1], `button A of gamepad ${index + 1} ${ACTS} for player ${index + 1} alone`);
  }

  for (const index of ACT_KEYS.keys()) {
    await padPage.keyboard.press('KeyP');
    await padStepper.waitForScene('pause');
    const pressesInPause = await readPresses();
    await pressStrangePads('pause');
    await pressPad('pause', index, 0);
    await padStepper.waitForScene('play');
    assert.deepEqual(await readPresses(), pressesInPause, 'the press that resumes the round is no press of a player');
  }

  await padStepper.stepUntil('the result screen shows', LONGEST_ROUND_SECONDS, () => window.game.scene.isActive('over'));
  assertRoundPicture(await readRoundRecording(padPage), 'two gamepads', 'pad');
  await padStepper.step(Math.ceil((TUNING.input.resultHoldSeconds + 0.1) * 60));
  await pressStrangePads('over');
  await pressPad('over', 1, 0);
  await padStepper.waitForScene('play');
  assert.deepEqual(coinsOf(await readRound(padPage)), ACT_KEYS.map(() => TUNING.player.coins), 'the next round starts with full purses');
  passed('button A of gamepads 1 and 2 starts, trades, resumes and restarts, each for its own player; button B, START and a third gamepad change nothing on any screen (the reading of a physical gamepad is open)');
  await padPage.close();

  // ---------- 桌面：两个玩家在同一时刻按键 ----------
  // 真实的按键，以及同一个 game step 里的两次 performAct()（Phaser 在 game step 里发送 gamepad 的 down 事件）
  const togetherPage = await browser.newPage({ viewport: { width: 1280, height: 720 } });
  await watch(togetherPage, 'two players press together');
  await togetherPage.goto(`${baseUrl}?seed=7&lang=en`);
  await waitForScene(togetherPage, 'title');

  // 玩家 2 先按下，换一次语言，他仍然是准备好的样子；玩家 1 按下之后一局开始
  await togetherPage.keyboard.press(ACT_KEYS[1]);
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
  await togetherPage.keyboard.press(ACT_KEYS[0]);
  await waitForScene(togetherPage, 'play');
  passed('player 2 can press first, stays ready through a change of language, and the press of player 1 starts the round');

  // 玩家 1 按过 hintPresses 次：他的键不再画出来，玩家 2 的键留在原处
  await startRoundRecording(togetherPage);
  for (let count = 1; count <= TUNING.press.hintPresses; count += 1) {
    await togetherPage.keyboard.press(ACT_KEYS[0]);
    await waitForCount(togetherPage, 'pressCount', count, 0);
  }
  await waitForGame(togetherPage, 'the drawn key of player 1 is gone', () => !window.describeRound().players[0].keyHint.shows);
  const hintRecording = await readRoundRecording(togetherPage);
  assertRoundPicture(hintRecording, 'the presses of player 1', 'keys');
  assert.equal(hintRecording.at(-1).players[1].keyHint.shows, true, 'the drawn key of player 2 stays');
  passed(`after ${TUNING.press.hintPresses} presses of player 1 the drawn ${ACT_KEYS[0]} is gone, and the drawn ${ACT_KEYS[1]} stays`);

  const keyTimes = 8;
  await assertPressesTogether(togetherPage, keyTimes, `${ACT_KEYS.join(' and ')} together`, () =>
    Promise.all(ACT_KEYS.map((key) => togetherPage.keyboard.press(key))),
  );
  const stepTimes = 3;
  await assertPressesTogether(togetherPage, stepTimes, 'two presses in one game step', () =>
    togetherPage.evaluate(() => {
      window.game.events.once('step', () => {
        window.performAct(0);
        window.performAct(1);
      });
    }),
  );
  passed(
    `both players press at the same moment ${keyTimes} times by ${ACT_KEYS.join(' and ')} and ${stepTimes} times inside one game step: each time one press ${ACTS}, the other shows its mark, and the round goes on`,
  );
  await togetherPage.close();

  // ---------- 桌面：游戏嵌入别的页面的 frame，鼠标与键盘 ----------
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
    const sidePagePoints = SIDE_POINTS.map(({ x, y }) => toPagePoint(canvasBox, x, y));
    for (const { x, y } of sidePagePoints) await host.mouse.click(x, y);
    await waitForScene(frame, 'play');
    assert.equal(await frameHasFocus(), true, `${variant} frame: the first click gives the frame keyboard focus`);
    await assertOwnActKeys(host, frame, `${variant} frame`);
    passed(`in a ${variant} frame a click on each side starts the round, the first click gives keyboard focus, and ${ACT_KEYS.join(' and ')} each ${ACT}`);

    // 鼠标：按下的那一刻算一次按键，按住与拖动不再增加，拖动不选中任何文字；快速点击也是一次按键
    const [leftPoint] = sidePagePoints;
    const { after: afterDown } = await assertTrade(frame, 0, `${variant} frame, mouse button down`, async () => {
      await host.mouse.move(leftPoint.x, leftPoint.y);
      await host.mouse.down();
    });
    await host.mouse.move(leftPoint.x + 80, leftPoint.y + 60, { steps: 8 });
    await host.waitForTimeout(600);
    assert.equal(await readSelectedText(frame), '', `${variant} frame: a drag selects no text in the game`);
    assert.equal(await readSelectedText(host), '', `${variant} frame: a drag selects no text in the host page`);
    await host.mouse.up();
    await host.waitForTimeout(100);
    assert.equal((await readRound(frame)).players[0].pressCount, afterDown.players[0].pressCount, `${variant} frame: a held mouse button counts as one press`);
    for (const [index, { x, y }] of sidePagePoints.entries()) {
      await assertTrade(frame, index, `${variant} frame, click on side ${index + 1}`, () => host.mouse.click(x, y));
    }
    passed(`in a ${variant} frame a held and dragged mouse button ${ACTS} once and selects no text, and a quick click on each side ${ACTS} for that player`);
    await host.close();
  }

  // ---------- 桌面：游戏嵌入别的页面的 frame，一次点击之后两个玩家都用按键 ----------
  for (const [variant, frameAttributes] of Object.entries(FRAME_VARIANTS)) {
    const host = await browser.newPage({ viewport: { width: 1280, height: 720 } });
    await watch(host, `${variant} frame, two players`);
    await host.setContent(hostPage(frameAttributes));
    const frame = host.frame({ name: 'game' });
    await waitForScene(frame, 'title');
    assert.equal(await frame.evaluate(() => document.hasFocus()), false, `${variant} frame: no focus before the player acts`);

    const canvasBox = await frame.locator('canvas').boundingBox();
    const clickPoint = toPagePoint(canvasBox, SIDE_POINTS[0].x, SIDE_POINTS[0].y);
    await host.mouse.click(clickPoint.x, clickPoint.y);
    assert.equal(await frame.evaluate(() => document.hasFocus()), true, `${variant} frame: the first click gives the frame keyboard focus`);
    await host.keyboard.press(ACT_KEYS[1]);
    await waitForScene(frame, 'play');
    await assertPressesTogether(frame, 2, `${variant} frame`, () => Promise.all(ACT_KEYS.map((key) => host.keyboard.press(key))));
    passed(`in a ${variant} frame one click makes player 1 ready and gives keyboard focus, ${ACT_KEYS[1]} starts the round, and both keys at once arrive there`);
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
    for (const { x, y } of SIDE_POINTS) await touch.tap(x, y);
    await waitForScene(frame, 'play');

    // 键盘焦点在这里只测量并报告：README 的 Still open 记录了触摸 tap 之后 frame 的键盘焦点状态
    const hasFocusAfterTap = await frame.evaluate(() => document.hasFocus());
    const beforeKey = await readRound(frame);
    await host.keyboard.press(ACT_KEY);
    await host.waitForTimeout(400);
    const keyPresses = (await readRound(frame)).players[0].pressCount - beforeKey.players[0].pressCount;

    for (const [index, { x, y }] of SIDE_POINTS.entries()) {
      await assertTrade(frame, index, `${variant} frame, tap on side ${index + 1}`, () => touch.tap(x, y));
    }
    passed(
      `in a ${variant} frame on a touch screen a tap on each side starts the round and ${ACTS} for that player; measured after the tap: keyboard focus ${hasFocusAfterTap}, one press of ${ACT_KEY} arrives ${keyPresses} times`,
    );
    await host.close();
  }
  await tablet.close();

  // 没有人按键的一局，与横屏版面的检查同时进行
  const playTieRound = async () => {
    const tiePage = await browser.newPage({ viewport: { width: 1280, height: 720 } });
    await watch(tiePage, 'nobody presses');
    await tiePage.goto(`${baseUrl}?seed=7&lang=en`);
    await waitForScene(tiePage, 'title');
    await pressStartKeys(tiePage);
    await waitForScene(tiePage, 'play');
    const seen = await watchUntilResult(tiePage, 'nobody presses');
    const tieResult = await readResult(tiePage);
    const texts = await readOverTexts(tiePage);
    await tiePage.close();
    return { result: tieResult, texts, seen };
  };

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

  const [handOne, handTwo] = (await readRound(calmPage)).players.map((player) => player.texture);
  assert.notEqual(handOne, handTwo, 'the hands of the two players look different');
  let calmFrameCount = 0;
  for (const index of ACT_KEYS.keys()) {
    const label = `reduced motion, player ${index + 1}`;
    const frames = await recordTrade(calmPage, index, label);
    assertStillEffects(frames, label);
    calmFrameCount += frames.length;
  }
  passed(`with reduced motion the title screen stands still, and a ${ACT} of each player shows the pressed hand and still coins, with no particle and no tween (${calmFrameCount} frames observed)`);

  const calmRefusalFrames = await assertRefusedAct(calmPage, 0, 'reduced motion, player 1');
  assert.ok(
    calmRefusalFrames.every((frame) => frame.markScale === 1 && frame.tweens === 0),
    'reduced motion: the mark of a press without effect keeps its size and runs no tween',
  );
  passed(`with reduced motion a press without effect shows a still mark on the hand (${calmRefusalFrames.length} frames observed)`);

  // 不再操作，potato 一个接一个爆开：画面不摇晃、不闪光，结算画面同样静止
  await startResultRecording(calmPage);
  const calmRound = await watchUntilResult(calmPage, 'reduced motion');
  assert.ok(calmRound.bursts > 0, 'reduced motion: a potato bursts while the round is watched');
  assert.ok(calmRound.burstFigureSteps > 0, 'reduced motion: a burst shows the burst figure');
  for (const effect of ['shakeSteps', 'flashSteps', 'particleSteps', 'tweenSteps']) {
    assert.equal(calmRound[effect], 0, `reduced motion: ${effect} over ${calmRound.steps} steps`);
  }
  await waitForAgainPrompt(calmPage);
  const calmHoldFrameCount = assertResultHold(await readResultRecording(calmPage), 'reduced motion', true);
  await assertSceneStandsStill(calmPage, 'over', 'reduced motion, result screen with the prompt');
  passed(`with reduced motion the three dots of the result screen stand still until the prompt takes their place (${calmHoldFrameCount} frames observed)`);
  passed(
    `with reduced motion ${calmRound.bursts} bursts change the figure, with no camera shake, flash, particle or tween (${calmRound.steps} steps observed), and the result screen stands still`,
  );

  // ---------- 看不见的上限 ----------
  // 三个 seed 里至少有两个从同一只手开始。它们的上限不同，在较早的一个爆开之前，每一步的画面完全相同
  const potatoes = await Promise.all([1, 2, 3].map((seed) => followFirstPotato(calmContext, seed)));
  const pairs = potatoes.flatMap((first, index) => potatoes.slice(index + 1).filter(({ holder }) => holder === first.holder).map((second) => [first, second]));
  assert.ok(pairs.length > 0, 'two of the seeds start in the same hand');
  for (const [first, second] of pairs) {
    const label = `seeds ${first.seed} and ${second.seed}`;
    assert.notEqual(first.pictures.length, second.pictures.length, `${label}: the potatoes burst at different prices`);
    const commonSteps = Math.min(first.pictures.length, second.pictures.length);
    for (let step = 0; step < commonSteps; step += 1) assert.equal(first.pictures[step], second.pictures[step], `${label}: the picture of step ${step} is the same`);
    passed(`the hidden limit leaves no trace on the screen: ${label} burst after ${first.pictures.length} and ${second.pictures.length} steps, and every one of the ${commonSteps} pictures before that is the same`);
  }
  await calmContext.close();

  // ---------- 手机横屏与 1280×800：每个画面的版面，三种语言各用一个页面，同时进行 ----------
  const phone = await browser.newContext({ viewport: { width: 844, height: 390 }, hasTouch: true, isMobile: true });
  const desktopTouch = await browser.newContext({ viewport: { width: 1280, height: 800 }, hasTouch: true });
  const layoutRuns = [...LOCALES.map((locale) => [phone, '844x390', locale]), [desktopTouch, '1280x800', 'en']];
  const [tie, ...sizeSummaries] = await Promise.all([playTieRound(), ...layoutRuns.map((run) => checkLayout(...run))]);
  for (const summary of sizeSummaries) passed(summary);
  await desktopTouch.close();

  // 没有人按键：没有人付钱，结算画面写出平局
  assert.deepEqual(coinsOf(tie.result), ACT_KEYS.map(() => TUNING.player.coins), 'both purses stay full');
  assert.equal(tie.result.leader, null, 'a tie has no leader');
  assert.ok(tie.texts.includes(english.resultTie) && tie.texts.includes(english.bell), 'the result screen names the bell and the tie');
  passed(`a round without a press ends with full purses, and the result screen names a tie (${tie.result.reason})`);
  assert.ok(tie.seen.bursts > 0, 'potatoes burst');
  for (const effect of ['burstFigureSteps', 'shakeSteps', 'flashSteps', 'particleSteps']) assert.ok(tie.seen[effect] > 0, `by default a burst shows ${effect}`);
  passed(`by default ${tie.seen.bursts} bursts change the figure, shake and flash the screen and send out shreds (${tie.seen.steps} steps observed)`);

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
  const [leftPoint, rightPoint] = SIDE_POINTS;
  await tap(rightPoint.x, rightPoint.y);
  await touchPage.waitForTimeout(300);
  assert.equal(await sceneIsActive(touchPage, 'title'), true, 'a tap of player 2 alone starts no round');
  assert.deepEqual((await readSeats(touchPage)).ready, [false, true], 'a tap on the right half belongs to player 2');
  await tap(leftPoint.x, leftPoint.y);
  await waitForScene(touchPage, 'play');
  passed('a tap on one half alone starts no round, and a tap on each half starts it');

  await waitForMuteTexture(touchPage, 'play', 'sound-off');
  const playMute = await readControlCenter(touchPage, 'play', 'muteControl');
  await tap(playMute.x, playMute.y);
  await waitForMuteTexture(touchPage, 'play', 'sound-on');
  assert.deepEqual((await readRound(touchPage)).players.map(({ pressCount }) => pressCount), [0, 0], 'a tap on the mute control is no press of a player');
  passed('a tap on the mute control turns the sound off on the title screen and back on during play');

  // 玩家 1 的手指按下的那一刻换手一次，一直按住不再增加；手指按着的时候，同一侧与另一侧的下一根手指照样换手
  const heldFinger = { ...leftPoint, id: 1 };
  const { after: afterFinger } = await assertTrade(touchPage, 0, 'a finger on the left half', () => fingers('touchStart', [heldFinger]));
  await touchPage.waitForTimeout(600);
  assert.equal((await readRound(touchPage)).players[0].pressCount, afterFinger.players[0].pressCount, 'a held finger counts as one press');
  passed(`a finger ${ACTS} at the moment it touches the screen, once for as long as it stays`);

  const rightFinger = { ...rightPoint, id: 2 };
  await assertTrade(touchPage, 1, 'a finger on the right half while the left one stays', () => fingers('touchStart', [heldFinger, rightFinger]));
  const thirdFinger = { x: leftPoint.x, y: WORLD.height * 0.9, id: 3 };
  await assertTrade(touchPage, 0, 'a second finger on the left half', () => fingers('touchStart', [heldFinger, rightFinger, thirdFinger]));
  await fingers('touchEnd', []);
  passed(`while a finger stays on the left half, a finger on the right half ${ACTS} for player 2 and a second finger on the left half for player 1`);

  await assertPressesTogether(touchPage, 2, 'two fingers at once', async () => {
    await fingers('touchStart', [heldFinger, rightFinger]);
    await fingers('touchEnd', []);
  });
  passed(`two fingers at once, one on each half, make one ${ACT}, and the other press shows its mark`);

  for (const [index, { x, y }] of SIDE_POINTS.entries()) await assertTrade(touchPage, index, `a quick tap on side ${index + 1}`, () => tap(x, y));
  passed(`a quick tap on each half ${ACTS} for that player`);

  const pauseControl = await readControlCenter(touchPage, 'play', 'pauseControl');
  await tap(pauseControl.x, pauseControl.y);
  await waitForScene(touchPage, 'pause');
  const pauseMute = await readControlCenter(touchPage, 'pause', 'muteControl');
  await tap(pauseMute.x, pauseMute.y);
  await waitForMuteTexture(touchPage, 'pause', 'sound-off');
  await waitForMuteTexture(touchPage, 'play', 'sound-off');
  await touchPage.waitForTimeout(300);
  assert.equal(await sceneIsActive(touchPage, 'pause'), true, 'a tap on the mute control keeps the round paused');
  const pressesWhenPaused = (await readRound(touchPage)).players.map(({ pressCount }) => pressCount);
  await tap(WORLD.width / 2, WORLD.height / 2);
  await waitForScene(touchPage, 'play');
  assert.deepEqual((await readRound(touchPage)).players.map(({ pressCount }) => pressCount), pressesWhenPaused, 'the tap that resumes the round is no press of a player');
  passed('the pause control pauses, a tap on the mute control mutes while the round stays paused, and a tap elsewhere resumes');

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
    for (const { x, y } of SIDE_POINTS) await turnTouch.tap(x, y);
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

  // ---------- 桌面：由检查推进的一局，每一步都画出来与只计算不画，结果相同 ----------
  const steppedResults = [];
  for (const stepsPerDrawing of [1, Infinity]) {
    const steppedPage = await browser.newPage({ viewport: { width: 1280, height: 720 } });
    await watch(steppedPage, `one step in ${stepsPerDrawing} drawn`);
    const stepper = await openStepped(steppedPage, `${baseUrl}?seed=1&lang=en`, stepsPerDrawing);
    await startRound(steppedPage, stepper);
    await playToEnd(steppedPage, stepper.step);
    steppedResults.push(await readResult(steppedPage));
    await steppedPage.close();
  }
  const [drawnResult, computedResult] = steppedResults;
  assert.deepEqual(computedResult, drawnResult, 'a round in stepped time ends the same with every step drawn and with none drawn');
  passed(
    `seed 1 with ${CHECKED_MODE} repeats the same round, with every step drawn and with none drawn: ${coinsOf(drawnResult).join(' and ')} (${drawnResult.reason})`,
  );

  console.log('\nbrowser checks passed: no page errors, console errors or failed requests along the way');
} finally {
  await browser.close();
  await server.close();
}
