// 打开 build 出来的游戏，观察它的声音与错误，并让它的时间由检查推进。
import assert from 'node:assert/strict';
import { installGameReader } from './game.mjs';

// 页面没有载入的时候，等待在这么多毫秒之后结束
const LOAD_MILLISECONDS = 120000;
const STEPS_PER_SECOND = 60;

// 在 page.goto 之前调用：页面里出现任何错误，检查的进程就在出错的那一刻终止；检查能够用 game.mjs 的函数读取游戏
export async function watch(page, name) {
  await installGameReader(page);
  page.setDefaultNavigationTimeout(LOAD_MILLISECONDS);
  const stop = (problem) => {
    throw new Error(`${name}: ${problem}`);
  };
  // 浏览器自己抛出的一些错误没有 stack，例如 DOMException，所以名称与内容另外写出
  page.on('pageerror', ({ name: kind, message, stack }) => stop(`page error: ${kind}: ${message}\n${stack}`));
  page.on('console', (message) => message.type() === 'error' && stop(`console error: ${message.text()}`));
  page.on('requestfailed', (request) => stop(`request failed: ${request.url()}`));
  page.on('response', (response) => response.status() >= 400 && stop(`${response.status()}: ${response.url()}`));
}

// 通过 CDP 观察 page 的 AudioContext，在 page.goto 之前调用。
// audio.state 是浏览器报告的状态，audio.nodeCount 是到现在为止创建的 AudioNode 数量，
// audio.oscillatorCount 是其中的 OscillatorNode 数量：src/sounds.js 里每一个有音高的音至少创建一个，噪声不创建。
// evaluate 执行 expression 时没有用户手势；Playwright 自己的 evaluate 与 waitForFunction 会被浏览器算作手势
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
  return { audio, evaluate };
}

// 停下游戏自己的循环。从这时起，游戏只在 step、stepUntil 与 waitForScene 里前进，每一步是 1/stepsPerSecond 秒的游戏时间，
// 所以结果与机器的快慢无关。按键照样是真实的事件，两次推进之间按下的键在同一步里起作用。
// 每 stepsPerDrawing 步画出一步，其余的步只计算。resume 让游戏自己的循环从当前的状态继续
export async function takeOverTime(page, stepsPerDrawing = STEPS_PER_SECOND, stepsPerSecond = STEPS_PER_SECOND) {
  await page.evaluate(
    ([rate, drawingInterval]) => {
      const { game } = window;
      const stepMilliseconds = 1000 / rate;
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
    [stepsPerSecond, stepsPerDrawing],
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
        [condition.toString(), argument, stepsPerSecond],
      );
    for (let second = 0; second < seconds; second += 1) if (await holds()) return;
    throw new Error(`${label} within ${seconds} seconds of the game`);
  };

  const waitForScene = (key) => stepUntil(`the ${key} scene shows`, 1, (sceneKey) => window.game.scene.isActive(sceneKey), key);
  const resume = () => page.evaluate(() => window.game.loop.wake(true));

  return { step, stepUntil, waitForScene, resume };
}

// 在 watch 之后调用：打开 url，等到标题画面出现，然后停下游戏自己的循环，返回值见 takeOverTime
export async function openStepped(page, url, stepsPerDrawing, stepsPerSecond) {
  await page.goto(url);
  await page.waitForFunction(() => window.game?.scene.isActive('title'), null, { timeout: LOAD_MILLISECONDS });
  return takeOverTime(page, stepsPerDrawing, stepsPerSecond);
}
