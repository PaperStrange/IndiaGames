// 量出画一帧需要的时间（先运行 npm run build）：三个人站在柜台前面，浏览器没有显卡，由 CPU 计算每一个像素。
// 每一帧是 game.step 的一步，再加上 gl.readPixels 读一个像素，它一直等到这一帧画完。每个 look 量 RUN_COUNT 次，每次 STEP_COUNT 步，取中位数。
// 最后按一次 C，量出换成下一个 look 的时间。
// 通过说明：每一次的中位数都不超过 LONGEST_FRAME_MILLISECONDS，换 look 不超过 LONGEST_SWITCH_MILLISECONDS。它证明不了一台有显卡的机器上的速度。
// 用法：node tests/frame-time-browser.mjs [--build <文件夹>] [look 的 id ...]，没有写 id 时量每一个 look；--build 量另一个 build。
// 它单独运行：别的检查同时运行的时候，这里的数值变大。
import assert from 'node:assert/strict';
import { parseArgs } from 'node:util';
import { chromium } from 'playwright';
import { LOOKS } from '../src/looks/index.js';
import { createNeighbour, createRoundState } from '../src/rules.js';
import { TUNING } from '../src/tuning.js';
import { createLedger, rulesOfNight } from '../src/week.js';
import { openScreen } from './look-measures.mjs';
import { openStepped, watch } from './page.mjs';
import { assertBuildIsCurrent, builtFileUrl, CHECKED_MODE, pressLookKey } from './play.mjs';

const LONGEST_FRAME_MILLISECONDS = 16.7;
const LONGEST_SWITCH_MILLISECONDS = 100;
const RUN_COUNT = 3;
const STEP_COUNT = 300;

const { values: options, positionals } = parseArgs({ options: { build: { type: 'string', default: 'dist' } }, allowPositionals: true });
if (options.build === 'dist') assertBuildIsCurrent('dist');
const lookIds = positionals.length > 0 ? positionals : LOOKS.map(({ id }) => id);

// 三个人的光都是满的，刀在中间的人前面
function createThreePeople() {
  const ledger = createLedger(TUNING, () => 0.999);
  const rules = rulesOfNight(TUNING, ledger.week);
  const seats = [
    { person: 'stranger-0', part: 'hand', way: 'wild' },
    { person: 'stranger-1', part: 'leg', way: 'sealed' },
    { person: 'stranger-3', part: 'eye', way: 'wild' },
  ].map((person) => createNeighbour(person, rules));
  const round = { ...createRoundState(rules, 48), seats, place: 1, nextArrivalSeconds: TUNING.roundSeconds, visitsLeft: [] };
  return {
    sceneKey: 'play',
    ledger,
    learned: ['cut', 'turn', 'sealed', 'ready'],
    data: { mode: CHECKED_MODE, inputs: ['keys'] },
    opensShop: false,
    stage: { round, happenings: seats.map((neighbour, seat) => ({ id: 'arrive', seat, neighbour })) },
  };
}

// 有三个人的时候按下 C，直到新的 look 的第一帧画完的毫秒数。这一帧里新的 look 第一次画出它的背景
async function measureSwitch(page) {
  const keyMilliseconds = await pressLookKey(page);
  return keyMilliseconds + (await page.evaluate(() => {
    const { gl } = window.game.renderer;
    const startedAt = performance.now();
    window.stepGame();
    gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array(4));
    return performance.now() - startedAt;
  }));
}

const measureFrames = (page) =>
  page.evaluate((stepCount) => {
    const { game } = window;
    const { gl } = game.renderer;
    const pixel = new Uint8Array(4);
    const times = Array.from({ length: stepCount }, () => {
      const startedAt = performance.now();
      window.stepGame();
      gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, pixel);
      return performance.now() - startedAt;
    }).toSorted((first, second) => first - second);
    const seated = game.scene.getScene('play').state.seats.filter((neighbour) => neighbour !== null).length;
    return { median: times[Math.floor(stepCount / 2)], slow: times[Math.floor(stepCount * 0.95)], seated };
  }, STEP_COUNT);

const browser = await chromium.launch();
try {
  const slowLooks = [];
  for (const look of lookIds) {
    const page = await browser.newPage({ viewport: { width: 1280, height: 720 } });
    await watch(page, look);
    const stepper = await openStepped(page, builtFileUrl(options.build, { look, lang: 'en', seed: 1 }), 1);
    const runs = [];
    for (let run = 0; run < RUN_COUNT; run += 1) {
      await openScreen(page, stepper, createThreePeople());
      runs.push(await measureFrames(page));
    }
    assert.ok(runs.every(({ seated }) => seated === 3), `${look}: three people stand at the counter until the last step`);
    const isFast = runs.every(({ median }) => median <= LONGEST_FRAME_MILLISECONDS);
    if (!isFast) slowLooks.push(look);
    const describe = (name) => runs.map((run) => run[name].toFixed(1)).join(', ');
    console.log(`${isFast ? 'ok  ' : 'FAIL'} look ${look}: a frame with three people takes ${describe('median')} ms (median of ${STEP_COUNT} steps, ${RUN_COUNT} runs), 95% of the frames ${describe('slow')} ms or less; limit ${LONGEST_FRAME_MILLISECONDS} ms`);
    const switchMilliseconds = await measureSwitch(page);
    assert.ok(switchMilliseconds <= LONGEST_SWITCH_MILLISECONDS, `${look}: the key C takes ${switchMilliseconds.toFixed(1)} ms, limit ${LONGEST_SWITCH_MILLISECONDS} ms`);
    console.log(`ok   look ${look}: the key C draws the next look for the first time in ${switchMilliseconds.toFixed(1)} ms; limit ${LONGEST_SWITCH_MILLISECONDS} ms`);
    await page.close();
  }
  assert.deepEqual(slowLooks, [], 'looks with frames above the limit');
} finally {
  await browser.close();
}
