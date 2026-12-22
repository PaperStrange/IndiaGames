// 打开 build 出来的游戏，观察它的声音与错误，并让它的时间由检查推进。
import assert from 'node:assert/strict';

// 页面没有载入的时候，等待在这么多毫秒之后结束
const LOAD_MILLISECONDS = 120000;
const STEP_MILLISECONDS = 1000 / 60;
const STEPS_PER_DRAWING = 60;
// 推进的时间从这个时刻开始计算，晚于标题画面用实际时间运行的那一段
const FIRST_STEP_AT_MILLISECONDS = 600000;

// 页面里出现任何错误，检查的进程就在出错的那一刻终止。在 page.goto 之前调用
export function stopOnPageProblems(page, name) {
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
// audio.oscillatorCount 是其中的 OscillatorNode 数量：bass 与 blip 的每一个音创建一个，dash 的噪声不创建。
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

// 打开 url，等到标题画面出现，然后停下游戏自己的循环。从这时起，游戏只在 step 与 stepUntil 里前进，每一步 1/60 秒，
// 所以结果与机器的快慢无关。按键照样是真实的事件，两次推进之间按下的键在同一步里起作用。
export async function openStepped(page, url) {
  page.setDefaultNavigationTimeout(LOAD_MILLISECONDS);
  await page.goto(url);
  await page.waitForFunction(() => window.game?.scene.isActive('title'), null, { timeout: LOAD_MILLISECONDS });
  await page.evaluate(() => window.game.loop.stop());

  let stepCount = 0;
  // 游戏时间每过一秒画出一步，其余的步只计算
  const step = async (count = 1) => {
    await page.evaluate(
      ([firstStep, steps, firstStepAt, stepMilliseconds, stepsPerDrawing]) => {
        for (let index = firstStep; index < firstStep + steps; index += 1) {
          const time = firstStepAt + index * stepMilliseconds;
          if (index % stepsPerDrawing === 0) window.game.step(time, stepMilliseconds);
          else window.game.headlessStep(time, stepMilliseconds);
        }
      },
      [stepCount, count, FIRST_STEP_AT_MILLISECONDS, STEP_MILLISECONDS, STEPS_PER_DRAWING],
    );
    stepCount += count;
  };

  // 一步一步前进，直到页面里的 condition(argument) 成立；超过 seconds 秒的游戏时间时终止
  const stepUntil = async (label, seconds, condition, argument) => {
    const lastStep = stepCount + Math.ceil((seconds * 1000) / STEP_MILLISECONDS);
    while (!(await page.evaluate(condition, argument))) {
      if (stepCount >= lastStep) throw new Error(`${label} within ${seconds} seconds of the game`);
      await step();
    }
  };

  const waitForScene = (key) => stepUntil(`the ${key} scene shows`, 1, (sceneKey) => window.game.scene.isActive(sceneKey), key);

  return { step, stepUntil, waitForScene };
}
