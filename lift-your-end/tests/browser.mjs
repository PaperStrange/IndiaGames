// 用真实的键盘、鼠标与触摸事件驱动 build 出来的游戏（先运行 npm run build）。
// 通过说明：build 能运行，一局能从标题画面开始，由两个人的按键玩到赢与输，再重新开始；每一种打碎都能发生，
// 暂停、静音、语言、改动的数值、减少动态效果、点按与横屏手机都符合要求。它证明不了游戏好玩。
// realtime 用实际时间玩完一局，在最后进行。其他检查由检查自己一步一步推进（page.mjs 的 takeOverTime），
// 所以它们在慢的机器上得到同样的结果。每一项检查有自己的页面，它们同时进行。
// 用法：node tests/browser.mjs [检查的名称 ...]，名称是 CHECKS 的 key，没有写的时候进行全部检查。
import assert from 'node:assert/strict';
import { fileURLToPath } from 'node:url';
import { chromium } from 'playwright';
import { preview } from 'vite';
import { createWorkerBot, PEOPLE } from '../src/bots.js';
import { LOCALE_NAMES, LOCALES, resources } from '../src/locales.js';
import { GAME_LOOK_ID, LOOKS } from '../src/looks/index.js';
import { NO_INPUT } from '../src/rules.js';
import { seedAfter, SITTING_ROUNDS } from '../src/sitting.js';
import { STEPS_PER_SECOND } from '../src/steps.js';
import { HELP, HINTS, TUNING, tuningForRound } from '../src/tuning.js';
import { createTurnWatch, watchTurn } from '../src/turn-watch.js';
import { codesForInputs, cutScript, findScript, LONGEST_ROUND_SECONDS, PLAYER_KEYS, readPractice, readResult, readRound, scriptHappenings, scriptRound } from './game.mjs';
import { FLOORS, PHONE_VIEWPORT } from './look-measures.mjs';
import { openStepped, openTitle, readAccessibilityTree, takeOverTime, watch, watchAudio } from './page.mjs';
import {
  asJson,
  assertBuildIsCurrent,
  createKeyHolder,
  fillText,
  isSceneActive,
  playScript,
  RESULT_HOLD_STEPS,
  startNextRound,
  startRound,
  stepToResult,
  waitForClock,
} from './play.mjs';

assertBuildIsCurrent('dist');
const startedAt = performance.now();
const root = fileURLToPath(new URL('..', import.meta.url));
const server = await preview({ root, preview: { host: '127.0.0.1', port: 8201 } });
const baseUrl = server.resolvedUrls.local[0];
const browser = await chromium.launch();

const DESKTOP = { width: 1280, height: 720 };
const [KEYS_ONE, KEYS_TWO] = PLAYER_KEYS.duo;
const LIFT_KEYS = [KEYS_ONE.act, KEYS_TWO.act];
const ENGLISH = resources.en.translation;
// 触摸目标在 PHONE_VIEWPORT 这样的横屏手机上的尺寸下限
const SMALLEST_TARGET_CSS_PIXELS = 44;
// 等待页面在这么多毫秒之内回答。全部检查同时进行，所以一个页面在忙碌的机器上回答得慢
const ANSWER_MILLISECONDS = 120000;
// 一个走动的人至少移动这么多 world 像素
const SMALLEST_TRAVEL = 10;

const passed = (line) => console.log(`ok   ${line}`);
const gameUrl = (parameters = {}) => `${baseUrl}?${new URLSearchParams({ seed: 7, lang: 'en', ...parameters })}`;

// 两个人并排送到第一块玻璃，再往回走过一条车道，站在安全岛上。返回 { seed, script, steps }，steps 是各个时刻的步数
function findWayBack() {
  for (let seed = 7; seed < 207; seed += 1) {
    const steps = { delivered: null, crossed: null, onIsland: null };
    const script = scriptRound({
      seed,
      plan: 'sideways',
      onStep({ workers, lanes, direction, delivered, smashed, phase }, stepCount) {
        if (delivered !== 1 || smashed > 0) return;
        steps.delivered ??= stepCount;
        if (direction !== -1 || phase !== 'carry') return;
        if (workers.every(({ x }) => x <= lanes[2].left)) steps.crossed ??= stepCount;
        if (workers.every(({ x }) => x < lanes[2].left - ISLAND_MARGIN && x > lanes[1].right + ISLAND_MARGIN)) steps.onIsland ??= stepCount;
      },
    });
    if (steps.onIsland !== null && steps.onIsland < (TUNING.roundSeconds - 8) * STEPS_PER_SECOND) return { seed, script, steps };
  }
  throw new Error('no seed brings one pane across side by side and half of the way back');
}
// 第一块玻璃在一局的最后 NEXT_PANE_STEPS 步里送到，返回 { seed, script }
function findLateDelivery() {
  for (let seed = 1; seed < 201; seed += 1) {
    const script = scriptRound({ seed, plan: 'sideways', people: 'strangers' });
    const first = script.events.find(({ type }) => type === 'delivered');
    if (first !== undefined && first.step < script.stepCount && first.step > script.stepCount - NEXT_PANE_STEPS) return { seed, script };
  }
  throw new Error('no seed brings the first pane at the end of the round');
}
// 下一块往哪里送的那一句显示 2.6 秒
const NEXT_PANE_STEPS = 2.6 * STEPS_PER_SECOND;
// 站在安全岛上的人离车道至少这么远
const ISLAND_MARGIN = 35;

// 打开一个由检查推进的页面，返回 { context, page, stepper }
async function openGame(name, { parameters, contextOptions = {}, stepsPerDrawing } = {}) {
  const context = await browser.newContext({ viewport: DESKTOP, ...contextOptions });
  const page = await context.newPage();
  await watch(page, name);
  const stepper = await openStepped(page, gameUrl(parameters), stepsPerDrawing);
  return { context, page, stepper };
}

// 等到页面里的 condition(argument) 成立，游戏自己的循环在运行
const waitFor = (target, condition, argument) => target.waitForFunction(condition, argument, { timeout: ANSWER_MILLISECONDS });
const waitForScene = (target, key) => waitFor(target, (sceneKey) => Boolean(window.game?.scene.isActive(sceneKey)), key);

const readTexts = (page, sceneKey) =>
  page.evaluate((key) => window.game.scene.getScene(key).children.list.filter(({ type, visible }) => type === 'Text' && visible).map(({ text }) => text), sceneKey);
const readMuteTexture = (page, sceneKey) => page.evaluate((key) => window.game.scene.getScene(key).muteControl.texture.key, sceneKey);
const readSeats = (page) => page.evaluate(() => window.game.scene.getScene('title').seats.map(({ ready }) => ready));
const readLifting = async (page) => (await readRound(page)).round.workers.map(({ lifting }) => lifting);
const assertShows = async (page, sceneKey, words) => {
  const texts = await readTexts(page, sceneKey);
  assert.ok(texts.includes(words), `the ${sceneKey} screen shows "${words}": ${texts.join(' | ')}`);
};

// ---------- 标题画面：语言、静音、准备、改动的数值 ----------
async function checkTitle() {
  const { context, page, stepper } = await openGame('title');
  const { step } = stepper;

  for (const locale of ['ja', 'zh-Hans', 'en']) {
    await page.keyboard.press('KeyL');
    await stepper.stepUntil(
      `the title screen shows ${locale}`,
      5,
      ([lang, name]) => document.documentElement.lang === lang && window.game.scene.isActive('title') && window.game.scene.getScene('title').languageText.text.includes(name),
      [locale, LOCALE_NAMES[locale]],
    );
    await assertShows(page, 'title', resources[locale].translation.startDuo);
  }
  passed('L switches the language to ja, zh-Hans and back to en');

  // 按一次 M 之后立刻按下另一个键，三个键盘事件在同一步里。K 在游戏里没有动作
  for (let trial = 1; trial <= 6; trial += 1) {
    await page.keyboard.press('KeyM');
    await page.keyboard.down('KeyK');
    await step();
    await page.keyboard.up('KeyK');
    assert.equal(await readMuteTexture(page, 'title'), trial % 2 === 1 ? 'sound-off' : 'sound-on', 'one press of M toggles the sound once when another key follows at once');
  }
  passed('one press of M toggles the sound exactly once when another key follows at once (6 presses)');

  // 玩家 2 先按下，按两次也不开始；换一次语言，他仍然是准备好的样子
  for (let press = 0; press < 2; press += 1) {
    await page.keyboard.press(LIFT_KEYS[1]);
    await step(30);
    assert.deepEqual(await readSeats(page), [false, true], 'player 2 alone is ready');
    assert.ok(await isSceneActive(page, 'title'), 'one player alone starts no round');
  }
  await page.keyboard.press('KeyL');
  await stepper.stepUntil('the language changes', 5, () => document.documentElement.lang === 'ja' && window.game.scene.isActive('title'));
  await step();
  const { seatPress, seatReady, keySpace } = resources.ja.translation;
  assert.deepEqual(await page.evaluate(() => window.game.scene.getScene('title').seatButtons.map(({ text }) => text)), [fillText(seatPress, { key: keySpace }), seatReady]);
  await page.keyboard.press(LIFT_KEYS[0]);
  await stepper.waitForScene('play');
  passed('either player can press first; one press alone, also twice, starts nothing and stays through a change of language; the round begins with the press of the other');
  await context.close();
}

// ---------- 7、8、9 键：改动的数值 ----------
async function checkSecondVersions() {
  const { context, page, stepper } = await openGame('changed numbers');
  const { versionOnePaneMore, versionHeavierGlass, versionQuickShoes } = ENGLISH;
  const press = async (code) => {
    await page.keyboard.press(code);
    await stepper.step();
  };
  const assertRound = async (secondVersion, seed) => {
    const { round } = await readRound(page);
    const expected = tuningForRound(SITTING_ROUNDS[0], secondVersion);
    assert.deepEqual(round.tuning, asJson(expected), `the round runs with ${secondVersion.join(', ') || 'the plain numbers'}`);
    assert.equal(round.panesNeeded, expected.targetPanes + expected.extraPanes);
    await waitForClock(stepper);
    // 同样的按键在改动的数值下得到与 Node 相同的一局
    const script = scriptRound({ seed, secondVersion });
    assert.deepEqual(await playScript(page, stepper, script), asJson(script.round), `the round with ${secondVersion.join(', ')} is the same in Node and in the browser`);
  };

  await press('Digit7');
  await assertShows(page, 'title', versionOnePaneMore);
  await press('Digit8');
  await press('Digit9');
  await assertShows(page, 'title', [versionOnePaneMore, versionHeavierGlass, versionQuickShoes].join('   '));
  await press('Digit8');
  await assertShows(page, 'title', [versionOnePaneMore, versionQuickShoes].join('   '));
  await startRound(page, stepper);
  await assertRound(['onePaneMore', 'quickShoes'], 7);
  await assertShows(page, 'play', fillText(ENGLISH.goal, { panes: ENGLISH.panesFour, seconds: TUNING.roundSeconds }));

  // 一局进行的时候这些键没有作用；结算画面上关掉两项、打开一项，从下一局开始有效
  await stepToResult(stepper);
  for (const code of ['Digit7', 'Digit9', 'Digit8']) await press(code);
  await assertShows(page, 'over', versionHeavierGlass);
  await stepper.step(RESULT_HOLD_STEPS);
  await startNextRound(page, stepper);
  if (SITTING_ROUNDS.length === 1) await assertRound(['heavierGlass'], seedAfter(7));
  else assert.equal((await readRound(page)).round.tuning.worker.response, 9);
  passed('7, 8 and 9 turn their changed number on and off on the title and on the result screen, and it counts from the next round on');
  await context.close();
}

// ---------- 赢与输的一局，结算画面与重新开始 ----------
async function checkOutcomes() {
  const won = findScript({ seed: 7, won: true });
  const { context, page, stepper } = await openGame('won and lost', { parameters: { seed: won.seed } });
  await startRound(page, stepper);
  // 街名显示的时候这一局静止，按住的键也不起作用
  await page.keyboard.down(KEYS_ONE.right);
  await stepper.step(30);
  await page.keyboard.up(KEYS_ONE.right);
  const { round: still } = await readRound(page);
  assert.equal(still.elapsedSeconds, 0, 'the round stands still while its name shows');
  await assertShows(page, 'play', ENGLISH.namePlainStreet);
  await waitForClock(stepper);
  assert.ok(!(await readTexts(page, 'play')).includes(ENGLISH.namePlainStreet), 'the name leaves when the clock starts');

  assert.deepEqual(await playScript(page, stepper, won.script), asJson(won.script.round), 'the won round is the same in Node and in the browser');
  await stepToResult(stepper, 'the won round');
  const assertResult = async ({ reason, delivered, panesNeeded }, street, pair) => {
    const result = await readResult(page);
    assert.equal(result.reason, reason);
    await assertShows(page, 'over', ENGLISH[reason]);
    const { texts: spokenTexts } = await readAccessibilityTree(page);
    const spokenCount = fillText(ENGLISH.resultPanes, { delivered, needed: panesNeeded });
    assert.ok(spokenTexts.includes(spokenCount), `a screen reader reads "${spokenCount}"`);
    await assertShows(page, 'over', fillText(ENGLISH.sittingCount, { street, pair }));
    const outlines = await page.evaluate(() => window.game.scene.getScene('over').children.list.filter(({ type }) => type === 'Image').map(({ texture }) => texture.key));
    assert.equal(outlines.filter((key) => key === 'outline-full').length, delivered, 'the result shows one full outline for each delivered pane');
    assert.equal(outlines.filter((key) => key === 'outline').length, panesNeeded - delivered);
    return result;
  };
  const { delivered, panesNeeded } = won.script.round;
  const wonResult = await assertResult({ reason: 'beatStreet', delivered, panesNeeded }, 0, 1);
  assert.deepEqual(wonResult.sitting.learned, [['walk', 'lift'], ['walk', 'lift']], 'both players learned to walk and to lift');

  // 停留时间里的按下与一直按住的键不开始下一局；圆点一个接一个亮起，提示代替它们
  const readDots = () => page.evaluate(() => window.game.scene.getScene('over').waitDots.filter(({ visible }) => visible).map(({ texture }) => texture.key === 'wait-dot-lit'));
  const litCounts = [];
  for (const key of LIFT_KEYS) await page.keyboard.press(key);
  await page.keyboard.down(LIFT_KEYS[0]);
  for (let passedSteps = 0; passedSteps < TUNING.input.resultHoldSeconds * STEPS_PER_SECOND - 6; passedSteps += 6) {
    await stepper.step(6);
    litCounts.push((await readDots()).filter(Boolean).length);
    assert.ok(!(await readTexts(page, 'over')).includes(ENGLISH.again), 'the prompt waits for the end of the hold');
  }
  assert.deepEqual([...new Set(litCounts)], [1, 2, 3], 'three dots light up one after the other');
  await stepper.step(18);
  assert.equal((await readDots()).length, 0, 'the dots leave with the hold');
  await assertShows(page, 'over', ENGLISH.again);
  await page.keyboard.down(LIFT_KEYS[0]);
  await stepper.step(18);
  assert.ok(await isSceneActive(page, 'over'), 'a key held through the hold starts nothing, its repeats neither');
  await page.keyboard.up(LIFT_KEYS[0]);
  await page.keyboard.press('KeyM');
  await stepper.step(12);
  assert.equal(await readMuteTexture(page, 'over'), 'sound-off');
  assert.ok(await isSceneActive(page, 'over'), 'M keeps the result screen');
  passed(`a round won with real keys shows ${delivered} of ${panesNeeded} panes; presses and a held key during the hold start nothing, and three dots light up until the prompt shows`);

  // Enter 也开始下一局。没有人操作的一局输掉
  await page.keyboard.press(LIFT_KEYS[1]);
  await stepper.waitForScene('play');
  assert.equal((await readRound(page)).round.secondsLeft, TUNING.roundSeconds, 'the next round begins with a full clock');
  assert.deepEqual((await readRound(page)).lessons, [null, null], 'lessons that were learned stay away in the next round');
  await stepToResult(stepper);
  const lost = await readResult(page);
  assert.equal(lost.seed, seedAfter(won.seed), 'the next round has its own seed');
  await assertResult({ reason: 'streetWins', delivered: 0, panesNeeded: lost.panesNeeded }, 1, 1);
  assert.ok(Math.abs(lost.elapsedSeconds - TUNING.roundSeconds) < 0.02, 'the clock ended the lost round');
  await stepper.step(RESULT_HOLD_STEPS);
  await startNextRound(page, stepper);
  passed('Enter starts the next round, a round without keys is lost by the clock, and Space starts another');
  await context.close();
}

// ---------- 每一种打碎、力气用完、两个举起键 ----------
async function checkHappenings() {
  const readView = (page) =>
    page.evaluate(() => {
      const { street, sparks } = window.game.scene.getScene('play');
      return {
        signal: street.signal,
        groundColor: `#${window.listStreet().ground.fillColor.toString(16).padStart(6, '0')}`,
        signalShapeCount: window.listStreet().signalShapes.length,
        crackShows: street.crack.visible,
        poses: street.figures.map(({ texture }) => texture.key.split('-').slice(2).join('-')),
        marks: street.marks.map(({ visible }) => visible),
        particleCount: sparks.getAliveParticleCount(),
      };
    });
  const words = { worker: ENGLISH.smashWorker, low: ENGLISH.smashLow, tall: ENGLISH.smashTall, slide: ENGLISH.smashSlide };
  const poses = { worker: 'smashWorker', low: 'smashLow', tall: 'smashTall', slide: 'smashSlide' };

  const { context, page, stepper } = await openGame('every smash');
  const roundNames = { plainStreet: ['low', 'tired', 'slideFirst', 'slideSecond', 'worker'], truckStreet: ['tall'] };
  const { inks } = LOOKS.find(({ id }) => id === GAME_LOOK_ID);
  const seenCauses = [];
  let seed = 7;
  for (const [roundNumber, roundName] of SITTING_ROUNDS.entries()) {
    if (roundNumber === 0) await startRound(page, stepper);
    else {
      await startNextRound(page, stepper);
      seed = seedAfter(seed);
    }
    const { round } = await readRound(page);
    assert.equal(round.roundName, roundName, 'the streets follow each other in their order');
    const names = roundNames[round.roundName];
    if (names !== undefined) {
      await waitForClock(stepper);
      const { panesGiven } = await readRound(page);
      const script = scriptHappenings({ roundName: round.roundName, seed, names, panesGiven });
      const notable = script.events.filter(({ type }) => type === 'smash' || type === 'tired');
      const played = await playScript(page, stepper, script, async () => {}, {
        stops: [...new Set(notable.map(({ step }) => step))],
        atStop: async (stop) => {
          const { round: now, tally } = await readRound(page);
          const view = await readView(page);
          for (const { type, cause, player } of notable.filter(({ step }) => step === stop)) {
            if (type === 'tired') {
              assert.ok(view.marks[player] && now.workers[player].tiredSecondsLeft > 0, `the tired player ${player + 1} shows the mark`);
              continue;
            }
            assert.equal(now.phase, 'smashed');
            assert.deepEqual({ cause: tally.smashes.at(-1).cause, player: tally.smashes.at(-1).player }, { cause, player }, 'the tally names the cause and the end');
            assert.equal(view.signal, 'smash');
            assert.equal(view.groundColor, inks.red, 'the whole ground is red');
            assert.equal(view.signalShapeCount, 1, 'one bank shows the shape of a smash');
            assert.ok(view.crackShows, 'the crack shows');
            assert.ok(view.particleCount > 0, 'a smash sends out particles');
            assert.equal(view.poses[player ?? 0], poses[cause], `the figure shows its pose for "${cause}"`);
            await assertShows(page, 'play', words[cause]);
            seenCauses.push(cause);
          }
        },
      });
      assert.deepEqual(played, asJson(script.round), 'the round of every smash is the same in Node and in the browser');
      // 打碎之后过一会儿，两个人带着新的玻璃继续
      await stepper.step((TUNING.pane.smashSeconds + 0.1) * STEPS_PER_SECOND);
      assert.equal((await readRound(page)).round.phase, 'carry', 'a new pane follows a smash');
    }
    await stepToResult(stepper);
    await stepper.step(RESULT_HOLD_STEPS);
  }
  const wanted = SITTING_ROUNDS.includes('truckStreet') ? ['low', 'slide', 'worker', 'tall'] : ['low', 'slide', 'worker'];
  for (const cause of wanted) assert.ok(seenCauses.includes(cause), `the smash "${cause}" happened`);
  passed(`with real keys the pane breaks by ${wanted.join(', ')}, at either end, each with its words, its pose, the crack and the red ground; tired arms show their mark`);
  await context.close();
}

// ---------- 暂停、按住的键 ----------
async function checkPause() {
  const { context, page, stepper } = await openGame('pause');
  const { step, waitForScene: stepToScene } = stepper;
  await startRound(page, stepper);
  await waitForClock(stepper);
  await step(12);

  // 每个举起键只举起自己的一端
  for (const [player, key] of LIFT_KEYS.entries()) {
    await page.keyboard.down(key);
    await step(6);
    assert.deepEqual(await readLifting(page), [player === 0, player === 1], `${key} lifts only the end of player ${player + 1}`);
    const { workers } = (await readRound(page)).round;
    assert.ok(workers[player].height > 0 && workers[1 - player].height === 0);
    await page.keyboard.up(key);
    await step(12);
  }
  passed(`${LIFT_KEYS.join(' and ')} each lift the end of their own player`);

  const pause = async () => {
    await page.keyboard.press('KeyP');
    await stepToScene('pause');
  };
  const resume = async () => {
    await page.keyboard.press('KeyP');
    await stepToScene('play');
    await step();
  };

  await page.keyboard.down(KEYS_ONE.up);
  await page.keyboard.down(LIFT_KEYS[1]);
  await step(6);
  await pause();
  const { round: before } = await readRound(page);
  await page.keyboard.press('KeyM');
  await step(60);
  assert.equal(await readMuteTexture(page, 'pause'), 'sound-off');
  assert.equal(await readMuteTexture(page, 'play'), 'sound-off', 'both mute controls show the same state');
  await assertShows(page, 'pause', ENGLISH.resume);
  assert.deepEqual((await readRound(page)).round, before, 'the round stands still while paused, also when M mutes');
  await resume();
  assert.deepEqual(await readLifting(page), [false, true], 'a lift key that is still held lifts after the pause');

  // 在暂停的时候松开的键，继续之后不再有效
  await pause();
  await page.keyboard.up(KEYS_ONE.up);
  await page.keyboard.up(LIFT_KEYS[1]);
  await resume();
  assert.deepEqual(await readLifting(page), [false, false], 'a lift key released during the pause no longer lifts');
  await step(60);
  const { round: settled } = await readRound(page);
  await step(30);
  const { round: later } = await readRound(page);
  assert.ok(Math.hypot(later.pose.x - settled.pose.x, later.pose.y - settled.pose.y) < 0.01,'a walking key released during the pause no longer walks');
  passed('P pauses and resumes, M mutes while paused, a key held through the pause still counts and a key released during it does not');
  await context.close();
}

// ---------- 减少动态效果，以及默认的动态效果 ----------
const readMotion = (page, sceneKey) =>
  page.evaluate((key) => {
    const scene = window.game.scene.getScene(key);
    const { list } = scene.children;
    return {
      tweens: scene.tweens.getTweens().length,
      particleCount: scene.sparks?.getAliveParticleCount() ?? 0,
      isShaking: scene.cameras.main.shakeEffect.isRunning,
      stillBursts: list.filter(({ type, texture }) => type === 'Image' && texture.key === 'burst').length,
      looks: list.filter(({ type, visible }) => visible && (type === 'Text' || type === 'Image')).map(({ alpha, scale, x, y, texture, text }) => [alpha, scale, x, y, texture.key, text]),
      walks: scene.street?.figures.some(({ texture }) => /walk/i.test(texture.key)) ?? false,
    };
  }, sceneKey);

async function checkMotion(reducedMotion) {
  const isCalm = reducedMotion === 'reduce';
  const { context, page, stepper } = await openGame(isCalm ? 'reduced motion' : 'usual motion', { contextOptions: { reducedMotion } });
  const seen = { tweens: 0, particleCount: 0, isShaking: 0, stillBursts: 0, walks: 0 };
  let readings = 0;
  const note = async () => {
    const motion = await readMotion(page, 'play');
    readings += 1;
    for (const name of Object.keys(seen)) seen[name] += Number(motion[name]);
  };
  const assertStill = async (sceneKey) => {
    const first = await readMotion(page, sceneKey);
    await stepper.step(30);
    const second = await readMotion(page, sceneKey);
    if (!isCalm) {
      assert.ok(first.tweens > 0, `by default the prompt of the ${sceneKey} screen blinks`);
      return;
    }
    assert.equal(first.tweens, 0, `reduced motion: no tween on the ${sceneKey} screen`);
    assert.deepEqual(second.looks, first.looks, `reduced motion: the ${sceneKey} screen stands still`);
  };
  await assertStill('title');
  await startRound(page, stepper);
  await waitForClock(stepper);
  const script = scriptHappenings({ seed: 7, names: ['low', 'tired', 'slideFirst', 'worker'] });
  await playScript(page, stepper, script, async (fromStep, stepCount) => {
    for (let passedSteps = 6; passedSteps < stepCount; passedSteps += 6) {
      await stepper.step(6);
      await note();
    }
  }, { stops: [...new Set(script.events.map(({ step }) => step))], atStop: note });
  await stepToResult(stepper);
  await stepper.step(RESULT_HOLD_STEPS);
  await assertStill('over');
  if (isCalm) {
    for (const name of ['tweens', 'particleCount', 'isShaking', 'walks']) assert.equal(seen[name], 0, `reduced motion: ${name} over ${readings} readings`);
    assert.ok(seen.stillBursts > 0, 'reduced motion: a still burst shows in the place of particles');
    passed(`with reduced motion the title, the result and a round with every smash of the plain street show no tween, particle, shake or walking frames, and still bursts instead (${readings} readings)`);
  } else {
    for (const name of ['tweens', 'particleCount', 'isShaking', 'walks']) assert.ok(seen[name] > 0, `by default the round has ${name}`);
    assert.equal(seen.stillBursts, 0);
    passed('by default the prompts blink, and the round shows walking frames, particles and a shake');
  }
  await context.close();
}

// ---------- 实际时间：游戏自己的循环，两个 bot 用真实的按键玩完一局 ----------
async function checkRealTime() {
  const context = await browser.newContext({ viewport: DESKTOP });
  const page = await context.newPage();
  await watch(page, 'the clock of the machine');
  const { audio } = await watchAudio(context, page);
  await openTitle(page, gameUrl());

  // 标题画面上两个人立刻跟着自己的键
  const before = await readPractice(page);
  await page.keyboard.down(KEYS_ONE.up);
  await page.keyboard.down(KEYS_TWO.down);
  await waitFor(page, ([first, second]) => window.describePractice().workers[0].y < first - 10 && window.describePractice().workers[1].y > second + 10, before.workers.map(({ y }) => y));
  await page.keyboard.up(KEYS_ONE.up);
  await page.keyboard.up(KEYS_TWO.down);
  await page.keyboard.press(LIFT_KEYS[0]);
  await waitFor(page, () => window.game.scene.getScene('title').seats[0].ready);
  assert.equal(audio.state, 'running', 'the first keys start the sound');
  await page.keyboard.press(LIFT_KEYS[1]);
  await waitForScene(page, 'play');
  await waitFor(page, () => window.describeRound().introSecondsLeft <= 0);

  const bots = [0, 1].map((player) => createWorkerBot({ plan: 'under', player, seed: 7 + player, person: PEOPLE.practised }));
  const hold = createKeyHolder(page);
  let inputs = [NO_INPUT, NO_INPUT];
  // 第一局的 elapsedSeconds 也算进车道关着的时间，那时时钟静止
  const longestSeconds = TUNING.closedLane.longestSeconds + TUNING.roundSeconds;
  let lastElapsed = -1;
  let lastMovedAt = performance.now();
  while (!(await isSceneActive(page, 'over'))) {
    const { round } = await readRound(page);
    if (round.elapsedSeconds !== lastElapsed) lastMovedAt = performance.now();
    assert.ok(round.finished || performance.now() - lastMovedAt < ANSWER_MILLISECONDS, 'the clock of the round keeps going');
    assert.ok(round.elapsedSeconds >= lastElapsed && round.elapsedSeconds <= longestSeconds + 0.02 && round.secondsLeft <= TUNING.roundSeconds, 'the clock of the round goes forward and ends in time');
    lastElapsed = round.elapsedSeconds;
    inputs = bots.map((decide, player) => decide(round, round, inputs[1 - player]));
    await hold(codesForInputs(inputs));
    await page.waitForTimeout(25);
  }
  await hold(new Set());
  const { won, delivered, panesNeeded, tally, elapsedSeconds } = await readResult(page);
  assert.ok(tally.lifts > 0 && (delivered > 0 || tally.smashes.length > 0), 'the pair did something');
  await waitFor(page, () => window.game.scene.getScene('over').againText.visible);
  await page.keyboard.press(LIFT_KEYS[0]);
  await waitForScene(page, 'play');
  passed(`in the time of the machine two bots with real keys play a round to its end (${won ? 'won' : 'lost'}, ${delivered} of ${panesNeeded} panes, ${tally.smashes.length} smashed, ${elapsedSeconds.toFixed(1)} s), and a press starts the next`);
  await context.close();
}

// ---------- 画出多少步不改变一局 ----------
async function checkDrawing() {
  const script = scriptRound({ seed: 1 });
  for (const stepsPerDrawing of [7, Infinity]) {
    const { context, page, stepper } = await openGame(`one step in ${stepsPerDrawing} drawn`, { parameters: { seed: 1 }, stepsPerDrawing });
    await startRound(page, stepper);
    await waitForClock(stepper);
    assert.deepEqual(await playScript(page, stepper, script), asJson(script.round), `one step in ${stepsPerDrawing} drawn: the same round`);
    await context.close();
  }
  passed('seed 1 and the same keys end in the same state as in Node with one step in seven drawn and with none drawn');
}

// ---------- 游戏嵌入别的页面的 frame：键盘焦点，失去焦点时松开按住的键 ----------
const hostPage = (frameAttributes) => `<!doctype html>
<html lang="en">
<head><meta charset="utf-8"><title>Host page</title></head>
<body>
<p id="above">A page that shows the game in a frame.</p>
<iframe name="game" src="${gameUrl()}" width="960" height="540" ${frameAttributes}></iframe>
<p style="height: 2000px">Text of the host page below the frame.</p>
</body>
</html>`;

async function checkFrame(variant, attributes) {
  const host = await browser.newPage({ viewport: { width: 1280, height: 800 } });
  await watch(host, `${variant} frame`);
  host.setDefaultTimeout(ANSWER_MILLISECONDS);
  await host.route('**/host.html', (route) => route.fulfill({ contentType: 'text/html', body: hostPage(attributes) }));
  await host.goto(`${baseUrl}host.html`);
  const frame = await waitForFrame(host);
  await waitForScene(frame, 'title');
  const { step, waitForScene: stepToScene, stepUntil } = await takeOverTime(frame);
  const canvasBox = await frame.locator('canvas').boundingBox();
  // 点击左半边与右半边：两个玩家都准备好，一局开始，frame 得到键盘焦点
  for (const share of [0.25, 0.75]) {
    await host.mouse.click(canvasBox.x + canvasBox.width * share, canvasBox.y + canvasBox.height * 0.75);
    await step();
  }
  await stepToScene('play');
  await waitForClock({ stepUntil });
  const { round: before } = await readRound(frame);
  await host.keyboard.down(KEYS_ONE.right);
  await host.keyboard.down(KEYS_TWO.right);
  await host.keyboard.down(KEYS_TWO.down);
  await host.keyboard.down(LIFT_KEYS[0]);
  await step(20);
  const { round: moved } = await readRound(frame);
  assert.ok(moved.workers[0].x > before.workers[0].x + SMALLEST_TRAVEL && moved.workers[1].y > before.workers[1].y + SMALLEST_TRAVEL, 'the keys of both players reach the game after a click');
  assert.ok(moved.workers[0].lifting, 'Space lifts in the frame');
  assert.equal(await host.evaluate(() => window.scrollY), 0, 'arrows and Space leave the host page where it is');

  // 点击宿主页面的文字：frame 失去焦点，按住的键全部松开
  await host.locator('#above').click();
  await step(60);
  const { round: released } = await readRound(frame);
  await step(20);
  const { round: later } = await readRound(frame);
  assert.ok(!later.workers[0].lifting && later.phase === 'carry', 'a held lift key counts as released when the page loses the focus');
  assert.ok(Math.abs(later.pose.x - released.pose.x) < 0.5 && Math.abs(later.pose.y - released.pose.y) < 0.5, 'held walking keys count as released when the page loses the focus');
  for (const code of [KEYS_ONE.right, KEYS_TWO.right, KEYS_TWO.down, LIFT_KEYS[0]]) await host.keyboard.up(code);
  passed(`in a ${variant} frame clicks start the round and give the keyboard to both players, the host page stays still, and a lost focus releases every held key`);
  await host.close();
}

async function waitForFrame(host) {
  await waitFor(host, () => document.querySelector('iframe').contentWindow !== null);
  const frame = host.frame('game');
  await frame.waitForLoadState();
  return frame;
}

// ---------- 触屏：点按开始、暂停、静音、重新开始；版面与横过来的提示 ----------
// 通过 CDP 发送真实的触摸事件，触摸点用 world 坐标给出：{ x, y, id }
async function createTouch(context, page) {
  const devtools = await context.newCDPSession(page);
  const canvasBox = await page.locator('canvas').boundingBox();
  const scale = canvasBox.width / TUNING.view.width;
  const fingers = (type, points) =>
    devtools.send('Input.dispatchTouchEvent', { type, touchPoints: points.map(({ x, y, id }) => ({ x: canvasBox.x + x * scale, y: canvasBox.y + y * scale, id })) });
  const tap = (x, y) => Promise.all([fingers('touchStart', [{ x, y, id: 1 }]), fingers('touchEnd', [])]);
  return { fingers, tap };
}

const readControl = (page, sceneKey, name) =>
  page.evaluate(([key, property]) => {
    const { centerX, centerY } = window.game.scene.getScene(key)[property].getBounds();
    return { x: centerX, y: centerY };
  }, [sceneKey, name]);

// 一个 scene 里每个可以点按的控件在页面上的尺寸，以及它在 world 里的范围
const readTargets = (page, sceneKey) =>
  page.evaluate((key) => {
    const canvasBox = window.game.canvas.getBoundingClientRect();
    const scale = canvasBox.width / window.game.config.width;
    const targets = window.game.scene
      .getScene(key)
      .children.list.filter(({ input, visible }) => visible && input?.enabled)
      .map((object) => {
        const area = object.input.hitArea;
        const left = object.x + (area.x - object.displayOriginX) * object.scaleX;
        const top = object.y + (area.y - object.displayOriginY) * object.scaleY;
        return { name: object.type === 'Text' ? object.text : object.texture.key, width: area.width * object.scaleX * scale, height: area.height * object.scaleY * scale, left, top, right: left + area.width * object.scaleX, bottom: top + area.height * object.scaleY };
      });
    const { left, top, right, bottom } = canvasBox;
    return { isCanvasInside: left >= 0 && top >= 0 && right <= window.innerWidth && bottom <= window.innerHeight, targets };
  }, sceneKey);

async function assertTargets(page, sceneKey, label, expectedCount) {
  const { isCanvasInside, targets } = await readTargets(page, sceneKey);
  assert.ok(isCanvasInside, `${label}: the canvas lies inside the viewport`);
  assert.equal(targets.length, expectedCount, `${label}, ${sceneKey}: number of touch targets`);
  for (const { name, width, height, left, top, right, bottom } of targets) {
    assert.ok(Math.min(width, height) >= SMALLEST_TARGET_CSS_PIXELS, `${label}, ${sceneKey}: "${name}" is ${width.toFixed(1)}x${height.toFixed(1)} CSS px, below ${SMALLEST_TARGET_CSS_PIXELS}`);
    assert.ok(left >= 0 && top >= 0 && right <= TUNING.view.width && bottom <= TUNING.view.height, `${label}, ${sceneKey}: "${name}" lies inside the screen`);
  }
}

async function checkTouch(locale, viewport) {
  const label = `${viewport.width}x${viewport.height} ${locale}`;
  const { context, page, stepper } = await openGame(`touch ${label}`, { parameters: { lang: locale }, contextOptions: { viewport, hasTouch: true, isMobile: true } });
  const { step, waitForScene: stepToScene } = stepper;
  const { fingers, tap } = await createTouch(context, page);
  const tapAt = async ({ x, y }) => {
    await tap(x, y);
    await step(2);
  };
  const [LEFT, RIGHT] = [{ x: 320, y: 400 }, { x: 960, y: 400 }];
  const isPaused = () => isSceneActive(page, 'pause');

  // 静音、语言、玩家 2 由谁担任的文字与图标
  await assertTargets(page, 'title', label, 4);
  await tapAt(await readControl(page, 'title', 'muteControl'));
  assert.equal(await readMuteTexture(page, 'title'), 'sound-off');
  assert.deepEqual(await readSeats(page), [false, false], 'a tap on the mute control readies nobody');
  for (const partner of ['computer', 'person']) {
    await tapAt(await readControl(page, 'title', 'partnerText'));
    assert.equal(await page.evaluate(() => window.game.scene.getScene('title').partner), partner, 'a tap changes who plays player 2');
    assert.ok(await isSceneActive(page, 'title'), 'a tap on the partner starts no round');
  }
  await tapAt(LEFT);
  await step(30);
  assert.deepEqual(await readSeats(page), [true, false], 'a tap on the left half readies player 1');
  await tapAt(RIGHT);
  await stepToScene('play');
  await waitForClock(stepper);

  await assertTargets(page, 'play', label, 2);
  await tapAt({ x: 640, y: 400 });
  assert.ok(!(await isPaused()), 'a tap on the street does nothing during the round');
  await tapAt(await readControl(page, 'play', 'pauseControl'));
  await stepToScene('pause');
  await assertTargets(page, 'pause', label, 1);
  await tapAt(await readControl(page, 'pause', 'muteControl'));
  assert.equal(await readMuteTexture(page, 'pause'), 'sound-on');
  assert.ok(await isPaused(), 'a tap on the mute control keeps the round paused');
  // 一根手指在暂停之前按下，在暂停之后抬起，这一局仍然暂停着
  await tapAt(LEFT);
  await stepToScene('play');
  await fingers('touchStart', [{ x: 640, y: 400, id: 1 }]);
  await step(2);
  await page.keyboard.press('KeyP');
  await stepToScene('pause');
  await fingers('touchEnd', []);
  await step(6);
  assert.ok(await isPaused(), 'a finger held into the pause leaves the round paused when it lifts');
  await tapAt(LEFT);
  await stepToScene('play');

  // 竖着拿：页面文字请玩家把设备横过来，一局暂停；横过来之后继续
  await page.setViewportSize({ width: viewport.height, height: viewport.width });
  await stepToScene('pause');
  const hint = await page.evaluate(() => {
    const element = document.getElementById('turn-hint');
    return { shows: !element.hidden && element.getBoundingClientRect().height > 0, words: element.textContent, fontPixels: parseFloat(getComputedStyle(element).fontSize) };
  });
  assert.ok(hint.shows && hint.fontPixels >= FLOORS.textCssPixels, `${label}: the hint to turn the device shows`);
  assert.equal(hint.words, resources[locale].translation.turnHint);
  await page.setViewportSize(viewport);
  await stepToScene('play');
  // 浏览器在实际时间里改变页面的尺寸，canvas 在这之后的一步里跟上
  await waitFor(page, ([width, height]) => {
    window.stepGame();
    const canvasBox = window.game.canvas.getBoundingClientRect();
    return Math.abs(canvasBox.width - Math.min(width, (height * 16) / 9)) < 1;
  }, [viewport.width, viewport.height]);
  assert.ok(await page.evaluate(() => document.getElementById('turn-hint').hidden), 'the hint leaves when the device is turned');
  assert.ok(!(await isPaused()), 'the round goes on after the turn');

  // 结算画面：停留时间里的点按与按住的手指不开始下一局
  await stepper.stepUntil(`${label}: the result screen shows`, LONGEST_ROUND_SECONDS, () => window.game.scene.isActive('over'));
  await assertTargets(page, 'over', label, 1);
  await tapAt(LEFT);
  await fingers('touchStart', [{ ...RIGHT, id: 1 }]);
  await step(RESULT_HOLD_STEPS);
  await fingers('touchEnd', []);
  await step(6);
  assert.ok(await isSceneActive(page, 'over'), 'a tap during the hold and a finger held through it start nothing');
  // 停留之后多出回到标题画面的文字
  await assertTargets(page, 'over', label, 2);
  await tapAt(await readControl(page, 'over', 'muteControl'));
  assert.ok(await isSceneActive(page, 'over'), 'a tap on the mute control keeps the result screen');
  await tapAt(LEFT);
  await stepToScene('play');
  await context.close();
  passed(`${label}: taps start, pause, mute, resume and restart; every touch target has ${SMALLEST_TARGET_CSS_PIXELS} CSS px or more; held upright the hint shows and the round pauses`);
}

// ---------- 下一块玻璃的方向：箭头、目标建筑的边框、第一次送到时的文字 ----------
async function checkWay() {
  const { seed, script, steps } = findWayBack();
  const { context, page, stepper } = await openGame('the way of the next pane', { parameters: { seed } });
  await startRound(page, stepper);
  await waitForClock(stepper);
  const newPaneStep = steps.delivered + Math.ceil(TUNING.pane.handoverSeconds * STEPS_PER_SECOND) + 2;
  const goalLine = fillText(ENGLISH.goal, { panes: ENGLISH.panesThree, seconds: TUNING.roundSeconds });
  // 箭头停在没有车的地方，不碰到文字、牌子与建筑
  const assertArrowPlace = async () => {
    const { arrowPlace } = await readRound(page);
    if (arrowPlace !== null) assert.deepEqual(arrowPlace.covers, [], `the arrow at ${arrowPlace.x} stands apart from the lanes, the words and the signs`);
  };
  const nextPaneEnd = steps.delivered + NEXT_PANE_STEPS;
  // 除了各个时刻，每 10 步也停一次，读箭头的位置
  const everyTenSteps = Array.from({ length: Math.floor(steps.onIsland / 10) }, (unused, index) => (index + 1) * 10);
  const moments = [steps.delivered - 1, steps.delivered, newPaneStep, nextPaneEnd - 2, nextPaneEnd + 2, steps.crossed];
  await playScript(page, stepper, cutScript(script, steps.onIsland), async () => {}, {
    stops: [...new Set([...moments, ...everyTenSteps])].toSorted((first, second) => first - second),
    atStop: async (stop) => {
      await assertArrowPlace();
      const { way, words, goalLine: shownLine, arrowPlace } = await readRound(page);
      if (stop === steps.delivered - 1) {
        assert.equal(way.goal, 'right', 'the building on the right is the goal of the first pane');
        assert.equal(shownLine, goalLine);
      }
      if (stop === steps.delivered) {
        assert.deepEqual(words, [fillText(ENGLISH.deliveredCount, { delivered: 1, needed: TUNING.targetPanes })], 'the street shows the count');
        assert.equal(shownLine, ENGLISH.nextPaneBack, 'the first delivery says where the next pane goes, in the place of the goal');
      }
      if (stop === nextPaneEnd - 2) assert.equal(shownLine, ENGLISH.nextPaneBack);
      if (stop === nextPaneEnd + 2) assert.equal(shownLine, goalLine, 'after 2.6 seconds the goal is back');
      if (stop === newPaneStep) {
        assert.deepEqual(way, { arrow: -1, goal: 'left' }, 'the arrow and the marked building show the way back');
        assert.ok(Math.abs(arrowPlace.x - 770) <= 5, `the arrow stands on the island in front of the pair: ${arrowPlace.x}`);
      }
      if (stop === steps.crossed) assert.equal(way.arrow, null, 'the arrow leaves behind the first lane');
    },
  });
  await stepper.step((HINTS.noWaySeconds - 1) * STEPS_PER_SECOND);
  assert.equal((await readRound(page)).way.arrow, null, 'the arrow stays away while the pair rests for a moment');
  await stepper.step(1.5 * STEPS_PER_SECOND);
  const { way, round } = await readRound(page);
  assert.equal(round.delivered, 1);
  assert.deepEqual(way, { arrow: -1, goal: 'left' }, 'after four seconds without way the arrow is back');
  await assertArrowPlace();
  passed('after the first delivery the line at the top, the arrow and the marked building name the way back; the arrow stands on the strips without cars, leaves behind the first lane and returns after 4 seconds without way');
  await context.close();
  await checkLateDelivery(goalLine);
}

// 一局在这 2.6 秒里结束：目标立刻回来，下一局从目标开始
async function checkLateDelivery(goalLine) {
  const { seed, script } = findLateDelivery();
  const { context, page, stepper } = await openGame('a first delivery at the end of the round', { parameters: { seed } });
  await startRound(page, stepper);
  await waitForClock(stepper);
  await playScript(page, stepper, script, async () => {}, {
    stops: [script.stepCount - 1],
    atStop: async () => assert.equal((await readRound(page)).goalLine, ENGLISH.nextPaneBack),
  });
  const { round, goalLine: lastLine } = await readRound(page);
  assert.ok(round.finished);
  assert.equal(lastLine, goalLine, 'the goal is back when the round ends');
  await stepToResult(stepper);
  await stepper.step(RESULT_HOLD_STEPS);
  await startNextRound(page, stepper);
  assert.notEqual((await readRound(page)).goalLine, ENGLISH.nextPaneBack, 'the next round starts with its goal');
  passed('a round that ends within the 2.6 seconds after the first delivery shows its goal again');
  await context.close();
}

// ---------- 第一局关着的车道、谁拉谁的箭头、卡车街地上的画 ----------
const PULL_ARROWS = ['pull-arrow-one', 'pull-arrow-two'];
// 一局里此刻看得见的、名称以 prefixes 里的一项开头的图形
const readImages = (page, prefixes) =>
  page.evaluate((names) => {
    const isListed = ({ type, texture, visible }) => type === 'Image' && visible && names.some((name) => texture.key.startsWith(name));
    return window.game.scene.getScene('play').children.list.filter(isListed).map(({ texture }) => texture.key).toSorted();
  }, prefixes);

// 用真实的按键让两个人轮流拉动搭档，第一条车道打开。atPull(player) 在玩家 player 拉着的时候执行
async function pullOpen(page, stepper, atPull = async () => {}) {
  for (const [player, code] of [[1, KEYS_TWO.right], [0, KEYS_ONE.left]]) {
    await page.keyboard.down(code);
    await stepper.step(6);
    await atPull(player);
    await stepper.stepUntil(`player ${player + 1} has pulled`, 3, (puller) => window.describeRound().round.closedLane?.puller !== puller, player);
    await page.keyboard.up(code);
  }
  assert.equal((await readRound(page)).round.closedLane, null, 'two pulls open the lane');
}

async function checkClosedLane() {
  const { context, page, stepper } = await openGame('the closed lane');
  const { pullTaskOne, pullTaskTwo, newPulls, pulledWords, carsComing, lessonWalk, keysSteerPlayerOne, keysSteerPlayerTwo } = ENGLISH;
  const walkLesson = (control) => fillText(lessonWalk, { control });
  const SIGNS = ['lane-barrier', 'lane-fence'];
  await startRound(page, stepper);
  assert.deepEqual(await readImages(page, SIGNS), ['lane-barrier', 'lane-barrier', 'lane-fence'], 'the barriers and the fence stand while the name shows');
  assert.ok(!(await readTexts(page, 'play')).includes(pullTaskTwo), 'the task waits for the name of the street to leave');
  await waitForClock(stepper);
  await stepper.step(2);
  await assertShows(page, 'play', newPulls);
  assert.deepEqual(await readImages(page, PULL_ARROWS), ['pull-arrow-two'], 'before anyone moves, the arrow already shows player two the way');

  const tasks = [
    { task: pullTaskOne, other: pullTaskTwo, lessons: [walkLesson(keysSteerPlayerOne), null], poses: ['tow', 'pull'] },
    { task: pullTaskTwo, other: pullTaskOne, lessons: [null, walkLesson(keysSteerPlayerTwo)], poses: ['pull', 'tow'] },
  ];
  await pullOpen(page, stepper, async (player) => {
    const { task, other, lessons, poses } = tasks[player];
    await assertShows(page, 'play', task);
    assert.ok(!(await readTexts(page, 'play')).includes(other), 'one task shows at a time');
    const { round, lessons: shownLessons, poses: shownPoses, words, way } = await readRound(page);
    assert.deepEqual(shownLessons, lessons, 'only the player whose turn it is sees the walking lesson');
    assert.deepEqual(shownPoses, poses);
    assert.deepEqual(await readImages(page, PULL_ARROWS), [PULL_ARROWS[player]], 'the arrow on the ground names the player who pulls');
    assert.equal(way.arrow, null, 'no arrow leads into the closed lane');
    assert.equal(round.secondsLeft, TUNING.roundSeconds, 'the clock waits');
    if (player === 0) assert.deepEqual(words, [pulledWords], 'the pulled partner reads what happened');
  });
  const { words } = await readRound(page);
  assert.ok(words.includes(pulledWords) && words.includes(carsComing), `the second pull shows its words and the opening: ${words}`);
  const texts = await readTexts(page, 'play');
  for (const gone of [pullTaskOne, pullTaskTwo, newPulls]) assert.ok(!texts.includes(gone), `"${gone}" leaves with the opening`);
  await stepper.step(0.4 * STEPS_PER_SECOND);
  assert.deepEqual(await readImages(page, ['lane-fence']), ['lane-fence'], 'the fence stays for a moment');
  await stepper.step(TUNING.closedLane.openingSeconds * STEPS_PER_SECOND);
  assert.deepEqual(await readImages(page, ['lane-fence']), []);
  // Phaser 的 tween 跟着实际的时间前进，所以路障在实际的 0.3 秒之后离开
  await waitFor(page, () => {
    window.stepGame();
    return window.game.scene.getScene('play').closedLane.barriers.every(({ visible }) => !visible);
  });
  assert.ok((await readRound(page)).round.secondsLeft < TUNING.roundSeconds, 'the clock runs');

  // 两个人对拉的时候有两个箭头；走向同一边的时候没有
  await page.keyboard.down(KEYS_ONE.left);
  await page.keyboard.down(KEYS_TWO.right);
  await stepper.step(6);
  assert.deepEqual(await readImages(page, PULL_ARROWS), PULL_ARROWS, 'two who pull against each other see both arrows');
  await page.keyboard.up(KEYS_ONE.left);
  await page.keyboard.up(KEYS_TWO.right);
  await page.keyboard.down(KEYS_ONE.up);
  await page.keyboard.down(KEYS_TWO.up);
  await stepper.step(6);
  assert.deepEqual(await readImages(page, PULL_ARROWS), [], 'two who walk the same way see none');
  await page.keyboard.up(KEYS_ONE.up);
  await page.keyboard.up(KEYS_TWO.up);
  await stepToResult(stepper);
  await stepper.step(RESULT_HOLD_STEPS);

  await startNextRound(page, stepper);
  assert.equal((await readRound(page)).round.closedLane, null, 'the second round starts open');
  assert.deepEqual(await readImages(page, SIGNS), []);
  await stepToResult(stepper);
  await stepper.step(RESULT_HOLD_STEPS);
  await startNextRound(page, stepper);
  await checkTruckPaint(page);
  await checkTurnLessonStays(page, stepper);
  await context.close();

  // 没有人按键：时间到了，车道自己打开
  const silent = await openGame('a silent pair at the closed lane');
  await startRound(silent.page, silent.stepper);
  await waitForClock(silent.stepper);
  await silent.stepper.step((TUNING.closedLane.longestSeconds - 0.5) * STEPS_PER_SECOND);
  await assertShows(silent.page, 'play', pullTaskTwo);
  await silent.stepper.step(STEPS_PER_SECOND);
  const { round: opened, words: openingWords } = await readRound(silent.page);
  assert.equal(opened.closedLane, null);
  assert.deepEqual(openingWords, [carsComing]);
  await silent.context.close();
  passed('the first round starts behind a closed lane: the task, the lesson and the arrow name the player whose turn it is, two pulls open it, a silent pair is let through after 20 seconds, and the next round starts open');
}

// 第一次到卡车街，街名显示着：两条卡车道的地上画着过不去与过得去的玻璃，没有文字碰到它
async function checkTruckPaint(page) {
  const paint = ['glass-too-wide', 'glass-fits', 'lane-edge-tight'];
  assert.deepEqual(await readImages(page, paint), ['glass-fits', 'glass-fits', 'glass-too-wide', 'glass-too-wide', ...Array(4).fill('lane-edge-tight')]);
  await assertShows(page, 'play', ENGLISH.newTrucks);
  const covering = await page.evaluate(() => {
    const play = window.game.scene.getScene('play');
    const glasses = play.children.list.filter(({ type, texture }) => type === 'Image' && texture.key.startsWith('glass-')).map((glass) => glass.getBounds());
    const covers = (box) => glasses.some((glass) => box.left < glass.right && box.right > glass.left && box.top < glass.bottom && box.bottom > glass.top);
    return play.banner.filter((text) => covers(text.getBounds())).map(({ text }) => text);
  });
  assert.deepEqual(covering, [], 'the banner leaves the paint free');
  passed('on Truck Street the lanes show the pane that is too wide and the pane that fits while the name of the street shows');
}

// 还没有转过玻璃的两个人在卡车道里被碰到两次：转玻璃的教学留着
async function checkTurnLessonStays(page, stepper) {
  await waitForClock(stepper);
  const script = scriptHappenings({ roundName: 'truckStreet', seed: seedAfter(seedAfter(7)), names: ['worker', 'worker'], panesGiven: HELP.panesGiven });
  assert.equal(script.events.filter(({ type, cause }) => type === 'smash' && cause === 'worker').length, HINTS.smashesToRecall);
  const played = await playScript(page, stepper, script);
  assert.deepEqual(played, asJson(script.round));
  const { lessons } = await readRound(page);
  assert.deepEqual(lessons, [ENGLISH.keysSteerPlayerOne, ENGLISH.keysSteerPlayerTwo].map((control) => fillText(ENGLISH.lessonTurn, { control })), 'the lesson of the turn stays after two people were hit');
  passed('on Truck Street the lesson of the turn stays until the pair has turned, also after two people were hit');
}

// ---------- 站着不动、手臂用完力气、教学再次出现、街让出一块、转玻璃的后一半 ----------
async function checkHelp() {
  const scriptSecond = (seed) => scriptHappenings({ roundName: SITTING_ROUNDS[1], seed: seedAfter(seed), names: ['passedUnder', 'armsGaveOut', 'low'] });
  // 一共打碎两次，都是玻璃太低。第一次的时候手臂正在休息，在这之前有车从玻璃下面开过
  const isWanted = ({ events }) => {
    const smashes = events.filter(({ type }) => type === 'smash');
    const [first] = smashes;
    const tired = events.find(({ type }) => type === 'tired');
    const isResting = tired !== undefined && first.step > tired.step && first.step - tired.step < TUNING.lift.tiredSeconds * STEPS_PER_SECOND;
    return smashes.length === 2 && isResting && events.some(({ type, step }) => type === 'passedUnder' && step < first.step);
  };
  // 第三局，以及转玻璃的前一半与后一半做到的步数
  const scriptThird = (seed) => {
    let turnWatch = createTurnWatch();
    const turnSteps = { turned: null, done: null };
    const script = scriptRound({
      roundName: SITTING_ROUNDS[2],
      seed: seedAfter(seedAfter(seed)),
      plan: 'choose',
      panesGiven: HELP.panesGiven,
      onStep(round, stepCount) {
        turnWatch = watchTurn(turnWatch, round);
        if (turnWatch.turned) turnSteps.turned ??= stepCount;
        if (turnWatch.done) turnSteps.done ??= stepCount;
      },
    });
    return { script, turnSteps };
  };
  // 两个人并排走过卡车道之后还要过小汽车道；最多打碎一次，所以没有教学再次出现
  const hasBothHalves = ({ script, turnSteps }) => turnSteps.done > turnSteps.turned && script.events.filter(({ type }) => type === 'smash').length <= 1;
  const seed = Array.from({ length: 2000 }, (unused, index) => index + 1).find((candidate) => isWanted(scriptSecond(candidate)) && hasBothHalves(scriptThird(candidate)));
  assert.notEqual(seed, undefined, 'one of the seeds plays both wanted rounds');
  const { context, page, stepper } = await openGame('help', { parameters: { seed } });
  await startRound(page, stepper);
  await waitForClock(stepper);
  // 车道关着的时候只有轮到的人的教学有边框，指路的箭头在车道打开之后才出现
  await stepper.step((HINTS.standSeconds + 0.2) * STEPS_PER_SECOND);
  const waiting = await readRound(page);
  assert.deepEqual({ arrow: waiting.way.arrow, frame: waiting.lessonFrameShows }, { arrow: null, frame: true }, 'a pair that waits at the closed lane sees the frame and no arrow');
  await pullOpen(page, stepper);
  await stepper.step((HINTS.noWaySeconds - 0.2) * STEPS_PER_SECOND);
  assert.equal((await readRound(page)).way.arrow, null);
  await stepper.step(0.4 * STEPS_PER_SECOND);
  const standing = await readRound(page);
  assert.equal(standing.way.arrow, 1, 'a pair that stands at the open lane sees the arrow after 4 seconds');
  assert.equal(standing.lessonFrameShows, false);
  await stepper.step((HINTS.standSeconds - HINTS.noWaySeconds) * STEPS_PER_SECOND);
  assert.equal((await readRound(page)).lessonFrameShows, true, 'after 5 seconds the lesson is framed');
  await page.keyboard.down(KEYS_ONE.up);
  await stepper.step(6);
  assert.equal((await readRound(page)).lessonFrameShows, false, 'the frame leaves with the first step');
  await page.keyboard.up(KEYS_ONE.up);
  await stepToResult(stepper);
  await stepper.step(RESULT_HOLD_STEPS);

  await startNextRound(page, stepper);
  assert.equal((await readRound(page)).panesGiven, 0, 'one lost round gives nothing');
  await waitForClock(stepper);
  const script = scriptSecond(seed);
  const smashSteps = script.events.filter(({ type }) => type === 'smash').map(({ step }) => step);
  const tiredStep = script.events.find(({ type }) => type === 'tired').step;
  // 两个人在同一步举起，所以也在同一步变累
  const tiringStep = script.events.findLast(({ type, step }) => type === 'tiring' && step < tiredStep).step;
  const liftLessons = [ENGLISH.keySpace, ENGLISH.keyEnter].map((control) => fillText(ENGLISH.lessonLift, { control }));
  await playScript(page, stepper, script, async () => {}, {
    stops: [tiringStep - 1, tiringStep, tiredStep, ...smashSteps],
    atStop: async (stop) => {
      const { words, poses, lessons } = await readRound(page);
      if (stop === tiringStep - 1) assert.ok(!words.includes(ENGLISH.armsTired) && !poses.some((pose) => pose.endsWith('Tired')), `nobody is tired before: ${words}, ${poses}`);
      if (stop === tiringStep) {
        assert.deepEqual(words, [ENGLISH.armsTired, ENGLISH.armsTired], 'the words stand at each player while the glass is still up');
        assert.ok(poses.every((pose) => pose.endsWith('Tired')), `both heads hang: ${poses}`);
      }
      if (stop === tiredStep) assert.deepEqual(words, [ENGLISH.smashArms, ENGLISH.smashArms], 'the words say that the arms gave out');
      if (smashSteps.includes(stop)) {
        const marks = await page.evaluate(() => window.game.scene.getScene('play').street.marks.map(({ visible }) => visible));
        assert.deepEqual(marks, [false, false], 'no warning stands beside the words of a smash');
      }
      if (stop === smashSteps[0]) {
        assert.ok(words.includes(ENGLISH.smashArms) && !words.includes(ENGLISH.smashLow), `the smash names the arms: ${words}`);
        assert.deepEqual(lessons, [null, null], 'every lesson is learned');
      }
      if (stop === smashSteps[1]) {
        assert.ok(words.includes(ENGLISH.smashLow), `the smash names the low pane: ${words}`);
        assert.deepEqual(lessons, liftLessons, 'the second smash of one kind brings its lesson back');
      }
    },
  });
  await stepToResult(stepper);
  await stepper.step(RESULT_HOLD_STEPS);

  await startNextRound(page, stepper);
  await assertShows(page, 'play', ENGLISH.givenOne);
  await assertShows(page, 'play', ENGLISH.newTrucks);
  const third = await readRound(page);
  assert.deepEqual([third.panesGiven, third.round.panesNeeded], [1, 1], 'after two lost rounds the street asks for one pane fewer');
  await waitForClock(stepper);
  const { script: turnScript, turnSteps } = scriptThird(seed);
  const steerLessons = (textKey) => [ENGLISH.keysSteerPlayerOne, ENGLISH.keysSteerPlayerTwo].map((control) => fillText(ENGLISH[textKey], { control }));
  assert.deepEqual(third.lessons, steerLessons('lessonTurn'));
  const played = await playScript(page, stepper, turnScript, async () => {}, {
    stops: [turnSteps.turned, turnSteps.done],
    atStop: async (stop) => {
      const { lessons } = await readRound(page);
      if (stop === turnSteps.turned) assert.deepEqual(lessons, steerLessons('lessonTurnBack'), 'behind the first truck lane the lesson says its second half');
      else assert.deepEqual(lessons, [null, null], 'the lesson leaves with the car lane');
    },
  });
  assert.deepEqual(played, asJson(turnScript.round));
  await stepToResult(stepper);
  const { panesGiven, panesNeeded, sitting } = await readResult(page);
  assert.deepEqual([panesGiven, panesNeeded, sitting.lossesInRow], [1, 1, turnScript.round.won ? 0 : 3], 'the result holds the number of panes asked for');
  passed('a standing pair sees the arrow and the framed lesson; tired arms change the figure, say so and name the smash; a second low pane brings the lesson back; two lost rounds take one pane away; the turn has its second half');
  await context.close();
}

const CHECKS = {
  title: checkTitle,
  versions: checkSecondVersions,
  outcomes: checkOutcomes,
  smashes: checkHappenings,
  way: checkWay,
  closed: checkClosedLane,
  help: checkHelp,
  pause: checkPause,
  calm: () => checkMotion('reduce'),
  motion: () => checkMotion('no-preference'),
  realtime: checkRealTime,
  drawing: checkDrawing,
  frame: () => checkFrame('plain', ''),
  sandbox: () => checkFrame('sandboxed', 'sandbox="allow-scripts allow-same-origin"'),
  ...Object.fromEntries(LOCALES.map((locale) => [`touch-${locale}`, () => checkTouch(locale, PHONE_VIEWPORT)])),
  'touch-desktop': () => checkTouch('en', { width: 1280, height: 800 }),
};
const chosen = process.argv.length > 2 ? process.argv.slice(2) : Object.keys(CHECKS);

try {
  // 用实际时间的一局在别的检查之后进行，别的页面不占用它的时间
  await Promise.all(chosen.filter((name) => name !== 'realtime').map((name) => CHECKS[name]()));
  if (chosen.includes('realtime')) await CHECKS.realtime();
  console.log(`\nbrowser checks passed in ${((performance.now() - startedAt) / 1000).toFixed(1)} seconds: no page errors, console errors or failed requests along the way`);
} finally {
  await browser.close();
  await server.close();
}
