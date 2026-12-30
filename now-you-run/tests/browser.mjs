// 用真实的键盘、鼠标与触摸事件玩 build 出来的游戏（先运行 npm run build）。
// 通过说明：两个玩家各用自己的键同时操作，动物上面的字、星形与 cheese 的颜色始终符合规则，开始、暂停、继续、重新开始可以用键盘也可以用手指，
// 减少动态效果时画面静止，同样的操作在浏览器里与在 Node 里得到同样的一局。它证明不了游戏好玩。
// 时间几乎都由检查一步一步推进（page.mjs 的 takeOverTime），所以慢的机器得到同样的结果。最后两部分使用实际时间。
// 计数、第三局、T 键与 N 键、单人的一局由 sitting-browser.mjs 检查，文字之间的距离由 layout-browser.mjs 检查。
import assert from 'node:assert/strict';
import { fileURLToPath } from 'node:url';
import { isDeepStrictEqual } from 'node:util';
import { chromium } from 'playwright';
import { preview } from 'vite';
import { LESSONS } from '../src/lessons.js';
import { LOCALES, resources } from '../src/locales.js';
import { MODE_GOAL_KEYS, MODE_PLAYER_COUNTS, OFFERED_MODES } from '../src/modes.js';
import { hunterIndex, PREY, roundResult, step as stepRules, turningAnimal } from '../src/rules.js';
import { placeDrops } from '../src/runner-drops.js';
import { STEP_MILLISECONDS } from '../src/steps.js';
import { SECOND_VERSIONS, tuneRound, TUNING } from '../src/tuning.js';
import { ACT_KEY_NAMES, BOTS, cheesesOn, OPENING_SECONDS, PLAYER_KEYS, PLAYER_TEXTURES, readResult, readRound } from './game.mjs';
import { FLOORS, PHONE_VIEWPORT } from './look-measures.mjs';
import { openStepped, openTitle, watch, watchAudio } from './page.mjs';
import {
  assertBuildIsCurrent,
  builtFileUrl,
  chooseMode,
  createKeyHolder,
  directionKeys,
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
const PLAYER_INDEXES = [0, 1];
const SECONDS_PER_STEP = STEP_MILLISECONDS / 1000;
// 整整一局里 bot 每 5 步决定一次操作，与单人游戏里的电脑相同
const STEPS_PER_DECISION = 5;
// 触摸目标在横屏手机上的尺寸下限；文字的下限是 FLOORS.textCssPixels
const SMALLEST_TARGET_CSS_PIXELS = 44;
// 等待实际时间里的一件事，最多这么多毫秒
const STALL_MILLISECONDS = 60000;
const english = resources.en.translation;
const passed = (label) => console.log(`ok   ${label}`);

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

// 场地上的得分，例如 "+3"。
// 得分的字按照真实的时钟淡出，机器很忙的时候，它在检查读到画面之前就消失了。所以页面在每一步之后记下看得见的字。
// recordWords(page) 重新开始记录，readWords(page) 返回从那时起出现过的字
const recordWords = (page) =>
  page.evaluate(() => {
    if (window.seenWords === undefined) {
      window.game.events.on('poststep', () => {
        for (const { object } of window.describeEffects().effects) if (object.type === 'Text') window.seenWords.add(object.text);
      });
    }
    window.seenWords = new Set();
  });
const readWords = (page) => page.evaluate(() => [...window.seenWords]);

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

// 刚刚开始被追的动物上面先写 "Now YOU run!"，然后写 "RUN!"
const signWords = (round, index, lang = 'en') => {
  const hunter = hunterIndex(round);
  const keys = hunter === null ? ['signCalm'] : hunter === index ? ['signHunts'] : ['signRuns', 'nowYouRun'];
  return keys.map((key) => resources[lang].translation[key]);
};

// 动物上面的字、动物的 texture 与谁追谁的全部标记都符合规则。round 的形状见 describeRound
function assertShownByRules(round, label) {
  round.players.forEach((player, index) => {
    const expectedWords = signWords(round, index);
    assert.ok(expectedWords.includes(player.sign), `${label}: over player ${index + 1}, a ${player.animal}, stands "${player.sign}", expected ${expectedWords.join(' or ')}`);
    const looks = Object.values(PLAYER_TEXTURES[index][player.animal]);
    assert.ok(looks.includes(player.texture), `${label}: player ${index + 1} is a ${player.animal} and looks like ${player.texture}`);
  });
  assertHuntShown(round, label);
}

// 星形在追的玩家身后，汗珠在被追的玩家身上，两者都朝着从追的玩家到被追的玩家的方向；
// 能让追赶反过来的 pad 后面有星形，上面是被追的玩家踩上去之后的样子；cheese 是能吃它的玩家的颜色
function assertHuntShown({ hunt, players, ...round }, label) {
  const hunter = hunterIndex({ players });
  const turning = turningAnimal({ ...round, players });
  const animals = TUNING.pads.map(({ animal }) => animal);
  assert.deepEqual(hunt.plain, animals.filter((animal) => animal !== turning), `${label}: every other picture is plain`);
  const litTextures = hunter === null ? [`pad-${turning}`] : ['pad-empty', PLAYER_TEXTURES[1 - hunter][turning].usual];
  const lit = animals.filter((animal) => animal === turning).map((animal) => ({ animal, texture: litTextures }));
  assert.equal(hunt.isDrawnInOrder, true, `${label}: the plain pictures, the star of the hunter, and on a lit picture the star, the disc and the animal are drawn in this order`);
  const lead = players[0].score - players[1].score;
  const crownSide = hunt.crownX === null ? 0 : Math.sign(TUNING.view.width / 2 - hunt.crownX);
  assert.equal(crownSide, Math.sign(lead), `${label}: the crown stands at the score of the player who is ahead`);
  assert.deepEqual(hunt.lit, lit, `${label}: the star lies under every picture that turns the chase round, with the runner as that animal on it`);
  for (const texture of hunt.cheese) assert.equal(texture, hunter === null ? 'cheese-both' : ['cheese-two', 'cheese-one'][hunter], `${label}: the cheese has the colour of who may eat it`);
  if (hunter === null) {
    assert.deepEqual([hunt.star, hunt.drops], [null, null], `${label}: nobody hunts, and no animal wears a star or drops`);
    return;
  }
  const [from, to] = [players[hunter], players[1 - hunter]];
  const direction = Math.atan2(to.y - from.y, to.x - from.x);
  for (const [name, place, wanted] of [['star', hunt.star, from], ['drops', hunt.drops, placeDrops(to, direction)]]) {
    assert.ok(Math.hypot(place.x - wanted.x, place.y - wanted.y) < 1e-6, `${label}: the ${name} stand on the right animal`);
    const turnedBy = Math.abs(place.rotation - direction) % (2 * Math.PI);
    assert.ok(Math.min(turnedBy, 2 * Math.PI - turnedBy) < 1e-6, `${label}: the ${name} point from the hunter to the runner`);
  }
}

// 从现在起在每一步之后记录正在进行的一局：describeRound 的内容，再加上这一步的效果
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
      frames.push({
        ...window.describeRound(),
        particleCount,
        tweenCount: play.tweens.getTweens().length,
        isShaking: play.cameras.main.shakeEffect.isRunning,
        starScales: [play.hunterStar, ...play.pads.map(({ star }) => star)].map(({ scaleX }) => scaleX),
        effects: effects.map(({ object, kind }) => {
          if (!effectIds.has(object)) effectIds.set(object, effectIds.size);
          const { left, right, top, bottom } = object.getBounds();
          const isInside = left >= 0 && top >= 0 && right <= Number(width) && bottom <= Number(height);
          return { id: effectIds.get(object), kind, words: object.text ?? null, x: object.x, y: object.y, alpha: object.alpha, scale: object.scaleX, isInside };
        }),
      });
    });
  });

const readFrames = (page) => page.evaluate(() => window.roundFrames);

// 一局的每一步：字、标记与 texture 符合规则，教学只跟随这个玩家自己做到的事，并且留在他那一侧
function assertRecordedRound(frames, mode, label) {
  const personCount = MODE_PLAYER_COUNTS[mode];
  const didTurn = frames[0].players.map(() => false);
  const seenSigns = new Set();
  const seenLit = new Set();
  frames.forEach((frame, position) => {
    const at = `${label}, ${frame.elapsedSeconds.toFixed(2)} s`;
    assertShownByRules(frame, at);
    frame.players.forEach((player, index) => {
      seenSigns.add(player.sign);
      const turnsBefore = position === 0 ? 0 : frames[position - 1].players[index].turns;
      if (player.turns > turnsBefore && hunterIndex(frame) === index) didTurn[index] = true;
      if (index >= personCount) {
        assert.equal(player.lesson, null, `${at}: the computer has no lesson`);
        return;
      }
      const done = { turn: didTurn[index], catch: player.catches > 0, pounce: player.pounces > 0 };
      const isHunter = hunterIndex(frame) === index;
      const next = LESSONS.find(({ id, role }) => !done[id] && (role === 'any' || (role === 'hunter') === isHunter));
      const expected = next === undefined ? null : lessonWords(next, 'en', mode, index);
      assert.equal(player.lesson.text, expected, `${at}: the lesson of player ${index + 1} follows what this player did`);
      if (expected === null) return;
      const sideWidth = WORLD.width / personCount;
      assert.ok(player.lesson.left >= index * sideWidth && player.lesson.right <= (index + 1) * sideWidth, `${at}: the lesson stays on the side of player ${index + 1}`);
    });
    for (const { animal } of frame.hunt.lit) seenLit.add(animal);
    for (const { words, isInside } of frame.effects) assert.ok(words === null || isInside, `${at}: "${words}" stays inside the screen`);
  });
  const everySign = ['nowYouRun', 'signCalm', 'signHunts', 'signRuns'].map((key) => english[key]);
  assert.deepEqual([...seenSigns].sort(), everySign.sort(), `${label}: the round shows ${[...seenSigns].join(', ')}`);
  assert.equal(seenLit.size, Object.keys(PREY).length, `${label}: the star lies under each kind of picture (${[...seenLit].join(', ')})`);
}

// ---------- 用真实的按键走到一个位置 ----------

const ARRIVED_WORLD_PIXELS = 9;
const ARRIVED_AXIS_WORLD_PIXELS = 6;
const MOST_DECISIONS = 600;

// 玩家 index 从 round 走向 target，到达或者有人被抓到时结束，返回那一刻的 round。
// advance(input, steps) 按住方向走 steps 步，返回新的 round
async function walk(round, index, target, advance) {
  let current = round;
  const axisOf = (distance) => (Math.abs(distance) <= ARRIVED_AXIS_WORLD_PIXELS ? 0 : Math.sign(distance));
  for (let decision = 0; decision < MOST_DECISIONS; decision += 1) {
    const { x, y } = current.players[index];
    const distance = Math.hypot(target.x - x, target.y - y);
    if (distance <= ARRIVED_WORLD_PIXELS || current.pauseSecondsLeft > 0) return current;
    current = await advance({ x: axisOf(target.x - x), y: axisOf(target.y - y) }, distance > 40 ? 3 : 1);
  }
  throw new Error(`player ${index + 1} reaches ${JSON.stringify(target)} within ${MOST_DECISIONS} decisions`);
}

// 大象的 pad 与老鼠的 pad 之间的高度（world 像素），在这个高度横着走不会踩到 pad
const AISLE_Y = 375;

// 在 Node 里用规则走同样的路，返回途中发生的事
async function planWalk(round, index, target, tuning) {
  const seen = [];
  let current = round;
  await walk(round, index, target, async (input, steps) => {
    for (let count = 0; count < steps; count += 1) {
      const inputs = PLAYER_INDEXES.map((player) => ({ ...(player === index ? input : { x: 0, y: 0 }), act: false }));
      const { round: next, events } = stepRules(current, inputs, SECONDS_PER_STEP, tuning);
      current = next;
      seen.push(...events);
    }
    return current;
  });
  return seen;
}

// 打开一局双人游戏，名字的时间已经过去，两个玩家都站在自己的一侧
async function openDuel(browser, label, { seed = 3, change = null } = {}) {
  const page = await browser.newPage({ viewport: DESKTOP });
  await watch(page, label);
  const stepper = await openStepped(page, builtFileUrl('dist', { lang: 'en', seed, ...(change === null ? {} : { change }) }), Infinity);
  await startRound(page, stepper, 'duo');
  await stepUntilAllCanAct(stepper);
  const tuning = tuneRound('plain', change);
  const hold = createKeyHolder(page);
  const read = () => readRound(page);

  const walkTo = async (index, target) => {
    const round = await walk(await read(), index, target, async (input, steps) => {
      await hold(new Set(directionKeys(DUO_KEYS[index], input)));
      await stepper.step(steps);
      return read();
    });
    await hold(new Set());
    return round;
  };

  // 玩家 index 踩上有星形的 pad，成为追的一方
  const becomeHunter = async (index) => {
    const before = await read();
    if (hunterIndex(before) === index) return;
    const animal = turningAnimal(before);
    const { x } = before.players[index];
    const [pad] = tuning.pads.filter((candidate) => candidate.animal === animal).sort((one, two) => Math.abs(one.x - x) - Math.abs(two.x - x));
    const after = await walkTo(index, pad);
    assert.equal(hunterIndex(after), index, `${label}: player ${index + 1} steps on the ${animal} with the star and hunts`);
  };

  // 玩家 index 沿着没有 pad 的 AISLE_Y 追到站着不动的对手，返回抓到之前与抓到那一步的 round
  const catchRival = async (index) => {
    await becomeHunter(index);
    const before = await read();
    const rival = before.players[1 - index];
    await walkTo(index, { x: before.players[index].x, y: AISLE_Y });
    await walkTo(index, { x: rival.x, y: AISLE_Y });
    const after = await walkTo(index, rival);
    return { before, after };
  };
  return { page, stepper, tuning, hold, read, walkTo, becomeHunter, catchRival };
}

// ---------- 各部分的检查 ----------

async function checkTitle(browser) {
  const page = await browser.newPage({ viewport: DESKTOP });
  await watch(page, 'title');
  const stepper = await openStepped(page, builtFileUrl('dist', { lang: 'en', seed: 1 }));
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
    await page.keyboard.press(DUO_KEYS[0].act);
    await step(2);
    assert.deepEqual(await readTitle(page), { mode: 'duo', ready: [true, false] }, 'player 1 alone starts no round for two');
  }
  const titleTexts = await readTexts(page, 'title');
  assert.ok(titleTexts.includes(english.seatReady), 'the side of player 1 says that player 1 is ready');
  assert.ok(titleTexts.includes(fillText(english.seatPress, { key: english[ACT_KEY_NAMES[1]] })), 'the side of player 2 still asks for the key');
  for (const lang of ['ja', 'zh-Hans', 'en']) {
    await page.keyboard.press('KeyL');
    await waitForLanguage(lang);
    assert.deepEqual((await readTitle(page)).ready, [true, false], `${lang}: player 1 stays ready when the language changes`);
    assert.ok((await readTexts(page, 'title')).includes(resources[lang].translation.seatReady), `${lang}: the title screen is in this language`);
  }
  await page.keyboard.press(DUO_KEYS[1].act);
  await waitForScene('play');
  assert.equal((await readRound(page)).mode, 'duo');
  passed('each player takes a seat by the own key, a seat outlives a change of the language by L, and the second seat starts the round');

  // 名字的时间：时钟静止，按键没有作用，拒绝的标记显示出来
  await step();
  const opening = await readTexts(page, 'play');
  const showsCircle = () => page.evaluate(() => window.game.scene.getScene('play').children.list.some(({ texture, visible }) => visible && texture?.key === 'circle-row'));
  assert.ok(opening.includes(english.roundPlain) && (await showsCircle()), 'the round opens with its name and the row of the three animals');
  await page.keyboard.down(DUO_KEYS[0].right);
  for (const { act } of DUO_KEYS) await page.keyboard.press(act);
  await step(2);
  const named = await readRound(page);
  assert.equal(named.secondsLeft, TUNING.roundSeconds, 'the clock stands still while the name shows');
  named.players.forEach(({ x, y, pounces, refusal }, index) => {
    assert.deepEqual({ x, y, pounces }, { ...TUNING.player.starts[index], pounces: 0 }, `player ${index + 1} stands still while the name shows`);
    assert.ok(refusal.shows, `the refused press of player ${index + 1} shows its mark`);
  });
  await page.keyboard.up(DUO_KEYS[0].right);
  await stepUntil('the clock starts', Math.ceil(OPENING_SECONDS) + 1, () => window.describeRound().introSecondsLeft === 0);
  const opened = await readRound(page);
  assert.equal(opened.players[1 - hunterIndex(opened)].sign, english.nowYouRun, 'the start of the clock says who runs');
  await step();
  assert.ok(!(await readTexts(page, 'play')).includes(english.roundPlain) && !(await showsCircle()), 'the name and the row are gone once the clock runs');
  passed(`a round opens with ${OPENING_SECONDS} seconds of its name, in which a press shows the mark of a refusal and nobody moves`);
  await page.close();
}

async function checkKeys(browser) {
  const { page, stepper, read } = await openDuel(browser, 'keys');
  const { step } = stepper;
  const directions = { up: { x: 0, y: -1 }, down: { x: 0, y: 1 }, left: { x: -1, y: 0 }, right: { x: 1, y: 0 } };
  for (const [index, keys] of DUO_KEYS.entries()) {
    for (const [name, direction] of Object.entries(directions)) {
      const before = await read();
      await page.keyboard.down(keys[name]);
      await step(12);
      const after = await read();
      await page.keyboard.up(keys[name]);
      await step(12);
      const travel = { x: after.players[index].x - before.players[index].x, y: after.players[index].y - before.players[index].y };
      assert.ok(travel.x * direction.x + travel.y * direction.y > 20, `${keys[name]} moves player ${index + 1} ${name} (${JSON.stringify(travel)})`);
      assert.ok(direction.x === 0 ? travel.x === 0 : travel.y === 0, `${keys[name]} moves player ${index + 1} only ${name}`);
      const [rivalBefore, rivalAfter] = [before, after].map(({ players }) => players[1 - index]);
      assert.deepEqual([rivalAfter.x, rivalAfter.y], [rivalBefore.x, rivalBefore.y], `${keys[name]} leaves player ${2 - index} alone`);
    }
    await page.keyboard.press(keys.act);
    await step();
    const pounces = (await read()).players.map((player) => player.pounces);
    assert.deepEqual(pounces, index === 0 ? [1, 0] : [1, 1], `${keys.act} makes only player ${index + 1} pounce`);
    // 扑出去的玩家停下来之后，下一个玩家才开始
    await step(30);
  }
  passed('each of the ten keys moves or pounces its own player and leaves the other alone');

  await stepUntilAllCanAct(stepper);
  const before = await read();
  for (const { up } of DUO_KEYS) await page.keyboard.down(up);
  await step(6);
  for (const { act } of DUO_KEYS) await page.keyboard.press(act);
  await step();
  const leaping = await read();
  leaping.players.forEach((player, index) => {
    assert.ok(player.y < before.players[index].y, `player ${index + 1} moves while the other moves`);
    assert.ok(player.isActing && player.pounces === before.players[index].pounces + 1, `player ${index + 1} pounces in the same step as the other`);
    assert.ok(player.scale > 1, `player ${index + 1} grows during a pounce`);
  });
  for (const { up } of DUO_KEYS) await page.keyboard.up(up);
  passed('both players move and pounce at the same moment');

  // 两个玩家停下来，冷却还没有结束
  await step(24);
  for (const [index, { act }] of DUO_KEYS.entries()) {
    await page.keyboard.press(act);
    await step();
    const { players } = await read();
    const { pounces, refusal, texture, animal, x, y } = players[index];
    assert.equal(pounces, leaping.players[index].pounces, `player ${index + 1} cannot pounce again so soon`);
    assert.ok(refusal.shows && refusal.x === x && refusal.y === y, `the mark of a refused pounce shows on player ${index + 1}`);
    assert.equal(texture, PLAYER_TEXTURES[index][animal].cooling, `player ${index + 1} shows that the pounce rests`);
    assert.equal(players[1 - index].refusal.shows, false, `player ${2 - index} shows no mark`);
    await step(30);
    assert.equal((await read()).players[index].refusal.shows, false, 'the mark goes away');
  }
  await stepUntilAllCanAct(stepper);
  (await read()).players.forEach(({ texture, animal }, index) => assert.equal(texture, PLAYER_TEXTURES[index][animal].usual, `player ${index + 1} looks as usual after the rest`));
  passed('a press during the rest shows a mark on the player who pressed, and changes nothing else');
  await page.close();
}

async function checkPictures(browser) {
  const { page, stepper, read, walkTo } = await openDuel(browser, 'pictures');
  const padOf = (animal) => TUNING.pads.find((pad) => pad.animal === animal);
  const changes = [];
  for (const animal of ['cat', 'elephant', 'mouse', 'cat']) {
    const before = await read();
    const [player, rival] = before.players;
    const after = await walkTo(0, padOf(animal));
    await stepper.step(12);
    assert.equal(after.players[0].animal, animal, `player 1 stands on the ${animal} and is a ${animal}`);
    assert.equal(after.players[0].turns, player.turns + (player.animal === animal ? 0 : 1), 'one step on a picture is one change');
    assert.equal(after.players[1].animal, rival.animal, 'the other player keeps the animal');
    assertShownByRules(after, `player 1 on the ${animal}`);
    if (player.animal !== animal) changes.push(`${animal} against ${rival.animal}: ${after.players.map(({ sign }) => sign).join(' and ')}`);
  }
  assert.ok(changes.length >= 3, `three kinds of picture change the animal (${changes.join('; ')})`);
  passed(`a step on each kind of picture changes the animal, the two words, the star and the cheese (${changes.join('; ')})`);
  await page.close();
}

async function checkCatchAndCheese(browser) {
  const { page, stepper, tuning, hold, read, walkTo, catchRival } = await openDuel(browser, 'catch and cheese');
  const { step } = stepper;
  for (const hunter of PLAYER_INDEXES) {
    const caught = 1 - hunter;
    await recordWords(page);
    const { before, after } = await catchRival(hunter);
    assert.equal(after.players[hunter].score, before.players[hunter].score + tuning.catch.score, `a catch gives player ${hunter + 1} ${tuning.catch.score} points`);
    assert.equal(after.players[caught].score, before.players[caught].score, `player ${caught + 1} keeps the score`);
    assert.ok((await readWords(page)).includes(`+${tuning.catch.score}`), 'the points of a catch show on the field');

    // 两个玩家先静止，再回到自己的一侧，被抓的玩家现在追
    await hold(new Set(DUO_KEYS.map(({ up }) => up)));
    await step(5);
    const still = await read();
    for (const index of PLAYER_INDEXES) assert.deepEqual([still.players[index].x, still.players[index].y], [after.players[index].x, after.players[index].y], 'nobody moves right after a catch');
    await stepper.stepUntil('the chase goes on', 2, () => window.describeRound().pauseSecondsLeft === 0);
    const home = await read();
    home.players.forEach(({ x, y }, index) => assert.deepEqual({ x, y }, tuning.player.starts[index], `player ${index + 1} stands at home again`));
    assert.equal(hunterIndex(home), caught, `player ${caught + 1}, who was caught, hunts next`);
    assertShownByRules(home, 'after a catch');
    await hold(new Set());
    await step(6);
  }
  passed(`a catch gives ${tuning.catch.score} points, both players go home, and the caught player hunts next, for each of the two players`);

  // 现在追的是玩家 1。规则在 Node 里走同样的路，选出途中不经过 pad 的一块 cheese
  const chooseCheese = async (index, isWanted) => {
    const round = await read();
    for (const cheese of cheesesOn(round)) {
      const events = await planWalk(round, index, cheese, tuning);
      if (isWanted(events.map(({ id }) => id))) return { round, cheese };
    }
    throw new Error(`no cheese that player ${index + 1} can walk to on a clear way`);
  };
  const isClear = (ids) => !ids.includes('turn') && !ids.includes('catch');
  const hunter = hunterIndex(await read());
  const runner = 1 - hunter;

  const forHunter = await chooseCheese(hunter, isClear);
  const onCheese = await walkTo(hunter, forHunter.cheese);
  assert.equal(onCheese.players[hunter].score, forHunter.round.players[hunter].score, 'the hunter walks over cheese and gets no point');
  assert.ok(cheesesOn(onCheese).some(({ x, y }) => x === forHunter.cheese.x && y === forHunter.cheese.y), 'the cheese stays under the hunter');

  const forRunner = await chooseCheese(runner, (ids) => isClear(ids) && ids.filter((id) => id === 'eat').length === 1);
  await recordWords(page);
  const fed = await walkTo(runner, forRunner.cheese);
  assert.equal(fed.players[runner].score, forRunner.round.players[runner].score + tuning.cheese.score, 'cheese gives the runner a point');
  assert.equal(fed.players[runner].cheeses, forRunner.round.players[runner].cheeses + 1);
  assert.equal(cheesesOn(fed).length, cheesesOn(forRunner.round).length - 1, 'the cheese is gone');
  assert.ok((await readWords(page)).includes(`+${tuning.cheese.score}`), 'the point of a cheese shows on the field');
  passed(`the runner eats and gets ${tuning.cheese.score}, the hunter walks over cheese and leaves it`);
  await page.close();
}

async function checkLessons(browser) {
  const { page, stepper, read, becomeHunter, catchRival } = await openDuel(browser, 'lessons');
  const [turn, catchOther, pounce] = LESSONS;
  const readLessons = async () => (await read()).players.map(({ lesson }) => lesson.text);
  const words = (lesson, index) => lessonWords(lesson, 'en', 'duo', index);
  // 现在没有在追的玩家踩上有星形的 pad
  const learner = 1 - hunterIndex(await read());
  const other = 1 - learner;
  const expect = (ofLearner, ofOther) => PLAYER_INDEXES.map((index) => (index === learner ? ofLearner : ofOther));
  assert.deepEqual(await readLessons(), expect(words(turn, learner), words(catchOther, other)), 'the runner reads how to turn the chase, the hunter how to catch, each with the own keys');
  await becomeHunter(learner);
  assert.deepEqual(await readLessons(), expect(words(catchOther, learner), words(turn, other)), 'the lines change places with the roles');
  await catchRival(learner);
  assert.equal((await readLessons())[learner], words(pounce, learner), 'after a turn and a catch the pounce is left');
  await stepUntilAllCanAct(stepper);
  await page.keyboard.press(DUO_KEYS[learner].act);
  await stepper.step();
  assert.equal((await readLessons())[learner], null, 'a pounce ends the lessons of that player');
  assert.notEqual((await readLessons())[other], null, 'the other player still has a lesson');
  passed('each lesson fits the role of its player and follows what this player did');
  await page.close();
}

async function checkPause(browser) {
  const { page, stepper, read } = await openDuel(browser, 'pause');
  const { step, waitForScene } = stepper;
  const pausers = [
    { by: 'P', pause: () => page.keyboard.press('KeyP'), resume: () => page.keyboard.press('KeyP') },
    { by: 'a click', pause: async () => click(page, await readCentre(page, 'play', 'pauseControl')), resume: () => click(page, MIDDLE) },
  ];
  for (const { by, pause, resume } of pausers) {
    await page.keyboard.down(DUO_KEYS[0].right);
    await step(10);
    await pause();
    await waitForScene('pause');
    const paused = await read();
    assert.ok(paused.players[0].velocityX > 0, 'player 1 was running');
    assert.ok((await readTexts(page, 'pause')).includes(english.paused));

    // 静音控件与别的玩家的键都不会继续这一局
    const muteTexture = await readMuteTexture(page, 'pause');
    await click(page, await readCentre(page, 'pause', 'muteControl'));
    await step(2);
    assert.notEqual(await readMuteTexture(page, 'pause'), muteTexture, 'a click on the sound sign mutes or unmutes');
    await page.keyboard.press(DUO_KEYS[1].act);
    await step(60);
    assert.equal(await isSceneActive(page, 'pause'), true, 'the sound sign and the pounce keys keep the round paused');
    const later = await read();
    assert.equal(later.secondsLeft, paused.secondsLeft, 'the clock stands still while paused');

    // 键一直按着，暂停把它放开了：继续之后玩家停下来
    await resume();
    await waitForScene('play');
    await step(20);
    const resumed = await read();
    assert.ok(resumed.secondsLeft < paused.secondsLeft, 'the clock goes on');
    assert.equal(resumed.players[0].velocityX, 0, 'a key held into the pause no longer moves player 1');
    assert.equal(resumed.players[1].pounces, 0, 'a press during the pause is no pounce of the round');
    await page.keyboard.up(DUO_KEYS[0].right);
  }
  passed('P and a click on the pause sign pause, P and a click anywhere resume, and the pause releases every held key');
  await page.close();
}

async function checkSound(browser) {
  const page = await browser.newPage({ viewport: DESKTOP });
  await watch(page, 'sound');
  const stepper = await openStepped(page, builtFileUrl('dist', { lang: 'en', seed: 1 }), Infinity);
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
  let twin = await readState();
  let usualTwin = twin;
  let differsFromUsual = false;
  let momentCount = 0;
  const stepBoth = async (count) => {
    // playToEnd 从同样的 round 得到同样的决定，并且已经按下了相应的键
    const seen = await readRound(page);
    const inputs = PLAYER_INDEXES.map((index) => BOTS[index](seen, index));
    await stepper.step(count);
    for (let position = 0; position < count; position += 1) {
      const stepInputs = inputs.map((input) => ({ ...input, act: input.act && position === 0 }));
      twin = stepRules(twin, stepInputs, SECONDS_PER_STEP, tuning).round;
      usualTwin = stepRules(usualTwin, stepInputs, SECONDS_PER_STEP, usual).round;
    }
    differsFromUsual ||= !isDeepStrictEqual(usualTwin, twin);
    if (!(await isSceneActive(page, 'play'))) return;
    momentCount += 1;
    assert.deepEqual(await readState(), twin, `${label}, ${twin.elapsedSeconds.toFixed(2)} s: the browser and Node have the same round`);
  };
  await playToEnd(page, stepBoth, { mode: 'duo', stepsPerDecision: STEPS_PER_DECISION, seconds });
  return { twin, differsFromUsual, momentCount };
}

async function checkSameRoundInNode(browser) {
  const page = await browser.newPage({ viewport: DESKTOP });
  await watch(page, 'the same round in Node');
  // 每 31 步画出一步，其余的步只计算，画与不画得到同样的一局。31 与 STEPS_PER_DECISION 没有公因数，所以画出来的步轮流经过决定之间的每一个位置
  const stepper = await openStepped(page, builtFileUrl('dist', { lang: 'en', seed: 1 }), 31);
  await startRound(page, stepper, 'duo');
  await startRecording(page);
  const { twin, momentCount } = await playWithTwin(page, stepper, tuneRound('plain'), 'duo, seed 1');
  const result = await readResult(page);
  const { reason, mode, players, leader } = result;
  assert.deepEqual({ reason, mode, players, leader }, roundResult(twin), 'the result is the one of the rules in Node');
  const frames = await readFrames(page);
  assertRecordedRound(frames, 'duo', 'duo, seed 1');
  passed(`seed 1 with two bots on real keys is the same round in Node at ${momentCount} moments, scores ${players.map(({ score }) => score).join(' and ')}`);
  passed(`duo: at each of ${frames.length} steps the words, the star, the drops, the pictures, the cheese and the lessons agree with the rules`);

  // 平时的画面有动态效果，checkReducedMotion 检查没有它们的画面
  assert.ok(frames.some(({ particleCount }) => particleCount > 0), 'by default the events send out particles');
  assert.ok(frames.some(({ isShaking }) => isShaking), 'by default a catch shakes the screen');
  assert.ok(frames.every(({ tweenCount }) => tweenCount > 0), 'by default the star under a picture pulses');

  // 结算画面：每个玩家的成绩、赢的玩家、怎样才算赢
  const shown = await readTexts(page, 'over');
  const nameOf = (index) => fillText(english.playerName, { number: index + 1 });
  for (const [index, player] of players.entries()) assert.ok(shown.includes(fillText(english.resultPlayer, { name: nameOf(index), ...player })), `the result shows player ${index + 1} (${shown.join(' | ')})`);
  assert.ok(shown.includes(leader === null ? english.resultTie : fillText(english.resultLeader, { name: nameOf(leader) })), 'the result says who wins');
  for (const key of ['title', 'timeUp', MODE_GOAL_KEYS.duo]) assert.ok(shown.includes(english[key]), `the result shows "${english[key]}"`);
  passed('the result names the game, both scores, the winner and the goal');
  await page.close();
}

async function checkRestart(browser) {
  const page = await browser.newPage({ viewport: DESKTOP });
  await watch(page, 'restart');
  const stepper = await openStepped(page, builtFileUrl('dist', { lang: 'en', seed: 1 }), Infinity);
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
    assert.ok((await readTexts(page, 'over')).includes(english.resultTie), 'a round in which nobody moves ends in a tie');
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
    assert.deepEqual(round.players.map(({ score }) => score), [0, 0], 'the next round starts with no score');
    assert.equal(round.secondsLeft, TUNING.roundSeconds, 'the next round has the whole clock');
  }
  passed(`the result holds for ${TUNING.input.resultHoldSeconds} seconds, then ${Object.keys(restarts).join(', ')} each start the next round`);
  await page.close();
}

// ?change= 的每一项：一局的前面几秒符合改变之后的数值，用平时的数值得到的是另一局
const CHANGE_SECONDS = 12;
async function checkChanges(browser) {
  const changes = Object.keys(SECOND_VERSIONS);
  await Promise.all(
    changes.map(async (change) => {
      const label = `?change=${change}`;
      const { page, stepper, tuning, read } = await openDuel(browser, label, { change });
      assert.equal(cheesesOn(await read()).length, tuning.cheese.count, `${label}: the cheese on the field`);
      const { differsFromUsual } = await playWithTwin(page, stepper, tuning, label, CHANGE_SECONDS);
      assert.ok(differsFromUsual,`${label}: the same keys give another round than in the usual game`);
      await page.close();
    }),
  );
  passed(`?change= with ${changes.join(', ')} each gives the round that its values give in Node, and another one than the usual game`);
}

// 减少动态效果：每个画面都没有 tween、粒子与震动，每个效果停在它出现的位置。每个 mode 玩一局
async function checkReducedMotion(browser, mode) {
  const page = await browser.newPage({ viewport: DESKTOP, reducedMotion: 'reduce' });
  await watch(page, `reduced motion, ${mode}`);
  const stepper = await openStepped(page, builtFileUrl('dist', { lang: 'en', seed: 2 }), Infinity);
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
  // 名字的时间里按下动作键，拒绝的标记也在记录里
  await page.keyboard.press(PLAYER_KEYS[mode][0].act);
  await stepper.step(20);
  await playToEnd(page, stepper.step, { mode, stepsPerDecision: STEPS_PER_DECISION });
  await assertStill('over', 'result screen');
  await stepUntilPrompt(stepper);
  await assertStill('over', 'result screen with the prompt');

  const frames = await readFrames(page);
  assertRecordedRound(frames, mode, `${mode}, reduced motion`);
  const firstSeen = new Map();
  for (const frame of frames) {
    const at = `reduced motion, ${mode}, ${frame.elapsedSeconds.toFixed(2)} s`;
    assert.deepEqual({ particles: frame.particleCount, tweens: frame.tweenCount, isShaking: frame.isShaking }, { particles: 0, tweens: 0, isShaking: false }, at);
    assert.ok([...frame.starScales,...frame.players.flatMap(({ scale, refusal }) => [scale, refusal.scale])].every((scale) => scale === 1), `${at}: every figure keeps its size`);
    for (const effect of frame.effects) {
      if (!firstSeen.has(effect.id)) firstSeen.set(effect.id, effect);
      assert.deepEqual(effect, firstSeen.get(effect.id), `${at}: a ${effect.kind} stays as it appeared`);
    }
  }
  const kinds = new Set([...firstSeen.values()].map(({ kind }) => kind));
  assert.deepEqual([...kinds].sort(), ['gain text', 'still burst'], 'every event still shows what happened');
  assert.ok(frames.some(({ players }) => players[0].refusal.shows), 'a refused press shows its mark');
  const actingTextures = PLAYER_TEXTURES.flatMap((looks) => Object.values(looks).map(({ acting }) => acting));
  assert.ok(frames.some(({ players }) => players.some(({ texture }) => actingTextures.includes(texture))), 'a pounce has its own still figure');
  passed(`reduced motion, ${mode}: ${firstSeen.size} effects over ${frames.length} steps stand still, and the words, the star, the drops, the pictures, the cheese and the lessons agree with the rules`);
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
  const stepper = await openStepped(page, builtFileUrl('dist', { lang, seed: 1 }), Infinity);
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

  // 场地上的手指什么也不操作
  await stepUntilAllCanAct(stepper);
  const before = await readRound(page);
  for (const index of PLAYER_INDEXES) await tap(page, seatPoint(index));
  await step(6);
  const after = await readRound(page);
  for (let index = 0; index < personCount; index += 1) {
    const [placeBefore, placeAfter] = [before, after].map(({ players }) => ({ x: players[index].x, y: players[index].y, pounces: players[index].pounces }));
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
const waitForStop = (target, index) => waitUntil(target, (player) => window.describeRound().players[player].velocityX === 0, index);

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
  const before = await readRound(page);
  for (const { up, act } of DUO_KEYS) {
    await page.keyboard.down(up);
    await page.keyboard.press(act);
  }
  await waitUntil(page, () => window.describeRound().players.every(({ pounces }) => pounces === 1));
  await page.waitForTimeout(500);
  const after = await readRound(page);
  for (const index of PLAYER_INDEXES) assert.ok(after.players[index].y < before.players[index].y - 40, `player ${index + 1} runs in real time`);
  assert.ok(after.secondsLeft < before.secondsLeft, 'the clock runs in real time');
  for (const { up } of DUO_KEYS) await page.keyboard.up(up);
  passed('in real time a round starts with sound, both players run and pounce, and one press of M counts once');
  await page.close();
}

const FRAME_VARIANTS = { plain: '', sandboxed: 'sandbox="allow-scripts allow-same-origin"' };

// 游戏在别的网页的 frame 里：第一次点击带来键盘焦点，点击 frame 外面的文字之后按住的键被放开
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
  await host.keyboard.down(DUO_KEYS[0].right);
  await waitForTravel(frame, 0, start);
  await host.getByText('Text of the host page').click();
  await waitUntil(frame, () => window.game.scene.isActive('pause'));
  assert.equal(await hasFocus(), false, `${label}: a click outside takes the keyboard away`);
  await host.keyboard.up(DUO_KEYS[0].right);
  const { x, y } = await toPagePoint(frame, MIDDLE);
  await host.mouse.click(x, y);
  await waitForStop(frame, 0);
  assert.equal(await isSceneActive(frame, 'play'), true, `${label}: a click on the game goes on with the round`);
  passed(`${label}: a click starts and brings the keyboard, a click outside the game pauses the round, and a click on the game goes on with the held key released`);
  await host.close();
}

// 由检查推进时间的部分同时进行
const STEPPED_PARTS = {
  title: checkTitle,
  keys: checkKeys,
  pictures: checkPictures,
  catch: checkCatchAndCheese,
  lessons: checkLessons,
  pause: checkPause,
  sound: checkSound,
  node: checkSameRoundInNode,
  restart: checkRestart,
  changes: checkChanges,
  still: (browser) => Promise.all(OFFERED_MODES.map((mode) => checkReducedMotion(browser, mode))),
  phone: checkPhones,
};
// 使用实际时间的部分一个接一个地进行
const REAL_TIME_PARTS = {
  real: checkRealTime,
  frame: async (browser, baseUrl) => {
    for (const variant of Object.keys(FRAME_VARIANTS)) await checkFrame(browser, baseUrl, variant);
  },
};

// 用法：node tests/browser.mjs [部分的名称 ...]，没有写名称时检查全部
const partNames = process.argv.length > 2 ? process.argv.slice(2) : Object.keys({ ...STEPPED_PARTS, ...REAL_TIME_PARTS });
for (const name of partNames) assert.ok(name in STEPPED_PARTS || name in REAL_TIME_PARTS, `unknown part "${name}"`);

const browser = await chromium.launch();
const server = await preview({ root: fileURLToPath(new URL('..', import.meta.url)), preview: { host: '127.0.0.1', port: 8201 } });
try {
  await Promise.all(partNames.filter((name) => name in STEPPED_PARTS).map((name) => STEPPED_PARTS[name](browser)));
  for (const name of partNames.filter((part) => part in REAL_TIME_PARTS)) await REAL_TIME_PARTS[name](browser, server.resolvedUrls.local[0]);
  console.log(`\nbrowser checks of ${partNames.join(', ')} passed in ${((performance.now() - startedAt) / 1000).toFixed(1)} seconds: no page errors, console errors or failed requests along the way`);
} finally {
  await browser.close();
  await server.close();
}
