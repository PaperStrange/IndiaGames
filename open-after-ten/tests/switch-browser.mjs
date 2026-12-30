// C 键在一夜的途中换 look（先运行 npm run build）。同一个 bot 用真实的按键把 seed 1 的几夜玩两遍：一遍不按 C，一遍在 MOMENTS 的每一刻按下 C。
// 通过说明：两遍的每一步有相同的状态与相同的账本，所以换 look 不改变一夜与它的随机数；每一次按下之后画面与页面的底色都改变，
// 画出新的 look 的第一帧不超过 LONGEST_SWITCH_MILLISECONDS；点按写着 look 的文字也换 look，刀留在原处，牌子打开的时候点按不换。
// 用法：node tests/switch-browser.mjs
import assert from 'node:assert/strict';
import { chromium } from 'playwright';
import { LOOKS } from '../src/looks/index.js';
import { TUNING } from '../src/tuning.js';
import { createBot, LONGEST_ROUND_SECONDS, readRound } from './game.mjs';
import { openStepped, watch } from './page.mjs';
import { assertBuildIsCurrent, builtFileUrl, CHECKED_KEYS, CHECKED_MODE, directionKeys, isSceneActive, startNextRound, startRound } from './play.mjs';

const LONGEST_SWITCH_MILLISECONDS = 100;
const SMALLEST_CHANGED_SHARE = 0.5;
const MOST_NIGHTS = 4;
const STEPS_PER_DECISION = 3;
const [KEYS] = CHECKED_KEYS;

assertBuildIsCurrent('dist');

// 按下 C 的时刻，条件在页面里读 play scene。一夜里每个时刻最多一次，全部时刻都出现过之后不再开始新的一夜
const MOMENTS = {
  sale: (play) => play.state.servedWays.length === 1,
  question: (play) => play.answerPlates.length > 0,
  sweep: (play) => play.beam.visible,
  morning: (play) => play.morning !== null,
};
const momentSource = `({ ${Object.entries(MOMENTS).map(([name, isNow]) => `${name}: ${isNow}`).join(', ')} })`;

const readState = (page) =>
  page.evaluate((source) => {
    const play = window.game.scene.getScene('play');
    const moments = Object.entries(new Function(`return ${source}`)()).filter(([, isNow]) => isNow(play)).map(([name]) => name);
    return { moments, state: JSON.stringify([play.state, play.week, play.morning?.state ?? null]) };
  }, momentSource);

// 画一帧，游戏的时间不前进。返回这一帧用的毫秒数、画面的像素（每 16 个像素读一个）与页面的底色
const drawFrame = (page) =>
  page.evaluate(() => {
    const { game } = window;
    const { gl } = game.renderer;
    const { width, height } = game.canvas;
    const data = new Uint8Array(width * height * 4);
    const startedAt = performance.now();
    game.step(game.loop.time, 0);
    gl.readPixels(0, 0, width, height, gl.RGBA, gl.UNSIGNED_BYTE, data);
    const milliseconds = performance.now() - startedAt;
    const colors = new Uint32Array(data.buffer);
    const sampled = Array.from({ length: colors.length / 16 }, (unused, index) => colors[index * 16]);
    return { milliseconds, sampled, pageGround: getComputedStyle(document.documentElement).getPropertyValue('--ground') };
  });

// 按下 C。Phaser 在 keydown 事件里执行按键的动作，window.keyMilliseconds 是这个事件从第一个 listener 到最后一个 listener 的时间
async function pressLookKey(page) {
  await page.evaluate(() => {
    let startedAt;
    window.addEventListener('keydown', () => (startedAt = performance.now()), { capture: true, once: true });
    window.addEventListener('keydown', () => (window.keyMilliseconds = performance.now() - startedAt), { once: true });
  });
  await page.keyboard.press('KeyC');
}

const readTaps = (page) => page.evaluate(() => window.game.scene.getScene('play').lookControl.text.input.enabled);

const changedShare =(before, after) => before.sampled.filter((color, index) => color !== after.sampled[index]).length / before.sampled.length;

// 玩到每个时刻都出现过。返回每一步的状态、每一夜的账本，与每一次按下 C 的结果
async function playNights(browser, pressesKey) {
  const page = await browser.newPage({ viewport: { width: 1280, height: 720 } });
  await watch(page, pressesKey ? 'with the key C' : 'without the key C');
  const stepper = await openStepped(page, builtFileUrl('dist', { lang: 'en', seed: 1 }), Infinity);
  const states = [];
  const ledgers = [];
  const switches = [];
  const seen = new Set();
  await startRound(page, stepper);
  const bot = createBot();
  for (let night = 1; seen.size < Object.keys(MOMENTS).length; night += 1) {
    assert.ok(night <= MOST_NIGHTS, `the moments ${Object.keys(MOMENTS).join(', ')} come within ${MOST_NIGHTS} nights; seen: ${[...seen].join(', ')}`);
    for (let steps = 0; !(await isSceneActive(page, 'over')); steps += STEPS_PER_DECISION) {
      assert.ok(steps <= LONGEST_ROUND_SECONDS * 60, `night ${night} ends`);
      const { moments, state } = await readState(page);
      states.push(state);
      for (const moment of moments.filter((name) => !seen.has(name))) {
        seen.add(moment);
        const before = await drawFrame(page);
        if (pressesKey) await pressLookKey(page);
        const after = await drawFrame(page);
        const keyMilliseconds = pressesKey ? await page.evaluate(() => window.keyMilliseconds) : 0;
        switches.push({ moment, night, takesTaps: await readTaps(page), milliseconds: keyMilliseconds + after.milliseconds, share: changedShare(before, after), grounds: [before.pageGround, after.pageGround] });
      }
      const decision = bot(await readRound(page));
      for (const code of directionKeys(KEYS, decision)) await page.keyboard.press(code);
      if (decision.act) await page.keyboard.press(KEYS.act);
      await stepper.step(STEPS_PER_DECISION);
    }
    ledgers.push(await page.evaluate(() => JSON.stringify(window.game.registry.get('ledger'))));
    await stepper.step(Math.ceil((TUNING.input.resultHoldSeconds + 0.1) * 60));
    await startNextRound(page, stepper, CHECKED_MODE);
  }
  // 下一夜的账本里有新抽出的随机数
  ledgers.push(await page.evaluate(() => JSON.stringify(window.game.registry.get('ledger'))));
  await page.close();
  return { states, ledgers, switches };
}

const lookGround = (index) => LOOKS[index % LOOKS.length].inks.navy;

// 在标题画面与一夜里点按写着 look 的文字
async function checkTaps(browser) {
  const page = await browser.newPage({ viewport: { width: 1280, height: 720 } });
  await watch(page, 'taps');
  const stepper = await openStepped(page, builtFileUrl('dist', { lang: 'en', seed: 1 }), 1);
  const readGround = () => page.evaluate(() => getComputedStyle(document.documentElement).getPropertyValue('--ground'));
  const tapWords = async (sceneKey) => {
    const { x, y } = await page.evaluate((key) => {
      const { left, top, width, height } = window.game.scene.getScene(key).lookControl.text.getBounds();
      return { x: left + width / 2, y: top + height / 2 };
    }, sceneKey);
    await page.mouse.click(x, y);
    await stepper.step(2);
  };
  await tapWords('title');
  assert.equal(await readGround(), lookGround(1), 'a tap on the words of the title changes the look');
  assert.ok(await isSceneActive(page, 'title'), 'the tap on the words starts no round');

  await startRound(page, stepper);
  await stepper.stepUntil('a neighbour stands at the counter', 3, () => window.game.scene.getScene('play').state.seats[0] !== null);
  const readKnife = () => page.evaluate(() => { const { place, dullCuts, cleanCuts } = window.game.scene.getScene('play').state; return { place, dullCuts, cleanCuts }; });
  const knife = await readKnife();
  await tapWords('play');
  assert.equal(await readGround(), lookGround(2), 'a tap on the words of the night changes the look');
  assert.deepEqual(await readKnife(), knife, 'the tap on the words leaves the knife where it is');

  await page.close();
}

const browser = await chromium.launch();
try {
  const [plain, switched] = await Promise.all([playNights(browser, false), playNights(browser, true)]);
  assert.equal(switched.states.length, plain.states.length, 'both runs take the same number of steps');
  const firstDifference = switched.states.findIndex((state, index) => state !== plain.states[index]);
  assert.equal(firstDifference, -1, `the state after decision ${firstDifference} is the same with and without the key`);
  assert.deepEqual(switched.ledgers, plain.ledgers, 'the ledgers and the next night are the same with and without the key');
  for (const [index, { moment, night, takesTaps, milliseconds, share, grounds }] of switched.switches.entries()) {
    assert.equal(takesTaps, moment !== 'question', `${moment}: the words take taps while no answer plate is open`);
    assert.ok(share >= SMALLEST_CHANGED_SHARE, `${moment}: the picture changes, ${(share * 100).toFixed(0)}% of the pixels differ`);
    assert.deepEqual(grounds, [lookGround(index), lookGround(index + 1)], `${moment}: the page around the picture follows the look`);
    assert.ok(milliseconds <= LONGEST_SWITCH_MILLISECONDS, `${moment}: the first frame of the new look takes ${milliseconds.toFixed(1)} ms, limit ${LONGEST_SWITCH_MILLISECONDS} ms`);
    console.log(`ok   ${moment} of night ${night}: ${(share * 100).toFixed(0)}% of the pixels change, the first frame of ${LOOKS[(index + 1) % LOOKS.length].id} takes ${milliseconds.toFixed(1)} ms`);
  }
  console.log(`ok   ${plain.states.length} states and ${plain.ledgers.length} ledgers of seed 1 are the same with and without the key C`);
  await checkTaps(browser);
  console.log('ok   a tap on the words changes the look on the title and in a night, and leaves the knife alone');
} finally {
  await browser.close();
}
