// 量出每个 look 能不能看清（先运行 npm run build）：在每个画面与每种语言里读出文字的对比度，
// 用第一种语言在一局进行的时候再读许多次，读出每个玩家与场地上其余图形对底色的对比度，再比较两个玩家的外形。
// 通过说明：读到的每一项都在 look-measures.mjs 的 FLOORS 以内。一局里从文字下面经过的图形不计在内。
// 它证明不了一个 look 好看，也代替不了人在投影前面看。
// 用法：node tests/look-browser.mjs [look 的 id ...]，没有写 id 时检查游戏使用的 look。
// 每个 look 的全部问题一起打印出来，有问题的时候以错误结束。
import assert from 'node:assert/strict';
import { chromium } from 'playwright';
import { LOCALES } from '../src/locales.js';
import { GAME_LOOK_ID } from '../src/looks/index.js';
import { MODE_PLAYER_COUNTS, OFFERED_MODES } from '../src/modes.js';
import { TUNING } from '../src/tuning.js';
import { ACT_COOLDOWN_SECONDS, PLAYER_KEYS, PLAYER_TEXTURES, readRound, THING_TEXTURES } from './game.mjs';
import { FLOORS, LARGEST_REACH, measureFigure, measureText, outlineOverlap } from './look-measures.mjs';
import { openStepped, watch } from './page.mjs';
import { builtFileUrl, CHECKED_KEYS, playToEnd, startRound } from './play.mjs';

// 一局进行的时候，每隔这么多步量一次
const STEPS_BETWEEN_MOMENTS = 90;
const RESULT_HOLD_STEPS = Math.ceil((TUNING.input.resultHoldSeconds + 0.1) * 60);
// 比这个更透明的文字是游戏有意变暗的内容，例如出局的玩家那一侧，不要求看得清
const SMALLEST_ALPHA = 0.5;

const lookIds = process.argv.length > 2 ? process.argv.slice(2) : [GAME_LOOK_ID];

// 页面里读取像素的函数，canvas 的一个像素是一个 world 像素：
//   hide(objects), show(objects)   camera 不画这些对象，再画出它们。游戏在每一步里自己改变 visible，它不改变 camera 的这个设置
//   areaAround(object)   object 的外框向四周扩大 LARGEST_REACH，取在画面里的部分；box 是外框在这一部分里的位置
//   readAreas(areas)     画出此刻的画面，不让游戏的时间前进，返回每个 area 的像素
const installPixelReader = (page) =>
  page.addInitScript((reach) => {
    window.hide = (objects) => {
      for (const object of objects) object.scene.cameras.main.ignore(object);
    };
    window.show = (objects) => {
      for (const object of objects) object.cameraFilter &= ~object.scene.cameras.main.id;
    };
    window.areaAround = (object) => {
      const { canvas } = window.game;
      const { left, top, right, bottom, width, height } = object.getBounds();
      const areaLeft = Math.max(0, Math.floor(left - reach));
      const areaTop = Math.max(0, Math.floor(top - reach));
      return {
        left: areaLeft,
        top: areaTop,
        width: Math.min(canvas.width, Math.ceil(right + reach)) - areaLeft,
        height: Math.min(canvas.height, Math.ceil(bottom + reach)) - areaTop,
        box: { x: left - areaLeft, y: top - areaTop, width, height },
      };
    };
    window.readAreas = (areas) => {
      const { game } = window;
      game.step(game.loop.time, 0);
      const context = new OffscreenCanvas(game.canvas.width, game.canvas.height).getContext('2d', { willReadFrequently: true });
      context.drawImage(game.canvas, 0, 0);
      return areas.map(({ left, top, width, height }) => ({
        width,
        height,
        data: new Uint8Array(context.getImageData(left, top, width, height).data.buffer),
      }));
    };
  }, LARGEST_REACH);

// 一个 scene 的全部文字。每一项是 { words, box, shown, recoloured }：文字四周的两个画面，平常的，与只有这段文字换成另一种颜色的。
// 一局进行的时候，场地上的图形与得分这样的文字会从别的文字下面经过，所以量一段文字的那一刻把它们藏起来，
// 底色是 look 画出的背景。得分这样的文字单独量，它从 HUD 下面经过的那一刻不读
const readTexts = (page, sceneKey) =>
  page.evaluate(
    ([key, smallestAlpha]) => {
      const scene = window.game.scene.getScene(key);
      const { players, others } = key === 'play' ? window.listFigures() : { players: [], others: [] };
      const passing = key === 'play' ? window.describeEffects().effects.map(({ object }) => object) : [];
      const touches = (first, second) => first.left < second.right && second.left < first.right && first.top < second.bottom && second.top < first.bottom;
      const liesUnderHud = (text) =>
        scene.children.list.some((object) => object.visible && object.depth > text.depth && touches(object.getBounds(), text.getBounds()));
      const texts = scene.children.list
        .filter((object) => object.type === 'Text' && object.visible && object.alpha >= smallestAlpha && object.text.trim() !== '')
        .filter((text) => !(passing.includes(text) && liesUnderHud(text)));
      const moving = new Set([...players, ...others, ...passing].filter((object) => object !== null));
      window.hide(moving);
      // 与 ink 相差最多的颜色：每个通道取离它最远的一端
      const farthest = (ink) =>
        `#${[1, 3, 5].map((at) => (Number.parseInt(ink.slice(at, at + 2), 16) < 128 ? 'ff' : '00')).join('')}`;
      const read = texts.map((text) => {
        const area = window.areaAround(text);
        const ink = text.style.color;
        window.show([text]);
        const [shown] = window.readAreas([area]);
        text.setColor(farthest(ink));
        const [recoloured] = window.readAreas([area]);
        text.setColor(ink);
        if (moving.has(text)) window.hide([text]);
        return { words: text.text, box: area.box, shown, recoloured };
      });
      window.show(moving);
      return read;
    },
    [sceneKey, SMALLEST_ALPHA],
  );

// 场地上的每一个图形。每一项是 { player, texture, box, shown, ground }：player 是玩家的编号，其余的图形是 null；
// shown 与 ground 是图形四周的两个画面，只有这个图形的，与没有任何图形的。
// 量图形的那一刻，文字与其余的图形都藏起来，底色是 look 画出的背景
const readFigures = (page) =>
  page.evaluate(() => {
    const { players, others } = window.listFigures();
    const texts = window.game.scene.getScene('play').children.list.filter((object) => object.type === 'Text');
    const figures = [
      ...players.flatMap((object, player) => (object === null ? [] : [{ object, player }])),
      ...others.map((object) => ({ object, player: null })),
    ];
    const objects = [...figures.map(({ object }) => object), ...texts];
    const areas = figures.map(({ object }) => window.areaAround(object));
    window.hide(objects);
    const grounds = window.readAreas(areas);
    const read = figures.map(({ object, player }, index) => {
      window.show([object]);
      const [shown] = window.readAreas([areas[index]]);
      window.hide([object]);
      return { player, texture: object.texture.key, box: areas[index].box, shown, ground: grounds[index] };
    });
    window.show(objects);
    return read;
  });

// 倾斜的图形要完整地画出来，look 的文字可以倾斜。在标题画面上放许多倾斜的白色方块，每个方块有自己的 texture，
// 返回方块的数量，以及方块里面有多少个像素没有画成白色
const readTiltedSquares = (page) =>
  page.evaluate(() => {
    const scene = window.game.scene.getScene('title');
    const size = 64;
    const squares = Array.from({ length: 32 }, (unused, index) => {
      const texture = scene.textures.createCanvas(`tilted-${index}`, size, size);
      texture.getContext().fillStyle = '#ffffff';
      texture.getContext().fillRect(0, 0, size, size);
      texture.refresh();
      return scene.add.image(100 + (index % 8) * 150, 120 + Math.floor(index / 8) * 150, texture.key).setAngle(3 + index * 5).setDepth(100);
    });
    // 只看方块里面的圆，方块的边缘有过渡色
    const radius = size / 2 - 4;
    const areas = squares.map(({ x, y }) => ({ left: x - radius, top: y - radius, width: radius * 2, height: radius * 2 }));
    const missing = window.readAreas(areas).map(({ width, data }) => {
      let count = 0;
      for (let pixel = 0; pixel < data.length / 4; pixel += 1) {
        const isInside = Math.hypot((pixel % width) - radius, Math.floor(pixel / width) - radius) < radius;
        if (isInside && data[pixel * 4] < 255) count += 1;
      }
      return count;
    });
    return { squareCount: squares.length, missingPixelCount: missing.reduce((sum, count) => sum + count, 0) };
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
//   things    场地上其余的图形，与 players 的每一项形状相同
//   overlaps  说明见 measureOverlaps，只有一个玩家时没有内容
async function measureLook(browser, look) {
  const texts = [];
  const players = CHECKED_KEYS.map(() => new Map());
  const things = new Map();

  const measureTexts = async (page, sceneKey, place) => {
    const found = await readTexts(page, sceneKey);
    assert.ok(found.length > 0, `${place}: the screen has texts`);
    for (const { words, box, shown, recoloured } of found) {
      texts.push({ place, words: words.replaceAll('\n', ' / '), contrast: measureText(shown, recoloured, box) });
    }
  };

  const measureFigures = async (page) => {
    for (const { player, texture, box, shown, ground } of await readFigures(page)) {
      const lowest = player === null ? things : players[player];
      lowest.set(texture, Math.min(lowest.get(texture) ?? Infinity, measureFigure(shown, ground, box)));
    }
  };

  const overlaps = [];
  for (const lang of LOCALES) {
    const context = await browser.newContext({ viewport: { width: 1280, height: 720 }, reducedMotion: 'reduce' });
    const page = await context.newPage();
    await watch(page, `${look} ${lang}`);
    await installPixelReader(page);
    const stepper = await openStepped(page, builtFileUrl('dist', { look, lang, seed: 1 }));
    const { step, stepUntil, waitForScene } = stepper;
    // 一个画面的全部文字，音量的那一行也在里面：按下音量键之后它显示片刻
    const measureScreen = async (sceneKey, place) => {
      await page.keyboard.press('Equal');
      await step();
      await measureTexts(page, sceneKey, `${place}, ${lang}`);
    };

    for (const [index, mode] of OFFERED_MODES.entries()) {
      if (OFFERED_MODES.length > 1) await page.keyboard.press(`Digit${index + 1}`);
      await measureScreen('title', `title screen, ${mode}`);
      if (MODE_PLAYER_COUNTS[mode] === 1) continue;
      await page.keyboard.press(PLAYER_KEYS[mode][0].act);
      await measureScreen('title', `title screen, ${mode}, player 1 ready`);
    }
    await startRound(page, stepper);
    await step(6);
    await measureScreen('play', 'start of a round');
    await page.keyboard.press('KeyP');
    await waitForScene('pause');
    await measureScreen('pause', 'pause screen');
    await page.keyboard.press('KeyP');
    await waitForScene('play');

    // 玩家的图形与语言无关，只在第一种语言里量
    if (lang === LOCALES[0]) {
      if (CHECKED_KEYS.length > 1) overlaps.push(...(await measureOverlaps(page)));
      // 第二次按下时动作还在冷却，被拒绝的标记显示出来
      await page.keyboard.press(CHECKED_KEYS[0].act);
      await step(Math.round((ACT_COOLDOWN_SECONDS / 2) * 60));
      await page.keyboard.press(CHECKED_KEYS[0].act);
      await step();
      await measureFigures(page);
      // bot 玩完这一局。每隔一段时间量一次图形与文字，一个玩家换成还没有量过的图形时也量一次
      let stepsLeft = 0;
      await playToEnd(page, async (count) => {
        await step(count);
        stepsLeft -= count;
        const round = await readRound(page);
        if (round === null) return;
        const showsNewFigure = round.players.some(({ isIn, texture }, index) => isIn && !players[index].has(texture));
        if (stepsLeft > 0 && !showsNewFigure) return;
        stepsLeft = STEPS_BETWEEN_MOMENTS;
        await measureFigures(page);
        await measureTexts(page, 'play', `during a round, ${lang}`);
      });
    } else {
      await stepUntil('the result screen shows', TUNING.roundSeconds + 1, () => window.game.scene.isActive('over'));
    }
    await measureScreen('over', 'result screen');
    await step(RESULT_HOLD_STEPS);
    await measureScreen('over', 'result screen with the prompt');
    await context.close();
  }
  return { texts, players, things, overlaps };
}

// 打印一个 look 量到的数值，返回它的全部问题
function report(look, { texts, players, things, overlaps }) {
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

  const printFigures = (name, contrasts) => {
    const values = [...contrasts].map(([texture, contrast]) => `${texture} ${contrast.toFixed(2)}`).join(', ');
    const lowest = Math.min(...contrasts.values());
    print(lowest >= FLOORS.figureContrast, `look ${look}: ${name} against the ground, lowest contrast to 1 during a round: ${values} (floor ${FLOORS.figureContrast})`);
  };
  for (const [index, contrasts] of players.entries()) {
    assert.deepEqual([...contrasts.keys()].sort(), Object.values(PLAYER_TEXTURES[index]).sort(), `look ${look}: every figure of player ${index + 1} is measured`);
    printFigures(`player ${index + 1}`, contrasts);
  }
  assert.deepEqual([...things.keys()].sort(), THING_TEXTURES.toSorted(), `look ${look}: every other figure of the field is measured`);
  printFigures('the other figures', things);
  if (overlaps.length > 0) {
    const values = overlaps.map(({ state, overlap }) => `${state} ${overlap.toFixed(2)}`).join(', ');
    const largest = Math.max(...overlaps.map(({ overlap }) => overlap));
    print(largest <= FLOORS.outlineOverlap, `look ${look}: overlap of the outlines of the two players: ${values} (limit ${FLOORS.outlineOverlap})`);
  }
  return problems;
}

async function checkTiltedImages(browser) {
  const page = await browser.newPage({ viewport: { width: 1280, height: 720 } });
  await watch(page, 'tilted images');
  await installPixelReader(page);
  await openStepped(page, builtFileUrl('dist', { lang: 'en' }));
  const { squareCount, missingPixelCount } = await readTiltedSquares(page);
  assert.equal(missingPixelCount, 0, `${squareCount} tilted squares show whole: ${missingPixelCount} of their pixels are missing`);
  console.log(`ok   ${squareCount} tilted squares with a texture each show whole`);
  await page.close();
}

const browser = await chromium.launch();
try {
  await checkTiltedImages(browser);
  const problems = [];
  for (const look of lookIds) problems.push(...report(look, await measureLook(browser, look)));
  assert.equal(problems.length, 0, `${problems.length} measures of the looks lie outside their limits:\n${problems.join('\n')}`);
  console.log(`\nlook checks passed for ${lookIds.join(', ')}`);
} finally {
  await browser.close();
}
