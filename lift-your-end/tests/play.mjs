// 用真实的按键玩游戏，由各个浏览器检查共同使用。
import assert from 'node:assert/strict';
import { readdirSync, statSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { seedAfter, SITTING_ROUNDS } from '../src/sitting.js';
import { STEPS_PER_SECOND } from '../src/steps.js';
import { SECOND_VERSION, TUNING } from '../src/tuning.js';
import { findScript, LONGEST_INTRO_SECONDS, LONGEST_ROUND_SECONDS, PLAYER_KEYS, readRound, scriptHappenings, scriptRound, STREET_PLANS } from './game.mjs';

export const CHECKED_MODE = 'duo';
export const CHECKED_KEYS = PLAYER_KEYS[CHECKED_MODE];

// 一个 build 由这些文件与文件夹建立
const SOURCE_PATHS = ['index.html', 'package.json', 'vite.config.js', 'engine/phaser.esm.min.js', 'public', 'src'];
const BUILD_COMMANDS = { dist: 'npm run build', 'dist-session': 'npm run build:session' };

// 读取 build 的每个检查在开始的时候调用。build 比它的源码旧的时候停下，因为检查会读到改动之前的游戏。
// 文件夹本身的时间也比较，所以删去一个文件也算作改动
export function assertBuildIsCurrent(folder) {
  const absolute = (path) => fileURLToPath(new URL(`../${path}`, import.meta.url));
  const changedAt = (path) => statSync(absolute(path)).mtimeMs;
  const listPaths = (path) =>
    statSync(absolute(path)).isDirectory() ? [path, ...readdirSync(absolute(path), { recursive: true }).map((name) => `${path}/${name}`)] : [path];
  const builtAt = changedAt(`${folder}/index.html`);
  const newer = SOURCE_PATHS.flatMap(listPaths).filter((path) => changedAt(path) > builtAt);
  assert.equal(newer.length, 0, `${folder}/ is older than ${newer.join(', ')}: run "${BUILD_COMMANDS[folder]}" first`);
}

// build 出来的 index.html 的 file:// 地址，与双击它时浏览器打开的地址相同。folder 是 'dist'、'dist-session' 或者一个检查自己建立的文件夹
export function builtFileUrl(folder, parameters) {
  const url = new URL(`../${folder}/index.html`, import.meta.url);
  url.search = new URLSearchParams(parameters).toString();
  return url.href;
}

// locales.js 里的一段文字，{{name}} 换成 values 里的值
export const fillText = (text, values) => text.replace(/\{\{(\w+)\}\}/g, (match, name) => String(values[name]));

// 返回的函数让按住的键正好等于 wanted
export function createKeyHolder(page) {
  const held = new Set();
  return async (wanted) => {
    for (const code of held.difference(wanted)) {
      await page.keyboard.up(code);
      held.delete(code);
    }
    for (const code of wanted.difference(held)) {
      await page.keyboard.down(code);
      held.add(code);
    }
  };
}

export const isSceneActive = (page, key) => page.evaluate((sceneKey) => window.game.scene.isActive(sceneKey), key);

// 标题画面：每个玩家按下自己的举起键，全部按下之后一局才开始
export async function startRound(page, { step, waitForScene }) {
  for (const [index, keys] of CHECKED_KEYS.entries()) {
    if (index > 0) {
      await step(30);
      assert.ok(await isSceneActive(page, 'title'), `the title screen stays until player ${index + 1} presses`);
    }
    await page.keyboard.press(keys.act);
  }
  await waitForScene('play');
}

// 一步一步前进，直到街名消失，时钟从下一步开始
export const waitForClock = ({ stepUntil }) =>
  stepUntil('the clock starts', LONGEST_INTRO_SECONDS + 1, () => window.describeRound().introSecondsLeft <= 0);

export const RESULT_HOLD_STEPS = Math.ceil((TUNING.input.resultHoldSeconds + 0.1) * STEPS_PER_SECOND);

// 出现了提示的结算画面：一个玩家按下举起键，下一局开始
export async function startNextRound(page, { waitForScene }) {
  await page.keyboard.press(CHECKED_KEYS[0].act);
  await waitForScene('play');
}

// 一步一步前进，直到这一局的结算画面出现，没有人操作。label 是错误信息里这一局的名称
export const stepToResult = ({ stepUntil }, label = 'a round without input') =>
  stepUntil(`${label}: the result screen shows`, LONGEST_ROUND_SECONDS, () => window.game.scene.isActive('over'));

// 时钟还没有走的一局：按照 script（game.mjs 的 scriptRound 的返回值）用真实的按键玩到最后一步。
// 返回浏览器里这一局最后的状态，它与 script.round 相同。visit(fromStep, stepCount) 在每一次按键改变之后执行，
// stepCount 是这一组按键按住的步数；它可以让一局前进少于这么多步，返回之后一局接着进行。
// stops 是按次序排列的步数，一局前进到其中一个的时候执行 atStop(步数)，它不让一局前进
export async function playScript(page, { step }, script, visit = async () => {}, { stops = [], atStop } = {}) {
  const hold = createKeyHolder(page);
  const stepTo = async (goal) => {
    const { round } = await readRound(page);
    await step(goal - Math.round(round.elapsedSeconds * STEPS_PER_SECOND));
  };
  for (const [index, { fromStep, codes }] of script.changes.entries()) {
    const untilStep = script.changes[index + 1]?.fromStep ?? script.stepCount;
    await hold(codes);
    await visit(fromStep, untilStep - fromStep);
    for (const stop of stops.filter((stopStep) => stopStep > fromStep && stopStep <= untilStep)) {
      await stepTo(stop);
      await atStop(stop);
    }
    await stepTo(untilStep);
  }
  const { round } = await readRound(page);
  await hold(new Set());
  return round;
}

const SECOND_VERSION_NAMES = SECOND_VERSION.map(({ name }) => name);
const SECOND_VERSION_CODES = ['Digit7', 'Digit8', 'Digit9'];

// 走过全部画面需要的两次打开。每个 tour 有它的 seed，以及 run(page, stepper, visit, visitRound)：页面已经停在标题画面。
// visit(sceneKey, screen) 在每一个画面上执行；visitRound(script) 在每一局的时钟开始之前执行，script 是这一局的按键，
// 它返回 playScript 的 { visit, stops, atStop }。
//   won    三项改动的数值都打开，bot 依次玩完每一条提供的街，第一局赢
//   lost   没有改动，每一种打碎与力气用完依次发生，这一局输。第三条街提供的时候，它的打碎也发生。最后回到带着局数的标题画面
export function createTours() {
  const first = findScript({ seed: 1, won: true, secondVersion: SECOND_VERSION_NAMES });
  return [
    { name: 'won', seed: first.seed, run: runWonTour },
    { name: 'lost', seed: LOST_TOUR_SEED, run: runLostTour },
  ];
}

const LOST_TOUR_SEED = 1;

async function readyThenStart(page, stepper, visit, firstPlayer) {
  await page.keyboard.press(CHECKED_KEYS[firstPlayer].act);
  await visit('title', `title screen with player ${firstPlayer + 1} ready`);
  await page.keyboard.press(CHECKED_KEYS[1 - firstPlayer].act);
  await stepper.waitForScene('play');
}

async function visitResult(stepper, visit, outcome) {
  await visit('over', `result screen of a ${outcome} round, before a press counts`);
  await stepper.step(RESULT_HOLD_STEPS);
  await visit('over', `result screen of a ${outcome} round`);
}

async function runWonTour(page, stepper, visit, visitRound) {
  await visit('title', 'title screen');
  for (const code of SECOND_VERSION_CODES) await page.keyboard.press(code);
  await visit('title', 'title screen with every changed number');
  await readyThenStart(page, stepper, visit, 0);
  let seed = (await readRoundData(page)).seed;
  for (const [index, roundName] of SITTING_ROUNDS.entries()) {
    if (index > 0) await startNextRound(page, stepper);
    await visit('play', `the name of ${roundName}`);
    await page.keyboard.press('KeyP');
    await stepper.waitForScene('pause');
    await visit('pause', 'pause screen');
    await page.keyboard.press('KeyP');
    await stepper.waitForScene('play');
    await waitForClock(stepper);
    const { panesGiven } = await readRound(page);
    const script = scriptRound({ roundName, seed, secondVersion: SECOND_VERSION_NAMES, panesGiven, plan: STREET_PLANS[roundName] });
    const options = visitRound(script);
    assert.deepEqual(await playScript(page, stepper, script, options.visit, options), asJson(script.round), `${roundName}: the same round in Node and in the browser`);
    await stepToResult(stepper, roundName);
    await visitResult(stepper, visit, script.round.won ? 'won' : 'lost');
    seed = seedAfter(seed);
  }
}

async function runLostTour(page, stepper, visit, visitRound) {
  await readyThenStart(page, stepper, visit, 1);
  const playHappenings = async (roundName, seed, names) => {
    await visit('play', `the name of ${roundName}`);
    await waitForClock(stepper);
    const { panesGiven } = await readRound(page);
    const script = scriptHappenings({ roundName, seed, names, panesGiven });
    const options = visitRound(script);
    assert.deepEqual(await playScript(page, stepper, script, options.visit, options), asJson(script.round), `${roundName}: the same round in Node and in the browser`);
    await stepToResult(stepper, roundName);
    await visitResult(stepper, visit, 'lost');
  };
  await playHappenings(SITTING_ROUNDS[0], LOST_TOUR_SEED, ['low', 'tired', 'slideFirst', 'slideSecond', 'worker']);
  let seed = LOST_TOUR_SEED;
  for (const roundName of SITTING_ROUNDS.slice(1)) {
    seed = seedAfter(seed);
    await startNextRound(page, stepper);
    if (roundName === 'truckStreet') await playHappenings(roundName, seed, ['tall']);
    else await stepToResult(stepper, roundName);
    await stepper.step(RESULT_HOLD_STEPS);
  }
  await backToTitle(page, stepper);
  await visit('title', 'title screen with the count of rounds');
  await choosePartner(page, stepper);
  await visit('title', 'title screen with the computer as the partner');
}

// 标题画面上按 C 键，让电脑担任玩家 2，或者换回第二个人
export async function choosePartner(page, { step }) {
  await page.keyboard.press('KeyC');
  await step(2);
}

// 结算画面停留之后，按 T 键回到标题画面
export async function backToTitle(page, { waitForScene }) {
  await page.keyboard.press('KeyT');
  await waitForScene('title');
}

const readRoundData = (page) => page.evaluate(() => window.game.scene.getScene('play').roundData);

// 一个对象经过 JSON 之后的样子，页面里读出的状态就是这样
export const asJson = (value) => JSON.parse(JSON.stringify(value));
