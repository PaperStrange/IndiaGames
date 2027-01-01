// 打开 build 出来的游戏，观察它的声音与错误，并让它的时间由检查推进。
import assert from 'node:assert/strict';
import { STEPS_PER_SECOND } from '../src/steps.js';
import { installGameReader } from './game.mjs';

// 页面没有载入的时候，等待在这么多毫秒之后结束
const LOAD_MILLISECONDS = 120000;

// 在 page.goto 之前调用：页面里出现任何错误，检查的进程就在出错的那一刻终止；检查能够用 game.mjs 的函数读取游戏
export async function watch(page, name) {
  await installGameReader(page);
  page.setDefaultNavigationTimeout(LOAD_MILLISECONDS);
  const stop = (problem) => {
    throw new Error(`${name}: ${problem}`);
  };
  page.on('pageerror', (error) => stop(`page error: ${error.stack}`));
  page.on('console', (message) => message.type() === 'error' && stop(`console error: ${message.text()}`));
  page.on('requestfailed', (request) => stop(`request failed: ${request.url()}`));
  page.on('response', (response) => response.status() >= 400 && stop(`${response.status()}: ${response.url()}`));
}

// 通过 CDP 观察 page 的 AudioContext，在 page.goto 之前调用。
// audio.state 是浏览器报告的状态，audio.nodeCount 是到现在为止创建的 AudioNode 数量，
// audio.oscillatorCount 是其中的 OscillatorNode 数量：src/sounds.js 里每一个有音高的音至少创建一个，噪声不创建。
// evaluate 执行 expression 时没有用户手势；Playwright 自己的 evaluate 与 waitForFunction 会被浏览器算作手势。
// pressAndCountOscillators 在 takeOverTime 接管时间之后使用：它按一次 key，让游戏前进一步，返回游戏因此创建的 OscillatorNode 数量
export async function watchAudio(context, page) {
  const devtools = await context.newCDPSession(page);
  const audio = { state: null, nodeCount: 0, oscillatorCount: 0 };
  // 玩家听见的是 realtime 的 AudioContext；Tone.js 另外用 offline 的计算声音，它的状态与播放无关
  const keepState = ({ context: { contextType, contextState } }) => {
    if (contextType === 'realtime') audio.state = contextState;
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
  // 页面调用 markOscillators，它的事件与 WebAudio 的事件按发生的次序到达，所以每一次记下的数量就是那一刻的数量。
  // 游戏在按键的事件里或者在下一步里发出声音，这两段各在一个 task 里执行完，前后各记一次；
  // 音乐在别的 task 里创建的 OscillatorNode 不会算进来。
  // 事件里的第一个 listener 在 capture 阶段执行，第二个最晚加入，所以游戏的 listener 在两者之间。
  // binding 只属于已经打开的页面，所以每一次计数之前添加它，重复添加没有影响
  let oscillatorMarks = [];
  devtools.on('Runtime.bindingCalled', () => oscillatorMarks.push(audio.oscillatorCount));
  const pressAndCountOscillators = async (key) => {
    await devtools.send('Runtime.addBinding', { name: 'markOscillators' });
    oscillatorMarks = [];
    await evaluate("for (const capture of [true, false]) addEventListener('keydown', () => markOscillators(''), { capture, once: true })");
    await page.keyboard.press(key);
    await evaluate("markOscillators(''); window.stepGame(); markOscillators('')");
    assert.equal(oscillatorMarks.length, 4, `${key}: the page marks the start and the end of the key event and of the step`);
    const [keyStart, keyEnd, stepStart, stepEnd] = oscillatorMarks;
    return keyEnd - keyStart + (stepEnd - stepStart);
  };
  return { audio, evaluate, pressAndCountOscillators };
}

// 浏览器的 accessibility tree，屏幕阅读器读的就是它。返回 { pictures, texts }：
// pictures 是每一张图片的名称，texts 是页面上的每一段文字，连续的空白算作一个空格
export async function readAccessibilityTree(page) {
  const devtools = await page.context().newCDPSession(page);
  const { nodes } = await devtools.send('Accessibility.getFullAXTree');
  await devtools.detach();
  const namesOf = (roleName) =>
    nodes.filter(({ ignored, role }) => !ignored && role.value === roleName).map(({ name }) => name.value.replace(/\s+/g, ' ').trim());
  return { pictures: namesOf('image'), texts: namesOf('StaticText') };
}

// 画面上内容是 words 的那一段文字的位置，画面上没有它时返回 null。isInside 表示它整个在画面里；covers 是与它重叠的其他文字；
// hides 是场地上画在它下面的图形的 texture，图形走到它的位置时会被它遮住。
// Phaser 按 depth 画出对象，depth 相同时按它们在 children.list 里的次序
export const readTextPlace = (page, sceneKey, words) =>
  page.evaluate(
    ([key, content]) => {
      const { list } = window.game.scene.getScene(key).children;
      const texts = list.filter((object) => object.type === 'Text' && object.visible && object.text !== '');
      const found = texts.find((text) => text.text === content);
      if (found === undefined) return null;
      const { left, right, top, bottom } = found.getBounds();
      const others = texts.filter((text) => text !== found).map((text) => ({ words: text.text, bounds: text.getBounds() }));
      const { players, marks, others: things } = key === 'play' ? window.listFigures() : { players: [], marks: [], others: [] };
      const figures = [...players, ...marks.map(({ object }) => object), ...things].filter((object) => object !== null);
      const isDrawnBelow = (object) => object.depth < found.depth || (object.depth === found.depth && list.indexOf(object) < list.indexOf(found));
      return {
        isInside: left >= 0 && top >= 0 && right <= window.game.scale.width && bottom <= window.game.scale.height,
        covers: others.filter(({ bounds }) => bounds.left < right && bounds.right > left && bounds.top < bottom && bounds.bottom > top).map((other) => other.words),
        hides: figures.filter(isDrawnBelow).map((object) => object.texture.key),
      };
    },
    [sceneKey, words],
  );

// 停下游戏自己的循环。从这时起，游戏只在 step、stepUntil 与 waitForScene 里前进，每一步是 1/60 秒的游戏时间，
// 所以结果与机器的快慢无关。按键照样是真实的事件，两次推进之间按下的键在同一步里起作用。
// 每 stepsPerDrawing 步画出一步，其余的步只计算。resume 让游戏自己的循环从当前的状态继续
export async function takeOverTime(page, stepsPerDrawing = STEPS_PER_SECOND) {
  await page.evaluate(
    ([stepsPerSecond, drawingInterval]) => {
      const { game } = window;
      const stepMilliseconds = 1000 / stepsPerSecond;
      const firstStepAt = game.loop.time;
      let stepCount = 0;
      game.loop.sleep();
      window.stepGame = () => {
        const time = firstStepAt + stepCount * stepMilliseconds;
        if (stepCount % drawingInterval === 0) game.step(time, stepMilliseconds);
        else game.headlessStep(time, stepMilliseconds);
        stepCount += 1;
      };
    },
    [STEPS_PER_SECOND, stepsPerDrawing],
  );

  const step = (count = 1) =>
    page.evaluate((steps) => {
      for (let index = 0; index < steps; index += 1) window.stepGame();
    }, count);

  // 一步一步前进，直到页面里的 condition(argument) 成立；超过 seconds 秒的游戏时间时终止。
  // condition 在页面里执行，以源码的形式传过去。每一次 evaluate 最多前进一秒
  const stepUntil = async (label, seconds, condition, argument) => {
    const holds = () =>
      page.evaluate(
        ([source, conditionArgument, steps]) => {
          const isReached = new Function(`return (${source})`)();
          for (let index = 0; index < steps; index += 1) {
            if (isReached(conditionArgument)) return true;
            window.stepGame();
          }
          return isReached(conditionArgument);
        },
        [condition.toString(), argument, STEPS_PER_SECOND],
      );
    for (let second = 0; second < seconds; second += 1) if (await holds()) return;
    throw new Error(`${label} within ${seconds} seconds of the game`);
  };

  const waitForScene = (key) => stepUntil(`the ${key} scene shows`, 1, (sceneKey) => window.game.scene.isActive(sceneKey), key);
  const resume = () => page.evaluate(() => window.game.loop.wake(true));

  return { step, stepUntil, waitForScene, resume };
}

// 在 takeOverTime 之后调用：Date.now 跟着游戏的步前进。Phaser 的 tween 按 Date.now 计算自己走了多久，
// 所以文字与图形的移动和游戏的时间一致。每一步之后执行一次页面里的 window.afterStep
export const followSteppedTime = (page) =>
  page.evaluate((stepsPerSecond) => {
    let now = Date.now();
    Date.now = () => now;
    const { stepGame } = window;
    window.stepGame = () => {
      now += 1000 / stepsPerSecond;
      stepGame();
      window.afterStep();
    };
  }, STEPS_PER_SECOND);

// 停下游戏自己的循环，然后像一块每秒画 framesPerSecond 帧的屏幕那样推进游戏：每一帧调用一次 Phaser 的循环在每一帧调用的函数。
// 返回的 step(count) 经过 count 步的时间，也就是 count / 60 秒，它必须是整数的帧。
// 画一帧的时间随 look 增加，所以每一秒的游戏时间里只画出一步，其余的步只计算。
// 画与不画得到同样的一局，这由 browser.mjs 的最后几局证明
export async function takeOverFrames(page, framesPerSecond) {
  await page.evaluate((frameMilliseconds) => {
    const { game } = window;
    const { loop } = game;
    const drawStep = game.step.bind(game);
    let nextDrawingAt = -Infinity;
    game.step = (stepAt, stepMilliseconds) => {
      if (stepAt < nextDrawingAt) {
        game.headlessStep(stepAt, stepMilliseconds);
        return;
      }
      nextDrawingAt = stepAt + 1000;
      drawStep(stepAt, stepMilliseconds);
    };
    let frameAt = loop.time;
    loop.sleep();
    window.passFrames = (count) => {
      for (let index = 0; index < count; index += 1) {
        frameAt += frameMilliseconds;
        loop.callback(frameAt, frameMilliseconds);
      }
    };
  }, 1000 / framesPerSecond);
  return async (count) => {
    const frameCount = (count * framesPerSecond) / STEPS_PER_SECOND;
    assert.ok(Number.isInteger(frameCount), `${count} steps are a whole number of frames at ${framesPerSecond} frames a second`);
    await page.evaluate((frames) => window.passFrames(frames), frameCount);
  };
}

// 在 watch 之后调用：打开 url，等到标题画面出现
export async function openTitle(page, url) {
  await page.goto(url);
  await page.waitForFunction(() => window.game?.scene.isActive('title'), null, { timeout: LOAD_MILLISECONDS });
}

// 在 watch 之后调用：打开 url，等到标题画面出现，然后停下游戏自己的循环，返回值见 takeOverTime
export async function openStepped(page, url, stepsPerDrawing) {
  await openTitle(page, url);
  return takeOverTime(page, stepsPerDrawing);
}
