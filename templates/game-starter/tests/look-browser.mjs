// 量出每个 look 能不能看清（先运行 npm run build）：在每个画面与每种语言里读出全部文字的对比度，
// 在一局进行的时候读出每个玩家与底色的对比度，再比较两个玩家的外形。
// 通过说明：读到的每一项都在 look-measures.mjs 的 FLOORS 以内。一局里从文字下面经过的图形不计在内。
// 它证明不了一个 look 好看，也代替不了人在投影前面看。
// 用法：node tests/look-browser.mjs [look 的 id ...]，没有写 id 时检查游戏使用的 look。
// 每个 look 的全部问题一起打印出来，有问题的时候以错误结束。
import assert from 'node:assert/strict';
import { chromium } from 'playwright';
import { LOCALES } from '../src/locales.js';
import { GAME_LOOK_ID } from '../src/looks/index.js';
import { OFFERED_MODES } from '../src/modes.js';
import { TUNING } from '../src/tuning.js';
import { PLAYER_TEXTURES, readRound } from './game.mjs';
import { FLOORS, measurePlayer, measureText, outlineOverlap } from './look-measures.mjs';
import { openStepped, watch } from './page.mjs';
import { builtFileUrl, CHECKED_KEYS, playToEnd, startRound } from './play.mjs';

// 一局进行的时候，每隔这么多步量一次
const STEPS_BETWEEN_MOMENTS = 90;
const RESULT_HOLD_STEPS = Math.ceil((TUNING.input.resultHoldSeconds + 0.1) * 60);
// 比这个更透明的文字是游戏有意变暗的内容，例如出局的玩家那一侧，不要求看得清
const SMALLEST_ALPHA = 0.5;

const lookIds = process.argv.length > 2 ? process.argv.slice(2) : [GAME_LOOK_ID];

// 在页面里画出此刻的画面，不让游戏的时间前进，返回它的像素
const installFrameReader = (page) =>
  page.addInitScript(() => {
    window.readFrame = () => {
      const { game } = window;
      game.step(game.loop.time, 0);
      const { width, height } = game.canvas;
      const context = new OffscreenCanvas(width, height).getContext('2d');
      context.drawImage(game.canvas, 0, 0);
      return { width, height, data: new Uint8Array(context.getImageData(0, 0, width, height).data.buffer) };
    };
  });

// 一个 scene 的全部文字，以及两个画面：平常的，与同一刻全部文字换成另一种颜色的。
// 一局进行的时候，场地上的图形会从文字下面经过，所以量文字的那一刻把它们藏起来，底色是 look 画出的背景
const readTexts = (page, sceneKey) =>
  page.evaluate(
    ([key, smallestAlpha]) => {
      const { players, others } = key === 'play' ? window.listFigures() : { players: [], others: [] };
      const figures = [...players, ...others].filter((figure) => figure !== null);
      for (const figure of figures) figure.setVisible(false);
      const texts = window.game.scene
        .getScene(key)
        .children.list.filter((object) => object.type === 'Text' && object.visible && object.alpha >= smallestAlpha && object.text.trim() !== '');
      const inks = texts.map((text) => text.style.color);
      // 与 ink 相差最多的颜色：每个通道取离它最远的一端
      const farthest = (ink) =>
        `#${[1, 3, 5].map((at) => (Number.parseInt(ink.slice(at, at + 2), 16) < 128 ? 'ff' : '00')).join('')}`;
      const shown = window.readFrame();
      texts.forEach((text, index) => text.setColor(farthest(inks[index])));
      const recoloured = window.readFrame();
      texts.forEach((text, index) => text.setColor(inks[index]));
      for (const figure of figures) figure.setVisible(true);
      const boxOf = (text) => {
        const { x, y, width, height } = text.getBounds();
        return { x, y, width, height };
      };
      const passing = key === 'play' ? window.describeEffects().effects.map(({ object }) => object) : [];
      const kindOf = (text) => (passing.includes(text) ? 'passing' : 'placed');
      return { shown, recoloured, texts: texts.map((text) => ({ words: text.text, box: boxOf(text), kind: kindOf(text) })) };
    },
    [sceneKey, SMALLEST_ALPHA],
  );

// 量玩家的那一刻，场地上的文字与其余图形都藏起来，底色是 look 画出的背景。
// ground 是没有玩家的画面；players[index] 是玩家 index 的 texture、外框与只有这个玩家的画面 shown，已经出局的玩家是 null
const readPlayers = (page) =>
  page.evaluate(() => {
    const { players, others } = window.listFigures();
    const texts = window.game.scene.getScene('play').children.list.filter((object) => object.type === 'Text' && object.visible);
    const objects = [...players, ...others, ...texts].filter((object) => object !== null);
    for (const object of objects) object.setVisible(false);
    const ground = window.readFrame();
    const readAlone = (sprite) => {
      const { x, y, width, height } = sprite.setVisible(true).getBounds();
      const shown = window.readFrame();
      sprite.setVisible(false);
      return { texture: sprite.texture.key, box: { x, y, width, height }, shown };
    };
    const alone = players.map((sprite) => (sprite === null ? null : readAlone(sprite)));
    for (const object of objects) object.setVisible(true);
    return { ground, players: alone };
  });

// 玩家图形的外形，来自 look 画出的 texture：不透明的像素属于图形
const readFigure = (page, textureKey) =>
  page.evaluate((key) => {
    const canvas = window.game.textures.get(key).getSourceImage();
    const { width, height } = canvas;
    const { data } = canvas.getContext('2d').getImageData(0, 0, width, height);
    return { width, height, mask: new Uint8Array(width * height).map((value, index) => (data[index * 4 + 3] > 127 ? 1 : 0)) };
  }, textureKey);

// 两个玩家在每一种状态里的外形有多像，每一项是 { state, overlap }
async function measureOverlaps(page) {
  const [first, second] = PLAYER_TEXTURES;
  const overlaps = [];
  for (const state of Object.keys(first)) {
    overlaps.push({ state, overlap: outlineOverlap(await readFigure(page, first[state]), await readFigure(page, second[state])) });
  }
  return overlaps;
}

// 一个 look 量到的全部数值：
//   texts     每一项是 { place, words, contrast }
//   players   players[index] 是一个 Map，从 texture 的 key 到量到的最低对比度
//   overlaps  说明见 measureOverlaps，只有一个玩家时没有内容
async function measureLook(browser, look) {
  const texts = [];
  const players = CHECKED_KEYS.map(() => new Map());

  const measureTexts = async (page, sceneKey, place) => {
    const { shown, recoloured, texts: found } = await readTexts(page, sceneKey);
    assert.ok(found.length > 0, `${place}: the screen has texts`);
    for (const { words, box, kind } of found) {
      texts.push({ place, words: words.replaceAll('\n', ' / '), contrast: measureText(shown, recoloured, box, kind) });
    }
  };

  const measurePlayers = async (page) => {
    const { ground, players: seen } = await readPlayers(page);
    for (const [index, player] of seen.entries()) {
      if (player === null) continue;
      const lowest = players[index].get(player.texture) ?? Infinity;
      players[index].set(player.texture, Math.min(lowest, measurePlayer(player.shown, ground, player.box)));
    }
  };

  const overlaps = [];
  for (const lang of LOCALES) {
    const context = await browser.newContext({ viewport: { width: 1280, height: 720 }, reducedMotion: 'reduce' });
    const page = await context.newPage();
    await watch(page, `${look} ${lang}`);
    await installFrameReader(page);
    const stepper = await openStepped(page, builtFileUrl('dist', { look, lang, seed: 1 }));
    const { step, stepUntil, waitForScene } = stepper;

    for (const [index, mode] of OFFERED_MODES.entries()) {
      if (OFFERED_MODES.length > 1) await page.keyboard.press(`Digit${index + 1}`);
      await step();
      await measureTexts(page, 'title', `title screen, ${mode}, ${lang}`);
    }
    await startRound(page, stepper);
    await step(6);
    await measureTexts(page, 'play', `start of a round, ${lang}`);
    await page.keyboard.press('KeyP');
    await waitForScene('pause');
    await measureTexts(page, 'pause', `pause screen, ${lang}`);
    await page.keyboard.press('KeyP');
    await waitForScene('play');

    // 玩家的图形与语言无关，只在第一种语言里量
    if (lang === LOCALES[0]) {
      if (CHECKED_KEYS.length > 1) overlaps.push(...(await measureOverlaps(page)));
      // bot 玩完这一局。每隔一段时间量一次玩家与文字，一个玩家换成还没有量过的图形时也量一次
      let stepsLeft = 0;
      await playToEnd(page, async (count) => {
        await step(count);
        stepsLeft -= count;
        const round = await readRound(page);
        if (round === null) return;
        const showsNewFigure = round.players.some(({ isIn, texture }, index) => isIn && !players[index].has(texture));
        if (stepsLeft > 0 && !showsNewFigure) return;
        stepsLeft = STEPS_BETWEEN_MOMENTS;
        await measurePlayers(page);
        await measureTexts(page, 'play', `during a round, ${lang}`);
      });
    } else {
      await stepUntil('the result screen shows', TUNING.roundSeconds + 1, () => window.game.scene.isActive('over'));
    }
    await measureTexts(page, 'over', `result screen, ${lang}`);
    await step(RESULT_HOLD_STEPS);
    await measureTexts(page, 'over', `result screen with the prompt, ${lang}`);
    await context.close();
  }
  return { texts, players, overlaps };
}

// 打印一个 look 量到的数值，返回它的全部问题
function report(look, { texts, players, overlaps }) {
  const problems = [];
  const print = (isWithin, line) => {
    if (!isWithin) problems.push(line);
    console.log(`${isWithin ? 'ok  ' : 'FAIL'} ${line}`);
  };

  const unread = texts.filter(({ contrast }) => contrast === null);
  for (const { place, words } of unread) print(false, `look ${look}: "${words}" does not show (${place})`);
  const read = texts.filter(({ contrast }) => contrast !== null).toSorted((first, second) => first.contrast - second.contrast);
  assert.ok(read.length > 0, `look ${look}: texts are read`);
  const low = read.filter(({ contrast }) => contrast < FLOORS.textContrast);
  const seen = new Set();
  for (const { place, words, contrast } of low) {
    if (seen.has(words)) continue;
    seen.add(words);
    print(false, `look ${look}: "${words}" has ${contrast.toFixed(2)} to 1 against its ground, below ${FLOORS.textContrast} (${place})`);
  }
  if (low.length === 0) {
    const [{ place, words, contrast }] = read;
    print(true, `look ${look}: ${read.length} texts read, the lowest contrast is ${contrast.toFixed(2)} to 1 ("${words}", ${place})`);
  }

  for (const [index, contrasts] of players.entries()) {
    assert.deepEqual([...contrasts.keys()].sort(), Object.values(PLAYER_TEXTURES[index]).sort(), `look ${look}: every figure of player ${index + 1} is measured`);
    const values = [...contrasts].map(([texture, contrast]) => `${texture} ${contrast.toFixed(2)}`).join(', ');
    const lowest = Math.min(...contrasts.values());
    print(lowest >= FLOORS.playerContrast, `look ${look}: player ${index + 1} against the ground, lowest contrast to 1 during a round: ${values} (floor ${FLOORS.playerContrast})`);
  }
  if (overlaps.length > 0) {
    const values = overlaps.map(({ state, overlap }) => `${state} ${overlap.toFixed(2)}`).join(', ');
    const largest = Math.max(...overlaps.map(({ overlap }) => overlap));
    print(largest <= FLOORS.outlineOverlap, `look ${look}: overlap of the outlines of the two players: ${values} (limit ${FLOORS.outlineOverlap})`);
  }
  return problems;
}

const browser = await chromium.launch();
try {
  const problems = [];
  for (const look of lookIds) problems.push(...report(look, await measureLook(browser, look)));
  assert.equal(problems.length, 0, `${problems.length} measures of the looks lie outside their limits:\n${problems.join('\n')}`);
  console.log(`\nlook checks passed for ${lookIds.join(', ')}`);
} finally {
  await browser.close();
}
