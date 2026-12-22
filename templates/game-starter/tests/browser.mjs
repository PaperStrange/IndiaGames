// 用真实的键盘、鼠标与触摸事件驱动 build 出来的游戏（先运行 npm run build）。
// 通过说明：build 能运行，一局能够完成，三种语言与触屏操作可用，frame 里的第一次鼠标点击带来键盘焦点，
// 静音、减少动态效果、横屏手机上的文字与触摸目标尺寸都符合要求。它证明不了游戏好玩。
import assert from 'node:assert/strict';
import { fileURLToPath } from 'node:url';
import { chromium } from 'playwright';
import { preview } from 'vite';
import { LOCALE_NAMES, LOCALES, resources } from '../src/locales.js';
import { MODE_PLAYER_COUNTS, OFFERED_MODES } from '../src/modes.js';
import { TUNING } from '../src/tuning.js';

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
// 右上角暂停与静音控件的 hit area 合在一起的左边缘与下边缘，留出几个 world 像素的余量（见 src/controls.js 的 CONTROL_POSITIONS）
const CORNER_CONTROLS_LEFT_X = 1080;
const CORNER_CONTROLS_BOTTOM_Y = 100;
const DUO_OFFERED = OFFERED_MODES.includes('duo');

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

// 开始一局：每个玩家各按一次自己的 dash 键
const DUO_DASH_KEYS = ['Space', 'Enter'];
async function pressStartKeys(page, mode = DEFAULT_MODE) {
  for (const key of DUO_DASH_KEYS.slice(0, MODE_PLAYER_COUNTS[mode])) await page.keyboard.press(key);
}

// 用点按或点击开始一局的位置，world 坐标：每个玩家在自己那一侧各一个，这个高度上没有别的控件
const startPoints = (mode = DEFAULT_MODE) => {
  const count = MODE_PLAYER_COUNTS[mode];
  return Array.from({ length: count }, (unused, index) => ({ x: (WORLD.width * (index + 0.5)) / count, y: WORLD.height * 0.7 }));
};

// 在 page.goto 之前调用：页面里出现任何错误，测试进程就在出错的那一刻终止；载入页面的限度是 STALL_MILLISECONDS
function watch(page, name) {
  page.setDefaultNavigationTimeout(STALL_MILLISECONDS);
  const stop = (problem) => {
    throw new Error(`${name}: ${problem}`);
  };
  page.on('pageerror', (error) => stop(`page error: ${error.stack}`));
  page.on('console', (message) => message.type() === 'error' && stop(`console error: ${message.text()}`));
  page.on('requestfailed', (request) => stop(`request failed: ${request.url()}`));
  page.on('response', (response) => response.status() >= 400 && stop(`${response.status()}: ${response.url()}`));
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
// pressTimes 每一次按下 Space 或 Enter 到达页面，这些时间都是页面的 performance.now()。
// holdMilliseconds 是提示出现之前经过的游戏时间，也就是每一帧的 delta 之和，结算画面的停留时间按它计算。
// frames 每一帧一项：提示是否显示，显示的圆点数，亮起的圆点数，运行中的 tween 数
const startResultRecording = (target) =>
  target.evaluate((texts) => {
    const recording = { shownAt: null, promptAt: null, nextRoundAt: null, pressTimes: [], holdMilliseconds: 0, frames: [] };
    window.resultRecording = recording;
    window.addEventListener(
      'keydown',
      (event) => {
        if (!event.repeat && (event.code === 'Space' || event.code === 'Enter')) recording.pressTimes.push(performance.now());
      },
      { capture: true },
    );
    window.game.events.on('poststep', () => {
      const { scene } = window.game;
      if (scene.isActive('over')) {
        recording.shownAt ??= performance.now();
        if (recording.promptAt === null) recording.holdMilliseconds += window.game.loop.delta;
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
  }, AGAIN_TEXTS);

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

// play scene 不在运行时返回 null（一局结束与读取之间存在先后顺序）。
// sprites 按玩家编号排列，player 是玩家 1 的位置；出局的玩家 active 为 false
const readRound = (target) =>
  target.evaluate(() => {
    if (!window.game.scene.isActive('play')) return null;
    const scene = window.game.scene.getScene('play');
    const position = (object) => ({ x: object.x, y: object.y });
    const sprites = scene.playerSprites.map((sprite) => ({
      ...position(sprite),
      active: sprite.active,
      visible: sprite.visible,
      bodyEnabled: sprite.body.enable,
      texture: sprite.texture.key,
    }));
    return {
      state: structuredClone(scene.state),
      sprites,
      player: sprites[0],
      motes: scene.motes.getChildren().map(position),
      shades: scene.shades.getChildren().map(position),
    };
  });

// 一局用游戏时钟计时，帧数低的时候它比实际时间慢：Phaser 在页面启动或者窗口重新得到焦点之后的 120 帧里，
// 每帧最多计 1/60 秒，之后超过 200 毫秒的帧按照较早的帧计时。所以等待一局结束时跟随游戏时钟。
// 返回的函数在每次读取 round 之后调用（readRound 的结果，可以是 null）：
// 游戏时钟必须一直在走，并且不超过一局的时间
function followRoundClock(label) {
  let secondsLeft = Infinity;
  let movedAt = Date.now();
  return (round) => {
    if (round !== null) {
      assert.ok(round.state.elapsedSeconds < TUNING.roundSeconds + 1, `${label}: the round ends within its time limit`);
      if (round.state.secondsLeft < secondsLeft) movedAt = Date.now();
      secondsLeft = round.state.secondsLeft;
    }
    assert.ok(Date.now() - movedAt < STALL_MILLISECONDS, `${label}: the round clock moves until the result screen shows`);
  };
}

// 不操作，等到这一局的结算画面出现
async function waitForRoundEnd(target, label) {
  const checkClock = followRoundClock(label);
  while (!(await sceneIsActive(target, 'over'))) {
    checkClock(await readRound(target));
    await target.waitForTimeout(100);
  }
}

// playerIndex 从 0 开始：0 是玩家 1
const waitForDashCount = (target, count, playerIndex = 0) =>
  waitForGame(
    target,
    `dash ${count} of player ${playerIndex + 1} starts`,
    ([expected, index]) => window.game.scene.getScene('play').state.players[index].dashes === expected,
    [count, playerIndex],
  );

// 上一次 dash 已经结束，冷却时间也已经过去
const waitForDashReady = (target, playerIndex = 0) =>
  waitForGame(
    target,
    `player ${playerIndex + 1} can dash again`,
    (index) => {
      const player = window.game.scene.getScene('play').state.players[index];
      return player.dashSecondsLeft <= 0 && player.dashCooldownSecondsLeft === 0;
    },
    playerIndex,
  );

// 按住方向键、手指或鼠标按钮之后，等到玩家从 startX 出发移动了超过 SMALLEST_TRAVEL。side 是 1（向右）或 -1（向左）
const SMALLEST_TRAVEL = 40;
const waitForTravel = (target, label, startX, side = 1, playerIndex = 0) =>
  waitForGame(
    target,
    `${label}: player ${playerIndex + 1} moves more than ${SMALLEST_TRAVEL} world px`,
    ([from, direction, index, travel]) => (window.game.scene.getScene('play').playerSprites[index].x - from) * direction > travel,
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

// 返回的函数让按住的键正好等于 wanted：松开多余的键，按下缺少的键
function createKeyHolder(page) {
  const held = new Set();
  return async (wanted) => {
    for (const key of [...held]) {
      if (!wanted.has(key)) {
        await page.keyboard.up(key);
        held.delete(key);
      }
    }
    for (const key of wanted) {
      if (!held.has(key)) {
        await page.keyboard.down(key);
        held.add(key);
      }
    }
  };
}

// 让 player 靠近 goal 所需要的方向键；flee 为 true 时给出远离 goal 的方向键
// keys 给出四个方向的按键，默认是方向键
const ARROW_KEYS = { left: 'ArrowLeft', right: 'ArrowRight', up: 'ArrowUp', down: 'ArrowDown' };
const WASD_KEYS = { left: 'KeyA', right: 'KeyD', up: 'KeyW', down: 'KeyS' };
// 默认 mode 里玩家 1 的方向键：一个玩家时是方向键，两个玩家时是 W A S D。两种 mode 里空格键都让玩家 1 dash
const PLAYER_ONE_KEYS = DEFAULT_IS_SOLO ? ARROW_KEYS : WASD_KEYS;
function arrowKeysToward(player, goal, flee = false, keys = ARROW_KEYS) {
  const wanted = new Set();
  if (goal.x > player.x + 8) wanted.add(flee ? keys.left : keys.right);
  if (goal.x < player.x - 8) wanted.add(flee ? keys.right : keys.left);
  if (goal.y > player.y + 8) wanted.add(flee ? keys.up : keys.down);
  if (goal.y < player.y - 8) wanted.add(flee ? keys.down : keys.up);
  return wanted;
}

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
  const tap = async (worldX, worldY) => {
    await fingers('touchStart', [{ x: worldX, y: worldY, id: 1 }]);
    await fingers('touchEnd', []);
  };
  return { fingers, tap };
}

// 通过 CDP 观察 page 的 AudioContext，在 page.goto 之前调用。
// audio.state 是浏览器报告的 AudioContext 状态，audio.nodeCount 是到现在为止创建的 AudioNode 数量，
// audio.oscillatorCount 是其中的 OscillatorNode 数量：bass 与 blip 的每一个音创建一个，dash 的噪声不创建。
// evaluate 执行 expression 时没有用户手势；Playwright 自己的 evaluate 与 waitForFunction 会被浏览器算作手势
async function watchAudio(context, page) {
  const devtools = await context.newCDPSession(page);
  const audio = { state: null, nodeCount: 0, oscillatorCount: 0 };
  const keepState = ({ context: audioContext }) => {
    audio.state = audioContext.contextState;
  };
  devtools.on('WebAudio.contextCreated', keepState);
  devtools.on('WebAudio.contextChanged', keepState);
  devtools.on('WebAudio.audioNodeCreated', ({ node }) => {
    audio.nodeCount += 1;
    if (node.nodeType === 'Oscillator') audio.oscillatorCount += 1;
  });
  await devtools.send('WebAudio.enable');
  const evaluate = async (expression) => {
    const { result, exceptionDetails } = await devtools.send('Runtime.evaluate', { expression, userGesture: false, returnByValue: true });
    assert.equal(exceptionDetails, undefined, `${expression}: ${exceptionDetails?.exception?.description}`);
    return result.value;
  };
  return { audio, evaluate };
}

// 每个玩家的教学里写的控件名称，值是 locales.js 里的 key。keys 按一局的玩家人数与玩家编号排列
const LESSON_CONTROLS = {
  keys: {
    1: [{ steer: 'keysSteerSolo', dash: 'keySpace' }],
    2: [
      { steer: 'keysSteerPlayerOne', dash: 'keySpace' },
      { steer: 'keysSteerPlayerTwo', dash: 'keyEnter' },
    ],
  },
  touch: { steer: 'fingerSteer', dash: 'fingerDash' },
};
const fillText = (text, values) => text.replace(/\{\{(\w+)\}\}/g, (match, name) => String(values[name]));

// 玩家 index 此刻应该看到的教学：还没有收集过 mote 时是收集，收集过之后是撞碎 shade，两件都做到或者出局之后没有文字，返回 null
function expectedLesson(locale, input, playerCount, index, player) {
  const texts = resources[locale].translation;
  const controls = input === 'touch' ? LESSON_CONTROLS.touch : LESSON_CONTROLS.keys[playerCount][index];
  if (player.lives === 0) return null;
  if (player.collected === 0) return fillText(texts.lessonGather, { control: texts[controls.steer] });
  if (player.smashed === 0) return fillText(texts.lessonSmash, { control: texts[controls.dash] });
  return null;
}

// 从现在起逐帧观察教学，直到这一局结束。window.lessonRecording 里每一项是一次变化之后的样子：
// 每个玩家的 { lives, collected, smashed, text, left, right }，text 为 null 表示没有显示
const startLessonRecording = (target) =>
  target.evaluate(() => {
    const scene = window.game.scene.getScene('play');
    const recording = [];
    window.lessonRecording = recording;
    let last = '';
    const record = () => {
      if (!window.game.scene.isActive('play')) return;
      const players = scene.state.players.map(({ lives, collected, smashed }, index) => {
        const text = scene.lessons.texts[index];
        const { left, right } = text.getBounds();
        return { lives, collected, smashed, text: text.visible ? text.text : null, left, right };
      });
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
      const { lives, collected, smashed } = player;
      assert.equal(player.text, expected, `${label}: the lesson of player ${index + 1} with ${collected} motes, ${smashed} shades and ${lives} lives`);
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

// 标题画面上每个玩家的准备情况，以及两个玩家时每一侧显示的文字
const readSeats = (target) =>
  target.evaluate(() => {
    const scene = window.game.scene.getScene('title');
    return { ready: scene.seats.map((seat) => seat.ready), texts: scene.seatButtons.map((button) => button.text) };
  });

// 很快地连续按十次 key，返回按下的次数与这段时间里创建的 OscillatorNode 数量。
// 这段时间很短，音乐在里面最多创建几个，所以数量说明这些按下有没有声音
async function pressAndCountOscillators(page, audio, key) {
  const presses = 10;
  const countBefore = audio.oscillatorCount;
  for (let press = 0; press < presses; press += 1) await page.keyboard.press(key);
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
  watch(sizePage, `sizes ${sizeLabel} ${locale} ${mode}`);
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

  // 用手指带玩家 1 收集一个 mote，他的教学换成下一项之后再测量一次
  await gatherByFinger(sizePage, touch, `${sizeLabel} ${locale} ${mode}`);
  await measure('play', 'play after the first mote', 2);

  const pauseCenter = await readControlCenter(sizePage, 'play', 'pauseControl');
  await touch.tap(pauseCenter.x, pauseCenter.y);
  await waitForScene(sizePage, 'pause');
  await measure('pause', 'pause', 1);

  // 继续这一局，不再操作，等它结束
  await touch.tap(WORLD.width / 2, WORLD.height / 2);
  await waitForScene(sizePage, 'play');
  await waitForRoundEnd(sizePage, `${sizeLabel} ${locale} ${mode}`);
  const lessonRecording = await readLessonRecording(sizePage);
  assertLessons(lessonRecording, `${sizeLabel} ${locale} ${mode}`, locale, 'touch');
  assert.ok(lessonRecording.some(([first]) => first.collected > 0 && first.text !== null), `${sizeLabel} ${locale} ${mode}: player 1 sees the lesson after the first mote`);
  await measure('over', 'result', 1);
  await waitForAgainPrompt(sizePage);
  const promptLayout = await measure('over', 'result with the prompt', 1);
  const { again, title } = resources[locale].translation;
  assert.ok(promptLayout.texts.some((text) => text.name === again), `${sizeLabel} ${locale} ${mode}: the prompt for the next round is on screen`);
  assert.ok(promptLayout.texts.some((text) => text.name === title), `${sizeLabel} ${locale} ${mode}: the result screen names the game`);

  await sizePage.close();
  return `at ${sizeLabel} in ${locale} with mode ${mode}, every screen inside the viewport, each lesson on its player's side, the game named on the result screen: ${describeSizes(layouts)}`;
}

// 按住一根手指，跟着玩家 1 那一侧最近的 mote 移动，直到玩家 1 收集到一个 mote，得分的数字也已经消失。
// 手指不经过右上角的控件。抬起之前按住的时间超过 tap 的上限，所以抬起时玩家 1 不 dash
async function gatherByFinger(target, touch, label) {
  const checkClock = followRoundClock(label);
  const area = WORLD.width / (await readRound(target)).state.players.length;
  const inReach = ({ x, y }) => x < area && (x < CORNER_CONTROLS_LEFT_X || y > CORNER_CONTROLS_BOTTOM_Y);
  const pressedAt = Date.now();
  let type = 'touchStart';
  for (let round = await readRound(target); round.state.players[0].collected === 0; round = await readRound(target)) {
    checkClock(round);
    const mote = nearest(round.player, round.motes.filter(inReach));
    const goal = mote ?? round.player;
    await touch.fingers(type, [{ x: goal.x, y: goal.y, id: 1 }]);
    type = 'touchMove';
    await target.waitForTimeout(50);
  }
  await target.waitForTimeout(Math.max(0, pressedAt + TUNING.input.tapMilliseconds + 100 - Date.now()));
  await touch.fingers('touchEnd', []);
  await waitForGame(target, `${label}: the number of the score is gone`, () =>
    window.game.scene.getScene('play').children.list.every((object) => object.type !== 'Text' || !object.text.startsWith('+')),
  );
}

// 在页面里安装逐帧记录 play scene 效果的记录器，安装完成之后返回。
// 记录从玩家 playerIndex 的 state.players[playerIndex][counter] 增加的那一帧开始，持续 milliseconds 毫秒；
// 调用方随后触发事件，再用 finishEffectRecording 取回记录。
// 每一帧记下存活的粒子数、运行中的 tween 数、这个玩家的缩放与 texture，以及每个得分数字与静止爆发图形的位置
const startEffectRecording = (target, counter, milliseconds, playerIndex = 0) =>
  target.evaluate(
    ([counterName, duration, index, frameLimit]) => {
      window.effectRecording = new Promise((resolve, reject) => {
        const scene = window.game.scene.getScene('play');
        const counterValue = () => scene.state.players[index][counterName];
        const sprite = scene.playerSprites[index];
        const startValue = counterValue();
        const lastFrame = window.game.loop.frame + frameLimit;
        const ids = new Map();
        const frames = [];
        let stopAt = null;
        const kindOf = (object) => {
          if (object.type === 'Text' && object.text.startsWith('+')) return 'score text';
          if (object.type === 'Image' && object.texture.key === 'burst') return 'still burst';
          return null;
        };
        const step = () => {
          const now = performance.now();
          if (stopAt === null && counterValue() > startValue) stopAt = now + duration;
          if (stopAt !== null) {
            const effects = [];
            for (const object of scene.children.list) {
              const kind = kindOf(object);
              if (kind === null) continue;
              if (!ids.has(object)) ids.set(object, ids.size);
              effects.push({ id: ids.get(object), kind, x: object.x, y: object.y, alpha: object.alpha, scale: object.scaleX });
            }
            frames.push({
              aliveParticles: scene.sparks.getAliveParticleCount(),
              tweens: scene.tweens.getTweens().length,
              playerScale: sprite.scaleX,
              playerTexture: sprite.texture.key,
              effects,
            });
            if (now >= stopAt) {
              resolve(frames);
              return;
            }
          }
          if (stopAt === null && window.game.loop.frame > lastFrame) {
            reject(new Error(`state.players[${index}].${counterName} did not rise within ${frameLimit} game frames`));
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

// 等待玩家 playerIndex 身上出现 'refused' 标记，然后逐帧记录，直到标记消失；安装完成之后返回，用 finishRefusalRecording 取回记录。
// 每一帧记下标记与玩家之间的距离、标记的缩放、玩家的 texture 与运行中的 tween 数
const startRefusalRecording = (target, playerIndex) =>
  target.evaluate(([index, frameLimit]) => {
    window.refusalRecording = new Promise((resolve, reject) => {
      const scene = window.game.scene.getScene('play');
      const sprite = scene.playerSprites[index];
      const lastFrame = window.game.loop.frame + frameLimit;
      const frames = [];
      const step = () => {
        const marks = scene.children.list.filter((object) => object.type === 'Image' && object.visible && object.texture.key === 'refused');
        const [mark] = marks.sort((first, second) => Math.abs(first.x - sprite.x) - Math.abs(second.x - sprite.x));
        if (mark) {
          frames.push({
            distance: Math.hypot(mark.x - sprite.x, mark.y - sprite.y),
            markScale: mark.scaleX,
            playerTexture: sprite.texture.key,
            tweens: scene.tweens.getTweens().length,
          });
        } else if (frames.length > 0) {
          resolve(frames);
          return;
        }
        if (window.game.loop.frame > lastFrame) {
          reject(new Error(`a dash of player ${index + 1} during the cooldown shows an answer that ends within ${frameLimit} game frames (${frames.length} frames)`));
          return;
        }
        requestAnimationFrame(step);
      };
      requestAnimationFrame(step);
    });
  }, [playerIndex, FRAME_LIMIT]);

const finishRefusalRecording = (target) => target.evaluate(() => window.refusalRecording);

// physics 在 update 之后移动玩家，标记晚一帧跟上。最长的一帧计 200 毫秒，玩家在这段时间里最多移动这么远
const REFUSAL_LAG_WORLD_PIXELS = TUNING.player.maxSpeed * 0.2 + 10;

// 玩家 playerIndex 用 key 连续 dash 两次：第二次在冷却中，它不增加 dash 次数，玩家显示冷却中的 texture 与 'refused' 标记，
// 冷却结束之后恢复平时的 texture。返回标记显示期间的逐帧记录
async function assertRefusedDash(page, key, playerIndex, label) {
  const looks = [
    { normal: 'player', cooling: 'player-cooling' },
    { normal: 'player-two', cooling: 'player-two-cooling' },
  ][playerIndex];
  await waitForDashReady(page, playerIndex);
  const before = await readRound(page);
  const dashes = before.state.players[playerIndex].dashes + 1;
  await startRefusalRecording(page, playerIndex);
  await page.keyboard.press(key);
  await waitForDashCount(page, dashes, playerIndex);
  await waitForGame(page, `${label}: the dash ends`, (index) => window.game.scene.getScene('play').state.players[index].dashSecondsLeft === 0, playerIndex);
  await page.keyboard.press(key);
  const frames = await finishRefusalRecording(page);
  assert.equal((await readRound(page)).state.players[playerIndex].dashes, dashes, `${label}: the second press does not dash`);
  assert.ok(frames.some((frame) => frame.playerTexture === looks.cooling), `${label}: the player shows the cooldown`);
  assert.ok(frames.every((frame) => frame.distance < REFUSAL_LAG_WORLD_PIXELS), `${label}: the mark stays on the player`);
  await waitForDashReady(page, playerIndex);
  await waitForGame(
    page,
    `${label}: the player shows ${looks.normal} after the cooldown`,
    ([index, texture]) => window.game.scene.getScene('play').playerSprites[index].texture.key === texture,
    [playerIndex, looks.normal],
  );
  return frames;
}

// 从现在起记录 play scene 里有玩家出局的每一帧，用 readOutRecording 取回记录。
// 一帧是按玩家编号排列的数组：alphas 是这个玩家那一侧 HUD 各部分的 alpha，heartCount 是还显示着的生命值图标数量，
// refused 表示 'refused' 标记正在显示
const startOutRecording = (target) =>
  target.evaluate(() => {
    const frames = [];
    window.outRecording = frames;
    window.game.events.on('poststep', () => {
      if (!window.game.scene.isActive('play')) return;
      const scene = window.game.scene.getScene('play');
      const { players } = scene.state;
      if (players.every((player) => player.lives > 0)) return;
      frames.push(
        players.map((player, index) => ({
          lives: player.lives,
          dashes: player.dashes,
          alphas: scene.playerHuds[index].parts.map((part) => part.alpha),
          heartCount: scene.hearts[index].filter((heart) => heart.visible).length,
          refused: scene.refusalMarks[index].visible,
        })),
      );
    });
  });

const readOutRecording = (target) => target.evaluate(() => window.outRecording);

// 从一个玩家出局的那一帧起，他那一侧一直是暗的，没有生命值图标，每一帧都相同；他的 dash 键没有作用，也没有标记。
// 还在场上的玩家那一侧保持明亮
function assertOutSign(frames, label) {
  assert.ok(frames.length > 0, `${label}: a player is out while the round is watched`);
  const firstOut = new Map();
  for (const frame of frames) {
    for (const [index, side] of frame.entries()) {
      const name = `${label}, player ${index + 1}`;
      assert.equal(side.heartCount, side.lives, `${name}: one heart for each life`);
      if (side.lives > 0) {
        assert.ok(side.alphas.every((alpha) => alpha === 1), `${name}: the side of a player who is in stays bright (${side.alphas})`);
        continue;
      }
      if (!firstOut.has(index)) firstOut.set(index, side);
      assert.ok(side.alphas.every((alpha) => alpha < 0.5), `${name}: the side of a player who is out is dim (${side.alphas})`);
      assert.deepEqual(side, firstOut.get(index), `${name}: the sign of a player who is out stands still, and the dash key changes nothing`);
      assert.equal(side.refused, false, `${name}: a press of a player who is out shows no mark`);
    }
  }
}

// 逐帧记录每个玩家的位置，持续 milliseconds 毫秒，并且至少记录 SMALLEST_RECORDING 帧；
// 安装完成之后返回，用 finishMotionRecording 取回记录
const SMALLEST_RECORDING = 10;
const startMotionRecording = (target, milliseconds) =>
  target.evaluate(
    ([duration, smallestCount]) => {
      const frames = [];
      window.motionFrames = frames;
      window.motionRecording = new Promise((resolve) => {
        const scene = window.game.scene.getScene('play');
        const stopAt = performance.now() + duration;
        const step = () => {
          frames.push(scene.playerSprites.map((sprite) => ({ x: sprite.x, y: sprite.y })));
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

// 两个玩家各自的 dash 键：按下一个玩家的键，只有这个玩家 dash
async function assertOwnDashKeys(page, target, label) {
  for (const [index, key] of [[0, 'Space'], [1, 'Enter']]) {
    await waitForDashReady(target, 0);
    await waitForDashReady(target, 1);
    const before = await readRound(target);
    await page.keyboard.press(key);
    await waitForDashCount(target, before.state.players[index].dashes + 1, index);
    const after = await readRound(target);
    const other = 1 - index;
    assert.equal(after.state.players[other].dashes, before.state.players[other].dashes, `${label}: ${key} dashes only player ${index + 1}`);
  }
}

// 玩家 1 用 W A S D 收集到第一个 mote，玩家 2 不动：玩家 1 的教学换成下一项，玩家 2 的教学留在原处
async function assertOneLessonEnds(page, locale) {
  const hold = createKeyHolder(page);
  const checkClock = followRoundClock('the first mote of player 1');
  for (let round = await readRound(page); round.state.players[0].collected === 0; round = await readRound(page)) {
    checkClock(round);
    await hold(arrowKeysToward(round.player, nearest(round.player, round.motes), false, WASD_KEYS));
    await page.waitForTimeout(50);
  }
  await hold(new Set());
  const recording = await readLessonRecording(page);
  assertLessons(recording, 'the first mote of player 1', locale, 'keys');
  const [before, after] = [recording[0], recording.at(-1)];
  assert.notEqual(after[0].text, before[0].text, 'the first mote of player 1 ends the first lesson of player 1');
  assert.equal(after[1].collected, 0, 'player 2 has gathered nothing');
  assert.deepEqual(after[1], before[1], 'the first mote of player 1 leaves the lesson of player 2 in place');
  passed(`with real keys, the first mote of player 1 turns "${before[0].text}" into "${after[0].text}", and player 2 still reads "${after[1].text}"`);
}

// 两个玩家在同一时刻 dash。act 让两个玩家同时 dash 一次；每一次之后两个玩家的 dash 次数都加一，
// 并且游戏继续产生新的帧、这一局的时钟继续走。page error 由 watch 接住
async function assertDashesTogether(target, times, label, act) {
  for (let time = 1; time <= times; time += 1) {
    await waitForDashReady(target, 0);
    await waitForDashReady(target, 1);
    const before = await readRound(target);
    await act();
    for (const index of [0, 1]) await waitForDashCount(target, before.state.players[index].dashes + 1, index);
    await waitForGame(
      target,
      `${label}, time ${time}: the round clock goes on`,
      (secondsBefore) => window.game.scene.getScene('play').state.secondsLeft < secondsBefore - 0.1,
      before.state.secondsLeft,
    );
    assert.equal(await sceneIsActive(target, 'play'), true, `${label}, time ${time}: the round goes on`);
  }
}

// 减少动态效果时，记录下来的每一帧都必须没有粒子、没有 tween、player 不缩放，每个效果从出现到消失都停在原处
function assertStillEffects(frames, label, expectedKinds) {
  const firstSeen = new Map();
  for (const frame of frames) {
    assert.equal(frame.aliveParticles, 0, `${label}: no live particle`);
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

// 在页面里逐帧观察 play scene，直到结算画面出现。
// 返回观察到的帧数、这段时间里玩家 1 失去的生命数，以及出现过 "-1"、静止爆发图形、camera shake、camera flash、粒子、tween 的帧数
const watchUntilResult = (target) =>
  target.evaluate(
    (stallMilliseconds) =>
      new Promise((resolve, reject) => {
        const scene = window.game.scene.getScene('play');
        const livesAtStart = scene.state.players[0].lives;
        let secondsLeft = Infinity;
        let clockMovedAt = performance.now();
        const seen = {
          frames: 0,
          livesLost: 0,
          lostLifeTextFrames: 0,
          stillBurstFrames: 0,
          shakeFrames: 0,
          flashFrames: 0,
          particleFrames: 0,
          tweenFrames: 0,
        };
        const step = () => {
          if (window.game.scene.isActive('over')) {
            resolve(seen);
            return;
          }
          if (scene.state.secondsLeft < secondsLeft) {
            secondsLeft = scene.state.secondsLeft;
            clockMovedAt = performance.now();
          }
          if (performance.now() - clockMovedAt > stallMilliseconds) {
            reject(new Error('the round clock stood still before the result screen appeared'));
            return;
          }
          if (window.game.scene.isActive('play')) {
            const camera = scene.cameras.main;
            seen.frames += 1;
            seen.livesLost = livesAtStart - scene.state.players[0].lives;
            if (camera.shakeEffect.isRunning) seen.shakeFrames += 1;
            if (camera.flashEffect.isRunning) seen.flashFrames += 1;
            if (scene.sparks.getAliveParticleCount() > 0) seen.particleFrames += 1;
            if (scene.tweens.getTweens().length > 0) seen.tweenFrames += 1;
            const objects = scene.children.list;
            if (objects.some((object) => object.type === 'Text' && object.text === '-1')) seen.lostLifeTextFrames += 1;
            if (objects.some((object) => object.type === 'Image' && object.texture.key === 'burst')) seen.stillBurstFrames += 1;
          }
          requestAnimationFrame(step);
        };
        requestAnimationFrame(step);
      }),
    STALL_MILLISECONDS,
  );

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
  watch(page, 'desktop');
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
  assert.equal((await readRound(page)).state.players.length, playerCount, `the round has ${playerCount} players`);
  passed(`${DUO_DASH_KEYS.slice(0, playerCount).join(' and ')} starts a round with ${DEFAULT_MODE}`);

  await waitForMuteTexture(page, 'play', 'sound-off');
  await page.keyboard.press('KeyM');
  await waitForMuteTexture(page, 'play', 'sound-on');
  passed('the round starts with the sound still off, and M during play turns it back on');

  const beforeMove = await readRound(page);
  await page.keyboard.down(PLAYER_ONE_KEYS.right);
  await page.waitForTimeout(400);
  await waitForTravel(page, `holding ${PLAYER_ONE_KEYS.right}`, beforeMove.player.x);
  await page.keyboard.up(PLAYER_ONE_KEYS.right);
  const afterMove = await readRound(page);
  assert.ok(afterMove.player.x > beforeMove.player.x + SMALLEST_TRAVEL, `holding ${PLAYER_ONE_KEYS.right} moves player 1 right`);
  passed(`holding ${PLAYER_ONE_KEYS.right} moves player 1 right`);

  await startEffectRecording(page, 'dashes', 300);
  await page.keyboard.press('Space');
  const livelyFrames = await finishEffectRecording(page);
  assert.ok(livelyFrames.some((frame) => frame.aliveParticles > 0), 'by default a dash sends out particles');
  assert.ok(livelyFrames.some((frame) => frame.playerScale > 1), 'by default the player grows while dashing');
  passed('by default the start prompt blinks, and Space dashes with particles and a larger player');

  const refusalFrames = await assertRefusedDash(page, 'Space', 0, 'player 1');
  assert.ok(refusalFrames.some((frame) => frame.markScale > 1), 'by default the mark of a refused dash moves');
  passed(`a dash pressed during the cooldown is refused: player 1 shows the cooldown and a mark for ${refusalFrames.length} frames, and is itself again afterwards`);

  // 'refuse' 是两个音，所以每一次被拒绝的按下创建两个 OscillatorNode
  const dashesBefore = (await readRound(page)).state.players[0].dashes;
  const refusals = await pressAndCountOscillators(page, desktopAudio, 'Space');
  const refusedPresses = refusals.presses - ((await readRound(page)).state.players[0].dashes - dashesBefore);
  assert.ok(refusedPresses >= refusals.presses / 2, `most presses in a row are refused (${refusedPresses} of ${refusals.presses})`);
  assert.ok(
    refusals.oscillators >= refusedPresses * 2,
    `each refused dash plays its two notes (${refusals.oscillators} oscillators for ${refusedPresses} refused presses)`,
  );
  passed(`${refusedPresses} refused dashes in a row each play their sound (${refusals.oscillators} oscillators)`);
  await waitForDashReady(page);

  await page.keyboard.press('KeyP');
  await waitForScene(page, 'pause');
  const secondsLeftWhenPaused = await page.evaluate(() => window.game.scene.getScene('play').state.secondsLeft);
  // 暂停画面的静音控件覆盖在 play scene 的静音控件上面，两个控件显示同一个状态
  await page.keyboard.press('KeyM');
  await waitForMuteTexture(page, 'pause', 'sound-off');
  await waitForMuteTexture(page, 'play', 'sound-off');
  await page.keyboard.press('KeyM');
  await waitForMuteTexture(page, 'pause', 'sound-on');
  await waitForMuteTexture(page, 'play', 'sound-on');
  await page.waitForTimeout(300);
  assert.equal(await sceneIsActive(page, 'pause'), true, 'M keeps the round paused');
  const secondsLeftLater = await page.evaluate(() => window.game.scene.getScene('play').state.secondsLeft);
  assert.equal(secondsLeftLater, secondsLeftWhenPaused, 'the round clock stands still while paused');
  await page.keyboard.press('KeyP');
  await waitForScene(page, 'play');
  passed('P pauses and resumes the round, and M mutes and unmutes while the round is paused');

  // bot：追逐最近的 mote；shade 靠近时，dash 可用就朝向它 dash，dash 还在冷却就远离它
  await startResultRecording(page);
  const hold = createKeyHolder(page);
  const checkClock = followRoundClock(`a round with ${DEFAULT_MODE}`);
  while (!(await sceneIsActive(page, 'over'))) {
    const round = await readRound(page);
    checkClock(round);
    if (round) {
      const shade = nearest(round.player, round.shades);
      const shadeIsClose = shade !== undefined && shade.distance < 170;
      const dashNow = shadeIsClose && round.state.players[0].dashCooldownSecondsLeft === 0;
      const goal = shadeIsClose ? shade : nearest(round.player, round.motes);
      await hold(arrowKeysToward(round.player, goal, shadeIsClose && !dashNow, PLAYER_ONE_KEYS));
      if (dashNow) await page.keyboard.press('Space');
    }
    await page.waitForTimeout(50);
  }
  await hold(new Set());
  const result = await page.evaluate(() => window.game.scene.getScene('over').result);
  const [playerOneResult] = result.players;
  assert.equal(result.mode, DEFAULT_MODE, 'the round was played in the default mode');
  assert.ok(playerOneResult.score > 0 && playerOneResult.collected > 0, 'the bot scored during the round');
  passed(
    `a full round reaches the result screen (${result.reason}, player 1 score ${playerOneResult.score}, motes ${playerOneResult.collected}, shades ${playerOneResult.smashed})`,
  );
  const lessonRecording = await readLessonRecording(page);
  assertLessons(lessonRecording, `a round with ${DEFAULT_MODE}`, 'en', 'keys');
  passed(`the lesson of player 1 reads ${describeLessons(lessonRecording, 0)}`);

  // 停留时间里按下空格键并一直按住：提示出现之后，这个键的重复事件不开始下一局
  await page.keyboard.down('Space');
  await waitForAgainPrompt(page);
  await page.keyboard.down('Space');
  await page.waitForTimeout(300);
  assert.equal(await sceneIsActive(page, 'over'), true, 'a key held through the hold does not start the next round');
  await page.keyboard.up('Space');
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

  await page.keyboard.press('Space');
  await waitForScene(page, 'play');
  passed('a Space key held through the hold of the result screen starts nothing, and a new press of Space starts the next round');
  await page.close();

  // ---------- 桌面：没有用户手势的开始 ----------
  // gamepad 的按钮调用同一个 startRound()。这里在没有手势的页面里调用它，然后按下在游戏里没有动作的 K
  const quietContext = await browser.newContext({ viewport: { width: 1280, height: 720 } });
  const quietPage = await quietContext.newPage();
  watch(quietPage, 'start without a gesture');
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
    watch(duoPage, 'two players, keyboard');
    const { audio: duoAudio } = await watchAudio(duoPage.context(), duoPage);
    await duoPage.goto(`${baseUrl}?seed=7&lang=en`);
    await waitForScene(duoPage, 'title');
    await chooseModeByKey(duoPage, 'duo');
    assert.deepEqual((await readSeats(duoPage)).ready, [false, false], 'no player is ready before a press');

    // 玩家 1 按两次，标题画面不变；玩家 2 按下之后一局才开始
    for (let press = 1; press <= 2; press += 1) {
      await duoPage.keyboard.press('Space');
      await duoPage.waitForTimeout(300);
      assert.equal(await sceneIsActive(duoPage, 'title'), true, `press ${press} of player 1 alone starts no round for two`);
      assert.deepEqual(await readSeats(duoPage), { ready: [true, false], texts: ['Ready', 'Press Enter or tap here'] }, 'the side of player 1 shows that player as ready');
    }
    await duoPage.keyboard.press('Enter');
    await waitForScene(duoPage, 'play');
    passed('with two players, one press alone starts no round and shows that player as ready, and the round begins when the other player presses too');

    await startLessonRecording(duoPage);
    const duoStart = await readRound(duoPage);
    assert.equal(duoStart.state.mode, 'duo');
    assert.equal(duoStart.state.players.length, 2, 'the round has two players');
    assert.ok(duoStart.sprites[0].x < WORLD.width / 2 && duoStart.sprites[1].x > WORLD.width / 2, 'player 1 starts left, player 2 right');

    const apartFrames = await holdKeysAndRecord(duoPage, duoPage, ['KeyD', 'ArrowLeft'], 400);
    const apartCount = countFramesMovingApart(apartFrames, [{ x: 1, y: 0 }, { x: -1, y: 0 }]);
    const verticalFrames = await holdKeysAndRecord(duoPage, duoPage, ['KeyW', 'ArrowDown'], 400);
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

    await assertOwnDashKeys(duoPage, duoPage, 'two players');
    passed('with two players, Space dashes only player 1 and Enter only player 2');

    await assertRefusedDash(duoPage, 'Enter', 1, 'player 2');
    passed('with two players, a dash of player 2 during the cooldown shows the cooldown and the mark on player 2');

    // 两个 bot 同时用键盘玩：玩家 1 用 W A S D 走向最近的 shade，直到失去全部生命；
    // 玩家 2 用方向键与 Enter 玩，做法与一个玩家时的 bot 相同
    const duoHold = createKeyHolder(duoPage);
    const pressBothDashKeys = async () => {
      for (const key of DUO_DASH_KEYS) await duoPage.keyboard.press(key);
    };
    await startResultRecording(duoPage);
    await startOutRecording(duoPage);
    const checkDuoClock = followRoundClock('a round with two players');
    let outSeen = null;
    let outPresses = 0;
    while (!(await sceneIsActive(duoPage, 'over'))) {
      const round = await readRound(duoPage);
      checkDuoClock(round);
      if (round) {
        const [first, second] = round.state.players;
        // 记下第一次看到有玩家出局的那一刻；通常是玩家 1，机器很慢时也可能是玩家 2
        const outIndex = round.state.players.findIndex((player) => player.lives === 0);
        if (outIndex !== -1 && outSeen === null) {
          outSeen = { round, outIndex };
          const burst = await pressAndCountOscillators(duoPage, duoAudio, DUO_DASH_KEYS[outIndex]);
          assert.ok(burst.oscillators < burst.presses, `a dash press of a player who is out plays no sound (${burst.oscillators} oscillators for ${burst.presses} presses)`);
          outPresses += burst.presses;
        }
        const wanted = new Set();
        if (first.lives > 0) {
          const target = nearest(round.sprites[0], round.shades);
          if (target) for (const key of arrowKeysToward(round.sprites[0], target, false, WASD_KEYS)) wanted.add(key);
        }
        let dashNow = false;
        if (second.lives > 0) {
          const shade = nearest(round.sprites[1], round.shades);
          const shadeIsClose = shade !== undefined && shade.distance < 170;
          dashNow = shadeIsClose && second.dashCooldownSecondsLeft === 0;
          const goal = shadeIsClose ? shade : nearest(round.sprites[1], round.motes);
          for (const key of arrowKeysToward(round.sprites[1], goal, shadeIsClose && !dashNow)) wanted.add(key);
        }
        await duoHold(wanted);
        // 出局的玩家继续按自己的 dash 键
        if (outSeen !== null) {
          await duoPage.keyboard.press(DUO_DASH_KEYS[outSeen.outIndex]);
          outPresses += 1;
        }
        // 最后一秒里两个玩家不停地按 dash 键，结算画面出现之后继续按
        if (round.state.secondsLeft < 1) await pressBothDashKeys();
        else if (dashNow) await duoPage.keyboard.press('Enter');
      }
      await duoPage.waitForTimeout(50);
    }
    await pressBothDashKeys();
    await duoHold(new Set());
    const outFrames = await readOutRecording(duoPage);
    assert.ok(outSeen !== null, 'a player lost every life during the round');
    const outNumber = outSeen.outIndex + 1;
    const otherIndex = 1 - outSeen.outIndex;
    assert.ok(outSeen.round.state.players[otherIndex].lives > 0, `player ${otherIndex + 1} was still in when player ${outNumber} went out`);
    assert.equal(outSeen.round.sprites[outSeen.outIndex].visible, false, `player ${outNumber} left the field`);
    assert.equal(outSeen.round.sprites[outSeen.outIndex].bodyEnabled, false, `player ${outNumber} no longer touches anything`);
    assert.equal(outSeen.round.sprites[otherIndex].visible, true, `player ${otherIndex + 1} stayed on the field`);
    assert.ok(outSeen.round.state.secondsLeft > 0, `the round went on after player ${outNumber} was out`);
    const duoResult = await duoPage.evaluate(() => window.game.scene.getScene('over').result);
    const duoScores = duoResult.players.map((player) => player.score);
    assert.equal(duoResult.total, duoScores[0] + duoScores[1], 'the total is the sum of both scores');
    // 结算画面写出的胜负与两个分数一致：分数高的玩家获胜，分数相同时是平局
    const expectedLeader = duoScores[0] === duoScores[1] ? null : duoScores[0] > duoScores[1] ? 0 : 1;
    assert.equal(duoResult.leader, expectedLeader, 'the leader is the player with the higher score');
    const overTexts = await duoPage.evaluate(() =>
      window.game.scene.getScene('over').children.list.filter((object) => object.type === 'Text').map((object) => object.text),
    );
    const english = resources.en.translation;
    for (const [index, player] of duoResult.players.entries()) {
      assert.ok(overTexts.includes(fillText(english.resultPlayer, { number: index + 1, ...player })), `the result screen shows player ${index + 1}`);
    }
    assert.ok(overTexts.includes(fillText(english.resultTotal, { total: duoResult.total })), 'the result screen shows the total');
    const verdict = expectedLeader === null ? english.resultTie : fillText(english.resultLeader, { number: expectedLeader + 1 });
    assert.ok(overTexts.includes(verdict), `the result screen says "${verdict}"`);
    assert.ok(overTexts.includes(english.modeDuo), 'the result screen shows the mode');
    passed(
      `with two players, player ${outNumber} is out at ${Math.ceil(outSeen.round.state.secondsLeft)} s left while player ${otherIndex + 1} plays on; the result screen gives ${duoScores.join(' and ')}, the total ${duoResult.total} and "${verdict}" (${duoResult.reason})`,
    );

    const duoLessons = await readLessonRecording(duoPage);
    assertLessons(duoLessons, 'two players', 'en', 'keys');
    assert.ok(
      duoLessons.some(([firstPlayer, secondPlayer]) => (firstPlayer.collected === 0) !== (secondPlayer.collected === 0)),
      'one player gathers a mote before the other',
    );
    assert.ok(duoLessons.some((players) => players[outSeen.outIndex].lives === 0), 'the lessons were observed after a player went out');
    passed(
      `with two players, every change of a lesson follows that player's own action, on that player's side: player 1 reads ${describeLessons(duoLessons, 0)}; player 2 reads ${describeLessons(duoLessons, 1)}`,
    );

    assertOutSign(outFrames, 'two players');
    passed(
      `with two players, the side of the player who is out stays dim and without hearts for ${outFrames.length} frames, and ${outPresses} presses of that player's dash key change nothing`,
    );

    // 两个玩家继续不停地按 dash 键，直到下一局开始
    const pressUntilNextRound = async () => {
      while ((await readResultRecording(duoPage)).nextRoundAt === null) {
        await pressBothDashKeys();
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
    assert.ok(pressesInHold.length > 0, 'both players pressed their dash keys during the hold');
    assert.ok(pressesAfterPrompt.length > 0, 'the next round starts by a press that began after the hold');
    passed(
      `while both players keep pressing their dash keys, the result stays ${Math.round(nextRoundAt - shownAt)} ms: ${pressesInHold.length} presses during the hold start nothing, and a new press after the prompt starts the next round`,
    );
    await duoPage.close();

    // 两个玩家在同一时刻 dash：真实的按键，以及同一个 game step 里的两次 dash()（Phaser 在 game step 里发送 gamepad 的 down 事件）
    const togetherPage = await browser.newPage({ viewport: { width: 1280, height: 720 } });
    watch(togetherPage, 'two players dash together');
    await togetherPage.goto(`${baseUrl}?seed=7&lang=en`);
    await waitForScene(togetherPage, 'title');
    await chooseModeByKey(togetherPage, 'duo');

    // 玩家 2 先按下，换一次语言，他仍然是准备好的样子；玩家 1 按下之后一局开始
    await togetherPage.keyboard.press('Enter');
    await waitForGame(togetherPage, 'player 2 is ready', () => window.game.scene.getScene('title').seats[1].ready);
    await togetherPage.keyboard.press('KeyL');
    const japanese = resources.ja.translation;
    const expectedSeats = { ready: [false, true], texts: [fillText(japanese.seatPress, { key: japanese.keySpace }), japanese.seatReady] };
    await waitForGame(
      togetherPage,
      'the title screen shows in the next language',
      (text) => window.game.scene.isActive('title') && window.game.scene.getScene('title').seatButtons[1].text === text,
      japanese.seatReady,
    );
    assert.deepEqual(await readSeats(togetherPage), expectedSeats, 'a player who is ready stays ready when the language changes');
    await togetherPage.keyboard.press('Space');
    await waitForScene(togetherPage, 'play');
    passed('with two players, player 2 can press first, stays ready through a change of language, and the press of player 1 starts the round');

    await startLessonRecording(togetherPage);
    await assertOneLessonEnds(togetherPage, 'ja');
    const keyTimes = 8;
    await assertDashesTogether(togetherPage, keyTimes, 'Space and Enter together', () =>
      Promise.all([togetherPage.keyboard.press('Space'), togetherPage.keyboard.press('Enter')]),
    );
    const stepTimes = 3;
    await assertDashesTogether(togetherPage, stepTimes, 'two dashes in one game step', () =>
      togetherPage.evaluate(() => {
        const play = window.game.scene.getScene('play');
        window.game.events.once('step', () => {
          play.dash(0);
          play.dash(1);
        });
      }),
    );
    passed(
      `both players dash at the same moment ${keyTimes} times by Space and Enter and ${stepTimes} times inside one game step, and the round goes on each time`,
    );
    await togetherPage.close();
  }

  // ---------- 桌面：游戏嵌入别的页面的 frame，键盘与鼠标 ----------
  for (const [variant, frameAttributes] of Object.entries(FRAME_VARIANTS)) {
    const host = await browser.newPage({ viewport: { width: 1280, height: 720 } });
    watch(host, `${variant} frame`);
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

    const beforeKey = await readRound(frame);
    await host.keyboard.down(PLAYER_ONE_KEYS.right);
    await host.waitForTimeout(400);
    await waitForTravel(frame, `${variant} frame, holding ${PLAYER_ONE_KEYS.right}`, beforeKey.player.x);
    await host.keyboard.up(PLAYER_ONE_KEYS.right);
    const afterKey = await readRound(frame);
    const keyTravel = Math.round(afterKey.player.x - beforeKey.player.x);
    assert.ok(keyTravel > SMALLEST_TRAVEL, `${variant} frame: holding ${PLAYER_ONE_KEYS.right} moves player 1 right (moved ${keyTravel})`);
    await host.keyboard.press('Space');
    await waitForDashCount(frame, afterKey.state.players[0].dashes + 1);
    passed(
      `in a ${variant} frame the first click gives the game keyboard focus: ${PLAYER_ONE_KEYS.right} moves player 1 ${keyTravel} world px and Space dashes`,
    );

    // 鼠标：按住是转向，拖动不选中任何文字，快速点击是 dash。指针的位置选择在玩家 1 的区域里，朝区域中心的一侧
    await waitForDashReady(frame);
    const beforeSteer = await readRound(frame);
    const { x: steerX, side: steerSide } = pointerBeside(beforeSteer.player.x, 300);
    const steerPoint = toPagePoint(canvasBox, steerX, beforeSteer.player.y);
    await host.mouse.move(steerPoint.x, steerPoint.y);
    await host.mouse.down();
    await host.waitForTimeout(600);
    await waitForTravel(frame, `${variant} frame, a held mouse button`, beforeSteer.player.x, steerSide);
    const afterSteer = await readRound(frame);
    const steerTravel = Math.round((afterSteer.player.x - beforeSteer.player.x) * steerSide);
    assert.ok(steerTravel > SMALLEST_TRAVEL, `${variant} frame: a held mouse button steers the player toward the pointer (moved ${steerTravel})`);
    const dragEnd = toPagePoint(canvasBox, pointerBeside(steerX, 80).x, beforeSteer.player.y + 60);
    await host.mouse.move(dragEnd.x, dragEnd.y, { steps: 8 });
    assert.equal(await readSelectedText(frame), '', `${variant} frame: a drag selects no text in the game`);
    assert.equal(await readSelectedText(host), '', `${variant} frame: a drag selects no text in the host page`);
    await host.mouse.up();
    await host.waitForTimeout(100);
    const afterRelease = await readRound(frame);
    assert.equal(afterRelease.state.players[0].dashes, beforeSteer.state.players[0].dashes, `${variant} frame: a held mouse button does not dash`);

    const clickPoint = toPagePoint(canvasBox, pointerBeside(afterRelease.player.x, 200).x, afterRelease.player.y);
    await host.mouse.click(clickPoint.x, clickPoint.y);
    await waitForDashCount(frame, afterRelease.state.players[0].dashes + 1);
    passed(`in a ${variant} frame a held mouse button steers (${steerTravel} world px), a drag selects no text and a quick click dashes`);
    await host.close();
  }

  // ---------- 桌面：两个玩家，游戏嵌入别的页面的 frame（提供 duo 时） ----------
  for (const [variant, frameAttributes] of DUO_OFFERED ? Object.entries(FRAME_VARIANTS) : []) {
    const host = await browser.newPage({ viewport: { width: 1280, height: 720 } });
    watch(host, `${variant} frame, two players`);
    await host.setContent(hostPage(frameAttributes));
    const frame = host.frame({ name: 'game' });
    await waitForScene(frame, 'title');
    assert.equal(await frame.evaluate(() => document.hasFocus()), false, `${variant} frame: no focus before the player acts`);

    // 有选择时，第一次点击落在 "2 players" 按钮上：它选择两个玩家，同时让 frame 得到键盘焦点，然后两个玩家用按键开始。
    // 只提供 duo 时，第一次点击落在玩家 1 那一侧，然后玩家 2 用按键开始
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

    const frames = await holdKeysAndRecord(host, frame, ['KeyD', 'ArrowLeft'], 400);
    const together = countFramesMovingApart(frames, [{ x: 1, y: 0 }, { x: -1, y: 0 }]);
    const travel = frames.at(-1).map((point, index) => Math.round(Math.abs(point.x - frames[0][index].x)));
    assert.ok(
      movedTogetherMostly(together, frames),
      `${variant} frame: D and ArrowLeft move both players in the same frames (${together} of ${frames.length})`,
    );
    await assertOwnDashKeys(host, frame, `${variant} frame`);
    passed(
      `in a ${variant} frame with two players the first click gives keyboard focus: D moves player 1 ${travel[0]} and ArrowLeft player 2 ${travel[1]} world px, together in ${together} frames, and Space and Enter dash each player`,
    );
    await host.close();
  }

  // ---------- 触屏：游戏嵌入别的页面的 frame ----------
  const tablet = await browser.newContext({ viewport: { width: 1024, height: 768 }, hasTouch: true, isMobile: true });
  for (const [variant, frameAttributes] of Object.entries(FRAME_VARIANTS)) {
    const host = await tablet.newPage();
    watch(host, `${variant} frame, touch`);
    await host.setContent(hostPage(frameAttributes));
    const frame = host.frame({ name: 'game' });
    await waitForScene(frame, 'title');
    const touch = await createTouch(tablet, host, frame);
    for (const { x, y } of startPoints()) await touch.tap(x, y);
    await waitForScene(frame, 'play');

    // 键盘焦点在这里只测量并报告：README 的 Still open 记录了触摸 tap 之后 frame 的键盘焦点状态
    const hasFocusAfterTap = await frame.evaluate(() => document.hasFocus());
    const beforeKey = await readRound(frame);
    await host.keyboard.down(PLAYER_ONE_KEYS.right);
    await host.waitForTimeout(400);
    await host.keyboard.up(PLAYER_ONE_KEYS.right);
    const afterKey = await readRound(frame);
    const keyTravel = Math.round(afterKey.player.x - beforeKey.player.x);

    const finger = pointerBeside(afterKey.player.x, 300);
    await touch.fingers('touchStart', [{ x: finger.x, y: afterKey.player.y, id: 1 }]);
    await host.waitForTimeout(600);
    await waitForTravel(frame, `${variant} frame, a held finger`, afterKey.player.x, finger.side);
    const afterFinger = await readRound(frame);
    await touch.fingers('touchEnd', []);
    const fingerTravel = Math.round((afterFinger.player.x - afterKey.player.x) * finger.side);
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
    watch(tiePage, 'two players, tie');
    await tiePage.goto(`${baseUrl}?seed=7&lang=en`);
    await waitForScene(tiePage, 'title');
    await chooseModeByKey(tiePage, 'duo');
    await pressStartKeys(tiePage, 'duo');
    await waitForScene(tiePage, 'play');
    const seen = await watchUntilResult(tiePage);
    const outcome = await tiePage.evaluate(() => {
      const scene = window.game.scene.getScene('over');
      return { result: scene.result, texts: scene.children.list.filter((object) => object.type === 'Text').map((object) => object.text) };
    });
    await tiePage.close();
    return { ...outcome, seen };
  };

  // ---------- 桌面：玩家要求减少动态效果 ----------
  const calmContext = await browser.newContext({ viewport: { width: 1280, height: 720 }, reducedMotion: 'reduce' });
  const calmPage = await calmContext.newPage();
  watch(calmPage, 'reduced motion');
  await calmPage.goto(`${baseUrl}?seed=7&lang=en`);
  await waitForScene(calmPage, 'title');
  await assertSceneStandsStill(calmPage, 'title', 'reduced motion, title screen');

  await pressStartKeys(calmPage);
  await waitForScene(calmPage, 'play');
  await startEffectRecording(calmPage, 'dashes', 450);
  await calmPage.keyboard.press('Space');
  const dashFrames = await finishEffectRecording(calmPage);
  assertStillEffects(dashFrames, 'reduced motion, dash', ['still burst']);
  assert.ok(
    dashFrames.some((frame) => frame.playerTexture === 'player-dash'),
    'reduced motion: the player shows the dash texture while dashing',
  );

  const calmRefusalFrames = await assertRefusedDash(calmPage, 'Space', 0, 'reduced motion, player 1');
  assert.ok(
    calmRefusalFrames.every((frame) => frame.markScale === 1 && frame.tweens === 0),
    'reduced motion: the mark of a refused dash keeps its size and runs no tween',
  );
  passed(`with reduced motion a refused dash shows a still mark on the player (${calmRefusalFrames.length} frames observed)`);

  // 在一个 mote 上按住鼠标：游戏每一帧都让玩家朝指针移动，玩家沿直线经过这个 mote 并拾取它，
  // 转向由游戏自己逐帧完成，与测试读取状态的快慢无关。两个玩家时，mote 所在的半边决定由哪个玩家去拾取。
  // 记录拾取那一刻之后的画面，记录结束之后才松开鼠标
  const pickupRound = await readRound(calmPage);
  // 右上角的暂停与静音控件会接住按在它们上面的指针，那里的 mote 不选
  const underCornerControls = (mote) => mote.x >= CORNER_CONTROLS_LEFT_X && mote.y <= CORNER_CONTROLS_BOTTOM_Y;
  let pickupMote = null;
  let pickupOwner = 0;
  let pickupDistance = Infinity;
  for (const mote of pickupRound.motes.filter((candidate) => !underCornerControls(candidate))) {
    const owner = DEFAULT_IS_SOLO || mote.x < WORLD.width / 2 ? 0 : 1;
    const sprite = pickupRound.sprites[owner];
    const distance = Math.hypot(mote.x - sprite.x, mote.y - sprite.y);
    if (distance < pickupDistance) {
      pickupMote = mote;
      pickupOwner = owner;
      pickupDistance = distance;
    }
  }
  const calmCanvas = await calmPage.locator('canvas').boundingBox();
  const motePoint = toPagePoint(calmCanvas, pickupMote.x, pickupMote.y);
  await startEffectRecording(calmPage, 'collected', 450, pickupOwner);
  await calmPage.mouse.move(motePoint.x, motePoint.y);
  await calmPage.mouse.down();
  const pickupFrames = await finishEffectRecording(calmPage);
  await calmPage.mouse.up();
  assertStillEffects(pickupFrames, 'reduced motion, pickup', ['still burst', 'score text']);
  passed(
    `with reduced motion the title screen stands still, and a dash and a pickup show a still burst and still score text with no particle and no tween (${dashFrames.length + pickupFrames.length} frames observed)`,
  );

  // 两个玩家，减少动态效果：玩家 2 的 dash 换成 'player-two-dash' texture，大小不变，没有粒子。
  // 之后两个玩家都不动，等到这一局结束。返回 dash 与玩家出局之后的逐帧记录
  const playCalmDuoRound = async () => {
    const calmDuoPage = await calmContext.newPage();
    watch(calmDuoPage, 'reduced motion, two players');
    await calmDuoPage.goto(`${baseUrl}?seed=7&lang=en`);
    await waitForScene(calmDuoPage, 'title');
    await chooseModeByKey(calmDuoPage, 'duo');
    await calmDuoPage.keyboard.press('Space');
    await waitForGame(calmDuoPage, 'player 1 is ready', () => window.game.scene.getScene('title').seats[0].ready);
    await assertSceneStandsStill(calmDuoPage, 'title', 'reduced motion, title screen with one player ready');
    await calmDuoPage.keyboard.press('Enter');
    await waitForScene(calmDuoPage, 'play');
    await startOutRecording(calmDuoPage);
    const secondLook = await readRound(calmDuoPage);
    assert.equal(secondLook.sprites[1].texture, 'player-two', 'player 2 has its own texture');
    assert.notEqual(secondLook.sprites[1].texture, secondLook.sprites[0].texture, 'the two players look different');
    await startEffectRecording(calmDuoPage, 'dashes', 450, 1);
    await calmDuoPage.keyboard.press('Enter');
    const secondDashFrames = await finishEffectRecording(calmDuoPage);
    await waitForRoundEnd(calmDuoPage, 'reduced motion, two players');
    const calmOutFrames = await readOutRecording(calmDuoPage);
    await calmDuoPage.close();
    return { secondDashFrames, calmOutFrames };
  };

  // 不再操作，shade 会抓住 player：失去生命时画面不摇晃、不闪光，结算画面同样静止。
  // 提供 duo 时，两个玩家的一局在另一个页面里同时进行
  await startResultRecording(calmPage);
  const [calmRound, calmDuo] = await Promise.all([watchUntilResult(calmPage), DUO_OFFERED ? playCalmDuoRound() : null]);
  assert.ok(calmRound.livesLost > 0, 'reduced motion: the player loses a life while the round is watched');
  assert.ok(calmRound.lostLifeTextFrames > 0, 'reduced motion: a lost life shows "-1"');
  assert.ok(calmRound.stillBurstFrames > 0, 'reduced motion: a lost life shows a still burst');
  for (const effect of ['shakeFrames', 'flashFrames', 'particleFrames', 'tweenFrames']) {
    assert.equal(calmRound[effect], 0, `reduced motion: ${effect} over ${calmRound.frames} frames`);
  }
  await waitForAgainPrompt(calmPage);
  const calmHoldFrameCount = assertResultHold(await readResultRecording(calmPage), 'reduced motion', true);
  await assertSceneStandsStill(calmPage, 'over', 'reduced motion, result screen with the prompt');
  passed(`with reduced motion the three dots of the result screen stand still until the prompt takes their place (${calmHoldFrameCount} frames observed)`);
  passed(
    `with reduced motion losing ${calmRound.livesLost} lives shows "-1" and a still burst, with no camera shake, flash, particle or tween (${calmRound.frames} frames observed), and the result screen stands still`,
  );

  if (DUO_OFFERED) {
    const { secondDashFrames, calmOutFrames } = calmDuo;
    assertStillEffects(secondDashFrames, 'reduced motion, player 2 dash', ['still burst']);
    assert.ok(
      secondDashFrames.some((frame) => frame.playerTexture === 'player-two-dash'),
      'reduced motion: player 2 shows its dash texture while dashing',
    );
    passed(`with reduced motion player 2's dash shows the player-two-dash texture at the usual size, a still burst and no particle (${secondDashFrames.length} frames)`);
    assertOutSign(calmOutFrames, 'reduced motion, two players');
    passed(`with reduced motion the side of a player who is out stays dim and without hearts, and stands still (${calmOutFrames.length} frames observed)`);
  }
  await calmContext.close();

  // ---------- 手机横屏与 1280×800：每个画面的版面，三种语言与每个提供的 mode 各用一个页面，同时进行 ----------
  const phone = await browser.newContext({ viewport: { width: 844, height: 390 }, hasTouch: true, isMobile: true });
  const desktopTouch = await browser.newContext({ viewport: { width: 1280, height: 800 }, hasTouch: true });
  const layoutRuns = [
    ...LOCALES.flatMap((locale) => OFFERED_MODES.map((mode) => [phone, '844x390', locale, mode])),
    ...OFFERED_MODES.map((mode) => [desktopTouch, '1280x800', 'en', mode]),
  ];
  // 平局的一局只在提供 duo 时进行
  const [tie, ...sizeSummaries] = await Promise.all([
    DUO_OFFERED ? playTieRound() : null,
    ...layoutRuns.map((run) => checkLayout(...run)),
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
    assert.ok(tie.seen.lostLifeTextFrames > 0, 'a lost life shows "-1"');
    assert.ok(tie.seen.particleFrames > 0, 'a lost life sends out particles');
    passed(`by default a lost life shows "-1" and particles (${tie.seen.frames} frames observed)`);
  }

  // ---------- 手机横屏：触摸 ----------
  const touchPage = await phone.newPage();
  watch(touchPage, 'touch');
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

  await waitForMuteTexture(touchPage, 'play', 'sound-off');
  const beforeMuteTap = await readRound(touchPage);
  const playMute = await readControlCenter(touchPage, 'play', 'muteControl');
  await tap(playMute.x, playMute.y);
  await waitForMuteTexture(touchPage, 'play', 'sound-on');
  const afterMuteTap = await readRound(touchPage);
  assert.equal(afterMuteTap.state.players[0].dashes, beforeMuteTap.state.players[0].dashes, 'a tap on the mute control does not dash');
  passed('a tap on the mute control turns the sound off on the title screen and back on during play');

  const beforeSteer = await readRound(touchPage);
  const steerPlace = pointerBeside(beforeSteer.player.x, 400);
  const steerFinger = { x: steerPlace.x, y: beforeSteer.player.y, id: 1 };
  await fingers('touchStart', [steerFinger]);
  await touchPage.waitForTimeout(600);
  await waitForTravel(touchPage, 'a held finger', beforeSteer.player.x, steerPlace.side);
  const afterSteer = await readRound(touchPage);
  assert.ok((afterSteer.player.x - beforeSteer.player.x) * steerPlace.side > SMALLEST_TRAVEL, 'a held finger steers player 1 toward it');
  assert.equal(afterSteer.state.players[0].dashes, beforeSteer.state.players[0].dashes, 'a held finger does not dash');
  passed('a held finger steers without dashing');

  await fingers('touchStart', [steerFinger, { x: 200, y: 500, id: 2 }]);
  await waitForDashCount(touchPage, afterSteer.state.players[0].dashes + 1);
  await fingers('touchEnd', []);
  passed('a second finger dashes while the first one steers');

  await waitForDashReady(touchPage);
  const beforeTap = await readRound(touchPage);
  assert.equal(beforeTap.state.players[0].dashes, afterSteer.state.players[0].dashes + 1, 'a second finger dashes once');
  // tap 的位置在玩家 1 的区域里，朝区域中心的一侧
  await tap(pointerBeside(beforeTap.player.x, 200).x, beforeTap.player.y);
  await waitForDashCount(touchPage, beforeTap.state.players[0].dashes + 1);
  passed('a quick tap dashes');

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

  // 不再操作，等这一局结束
  await waitForRoundEnd(touchPage, 'touch');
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
    watch(duoTouchPage, 'two players, touch');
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
    assert.equal((await readRound(duoTouchPage)).state.players.length, 2, 'the round started by tap has two players');
    passed(
      `${MODE_CHOICE_OFFERED ? 'a tap on a mode button chooses that mode without starting, ' : ''}a tap on one half alone starts no round for two, and a tap on each half starts it`,
    );

    // 两根手指同时按下：左半边的一根在玩家 1 的左边，右半边的一根在玩家 2 的右边
    const beforeTwoFingers = await readRound(duoTouchPage);
    const leftFinger = { x: 80, y: beforeTwoFingers.sprites[0].y, id: 1 };
    const rightFinger = { x: WORLD.width - 80, y: beforeTwoFingers.sprites[1].y, id: 2 };
    await duoTouch.fingers('touchStart', [leftFinger, rightFinger]);
    await duoTouchPage.waitForTimeout(600);
    await waitForTravel(duoTouchPage, 'a finger held in the left half', beforeTwoFingers.sprites[0].x, -1, 0);
    await waitForTravel(duoTouchPage, 'a finger held in the right half', beforeTwoFingers.sprites[1].x, 1, 1);
    const afterTwoFingers = await readRound(duoTouchPage);
    const leftTravel = Math.round(beforeTwoFingers.sprites[0].x - afterTwoFingers.sprites[0].x);
    const rightTravel = Math.round(afterTwoFingers.sprites[1].x - beforeTwoFingers.sprites[1].x);
    assert.ok(leftTravel > SMALLEST_TRAVEL, `a finger held in the left half steers player 1 toward it (moved ${leftTravel})`);
    assert.ok(rightTravel > SMALLEST_TRAVEL, `a finger held in the right half steers player 2 toward it (moved ${rightTravel})`);
    assert.deepEqual(
      afterTwoFingers.state.players.map((player) => player.dashes),
      [0, 0],
      'held fingers do not dash',
    );
    passed(`two fingers held at once steer both players: player 1 ${leftTravel} world px left, player 2 ${rightTravel} world px right`);

    // 两根手指还按着，右半边再按下一根手指：只有玩家 2 dash
    await duoTouch.fingers('touchStart', [leftFinger, rightFinger, { x: WORLD.width * 0.75, y: WORLD.height * 0.8, id: 3 }]);
    await waitForDashCount(duoTouchPage, 1, 1);
    await duoTouch.fingers('touchEnd', []);
    const afterThirdFinger = await readRound(duoTouchPage);
    assert.equal(afterThirdFinger.state.players[0].dashes, 0, 'a second finger in the right half does not dash player 1');

    // 左半边一次快速 tap：只有玩家 1 dash
    await duoTouch.tap(WORLD.width * 0.25, WORLD.height * 0.8);
    await waitForDashCount(duoTouchPage, 1, 0);
    const afterLeftTap = await readRound(duoTouchPage);
    assert.equal(afterLeftTap.state.players[1].dashes, 1, 'a tap in the left half does not dash player 2');
    passed('a second finger in the right half dashes only player 2, and a quick tap in the left half only player 1');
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
    watch(turnPage, `turn hint ${locale}`);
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
    const secondsWhenTurned = await turnPage.evaluate(() => window.game.scene.getScene('play').state.secondsLeft);
    await turnPage.waitForTimeout(400);
    const secondsLater = await turnPage.evaluate(() => window.game.scene.getScene('play').state.secondsLeft);
    assert.equal(secondsLater, secondsWhenTurned, `${locale}: the round clock stands still while the device is upright`);

    await turnPage.setViewportSize({ width: 844, height: 390 });
    await waitForScene(turnPage, 'play');
    assert.equal(await sceneIsActive(turnPage, 'pause'), false, `${locale}: the pause screen is gone after the turn`);
    assert.equal((await readTurnHint(turnPage)).visible, false, `${locale}: the turn hint is gone at 844x390`);
    await waitForGame(
      turnPage,
      `${locale}: the round continues after the turn`,
      (seconds) => window.game.scene.getScene('play').state.secondsLeft < seconds,
      secondsLater,
    );
    turnSummaries.push(`${locale} ${portraitHint.fontCssPixels} CSS px`);
    await turnPage.close();
  }
  passed(
    `on a touch phone held upright (390x844) the turn hint shows as page text (${turnSummaries.join(', ')}) and the round pauses; at 844x390 the hint is gone and the round continues`,
  );

  console.log('\nbrowser checks passed: no page errors, console errors or failed requests along the way');
} finally {
  await browser.close();
  await server.close();
}
