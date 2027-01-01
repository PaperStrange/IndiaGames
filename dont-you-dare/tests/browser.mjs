// 用真实的键盘、鼠标与触摸事件玩 build 出来的游戏（先运行 npm run build）。
// 通过说明：两个玩家各用自己的键同时操作，瓷器、标记与教学的画面始终符合规则，开始、暂停、继续、重新开始可以用键盘也可以用手指，
// 减少动态效果时画面静止，同样的操作在浏览器里与在 Node 里得到同样的一局。它证明不了游戏好玩。
// 时间几乎都由检查一步一步推进（page.mjs 的 takeOverTime），所以慢的机器得到同样的结果。最后两部分使用实际时间。
// 计数、第三局、T 键与 N 键、单人的一局由 sitting-browser.mjs 检查，文字之间的距离由 layout-browser.mjs 检查。
import assert from 'node:assert/strict';
import { fileURLToPath } from 'node:url';
import { isDeepStrictEqual } from 'node:util';
import pLimit from 'p-limit';
import { chromium } from 'playwright';
import { preview } from 'vite';
import { CHINA_TEXTURES, MARK_TEXTURES } from '../src/art.js';
import { nextLesson } from '../src/lessons.js';
import { LOCALES, resources } from '../src/locales.js';
import { MODE_PLAYER_COUNTS, OFFERED_MODES, ROLE_GOAL_KEYS } from '../src/modes.js';
import { breakValue, CHINA_STATES, kindOf, roundResult, slotX, step as stepRules } from '../src/rules.js';
import { STEP_MILLISECONDS, STEPS_PER_SECOND } from '../src/steps.js';
import { SECOND_VERSIONS, tuneRound, TUNING } from '../src/tuning.js';
import { ACT_KEY_NAMES, createBots, OPENING_SECONDS, PLAYER_KEYS, readResult, readRound } from './game.mjs';
import { FLOORS, PHONE_VIEWPORT } from './look-measures.mjs';
import { openStepped, openTitle, watch, watchAudio } from './page.mjs';
import {
  assertBuildIsCurrent,
  builtFileUrl,
  chooseMode,
  createKeyHolder,
  fillText,
  isSceneActive,
  lessonWords,
  playToEnd,
  startRound,
  stepToResult,
  stepUntilAllCanAct,
  stepUntilPrompt,
} from './play.mjs';

assertBuildIsCurrent('dist');
const startedAt = performance.now();
const WORLD = TUNING.view;
const DESKTOP = { width: 1280, height: 720 };
const MIDDLE = { x: WORLD.width / 2, y: WORLD.height / 2 };
const DUO_KEYS = PLAYER_KEYS.duo;
// 第一局里玩家 1 是猫，玩家 2 是管家
const [CAT_KEYS, BUTLER_KEYS] = DUO_KEYS;
const PLAYER_INDEXES = [0, 1];
const SECONDS_PER_STEP = STEP_MILLISECONDS / 1000;
// 整整一局里 bot 每 8 步决定一次操作
const STEPS_PER_DECISION = 8;
// 触摸目标在横屏手机上的尺寸下限；文字的下限是 FLOORS.textCssPixels
const SMALLEST_TARGET_CSS_PIXELS = 44;
// 等待实际时间里的一件事，最多这么多毫秒
const STALL_MILLISECONDS = 60000;
const english = resources.en.translation;
const passed = (label) => console.log(`ok   ${label}`);

// 一件没有人碰的瓷器从摇晃到新的一件站好，最多经过这么多秒的游戏时间
const LONGEST_CHINA_SECONDS = Math.ceil(TUNING.rockingSeconds + TUNING.fallingSeconds + TUNING.restockSeconds) + 1;
// 接住的瓷器在 caught 的最后这么多秒里可以离开托盘
const RETURNING_SECONDS = 0.35;
// 从旁边经过管家的瓷器最多离开自己的位置这么远
const LARGEST_SIDESTEP = 110;
// 瓷器的底部在这个高度的时候到了托盘与手套的旁边
const TRAY_TOUCH_Y = 525;
// 管家抛回去的瓷器最多比它站着的时候高这么多
const HIGHEST_TOSS = 20;

const secondsToSteps = (seconds) => Math.ceil(seconds * STEPS_PER_SECOND);
// 推这么多步的瓷器还没有开始摇晃
const EARLY_PUSH_STEPS = Math.floor(TUNING.push.rockSeconds * 0.6 * STEPS_PER_SECOND);
const goalWords = (role, count, lang = 'en') => fillText(resources[lang].translation[ROLE_GOAL_KEYS[role]], { count });
const shortName = (mode, index) => (index < MODE_PLAYER_COUNTS[mode] ? fillText(english.playerShort, { number: index + 1 }) : english.computerShort);
const fullName = (index) => fillText(english.playerName, { number: index + 1 });

// ---------- 读取画面 ----------

// 一个 scene 上看得见的全部文字
const readTexts = (page, sceneKey) =>
  page.evaluate(
    (key) => window.game.scene.getScene(key).children.list.filter(({ type, visible }) => type === 'Text' && visible).map(({ text }) => text),
    sceneKey,
  );

// 标题画面上每个玩家的准备情况，以及选中的 mode
const readTitle = (page) =>
  page.evaluate(() => {
    const { mode, seats } = window.game.scene.getScene('title');
    return { mode, ready: seats.map(({ ready }) => ready) };
  });

// scene 上一个控件中心的 world 坐标，path 是它在 scene 上的位置，例如 ['modeButtons', 'solo']
const readCentre = (page, sceneKey, ...path) =>
  page.evaluate(
    ([key, names]) => {
      const { x, y } = names.reduce((owner, name) => owner[name], window.game.scene.getScene(key)).getCenter();
      return { x, y };
    },
    [sceneKey, path],
  );

const readMuteTexture = (page, sceneKey) => page.evaluate((key) => window.game.scene.getScene(key).muteControl.texture.key, sceneKey);

// 这一刻场地上说明事件的文字，例如 "SMASH!"
const readEventWords = (page) => page.evaluate(() => window.describeEffects().effects.map(({ object }) => object.text ?? null).filter((words) => words !== null));

// 在页面里执行：正在进行的一局画在屏幕上的样子。china、warnings 与 shadows 按位置排列
function describePicture() {
  const play = window.game.scene.getScene('play');
  const placeOf = ({ x, y, visible }) => ({ x, y, visible });
  return {
    china: play.chinaImages.map(({ x, y, depth, angle, scaleX, visible, texture }) => ({
      x,
      y,
      angle,
      scale: scaleX,
      visible,
      texture: texture.key,
      isBeforeButler: depth > play.tray.depth && depth > play.people.butler.figure.depth,
    })),
    warnings: play.warnings.map(({ visible, scaleX }) => ({ visible, scale: scaleX })),
    shadows: play.shadows.map(({ visible }) => visible),
    marks: play.marks.map(({ texture }) => texture.key),
    shardCount: play.shards.length,
    figureX: { cat: play.people.cat.figure.x, butler: play.people.butler.figure.x },
    paw: placeOf(play.paw),
    tray: placeOf(play.tray),
    arm: placeOf(play.arm),
    shelfY: play.shelf.y,
    time: play.timeText.text,
    rushSign: play.rushSign.visible ? play.rushSign.text : null,
    rushNotice: play.rushNotice.visible ? play.rushNotice.text : null,
  };
}
const readPicture = (page) => page.evaluate(() => window.describePicture());

// 在页面里执行：slot 的瓷器与管家、他的托盘共有多少个不透明的像素。画在一张 world 大小的 canvas 上数出来
function countSharedPixels(slot) {
  const play = window.game.scene.getScene('play');
  const { width, height } = play.scale;
  const draw = (objects) => {
    const canvas = new OffscreenCanvas(width, height);
    const context = canvas.getContext('2d');
    for (const { texture, displayOriginX, displayOriginY, flipX, x, y, rotation, scaleX, scaleY } of objects) {
      const source = texture.getSourceImage();
      context.setTransform(1, 0, 0, 1, x, y);
      context.rotate(rotation);
      context.scale(scaleX, scaleY);
      context.translate(-displayOriginX, -displayOriginY);
      // Phaser 在图形自己的矩形里左右翻转
      if (flipX) context.transform(-1, 0, 0, 1, source.width, 0);
      context.drawImage(source, 0, 0);
    }
    return context.getImageData(0, 0, width, height).data;
  };
  const china = draw([play.chinaImages[slot]]);
  const butler = draw([play.people.butler.figure, play.tray]);
  let count = 0;
  for (let index = 3; index < china.length; index += 4) if (china[index] > 127 && butler[index] > 127) count += 1;
  return count;
}

// 一张图的边缘上有不透明的像素，说明图形在那里被切断。手臂的下端藏在管家的肩膀里，
// 圆点、静音控件与标记由 graphics 画满自己的 texture，文字的底板也画满自己的 texture
const FULL_TEXTURES = ['arm', 'spark', 'burst', 'wait-dot', 'wait-dot-lit', 'sound-on', 'sound-off', 'refused'];
function listCutDrawings(fullTextures) {
  const isNamed = (key) => /^[a-z]+(-[a-z0-9]+)*$/.test(key) && !/^[0-9a-f]{8}-/.test(key);
  return window.game.textures.getTextureKeys().filter((key) => {
    const source = window.game.textures.get(key).getSourceImage();
    if (!isNamed(key) || fullTextures.includes(key) || !(source instanceof HTMLCanvasElement)) return false;
    const { width, height } = source;
    const context = source.getContext('2d');
    return [[0, 0, 1, height], [width - 1, 0, 1, height], [0, 0, width, 1], [0, height - 1, width, 1]].some((edge) => context.getImageData(...edge).data.some((value, index) => index % 4 === 3 && value > 0));
  });
}

// 打开 build，检查能够用 readPicture 读取场地
async function openGame(page, parameters, stepsPerDrawing) {
  await page.addInitScript(`window.describePicture = ${describePicture}; window.countSharedPixels = ${countSharedPixels};`);
  return openStepped(page, builtFileUrl('dist', { lang: 'en', ...parameters }), stepsPerDrawing);
}

// world 坐标换算成页面坐标。target 是 page，或者 page 里包含游戏的 frame
async function toPagePoint(target, { x, y }) {
  const box = await target.locator('canvas').boundingBox();
  return { x: box.x + (x / WORLD.width) * box.width, y: box.y + (y / WORLD.height) * box.height };
}

async function click(page, worldPoint) {
  const { x, y } = await toPagePoint(page, worldPoint);
  await page.mouse.click(x, y);
}

async function tap(page, worldPoint) {
  const { x, y } = await toPagePoint(page, worldPoint);
  await page.touchscreen.tap(x, y);
}

// 标题画面上属于玩家 index 的一侧，这个位置上没有别的控件
const seatPoint = (index) => ({ x: WORLD.width * (0.25 + index * 0.5), y: WORLD.height * 0.6 });

// ---------- 规则与画面一致 ----------

const marksOf = (broken, goalBroken) => Array.from({ length: goalBroken }, (unused, index) => (index < broken ? MARK_TEXTURES.broken : MARK_TEXTURES.whole));

// 在爪子的高度上，最窄的瓷器的侧面离中央 24 像素，爪尖的描边从那里向里盖住 8 像素
const CHINA_SIDE = { nearest: 20, farthest: 30 };

// 场地上的每个图形都符合规则。round 见 describeRound，picture 见 describePicture，restY 是瓷器站着时的高度
function assertShownByRules(round, picture, tuning, restY, label) {
  assert.deepEqual(picture.marks, marksOf(round.broken, tuning.goalBroken), `${label}: ${round.broken} of the marks at the top are broken, from the left`);
  const value = breakValue(round, tuning);
  assert.equal(picture.rushSign, value === 1 ? null : `×${value}`, `${label}: beside the marks stands what a break counts`);
  assert.equal(picture.time, fillText(english.time, { seconds: Math.ceil(round.secondsLeft) }), `${label}: the clock`);
  assert.deepEqual(picture.figureX, { cat: round.cat.x, butler: round.butler.x }, `${label}: the cat and the butler stand where the rules say`);
  assert.equal(picture.paw.visible, round.cat.slot !== null, `${label}: the paw shows while the cat pushes`);
  const isOver = round.winner !== null;
  const isHolding = round.butler.slot !== null && !isOver;
  assert.deepEqual([picture.arm.visible, picture.tray.visible], [isHolding, true], `${label}: the butler shows the arm while holding, and always the tray`);
  if (round.cat.slot !== null) {
    const distance = Math.abs(picture.paw.x - slotX(round.cat.slot, tuning));
    assert.ok(distance >= CHINA_SIDE.nearest && distance <= CHINA_SIDE.farthest, `${label}: the paw touches the side of the pushed china, ${distance} px from its middle`);
  }
  if (isHolding) assert.equal(picture.arm.x, slotX(round.butler.slot, tuning), `${label}: the arm is under the held china`);

  round.china.forEach(({ state, pushSeconds, secondsLeft, holder }, slot) => {
    const at = `${label}: the china at place ${slot + 1} is ${state}`;
    const { x, y, angle, visible, texture, isBeforeButler } = picture.china[slot];
    // 胜负已定之后，半空的瓷器与惊叹号怎样离开由 moments-browser.mjs 检查
    if (isOver && state !== 'standing') {
      assert.deepEqual([picture.warnings[slot].visible, picture.shadows[slot]], [false, false], `${at} when the round is over, and it has no warning and no shadow`);
      return;
    }
    const isLoose = state === 'rocking' || state === 'falling';
    const isAlarming = state === 'rocking' && round.butler.slot !== slot;
    assert.equal(picture.warnings[slot].visible, isAlarming, `${at}${round.butler.slot === slot ? ' and held' : ''}, so its warning ${isAlarming ? 'shows' : 'is hidden'}`);
    assert.equal(picture.shadows[slot], state === 'falling', `${at}, so its shadow ${state === 'falling' ? 'shows' : 'is hidden'}`);
    // 新的瓷器在这段时间的末尾出现，所以只检查更早的时刻
    if (state === 'empty') {
      if (secondsLeft > tuning.restockSeconds / 2) assert.equal(visible, false, `${at} and hidden`);
      return;
    }
    assert.equal(visible, true, `${at} and visible`);
    assert.equal(texture, CHINA_TEXTURES[kindOf(slot)][isLoose ? 'loose' : 'steady'], at);
    // 掉落的与接住的瓷器从头到尾在管家的前面，垫子上的瓷器与垫子一样在他的后面
    assert.equal(isBeforeButler, state === 'falling' || holder === 'tray', `${at}${holder === null ? '' : ` by the ${holder}`}, so it is drawn on its side of the butler`);
    // 接住的瓷器在最后的一段时间里从托盘回到架子上
    if (holder === 'tray') {
      if (secondsLeft > RETURNING_SECONDS) assert.ok(Math.abs(x - round.butler.x) <= tuning.butler.trayReach, `${at}, and it stands on the tray`);
    } else if (state === 'falling' || holder === 'cushion') {
      // 管家站在旁边却够不着的时候，掉落的瓷器让到他的托盘的旁边
      assert.ok(Math.abs(x - slotX(slot, tuning)) <= LARGEST_SIDESTEP, `${at}, near its place`);
    } else assert.equal(x, slotX(slot, tuning), `${at}, and its place`);
    // 滑回去的最后一刻，pushSeconds 只剩下取整的误差，瓷器已经在原来的位置
    const isAtRest = state === 'standing' || (state === 'pushed' && pushSeconds < SECONDS_PER_STEP / 1000);
    if (isAtRest) assert.deepEqual([Math.round(y * 1000) / 1000, angle], [restY, 0], `${at} at rest`);
    else if (state === 'caught') assert.ok(y > restY - HIGHEST_TOSS, `${at}, and its way back to the shelf passes only a little above it`);
    else assert.ok(y > restY, `${at}, nearer to the edge or lower than at rest`);
  });
}

// 从现在起在每一步之后记录正在进行的一局：describeRound 与 describePicture 的内容，再加上这一步的效果
const startRecording = (page) =>
  page.evaluate(() => {
    const frames = [];
    const effectIds = new Map();
    window.roundFrames = frames;
    window.game.events.on('poststep', () => {
      if (!window.game.scene.isActive('play')) return;
      const play = window.game.scene.getScene('play');
      const { particleCount, effects } = window.describeEffects();
      const { width, height } = window.game.config;
      const { tuning, ...round } = window.describeRound();
      frames.push({
        round,
        picture: window.describePicture(),
        particleCount,
        tweenCount: play.tweens.getTweens().length,
        isShaking: play.cameras.main.shakeEffect.isRunning,
        effects: effects.map(({ object, kind }) => {
          if (!effectIds.has(object)) effectIds.set(object, effectIds.size);
          const { left, right, top, bottom } = object.getBounds();
          const isInside = left >= 0 && top >= 0 && right <= Number(width) && bottom <= Number(height);
          return { id: effectIds.get(object), kind, words: object.text ?? null, x: object.x, y: object.y, alpha: object.alpha, scale: object.scaleX, isInside };
        }),
      });
    });
  });

// 几千步的记录作为一个字符串传过来，Playwright 因此不逐一检查里面的每个值
const readFrames = async (page) => JSON.parse(await page.evaluate(() => JSON.stringify(window.roundFrames)));

// 一件瓷器碎掉时的文字，value 是它算几件
const smashWords = (value) => (value === 1 ? english.smash : `${english.smash} ×${value}`);
const rushWords = fillText(english.rush, { seconds: TUNING.rush.seconds, value: TUNING.rush.breakValue });
const countBreaks = (before, now) => now.china.filter(({ state }, slot) => state === 'empty' && before.china[slot].state === 'falling').length;

// 两步之间发生的事，与这件事显示片刻的文字
function wordsOfChange(before, now, tuning) {
  const words = [];
  if (before.introSecondsLeft > 0 && now.introSecondsLeft === 0) words.push(english.go);
  if (countBreaks(before, now) > 0) words.push(smashWords(breakValue(now, tuning)));
  const isCatch = now.china.some(({ holder }, slot) => holder === 'tray' && before.china[slot].holder === null);
  if (isCatch) words.push(english.caught);
  if (now.saved - before.saved > (isCatch ? 1 : 0)) words.push(english.putBack);
  return words;
}

// 一局的每一步：图形符合规则，每件事显示自己的文字，每个人的教学只跟随他的角色做到的事，并且留在他那一侧
function assertRecordedRound(frames, mode, label) {
  const personCount = MODE_PLAYER_COUNTS[mode];
  const tuning = tuneRound('plain');
  const restY = frames[0].picture.china[0].y;
  const done = new Set();
  const seenStates = new Set();
  const seenWords = new Set();
  const sideWidth = WORLD.width / 2;
  let breakCount = 0;
  frames.forEach(({ round, picture, effects }, position) => {
    const at = `${label}, ${round.secondsLeft.toFixed(2)} s left`;
    assertShownByRules(round, picture, tuning, restY, at);
    for (const { state } of round.china) seenStates.add(state);
    const before = position === 0 ? round : frames[position - 1].round;
    breakCount += countBreaks(before, round);
    assert.equal(picture.shardCount, breakCount, `${at}: one heap of shards lies on the floor for each break`);
    if (breakValue(round, tuning) > breakValue(before, tuning)) assert.equal(picture.rushNotice, rushWords, `${at}: the start of the last seconds is told`);
    const changes = wordsOfChange(before, round, tuning);
    for (const words of changes) {
      seenWords.add(words);
      assert.ok(effects.some((effect) => effect.words === words), `${at}: "${words}" shows in the step in which it happens`);
    }
    for (const { words, isInside } of effects) assert.ok(words === null || isInside, `${at}: "${words}" stays inside the screen`);

    // 第一次摇晃教会按住，第二次摇晃教会放开
    round.china.forEach(({ state }, slot) => {
      if (state === 'rocking' && before.china[slot].state !== 'rocking') done.add(done.has('push') ? 'rock' : 'push');
    });
    if (changes.includes(english.caught)) done.add('catch');
    if (changes.includes(english.putBack)) done.add('putBack');
    round.players.forEach(({ role, tag, lesson }, index) => {
      assert.equal(tag, shortName(mode, index), `${at}: the word beside the ${role}`);
      if (index >= personCount) {
        assert.equal(lesson, null, `${at}: the computer has no lesson`);
        return;
      }
      const next = nextLesson(done, role, mode);
      // 最后几秒的通知使用教学的位置，教学等它消失
      assert.equal(lesson.text, next === undefined || picture.rushNotice !== null ? null : lessonWords(next, 'en', mode, index), `${at}: the lesson of player ${index + 1} follows what the ${role} did`);
      if (next === undefined) return;
      assert.ok(lesson.left >= index * sideWidth && lesson.right <= (index + 1) * sideWidth, `${at}: the lesson stays on the side of player ${index + 1}`);
    });
  });
  return { seenStates, seenWords };
}

// ---------- 用真实的按键走到一个位置 ----------

// 打开一局双人游戏，名字的时间已经过去。view() 返回此刻的 { round, picture }
async function openDuel(browser, label, { seed = 3, change = null } = {}) {
  const page = await browser.newPage({ viewport: DESKTOP });
  await watch(page, label);
  const stepper = await openGame(page, { seed, ...(change === null ? {} : { change }) }, Infinity);
  await startRound(page, stepper, 'duo');
  await stepUntilAllCanAct(stepper);
  const hold = createKeyHolder(page);
  const read = () => readRound(page);
  const view = async () => ({ round: await read(), picture: await readPicture(page) });

  // 玩家 index 用自己的方向键走到 x，误差不到一步
  const walkTo = async (index, x) => {
    const { players, tuning } = await read();
    const { role, x: from } = players[index];
    await hold(new Set([x > from ? DUO_KEYS[index].right : DUO_KEYS[index].left]));
    await stepper.step(Math.round(Math.abs(x - from) / (tuning[role].speed * SECONDS_PER_STEP)));
    await hold(new Set());
  };
  // 一步一步前进，直到一个位置的瓷器到达 state
  const untilChina = (slot, state) =>
    stepper.stepUntil(`the china at place ${slot + 1} is ${state}`, LONGEST_CHINA_SECONDS, ([place, wanted]) => window.describeRound().china[place].state === wanted, [slot, state]);
  // 一步一步前进，直到每一件瓷器都站在自己的位置上
  const untilAllRest = (restY) =>
    stepper.stepUntil(
      'every piece stands at its place',
      LONGEST_CHINA_SECONDS,
      (y) => window.describeRound().china.every(({ state }) => state === 'standing') && window.describePicture().china.every((image) => image.y === y),
      restY,
    );
  return { page, stepper, hold, read, view, walkTo, untilChina, untilAllRest };
}

// ---------- 各部分的检查 ----------

async function checkTitle(browser) {
  const page = await browser.newPage({ viewport: DESKTOP });
  await watch(page, 'title');
  const stepper = await openGame(page, { seed: 1 });
  const { step, stepUntil, waitForScene } = stepper;
  const waitForLanguage = async (lang) => {
    await stepUntil(`the page switches to ${lang}`, 1, (locale) => document.documentElement.lang === locale, lang);
    // 标题画面在下一步里重新创建
    await step(2);
  };

  // 数字键与点按按钮都选择 mode，它们不开始一局
  for (const choose of [(mode) => chooseMode(page, mode), async (mode) => click(page, await readCentre(page, 'title', 'modeButtons', mode))]) {
    for (const mode of OFFERED_MODES) {
      await choose(mode);
      await step(2);
      assert.deepEqual(await readTitle(page), { mode, ready: Array(MODE_PLAYER_COUNTS[mode]).fill(false) }, `${mode} is chosen`);
    }
  }
  passed(`the number keys and a click on a button choose ${OFFERED_MODES.join(' and ')}, and neither starts a round`);

  await chooseMode(page, 'duo');
  for (let press = 0; press < 2; press += 1) {
    await page.keyboard.press(CAT_KEYS.act);
    await step(2);
    assert.deepEqual(await readTitle(page), { mode: 'duo', ready: [true, false] }, 'player 1 alone starts no round for two');
  }
  const titleTexts = await readTexts(page, 'title');
  assert.ok(titleTexts.includes(english.seatReady), 'the side of player 1 says that player 1 is ready');
  for (const words of [shortName('duo', 1), english[ACT_KEY_NAMES[1]], english.startDuo]) assert.ok(titleTexts.includes(words), `the side of player 2 still shows "${words}" (${titleTexts.join(' | ')})`);
  for (const lang of ['ja', 'zh-Hans', 'en']) {
    await page.keyboard.press('KeyL');
    await waitForLanguage(lang);
    assert.deepEqual((await readTitle(page)).ready, [true, false], `${lang}: player 1 stays ready when the language changes`);
    assert.ok((await readTexts(page, 'title')).includes(resources[lang].translation.seatReady), `${lang}: the title screen is in this language`);
  }
  await page.keyboard.press(BUTLER_KEYS.act);
  await waitForScene('play');
  assert.deepEqual((await readRound(page)).players.map(({ role, tag }) => [role, tag]), [['cat', shortName('duo', 0)], ['butler', shortName('duo', 1)]], 'player 1 is the cat and player 2 the butler');
  passed('each player takes a seat by the own key, a seat outlives a change of the language by L, and the second seat starts the round');

  // 名字的时间：时钟静止，按键没有作用
  await step();
  const introWords = [
    english.roundPlain,
    `${shortName('duo', 0)}  ${goalWords('cat', TUNING.goalBroken)}`,
    `${shortName('duo', 1)}  ${goalWords('butler', TUNING.goalBroken)}`,
  ];
  const opening = await readTexts(page, 'play');
  for (const words of introWords) assert.ok(opening.includes(words), `the round opens with "${words}" (${opening.join(' | ')})`);
  const hold = createKeyHolder(page);
  await hold(new Set([CAT_KEYS.act, BUTLER_KEYS.left, BUTLER_KEYS.act]));
  await step(30);
  await hold(new Set([CAT_KEYS.right]));
  await step(30);
  await hold(new Set());
  const named = await readRound(page);
  assert.equal(named.secondsLeft, TUNING.roundSeconds, 'the clock stands still while the name shows');
  assert.deepEqual([named.cat.x, named.butler.x], [TUNING.cat.startX, TUNING.butler.startX], 'nobody walks while the name shows');
  assert.ok(named.china.every(({ state }) => state === 'standing'), 'nothing is pushed while the name shows');
  await stepUntil('the clock starts', Math.ceil(OPENING_SECONDS) + 1, () => window.describeRound().introSecondsLeft === 0);
  assert.ok((await readEventWords(page)).includes(english.go), 'the start of the clock says GO!');
  await step();
  const running = await readTexts(page, 'play');
  assert.ok(introWords.every((words) => !running.includes(words)), 'the name and the goals are gone once the clock runs');
  passed(`a round opens with ${OPENING_SECONDS} seconds of its name and the goal of each player, in which no key does anything`);
  await page.close();
}

async function checkKeys(browser) {
  const { page, stepper, hold, read, view, walkTo, untilChina, untilAllRest } = await openDuel(browser, 'keys');
  const { step } = stepper;
  const restY = (await readPicture(page)).china[0].y;
  // 猫离开架子的左端，所以两个方向都有空间
  await walkTo(0, slotX(2, TUNING));
  for (const [index, keys] of DUO_KEYS.entries()) {
    for (const [name, direction] of [['left', -1], ['right', 1]]) {
      const before = await read();
      await hold(new Set([keys[name]]));
      await step(12);
      await hold(new Set());
      const after = await read();
      await step(12);
      const stopped = await read();
      assert.ok((after.players[index].x - before.players[index].x) * direction > 20, `${keys[name]} moves player ${index + 1} to the ${name}`);
      assert.equal(stopped.players[index].x, after.players[index].x, `player ${index + 1} stops when ${keys[name]} is let go`);
      assert.equal(after.players[1 - index].x, before.players[1 - index].x, `${keys[name]} leaves player ${2 - index} alone`);
    }
  }
  passed('A, D and the two arrows each move their own player and leave the other alone');

  const before = await read();
  await hold(new Set([CAT_KEYS.right, BUTLER_KEYS.left]));
  await step(12);
  const both = await read();
  assert.ok(both.cat.x > before.cat.x + 20 && both.butler.x < before.butler.x - 20, 'both players walk at the same moment, each to the own side');
  await hold(new Set([CAT_KEYS.left, BUTLER_KEYS.left]));
  await step(120);
  assert.deepEqual([(await read()).cat.x, (await read()).butler.x], [TUNING.shelf.left, TUNING.shelf.left], 'both players stop at the end of the shelf');
  await hold(new Set());

  // 猫让第一件摇晃，再走到第二件；两个玩家同时按住动作键
  await hold(new Set([CAT_KEYS.act]));
  await untilChina(0, 'rocking');
  await hold(new Set());
  await walkTo(0, slotX(1, TUNING));
  await hold(new Set([CAT_KEYS.act, BUTLER_KEYS.act]));
  await step(12);
  const acting = await view();
  assert.deepEqual([acting.round.cat.slot, acting.round.butler.slot], [1, 0], 'the cat pushes the second piece while the butler holds the first');
  assert.ok(acting.picture.paw.visible && acting.picture.arm.visible, 'the paw and the arm show at the same moment');
  // 按住动作键的人站着，方向键没有作用
  await hold(new Set([CAT_KEYS.act, CAT_KEYS.right, BUTLER_KEYS.act, BUTLER_KEYS.right]));
  await step(10);
  const standing = await read();
  assert.deepEqual([standing.cat.x, standing.butler.x], [acting.round.cat.x, acting.round.butler.x], 'whoever pushes or holds stands still, with six keys in use');
  await untilChina(0, 'standing');
  assert.equal((await read()).saved, 1, 'the butler saves the first piece while the cat pushes the second');
  await hold(new Set());
  passed('both players walk at the same moment, and both act at the same moment: the cat pushes while the butler puts back');

  // 手边没有瓷器的按下：猫站在两件之间，管家的手边没有摇晃的瓷器
  await untilAllRest(restY);
  await walkTo(0, slotX(0, TUNING) + TUNING.shelf.gap / 2);
  for (const [index, { act }] of DUO_KEYS.entries()) {
    const quiet = await read();
    await page.keyboard.press(act);
    await step();
    const { players, china } = await read();
    const { refusal, x, slot } = players[index];
    assert.ok(refusal.shows && refusal.x === x && slot === null, `${act} with nothing in reach shows the refusal mark on player ${index + 1}`);
    assert.equal(players[1 - index].refusal.shows, false, `player ${2 - index} shows no mark`);
    assert.deepEqual(china, quiet.china, 'a refused press changes no china');
    await step(30);
    assert.equal((await read()).players[index].refusal.shows, false, 'the mark goes away');
  }
  passed('a press with nothing in reach shows a mark on the player who pressed, and changes nothing else');

  // 很慢的一帧：猫的动作键放开又按下，另一个玩家的键在同一帧里到达
  await walkTo(0, slotX(0, TUNING));
  await page.keyboard.down(CAT_KEYS.act);
  await step(10);
  await page.keyboard.up(CAT_KEYS.act);
  await page.keyboard.down(CAT_KEYS.act);
  await page.keyboard.down(BUTLER_KEYS.left);
  await step(10);
  assert.equal((await read()).cat.slot, 0, 'a key let go and pressed again within one frame stays held');
  await page.keyboard.up(CAT_KEYS.act);
  await page.keyboard.up(BUTLER_KEYS.left);
  await step();
  assert.equal((await read()).cat.slot, null, 'and it is let go afterwards');
  passed('several key events within one frame leave each key in its last state');
  await page.close();
}

async function checkCat(browser) {
  const { page, stepper, hold, view, untilChina, untilAllRest } = await openDuel(browser, 'the cat');
  const { step } = stepper;
  const { restockSeconds } = TUNING;
  const readFirst = async () => {
    const { round, picture } = await view();
    return { round, picture, piece: round.china[0], image: picture.china[0] };
  };
  const { image: atRest } = await readFirst();

  // 放开得太早：它滑回原来的位置
  await hold(new Set([CAT_KEYS.act]));
  await step(EARLY_PUSH_STEPS);
  const pushed = await readFirst();
  assert.equal(pushed.piece.state, 'pushed');
  assert.ok(pushed.image.y > atRest.y && pushed.picture.paw.visible, 'the pushed china moves to the edge under the paw');
  await hold(new Set());
  await step(4);
  const sliding = await readFirst();
  assert.ok(sliding.image.y > atRest.y && sliding.image.y < pushed.image.y, 'let go early, it slides back');
  assert.equal(sliding.picture.paw.visible, false, 'the paw is gone while it slides back');
  await untilAllRest(atRest.y);
  assert.equal((await readFirst()).round.broken, 0, 'it stands at its place again and nothing is broken');
  passed('the cat pushes china to the edge, and let go early it slides back');

  // 推到摇晃就放开：没有人扶，它自己掉下去，然后碎掉
  await hold(new Set([CAT_KEYS.act]));
  await untilChina(0, 'rocking');
  await hold(new Set());
  const angles = new Set();
  for (let count = 0; count < 12; count += 1) {
    await step(2);
    angles.add((await readFirst()).image.angle);
  }
  const rocking = await readFirst();
  assertShownByRules(rocking.round, rocking.picture, TUNING, atRest.y, 'a rocking piece');
  assert.ok(Math.min(...angles) < 0 && Math.max(...angles) > 0, 'it rocks to both sides');
  await untilChina(0, 'falling');
  const quarterSteps = Math.floor((TUNING.fallingSeconds * STEPS_PER_SECOND) / 4);
  await step(quarterSteps);
  const falling = await readFirst();
  await step(quarterSteps);
  assert.ok((await readFirst()).image.y > falling.image.y && falling.image.y > rocking.image.y, 'it comes down');
  assertShownByRules(falling.round, falling.picture, TUNING, atRest.y, 'a piece on its way down');
  await untilChina(0, 'empty');
  const broken = await readFirst();
  assert.deepEqual([broken.round.broken, broken.picture.shardCount], [1, 1], 'one break, one heap of shards');
  assertShownByRules(broken.round, broken.picture, TUNING, atRest.y, 'after the first break');
  assert.ok((await readEventWords(page)).includes(english.smash), 'the break says SMASH!');
  await step(secondsToSteps(restockSeconds) + 1);
  const restocked = await readFirst();
  assert.equal(restocked.piece.state, 'standing', `a new piece stands there after ${restockSeconds} seconds`);
  assertShownByRules(restocked.round, restocked.picture, TUNING, atRest.y, 'after the first restock');
  passed('pushed long enough it rocks, left alone it comes down and breaks, one mark at the top breaks with it, and a new piece takes its place');
  await page.close();
}

// 猫只用真实的按键打碎 goalBroken 件，管家站在中间的两件之间，托盘一件也够不到。猫回到一个位置的时候，那里已经有新的瓷器
async function checkCatWins(browser) {
  const { page, stepper, hold, view, walkTo, untilChina } = await openDuel(browser, 'the cat wins');
  const restY = (await readPicture(page)).china[0].y;
  await walkTo(1, slotX(2, TUNING) + TUNING.shelf.gap / 2);
  for (let position = 0; position < TUNING.goalBroken; position += 1) {
    const slot = position % TUNING.shelf.count;
    const x = slotX(slot, TUNING);
    if ((await readRound(page)).cat.x !== x) await walkTo(0, x);
    await hold(new Set([CAT_KEYS.act]));
    await untilChina(slot, 'falling');
    await hold(new Set());
    await untilChina(slot, 'empty');
    const { round, picture } = await view();
    assert.equal(round.broken, position + 1);
    assertShownByRules(round, picture, TUNING, restY, `after break ${position + 1}`);
  }
  assert.equal((await readRound(page)).winner, 'cat', 'the last mark ends the round for the cat');
  await stepToResult(stepper);
  const { reason, leader, winnerRole, broken, saved } = await readResult(page);
  assert.deepEqual({ reason, leader, winnerRole, broken, saved }, { reason: 'allBroken', leader: 0, winnerRole: 'cat', broken: TUNING.goalBroken, saved: 0 });
  const shown = await readTexts(page, 'over');
  assert.ok(shown.includes(english.catWins), `the result says who wins (${shown.join(' | ')})`);
  passed(`a held push takes a piece from the shelf to the floor, the ${TUNING.goalBroken} marks at the top break one by one, and the last one ends the round for the cat`);
  await page.close();
}

// 一局的最后几秒：开始的时候说一遍，从那时起碎一件算 breakValue 件
async function checkRush(browser) {
  const { page, stepper, hold, view, untilChina } = await openDuel(browser, 'the last seconds');
  const { seconds, breakValue: value } = TUNING.rush;
  const restY = (await readPicture(page)).china[0].y;
  await stepper.step(secondsToSteps(TUNING.roundSeconds - seconds) - 2 * STEPS_PER_SECOND);
  const before = await view();
  assert.deepEqual([before.picture.rushSign, before.picture.rushNotice], [null, null], 'nothing is told before the last seconds');
  await stepper.stepUntil('the last seconds start', 3, (secondsLeft) => window.describeRound().secondsLeft <= secondsLeft, seconds);
  const start = await view();
  assert.equal(start.picture.rushNotice, rushWords, 'the start of the last seconds is told');
  assertShownByRules(start.round, start.picture, TUNING, restY, 'the start of the last seconds');
  await hold(new Set([CAT_KEYS.act]));
  await untilChina(0, 'falling');
  await hold(new Set());
  await untilChina(0, 'empty');
  const broken = await view();
  assert.deepEqual([broken.round.broken, broken.picture.shardCount], [value, 1], `one piece broken in the last seconds counts ${value}`);
  assert.ok((await readEventWords(page)).includes(smashWords(value)), `the break says "${smashWords(value)}"`);
  assert.equal(broken.picture.rushNotice, null, 'the notice is gone, the sign beside the marks stays');
  assertShownByRules(broken.round, broken.picture, TUNING, restY, 'after a break in the last seconds');
  passed(`the last ${seconds} seconds open with "${rushWords}", and one break in them takes ${value} marks`);
  await page.close();
}

async function checkButler(browser) {
  const { page, stepper, hold, view, walkTo, untilChina } = await openDuel(browser, 'the butler');
  const { step } = stepper;
  const place = 2;
  const placeX = slotX(place, TUNING);
  const restY = (await readPicture(page)).china[place].y;
  assert.deepEqual(await page.evaluate(listCutDrawings, FULL_TEXTURES), [], 'every drawing lies whole inside its texture');
  passed('no drawing is cut at the edge of its texture');
  await walkTo(0, placeX);
  await walkTo(1, placeX);

  await hold(new Set([CAT_KEYS.act]));
  await untilChina(place, 'rocking');
  await hold(new Set([BUTLER_KEYS.act]));
  await step(Math.floor((TUNING.putBackSeconds * STEPS_PER_SECOND) / 3));
  const held = await view();
  assert.equal(held.round.butler.slot, place);
  assert.ok(held.round.china[place].putBackSeconds > 0, 'the butler holds the rocking piece');
  assertShownByRules(held.round, held.picture, TUNING, restY, 'the butler holds');
  await hold(new Set());
  await step(4);
  const letGo = await view();
  assert.deepEqual([letGo.round.china[place].state, letGo.round.saved], ['rocking', 0], 'let go early, it rocks on and nothing is saved');
  assert.ok(letGo.round.china[place].putBackSeconds < held.round.china[place].putBackSeconds, 'let go early, the hold runs back');
  await hold(new Set([BUTLER_KEYS.act]));
  await untilChina(place, 'standing');
  assert.ok((await readEventWords(page)).includes(english.putBack), 'a piece put back says SAVED!');
  await hold(new Set());
  await step();
  const steady = await view();
  assert.deepEqual([steady.round.saved, steady.round.broken], [1, 0]);
  assertShownByRules(steady.round, steady.picture, TUNING, restY, 'after it is put back');
  passed('the butler holds a rocking piece and puts it back, and a hold that ends early saves nothing');

  // 管家站在一段路之外，在瓷器掉落的时候跑到它下面
  await walkTo(1, placeX + 2 * TUNING.butler.trayReach);
  await hold(new Set([CAT_KEYS.act]));
  await untilChina(place, 'falling');
  const start = await view();
  assert.ok(start.round.butler.x - placeX > TUNING.butler.trayReach, 'the tray is out of reach when the piece leaves the shelf');
  await walkTo(1, placeX);
  await untilChina(place, 'caught');
  const caught = await view();
  assert.deepEqual([caught.round.china[place].holder, caught.round.saved, caught.round.broken], ['tray', 2, 0]);
  assert.ok((await readEventWords(page)).includes(english.caught), 'a catch says CAUGHT!');
  await hold(new Set([BUTLER_KEYS.right]));
  await step(12);
  await hold(new Set());
  const carried = await view();
  assert.ok(carried.round.butler.x > caught.round.butler.x + 20, 'the butler walks on with the caught piece');
  assertShownByRules(carried.round, carried.picture, TUNING, restY, 'the tray carries the caught piece');
  assert.ok((await page.evaluate((slot) => window.countSharedPixels(slot), place)) > 0, 'the carried piece stands on the tray');
  await step(secondsToSteps(TUNING.caughtSeconds));
  const returned = await view();
  assert.equal(returned.round.china[place].state, 'standing');
  assertShownByRules(returned.round, returned.picture, TUNING, restY, 'after the catch');
  passed('the butler runs under a piece on its way down, the tray catches and carries it, and it returns to the shelf');

  // 管家站在刚刚够不着的地方：瓷器从上到下都不碰到他的任何一部分，所以它碎掉的时候谁都看得出他没有接到
  for (const side of [1, -1]) {
    await walkTo(1, placeX + side * (TUNING.butler.trayReach + 5));
    await hold(new Set([CAT_KEYS.act]));
    await untilChina(place, 'falling');
    await hold(new Set());
    let fallingSteps = 0;
    let largestTouch = 0;
    while ((await readRound(page)).china[place].state === 'falling') {
      largestTouch = Math.max(largestTouch, await page.evaluate((slot) => window.countSharedPixels(slot), place));
      fallingSteps += 1;
      await step();
    }
    const missed = await view();
    assert.equal(missed.round.china[place].state, 'empty', 'a piece out of reach breaks');
    assert.equal(largestTouch, 0, `a piece out of reach on side ${side} shares no pixel with the butler in ${fallingSteps} steps`);
    await untilChina(place, 'standing');
    await step(secondsToSteps(1));
  }
  passed('a piece that falls just out of reach passes the butler, his gloves and his tray without a touch');
  await page.close();
}

// 管家站在掉落的瓷器的旁边 offset 远，过了 leaveAfter 步才向外跑开，所以它碎掉。
// 瓷器从头到尾在他的前面；从托盘的高度到地面，它不碰到他。
// 掉落一共 48 步。最后几步里瓷器已经到了托盘的边上，那时才离开的时候它擦过托盘，所以这里最晚的是第 40 步
const LATE_EXITS = [
  { offset: 0, leaveAfter: [14, 18, 22, 26] },
  { offset: 50, leaveAfter: [20, 26, 30, 34] },
  { offset: 80, leaveAfter: [26, 32, 38, 40] },
];
async function checkLateExits(browser, { offset, leaveAfter: exits }) {
  const { page, stepper, hold, walkTo, untilChina } = await openDuel(browser, `late exits from ${offset} beside the piece`);
  const { step } = stepper;
  const place = 2;
  const placeX = slotX(place, TUNING);
  await walkTo(0, placeX);
  const readPiece = () =>
    page.evaluate((slot) => {
      const play = window.game.scene.getScene('play');
      const { y, depth } = play.chinaImages[slot];
      return { y, isInFront: depth > play.tray.depth, sharedPixels: window.countSharedPixels(slot), state: window.describeRound().china[slot].state };
    }, place);
  for (const [index, leaveAfter] of exits.entries()) {
    const side = index % 2 === 0 ? 1 : -1;
    const lateTouches = [];
    await walkTo(1, placeX + side * offset);
    await hold(new Set([CAT_KEYS.act]));
    await untilChina(place, 'falling');
    await hold(new Set());
    await step(leaveAfter);
    await hold(new Set([side > 0 ? BUTLER_KEYS.right : BUTLER_KEYS.left]));
    const at = `the butler leaves from ${offset} beside the piece after ${leaveAfter} steps`;
    let now = await readPiece();
    while (now.state === 'falling') {
      await step();
      now = await readPiece();
      if (now.state !== 'falling') break;
      assert.ok(now.isInFront, `${at}: the piece falls in front of him, at y ${now.y.toFixed(0)}`);
      if (now.y > TRAY_TOUCH_Y) lateTouches.push(now.sharedPixels);
    }
    assert.equal(now.state, 'empty', `${at}: it breaks`);
    assert.ok(lateTouches.length > 0 && lateTouches.every((count) => count === 0), `${at}: from the height of the tray down it touches nothing of him (${lateTouches.join(' ')} shared pixels)`);
    await hold(new Set());
    await untilChina(place, 'standing');
    await step(secondsToSteps(1));
  }
  await page.close();
}

async function checkPause(browser) {
  const { page, stepper, hold, read, untilAllRest } = await openDuel(browser, 'pause');
  const { step, waitForScene } = stepper;
  const restY = (await readPicture(page)).china[0].y;
  const readState = () => page.evaluate(() => window.game.scene.getScene('play').state);
  const pausers = [
    { by: 'P', pause: () => page.keyboard.press('KeyP'), resume: () => page.keyboard.press('KeyP') },
    { by: 'a click', pause: async () => click(page, await readCentre(page, 'play', 'pauseControl')), resume: () => click(page, MIDDLE) },
  ];
  for (const { by, pause, resume } of pausers) {
    await hold(new Set([CAT_KEYS.act, BUTLER_KEYS.left]));
    await step(20);
    assert.equal((await readState()).china[0].state, 'pushed', `${by}: the cat pushes before the pause`);
    await pause();
    await waitForScene('pause');
    const paused = await readState();
    const shown = await readTexts(page, 'pause');
    for (const words of [english.paused, ...['cat', 'butler'].map((role, index) => `${shortName('duo', index)}  ${goalWords(role, TUNING.goalBroken)}`)]) {
      assert.ok(shown.includes(words), `${by}: the pause screen shows "${words}" (${shown.join(' | ')})`);
    }

    // 静音控件与动作键都不会继续这一局
    const muteTexture = await readMuteTexture(page, 'pause');
    await click(page, await readCentre(page, 'pause', 'muteControl'));
    await step(2);
    assert.notEqual(await readMuteTexture(page, 'pause'), muteTexture, 'a click on the sound sign mutes or unmutes');
    await page.keyboard.press(BUTLER_KEYS.act);
    await step(60);
    assert.equal(await isSceneActive(page, 'pause'), true, 'the sound sign and the act keys keep the round paused');
    assert.deepEqual(await readState(), paused, `${by}: the whole round stands still while paused`);

    // 键一直按着，暂停把它放开了：继续之后瓷器滑回去，管家停下来
    await resume();
    await waitForScene('play');
    await step(30);
    const resumed = await read();
    assert.ok(resumed.secondsLeft < paused.secondsLeft, 'the clock goes on');
    assert.equal(resumed.cat.slot, null, 'a push held into the pause is let go');
    assert.equal(resumed.butler.x, paused.butler.x, 'a key held into the pause no longer moves the butler');
    await hold(new Set());
    await step();
    await untilAllRest(restY);
  }
  passed('P and a click on the pause sign pause, P and a click anywhere resume, and the pause releases every held key');
  await page.close();
}

async function checkSound(browser) {
  const page = await browser.newPage({ viewport: DESKTOP });
  await watch(page, 'sound');
  const stepper = await openGame(page, { seed: 1 }, Infinity);
  const { step, waitForScene } = stepper;
  const volumeWords = (level) => fillText(english.volume, { level, highest: 10 });
  const readVolume = async (sceneKey) => (await readTexts(page, sceneKey)).find((words) => words.startsWith('Volume ') && words.includes('/')) ?? null;

  const checkKeysOn = async (sceneKey) => {
    const press = async (key) => {
      await page.keyboard.press(key);
      await step(2);
      return { sign: await readMuteTexture(page, sceneKey), volume: await readVolume(sceneKey) };
    };
    assert.equal((await press('KeyM')).sign, 'sound-off', `${sceneKey}: M mutes`);
    assert.equal((await press('KeyM')).sign, 'sound-on', `${sceneKey}: M unmutes`);
    assert.equal((await press('Minus')).volume, volumeWords(7), `${sceneKey}: the key right of 0 turns the volume down`);
    await press('KeyM');
    assert.deepEqual(await press('Equal'), { sign: 'sound-on', volume: volumeWords(8) }, `${sceneKey}: the next key turns it up and unmutes`);
    await step(100);
    assert.equal((await press('Control+Minus')).volume, null, `${sceneKey}: with Ctrl the key belongs to the zoom of the browser`);
    assert.equal(await isSceneActive(page, sceneKey), true, `${sceneKey}: the keys of the sound keep the screen`);
  };
  await checkKeysOn('title');
  await startRound(page, stepper, 'duo');
  await checkKeysOn('play');
  await page.keyboard.press('KeyP');
  await waitForScene('pause');
  await checkKeysOn('pause');
  await page.keyboard.press('KeyP');
  await waitForScene('play');
  await stepToResult(stepper);
  await checkKeysOn('over');
  passed('the keys for mute and volume work on the title, in a round, in the pause and on the result, and show the new state');
  await page.close();
}

// 两个 bot 用真实的按键玩 seconds 秒。Node 里的规则从同样的 round 开始，使用 tuning，收到同样的操作，每一次决定之后两边的 round 完全相同。
// 返回 Node 里最后的 round（twin），比较的次数，以及使用平时的数值时有没有在某一刻得到别的 round（differsFromUsual）
async function playWithTwin(page, stepper, tuning, label, seconds = Infinity) {
  const readState = () => page.evaluate(() => window.game.scene.getScene('play').state);
  const usual = tuneRound('plain');
  const seen = await readRound(page);
  let twin = await readState();
  let usualTwin = twin;
  let differsFromUsual = false;
  let momentCount = 0;
  // 每个 bot 最近的一次决定，playToEnd 按下的键正是它
  const inputs = {};
  const bots = createBots(seen).map((decide, index) => (round) => {
    const { x, act } = decide(round);
    inputs[seen.players[index].role] = { x, act };
    return inputs[seen.players[index].role];
  });
  const stepBoth = async (count) => {
    await stepper.step(count);
    for (let position = 0; position < count; position += 1) {
      twin = stepRules(twin, inputs, SECONDS_PER_STEP, tuning).round;
      usualTwin = stepRules(usualTwin, inputs, SECONDS_PER_STEP, usual).round;
    }
    differsFromUsual ||= !isDeepStrictEqual(usualTwin, twin);
    if (!(await isSceneActive(page, 'play'))) return;
    momentCount += 1;
    assert.deepEqual(await readState(), twin, `${label}, ${twin.secondsLeft.toFixed(2)} s left: the browser and Node have the same round`);
  };
  await playToEnd(page, stepBoth, { mode: 'duo', stepsPerDecision: STEPS_PER_DECISION, seconds, bots });
  return { twin, differsFromUsual, momentCount };
}

async function checkSameRoundInNode(browser) {
  const page = await browser.newPage({ viewport: DESKTOP });
  await watch(page, 'the same round in Node');
  // 每 31 步画出一步，其余的步只计算，画与不画得到同样的一局。31 与 STEPS_PER_DECISION 没有公因数，所以画出来的步轮流经过决定之间的每一个位置
  const stepper = await openGame(page, { seed: 1 }, 31);
  await startRound(page, stepper, 'duo');
  await startRecording(page);
  const { twin, momentCount } = await playWithTwin(page, stepper, tuneRound('plain'), 'duo, seed 1');
  const { reason, leader, winnerRole, broken, saved } = await readResult(page);
  assert.deepEqual({ reason, leader, winnerRole, broken, saved }, roundResult(twin, 0), 'the result is the one of the rules in Node');
  const frames = await readFrames(page);
  const { seenStates, seenWords } = assertRecordedRound(frames, 'duo', 'duo, seed 1');
  assert.deepEqual([...seenStates].sort(), CHINA_STATES.toSorted(), 'the round shows china in each of its states');
  for (const words of [english.go, english.smash, english.caught, english.putBack]) assert.ok(seenWords.has(words), `the round shows "${words}" (${[...seenWords].join(', ')})`);
  passed(`seed 1 with two bots on real keys is the same round in Node at ${momentCount} moments, ${broken} broken and ${saved} saved`);
  passed(`duo: at each of ${frames.length} steps the china, the marks, the clock, the words and the lessons agree with the rules`);

  // 平时的画面有动态效果，checkReducedMotion 检查没有它们的画面
  assert.ok(frames.some(({ particleCount }) => particleCount > 0), 'by default the events send out particles');
  assert.ok(frames.some(({ isShaking }) => isShaking), 'by default a break shakes the screen');
  assert.ok(frames.some(({ tweenCount }) => tweenCount > 0), 'by default the words move');

  // 结算画面：赢的角色与玩家、打碎与救下的数量，以及下一局每个玩家的角色与目标
  const shown = await readTexts(page, 'over');
  const expected = [
    english.title,
    winnerRole === 'cat' ? english.catWins : english.butlerWins,
    fillText(english.resultLeader, { name: fullName(leader) }),
    fillText(english.resultChina, { broken, goal: TUNING.goalBroken, saved }),
    english.swap,
    `${fullName(0)}  ${goalWords('butler', TUNING.goalBroken)}`,
    `${fullName(1)}  ${goalWords('cat', TUNING.goalBroken)}`,
  ];
  for (const words of expected) assert.ok(shown.includes(words), `the result shows "${words}" (${shown.join(' | ')})`);
  passed('the result names the game, the winner, the broken and saved china, and the next role and goal of each player');
  await page.close();
}

async function checkRestart(browser) {
  const page = await browser.newPage({ viewport: DESKTOP });
  await watch(page, 'restart');
  const stepper = await openGame(page, { seed: 1 }, Infinity);
  const { step, waitForScene } = stepper;
  const readDots = () =>
    page.evaluate(() => window.game.scene.getScene('over').children.list.filter(({ visible, texture }) => visible && texture?.key.startsWith('wait-dot')).map(({ texture }) => texture.key));
  await startRound(page, stepper, 'duo');
  const restarts = {
    Space: () => page.keyboard.press('Space'),
    Enter: () => page.keyboard.press('Enter'),
    'a click': () => click(page, MIDDLE),
  };
  for (const [name, restart] of Object.entries(restarts)) {
    await stepToResult(stepper);
    assert.ok((await readTexts(page, 'over')).includes(english.butlerWins), 'a round in which nobody acts goes to the butler');
    // 停留时间里的按下，以及一直按到停留时间之后的键，都不开始下一局
    await restart();
    await page.keyboard.down('Space');
    await step(6);
    assert.ok(!(await readTexts(page, 'over')).includes(english.again), 'the prompt waits');
    assert.equal((await readDots()).length, 3, 'three dots stand in the place of the prompt');
    await stepUntilPrompt(stepper);
    await page.keyboard.up('Space');
    await step(6);
    assert.equal(await isSceneActive(page, 'over'), true, `${name} during the hold and a key held through it start nothing`);
    assert.ok((await readTexts(page, 'over')).includes(english.again), 'the prompt shows after the hold');
    assert.deepEqual(await readDots(), [], 'the dots are gone');
    await restart();
    await waitForScene('play');
    await step();
    const round = await readRound(page);
    assert.deepEqual([round.broken, round.saved, round.secondsLeft], [0, 0, round.tuning.roundSeconds], 'the next round starts with nothing broken or saved and the whole clock');
  }
  passed(`the result holds for ${TUNING.input.resultHoldSeconds} seconds, then ${Object.keys(restarts).join(', ')} each start the next round`);

  // 两只手从结算画面出现的时候开始一直很快地按：提示显示了 promptReadSeconds 之后，这些按下也开始下一局
  await stepToResult(stepper);
  const { resultHoldSeconds, promptReadSeconds } = TUNING.input;
  const pressSteps = 6;
  let pressedSteps = 0;
  while (!(await isSceneActive(page, 'play'))) {
    await page.keyboard.press((pressedSteps / pressSteps) % 2 === 0 ? 'Space' : 'Enter');
    await step(pressSteps);
    pressedSteps += pressSteps;
    assert.ok(pressedSteps / 60 <= resultHoldSeconds + promptReadSeconds + 0.5, 'quick pressing starts the next round');
  }
  assert.ok(pressedSteps / 60 >= resultHoldSeconds + promptReadSeconds - 0.2, `quick pressing leaves the prompt time to be read (${pressedSteps} steps)`);
  passed(`quick pressing starts the next round once the prompt has shown for ${promptReadSeconds} seconds`);
  await page.close();
}

// ?change= 的每一项：一局的前面几秒符合改变之后的数值，用平时的数值得到的是另一局。改变 goalBroken 的一项改变标记的数量与一局的结束
const CHANGE_SECONDS = 20;
async function checkChanges(browser) {
  const changes = Object.keys(SECOND_VERSIONS);
  await Promise.all(
    changes.map(async (change) => {
      const label = `?change=${change}`;
      const { page, stepper } = await openDuel(browser, label, { change });
      const tuning = tuneRound('plain', change);
      assert.equal((await readPicture(page)).marks.length, tuning.goalBroken, `${label}: the marks at the top`);
      const { differsFromUsual } = await playWithTwin(page, stepper, tuning, label, CHANGE_SECONDS);
      if (tuning.goalBroken === TUNING.goalBroken) {
        assert.ok(differsFromUsual, `${label}: the same keys give another round than in the usual game`);
      } else {
        await page.evaluate(() => window.endRound('allBroken'));
        await stepToResult(stepper, label);
        const { winnerRole, broken } = await readResult(page);
        assert.deepEqual({ winnerRole, broken }, { winnerRole: 'cat', broken: tuning.goalBroken }, `${label}: the cat wins with ${tuning.goalBroken}`);
      }
      await page.close();
    }),
  );
  passed(`?change= with ${changes.join(', ')} each gives the round that its values give in Node, and another one than the usual game`);
}

// 减少动态效果：每个画面都没有 tween、粒子与震动，每个效果停在它出现的位置。每个 mode 玩一局
async function checkReducedMotion(browser, mode) {
  const page = await browser.newPage({ viewport: DESKTOP, reducedMotion: 'reduce' });
  await watch(page, `reduced motion, ${mode}`);
  const stepper = await openGame(page, { seed: 2 }, Infinity);
  const readMotion = (sceneKey) =>
    page.evaluate((key) => {
      const scene = window.game.scene.getScene(key);
      return {
        tweenCount: scene.tweens.getTweens().length,
        objects: scene.children.list.map(({ x, y, alpha, scaleX, texture }) => ({ x, y, alpha, scaleX, texture: texture?.key ?? null })),
      };
    }, sceneKey);
  const assertStill = async (sceneKey, label) => {
    const motion = await readMotion(sceneKey);
    assert.equal(motion.tweenCount, 0, `${label}: no tween runs`);
    await stepper.step(20);
    assert.deepEqual(await readMotion(sceneKey), motion, `${label}: the screen stands still`);
  };
  await chooseMode(page, mode);
  await stepper.step(2);
  await assertStill('title', 'title screen');
  await startRound(page, stepper, mode);
  await startRecording(page);
  await assertStill('play', 'the name of the round');
  // 猫走到两件瓷器之间按下动作键，被拒绝的标记也在记录里
  await stepUntilAllCanAct(stepper);
  await page.keyboard.down(CAT_KEYS.right);
  await stepper.step(Math.round(TUNING.shelf.gap / 2 / (TUNING.cat.speed * SECONDS_PER_STEP)));
  await page.keyboard.up(CAT_KEYS.right);
  await page.keyboard.press(CAT_KEYS.act);
  await stepper.step(4);
  await playToEnd(page, stepper.step, { mode, stepsPerDecision: STEPS_PER_DECISION });
  await assertStill('over', 'result screen');
  await stepUntilPrompt(stepper);
  await assertStill('over', 'result screen with the prompt');

  const frames = await readFrames(page);
  const { seenWords } = assertRecordedRound(frames, mode, `${mode}, reduced motion`);
  assert.ok(seenWords.has(english.smash), `${mode}: china breaks during the round`);
  const firstSeen = new Map();
  const rockingAngles = new Set();
  for (const { round, picture, particleCount, tweenCount, isShaking, effects } of frames) {
    const at = `reduced motion, ${mode}, ${round.secondsLeft.toFixed(2)} s left`;
    assert.deepEqual({ particleCount, tweenCount, isShaking, shelfY: picture.shelfY }, { particleCount: 0, tweenCount: 0, isShaking: false, shelfY: 0 }, at);
    assert.ok([...picture.warnings, ...round.players.map(({ refusal }) => refusal)].every(({ scale }) => scale === 1), `${at}: every sign keeps its size`);
    round.china.forEach(({ state, putBackSeconds }, slot) => {
      if (round.winner === null && state === 'rocking' && putBackSeconds === 0) rockingAngles.add(picture.china[slot].angle);
    });
    for (const effect of effects) {
      if (!firstSeen.has(effect.id)) firstSeen.set(effect.id, effect);
      assert.deepEqual(effect, firstSeen.get(effect.id), `${at}: a ${effect.kind} stays as it appeared`);
    }
  }
  const [rockingAngle, ...otherAngles] = rockingAngles;
  assert.ok(rockingAngle !== 0 && otherAngles.length === 0, `${mode}: rocking china leans to one side and stands still (${[...rockingAngles].join(', ')})`);
  const kinds = new Set([...firstSeen.values()].map(({ kind }) => kind));
  assert.deepEqual([...kinds].sort(), ['gain text', 'still burst'], 'every event still shows what happened');
  assert.ok(frames.some(({ round }) => round.players[0].refusal.shows), 'a refused press shows its mark');
  passed(`reduced motion, ${mode}: ${firstSeen.size} effects over ${frames.length} steps stand still, rocking china leans without swinging, and the picture agrees with the rules`);
  await page.close();
}

// ---------- 手机 ----------

// 一个 scene 的文字的 CSS 字号，以及每个可以点按的对象的 CSS 尺寸与它有没有整个在 world 里
const measureScreen = (page, sceneKey) =>
  page.evaluate((key) => {
    const { list } = window.game.scene.getScene(key).children;
    const { width, height } = window.game.scale;
    const cssScale = window.game.canvas.getBoundingClientRect().width / width;
    return {
      texts: list
        .filter(({ type, visible, text }) => type === 'Text' && visible && text !== '')
        .map((text) => ({ name: text.text, cssPixels: parseFloat(text.style.fontSize) * text.scaleY * cssScale })),
      targets: list
        .filter(({ visible, input }) => visible && input?.enabled)
        .map((object) => {
          const { hitArea } = object.input;
          const left = object.x - object.displayOriginX + hitArea.x;
          const top = object.y - object.displayOriginY + hitArea.y;
          return {
            name: object.text ?? object.texture.key,
            width: hitArea.width * cssScale,
            height: hitArea.height * cssScale,
            isInside: left >= 0 && top >= 0 && left + hitArea.width <= width && top + hitArea.height <= height,
          };
        }),
    };
  }, sceneKey);

async function checkPhone(browser, lang, mode) {
  const label = `phone, ${lang}, ${mode}`;
  const texts = resources[lang].translation;
  const context = await browser.newContext({ viewport: PHONE_VIEWPORT, hasTouch: true, isMobile: true });
  const page = await context.newPage();
  await watch(page, label);
  const stepper = await openGame(page, { lang, seed: 1 }, Infinity);
  const { step, waitForScene } = stepper;
  const smallest = { text: Infinity, target: Infinity };
  // targetCount 是这个画面上能够点按的控件的数量
  const measure = async (sceneKey, targetCount) => {
    const { texts: shown, targets } = await measureScreen(page, sceneKey);
    assert.equal(targets.length, targetCount, `${label}, ${sceneKey}: the controls are ${targets.map(({ name }) => name).join(', ')}`);
    for (const { name, cssPixels } of shown) {
      smallest.text = Math.min(smallest.text, cssPixels);
      assert.ok(cssPixels >= FLOORS.textCssPixels, `${label}, ${sceneKey}: "${name}" has ${cssPixels.toFixed(1)} CSS px`);
    }
    for (const { name, width, height, isInside } of targets) {
      smallest.target = Math.min(smallest.target, width, height);
      assert.ok(Math.min(width, height) >= SMALLEST_TARGET_CSS_PIXELS, `${label}, ${sceneKey}: "${name}" is ${width.toFixed(1)}x${height.toFixed(1)} CSS px`);
      assert.ok(isInside, `${label}, ${sceneKey}: the target "${name}" lies inside the screen`);
    }
  };
  const tapMute = async (sceneKey) => {
    const before = await readMuteTexture(page, sceneKey);
    await tap(page, await readCentre(page, sceneKey, 'muteControl'));
    await step(2);
    assert.notEqual(await readMuteTexture(page, sceneKey), before, `${label}, ${sceneKey}: a tap on the sound sign changes the sound`);
    assert.equal(await isSceneActive(page, sceneKey), true, `${label}, ${sceneKey}: a tap on the sound sign keeps the screen`);
  };

  await tap(page, await readCentre(page, 'title', 'modeButtons', mode));
  await step(2);
  await tapMute('title');
  const personCount = MODE_PLAYER_COUNTS[mode];
  assert.deepEqual(await readTitle(page), { mode, ready: Array(personCount).fill(false) }, `${label}: the taps on controls start nothing`);
  // 标题画面的控件：每个 mode 的按钮、语言与静音
  await measure('title', OFFERED_MODES.length + 2);
  // 玩家 2 先点按自己的一侧，只有他准备好；一个人玩的时候，一次点按就开始
  if (personCount === 2) {
    await tap(page, seatPoint(1));
    await step(2);
    assert.deepEqual((await readTitle(page)).ready, [false, true], `${label}: a tap on the right half belongs to player 2`);
  }
  await tap(page, seatPoint(0));
  await waitForScene('play');
  await step(6);
  await measure('play', 2);

  // 场地上的手指什么也不操作，游戏只用按键操作
  await stepUntilAllCanAct(stepper);
  const before = await readRound(page);
  for (const index of PLAYER_INDEXES) await tap(page, seatPoint(index));
  await step(6);
  const after = await readRound(page);
  for (let index = 0; index < personCount; index += 1) {
    const [placeBefore, placeAfter] = [before, after].map(({ players }) => ({ x: players[index].x, slot: players[index].slot, refusal: players[index].refusal.shows }));
    assert.deepEqual(placeAfter, placeBefore, `${label}: a finger on the field moves nobody`);
  }

  await tapMute('play');
  await tap(page, await readCentre(page, 'play', 'pauseControl'));
  await waitForScene('pause');
  await measure('pause', 1);
  await tapMute('pause');
  await tap(page, MIDDLE);
  await waitForScene('play');

  // 竖着拿：提示显示出来，这一局暂停；横过来之后它继续
  const readHint = () =>
    page.evaluate(() => {
      const hint = document.getElementById('turn-hint');
      return { shows: !hint.hidden && hint.getBoundingClientRect().height > 0, words: hint.textContent, cssPixels: parseFloat(getComputedStyle(hint).fontSize) };
    });
  assert.equal((await readHint()).shows, false, `${label}: a phone held sideways sees no hint`);
  // 浏览器按自己的时间送出 resize 事件，与游戏前进了多少步无关，所以等到 canvas 占满新的 viewport
  const turnPhone = async (viewport) => {
    await page.setViewportSize(viewport);
    const canvasWidth = Math.floor(Math.min(viewport.width, (viewport.height * WORLD.width) / WORLD.height));
    await waitUntil(page, (width) => Math.abs(window.game.canvas.getBoundingClientRect().width - width) <= 1, canvasWidth);
  };
  await turnPhone({ width: PHONE_VIEWPORT.height, height: PHONE_VIEWPORT.width });
  await step();
  await waitForScene('pause');
  const hint = await readHint();
  assert.deepEqual({ shows: hint.shows, words: hint.words }, { shows: true, words: texts.turnHint }, `${label}: an upright phone asks for a turn`);
  assert.ok(hint.cssPixels >= FLOORS.textCssPixels, `${label}: the hint has ${hint.cssPixels} CSS px`);
  await turnPhone(PHONE_VIEWPORT);
  await step();
  await waitForScene('play');
  assert.equal((await readHint()).shows, false, `${label}: the hint is gone after the turn`);

  // 停留时间里的点按不开始下一局，之后静音控件上的点按也不开始
  await stepToResult(stepper, label);
  await measure('over', 1);
  await tap(page, MIDDLE);
  await stepUntilPrompt(stepper);
  await tapMute('over');
  assert.ok((await readTexts(page, 'over')).includes(texts.again), `${label}: the prompt shows after the hold`);
  await measure('over', 1);
  await tap(page, MIDDLE);
  await waitForScene('play');
  await context.close();
  return smallest;
}

async function checkPhones(browser) {
  const places = LOCALES.flatMap((lang) => OFFERED_MODES.map((mode) => ({ lang, mode })));
  const sizes = await Promise.all(places.map(({ lang, mode }) => checkPhone(browser, lang, mode)));
  const smallestOf = (name) => Math.min(...sizes.map((size) => size[name])).toFixed(1);
  passed(`on a phone of ${PHONE_VIEWPORT.width}x${PHONE_VIEWPORT.height} taps start, pause, resume and restart in ${LOCALES.join(', ')} with ${OFFERED_MODES.join(' and ')}, and a finger on the field moves nobody`);
  passed(`on that phone the smallest text has ${smallestOf('text')} CSS px and the smallest target ${smallestOf('target')} CSS px, and an upright phone pauses the round and asks for a turn`);
}

// ---------- 实际时间 ----------

// 等到页面里的 condition(argument) 成立
const waitUntil = (target, condition, argument) => target.waitForFunction(condition, argument, { timeout: STALL_MILLISECONDS });
const waitForPlayers = (target) => waitUntil(target, () => window.game.scene.isActive('play') && window.describeRound().players.every(({ canAct }) => canAct));
const waitForTravel = (target, index, from) => waitUntil(target, ([player, x]) => Math.abs(window.describeRound().players[player].x - x) > 40, [index, from.x]);

async function checkRealTime(browser) {
  const page = await browser.newPage({ viewport: DESKTOP });
  await watch(page, 'real time');
  const { audio } = await watchAudio(page.context(), page);
  await openTitle(page, builtFileUrl('dist', { lang: 'en', seed: 1 }));

  // 按一次 M 之后立刻按下游戏不使用的 K，三个键盘事件在两步之间到达
  for (let trial = 0; trial < 6; trial += 1) {
    const before = await readMuteTexture(page, 'title');
    await page.keyboard.press('KeyM');
    await page.keyboard.press('KeyK');
    assert.notEqual(await readMuteTexture(page, 'title'), before, 'one press of M counts once when another key follows at once');
  }
  for (const { act } of DUO_KEYS) await page.keyboard.press(act);
  await waitForPlayers(page);
  assert.equal(audio.state, 'running', 'the sound runs after the first key');

  // 猫推下第一件，管家向另一侧走，瓷器在实际时间里碎掉
  const before = await readRound(page);
  await page.keyboard.down(CAT_KEYS.act);
  await page.keyboard.down(BUTLER_KEYS.right);
  await waitForTravel(page, 1, before.butler);
  await waitUntil(page, () => window.describeRound().broken === 1);
  const after = await readRound(page);
  await page.keyboard.up(CAT_KEYS.act);
  await page.keyboard.up(BUTLER_KEYS.right);
  const { push, fallingSeconds } = TUNING;
  assert.ok(before.secondsLeft - after.secondsLeft >= push.fallSeconds + fallingSeconds - 0.1, 'the clock runs while the piece is pushed and comes down');

  // 管家回到中间扶起一件摇晃的瓷器
  await page.keyboard.down(CAT_KEYS.right);
  await waitUntil(page, (x) => window.describeRound().cat.x >= x, slotX(4, TUNING) - 30);
  await page.keyboard.up(CAT_KEYS.right);
  await page.keyboard.down(BUTLER_KEYS.left);
  await waitUntil(page, (x) => window.describeRound().butler.x <= x, slotX(4, TUNING) + 60);
  await page.keyboard.up(BUTLER_KEYS.left);
  await page.keyboard.down(CAT_KEYS.act);
  await waitUntil(page, () => window.describeRound().china.some(({ state }) => state === 'rocking'));
  await page.keyboard.up(CAT_KEYS.act);
  await page.keyboard.down(BUTLER_KEYS.act);
  await waitUntil(page, () => window.describeRound().saved === 1);
  await page.keyboard.up(BUTLER_KEYS.act);
  passed('in real time a round starts with sound, the cat breaks a piece, the butler puts one back, and one press of M counts once');
  await page.close();
}

const FRAME_VARIANTS = { plain: '', sandboxed: 'sandbox="allow-scripts allow-same-origin"' };

// 游戏在别的网页的 frame 里：第一次点击带来键盘焦点，点击 frame 外面的文字之后一局暂停，按住的键被放开
async function checkFrame(browser, baseUrl, variant) {
  const label = `${variant} frame`;
  const host = await browser.newPage({ viewport: DESKTOP });
  await watch(host, label);
  await host.setContent(
    `<!doctype html><html lang="en"><body><p>Text of the host page</p><iframe name="game" src="${baseUrl}?seed=1&lang=en" width="960" height="540" ${FRAME_VARIANTS[variant]}></iframe></body></html>`,
  );
  const frame = host.frame({ name: 'game' });
  await waitUntil(frame, () => window.game?.scene.isActive('title'));
  const hasFocus = () => frame.evaluate(() => document.hasFocus());
  assert.equal(await hasFocus(), false, `${label}: the game takes no focus before the first click`);
  for (const index of PLAYER_INDEXES) {
    const { x, y } = await toPagePoint(frame, seatPoint(index));
    await host.mouse.click(x, y);
  }
  await waitForPlayers(frame);
  assert.equal(await hasFocus(), true, `${label}: the first click brings the keyboard to the game`);

  const [start] = (await readRound(frame)).players;
  await host.keyboard.down(CAT_KEYS.right);
  await waitForTravel(frame, 0, start);
  await host.getByText('Text of the host page').click();
  await waitUntil(frame, () => window.game.scene.isActive('pause'));
  assert.equal(await hasFocus(), false, `${label}: a click outside takes the keyboard away`);
  const paused = await readRound(frame);
  await host.keyboard.up(CAT_KEYS.right);
  const { x, y } = await toPagePoint(frame, MIDDLE);
  await host.mouse.click(x, y);
  await waitUntil(frame, (secondsLeft) => window.game.scene.isActive('play') && window.describeRound().secondsLeft < secondsLeft - 0.3, paused.secondsLeft);
  assert.equal((await readRound(frame)).cat.x, paused.cat.x, `${label}: the key held into the pause no longer moves the cat`);
  passed(`${label}: a click starts and brings the keyboard, a click outside the game pauses the round, and a click on the game goes on with the held key released`);
  await host.close();
}

// 由检查推进时间的部分，同时进行的最多有 STEPPED_PARTS_AT_ONCE 个：
// npm run check 让每个 suite 同时运行，同时打开的页面越多，每个页面载入得越慢
const STEPPED_PARTS_AT_ONCE = 3;
const STEPPED_PARTS = {
  title: checkTitle,
  keys: checkKeys,
  cat: checkCat,
  win: checkCatWins,
  rush: checkRush,
  butler: checkButler,
  exits: async (browser) => {
    await Promise.all(LATE_EXITS.map((exits) => checkLateExits(browser, exits)));
    passed('the butler runs out from under a falling piece at twelve moments: it stays in front of him, and it lands clear of his tray');
  },
  pause: checkPause,
  sound: checkSound,
  node: checkSameRoundInNode,
  restart: checkRestart,
  changes: checkChanges,
  still: (browser) => Promise.all(OFFERED_MODES.map((mode) => checkReducedMotion(browser, mode))),
  phone: checkPhones,
};
// 使用实际时间的部分在其他部分之后同时进行。它们等待一件事发生，所以慢的机器只让它们等得更久
const REAL_TIME_PARTS = {
  real: checkRealTime,
  frame: (browser, baseUrl) => Promise.all(Object.keys(FRAME_VARIANTS).map((variant) => checkFrame(browser, baseUrl, variant))),
};

// 用法：node tests/browser.mjs [部分的名称 ...]，没有写名称时检查全部
const partNames = process.argv.length > 2 ? process.argv.slice(2) : Object.keys({ ...STEPPED_PARTS, ...REAL_TIME_PARTS });
for (const name of partNames) assert.ok(name in STEPPED_PARTS || name in REAL_TIME_PARTS, `unknown part "${name}"`);

const browser = await chromium.launch();
const server = await preview({ root: fileURLToPath(new URL('..', import.meta.url)), preview: { host: '127.0.0.1', port: 8201 } });
try {
  await pLimit(STEPPED_PARTS_AT_ONCE).map(partNames.filter((name) => name in STEPPED_PARTS), (name) => STEPPED_PARTS[name](browser));
  await Promise.all(partNames.filter((name) => name in REAL_TIME_PARTS).map((name) => REAL_TIME_PARTS[name](browser, server.resolvedUrls.local[0])));
  console.log(`\nbrowser checks of ${partNames.join(', ')} passed in ${((performance.now() - startedAt) / 1000).toFixed(1)} seconds: no page errors, console errors or failed requests along the way`);
} finally {
  await browser.close();
  await server.close();
}
