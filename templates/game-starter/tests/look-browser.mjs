// 量出每个 look 能不能看清（先运行 npm run build）：在每个画面与每种语言里读出文字与图标的对比度，大的文字与演示前面的标题画面也读，
// 用第一种语言在一局进行的时候再读许多次，读出每个玩家与场地上其余图形对底色的对比度，再比较两个玩家的外形。
// 通过说明：读到的每一项都在 look-measures.mjs 的 FLOORS 以内。得分的文字从图形上面经过的时候也量；从 HUD 下面经过的图形不计在内。
// 它证明不了一个 look 好看，也代替不了人在投影前面看。文字的位置与大小由 layout-browser.mjs 检查。
// 用法：node tests/look-browser.mjs [--stray-light 0.1] [look 的 id ...]，没有写 id 时检查游戏使用的 look。
// --stray-light 是房间里的光照在投影画面上的亮度，1 是画面里白色的亮度，没有写的时候是 0。大于 0 的时候，
// 全部文字使用 FLOORS 的 textContrast：在 0.1 的光照下，黑色与白色之间的对比度也只有 7.67。
// 每个 look 的全部问题一起打印出来，有问题的时候以错误结束。
import assert from 'node:assert/strict';
import { parseArgs } from 'node:util';
import { chromium } from 'playwright';
import { LOCALES } from '../src/locales.js';
import { GAME_LOOK_ID } from '../src/looks/index.js';
import { TEXT_SIZES } from '../src/text-size.js';
import { TUNING } from '../src/tuning.js';
import { ACT_COOLDOWN_SECONDS, MARK_TEXTURES, PLAYER_TEXTURES, SIGN_TEXTURES, THING_TEXTURES } from './game.mjs';
import { FLOORS, LARGEST_REACH, measureFigure, measureMark, measureText, outlineOverlap } from './look-measures.mjs';
import { openStepped, watch } from './page.mjs';
import { builtFileUrl, CHECKED_KEYS, playToEnd, stepToResult, stepUntilAllCanAct, visitScreens } from './play.mjs';
import { isForRoom } from './room-texts.mjs';

// 一局进行的时候，每隔这么多步量一次
const STEPS_BETWEEN_MOMENTS = 90;
// 比这个更透明的文字是游戏有意变暗的内容，例如出局的玩家那一侧，不要求看得清
const SMALLEST_ALPHA = 0.5;
// 标题画面后面的演示里，每隔这么多秒的游戏时间量一次文字
const SECONDS_BETWEEN_DEMO_MOMENTS = 4.3;

const { values: options, positionals } = parseArgs({ options: { 'stray-light': { type: 'string', default: '0' } }, allowPositionals: true });
const lookIds = positionals.length > 0 ? positionals : [GAME_LOOK_ID];
const strayLight = Number(options['stray-light']);
assert.ok(strayLight >= 0 && strayLight < 1, `--stray-light is a share of white from 0 to 1, got "${options['stray-light']}"`);
const ROOM_FLOOR = strayLight === 0 ? FLOORS.roomTextContrast : FLOORS.textContrast;
// 画面上全部图标的 texture，两个玩家时玩家的标记也在里面
const signTextures = [...SIGN_TEXTURES, ...(CHECKED_KEYS.length > 1 ? PLAYER_TEXTURES.map(({ usual }) => usual) : [])];

// 页面里读取像素的函数，canvas 的一个像素是一个 world 像素：
//   hide(objects), show(objects)   camera 不画这些对象，再画出它们。游戏在每一步里自己改变 visible，它不改变 camera 的这个设置
//   areaAround(object)   object 的外框向四周扩大 LARGEST_REACH，取在画面里的部分；box 是外框在这一部分里的位置
//   readAreas(areas)     画出此刻的画面，不让游戏的时间前进，返回每个 area 的像素
//   readEach(entries, others)      一个接一个地读 entries 里的图形，每一项是 { object, under }。读一个图形的那一刻，entries 与 others 里
//                        其余的对象都藏起来，under 里的除外：它们在这个图形的下面，两个画面里都有。
//                        返回的每一项是 { texture, box, shown, ground }：shown 是有这个图形的画面，ground 是没有它的画面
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
    window.readEach = (entries, others) => {
      const hidden = [...entries.map(({ object }) => object), ...others];
      window.hide(hidden);
      const read = entries.map(({ object, under }) => {
        const area = window.areaAround(object);
        window.show(under);
        const [ground] = window.readAreas([area]);
        window.show([object]);
        const [shown] = window.readAreas([area]);
        window.hide([object, ...under]);
        return { texture: object.texture.key, box: area.box, shown, ground };
      });
      window.show(hidden);
      return read;
    };
  }, LARGEST_REACH);

// 一个 scene 的全部文字。每一项是 { words, box, shown, recoloured }：文字四周的两个画面，平常的，与只有这段文字换成另一种颜色的。
// 一局进行的时候，场地上的图形与得分这样的文字会从别的文字下面经过，所以量一段文字的那一刻把它们藏起来，
// 底色是 look 画出的背景。得分这样的文字从图形的上面经过，量它的那一刻图形留在它的下面；它从 HUD 下面经过的那一刻不读
const readTexts = (page, sceneKey) =>
  page.evaluate(
    ([key, smallestAlpha]) => {
      const scene = window.game.scene.getScene(key);
      const { players, marks, others } = key === 'play' ? window.listFigures() : { players: [], marks: [], others: [] };
      const passing = key === 'play' ? window.describeEffects().effects.map(({ object }) => object) : [];
      const touches = (first, second) => first.left < second.right && second.left < first.right && first.top < second.bottom && second.top < first.bottom;
      const liesUnderHud = (text) =>
        scene.children.list.some((object) => object.visible && object.depth > text.depth && touches(object.getBounds(), text.getBounds()));
      const texts = scene.children.list
        .filter((object) => object.type === 'Text' && object.visible && object.alpha >= smallestAlpha && object.text.trim() !== '')
        .filter((text) => !(passing.includes(text) && liesUnderHud(text)));
      const figures = [...players, ...marks.map(({ object }) => object), ...others].filter((object) => object !== null);
      const moving = new Set([...figures, ...passing]);
      window.hide(moving);
      // 与 ink 相差最多的颜色：每个通道取离它最远的一端
      const farthest = (ink) =>
        `#${[1, 3, 5].map((at) => (Number.parseInt(ink.slice(at, at + 2), 16) < 128 ? 'ff' : '00')).join('')}`;
      const read = texts.map((text) => {
        const area = window.areaAround(text);
        const ink = text.style.color;
        const drawn = passing.includes(text) ? [...figures, text] : [];
        window.show(drawn);
        const [shown] = window.readAreas([area]);
        text.setColor(farthest(ink));
        const [recoloured] = window.readAreas([area]);
        text.setColor(ink);
        window.hide(drawn);
        return { words: text.text, box: area.box, shown, recoloured };
      });
      window.show(moving);
      return read;
    },
    [sceneKey, SMALLEST_ALPHA],
  );

// 场地上的每一个图形，返回 { players, marks, others }，每一项的形状见 readEach，players 与 marks 的每一项还有玩家的编号 player。
// 量图形的那一刻，文字、图标与其余的图形都藏起来，底色是 look 画出的背景；标记的下面是它的玩家与玩家四周的背景
const readFigures = (page) =>
  page.evaluate((signs) => {
    const { players, marks, others } = window.listFigures();
    const isOverField = (object) => object.type === 'Text' || (object.type === 'Image' && signs.includes(object.texture.key));
    const overField = window.game.scene.getScene('play').children.list.filter((object) => isOverField(object) && !players.includes(object));
    const present = players.flatMap((object, player) => (object === null ? [] : [{ object, player, under: [] }]));
    const read = window.readEach(
      [
        ...present,
        ...marks.map(({ object, player }) => ({ object, under: [players[player]] })),
        ...others.map((object) => ({ object, under: [] })),
      ],
      overField,
    );
    return {
      players: present.map(({ player }, index) => ({ player, ...read[index] })),
      marks: marks.map(({ player }, index) => ({ player, ...read[present.length + index] })),
      others: read.slice(present.length + marks.length),
    };
  }, signTextures);

// 正在进行的一局里画着的图形的 texture：players[index] 是玩家 index 的，看不见的玩家是 null；others 是场地上其余的图形的。
// 没有正在进行的一局时返回 null
const readShownTextures = (page) =>
  page.evaluate(() => {
    if (!window.game.scene.isActive('play')) return null;
    const { players, others } = window.listFigures();
    return {
      players: players.map((figure) => (figure === null ? null : figure.texture.key)),
      others: others.map((figure) => figure.texture.key),
    };
  });

// 一个 scene 里停着的图标，textures 是它们的 texture，每一项的形状见 readEach。
// 暂停画面的图标正好在 play scene 的图标上面，所以量的时候把全部 scene 的图标都藏起来，场地上的图形也藏起来
const readSigns = (page, sceneKey, textures) =>
  page.evaluate(
    ([key, signTextures, smallestAlpha]) => {
      const { scene: scenes } = window.game;
      const isRoundPresent = scenes.isActive('play') || scenes.isPaused('play');
      const { players, marks, others } = isRoundPresent ? window.listFigures() : { players: [], marks: [], others: [] };
      const moving = [...players, ...marks.map(({ object }) => object), ...others].filter((object) => object !== null);
      const signs = scenes.scenes
        .flatMap((scene) => scene.children.list)
        .filter((object) => object.type === 'Image' && signTextures.includes(object.texture.key) && !moving.includes(object));
      const isMeasured = (object) => object.scene.scene.key === key && object.visible && object.alpha >= smallestAlpha;
      return window.readEach(
        signs.filter(isMeasured).map((object) => ({ object, under: [] })),
        [...signs.filter((object) => !isMeasured(object)), ...moving],
      );
    },
    [sceneKey, textures, SMALLEST_ALPHA],
  );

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
//   texts     每一项是 { place, words, contrast, isForAudience }，isForAudience 是文字的尺寸为 large 时观众要读的文字
//   players   players[index] 是一个 Map，从 texture 的 key 到量到的最低对比度
//   marks     marks[index] 是画在这个玩家上面的标记，与 players 的每一项形状相同
//   things    场地上其余的图形，signs 停在画面上的图标，都与 players 的每一项形状相同
//   overlaps  说明见 measureOverlaps，只有一个玩家时没有内容
async function measureLook(browser, look) {
  const texts = [];
  const players = CHECKED_KEYS.map(() => new Map());
  const marks = CHECKED_KEYS.map(() => new Map());
  const things = new Map();
  const signs = new Map();
  const keepLowest = (contrasts, texture, contrast) => contrasts.set(texture, Math.min(contrasts.get(texture) ?? Infinity, contrast));

  const measureTexts = async (page, sceneKey, screen, size, lang) => {
    const place = `${screen}, ${size}, ${lang}`;
    const found = await readTexts(page, sceneKey);
    assert.ok(found.length > 0, `${place}: the screen has texts`);
    for (const { words, box, shown, recoloured } of found) {
      const isForAudience = size === 'large' && isForRoom(words, lang);
      texts.push({ place, words: words.replaceAll('\n', ' / '), contrast: measureText(shown, recoloured, box, strayLight), isForAudience });
    }
  };

  const measureFigures = async (page) => {
    const figures = await readFigures(page);
    for (const { player, texture, box, shown, ground } of figures.players) {
      keepLowest(players[player], texture, measureFigure(shown, ground, box, strayLight));
    }
    for (const { player, texture, box, shown, ground } of figures.marks) keepLowest(marks[player], texture, measureMark(shown, ground, box, strayLight));
    for (const { texture, box, shown, ground } of figures.others) keepLowest(things, texture, measureFigure(shown, ground, box, strayLight));
  };

  const measureSigns = async (page, sceneKey) => {
    for (const { texture, box, shown, ground } of await readSigns(page, sceneKey, signTextures)) {
      keepLowest(signs, texture, measureFigure(shown, ground, box, strayLight));
    }
  };

  const open = async (size, lang, reducedMotion) => {
    const context = await browser.newContext({ viewport: { width: 1280, height: 720 }, reducedMotion });
    const page = await context.newPage();
    await watch(page, `${look} ${size} ${lang}`);
    await installPixelReader(page);
    return { context, page, stepper: await openStepped(page, builtFileUrl('dist', { look, size, lang, seed: 1 })) };
  };

  const overlaps = [];
  // 一局里的图形，每隔一段时间量一次，同时也量文字。bot 玩完这一局
  const measureRound = async (page, stepper, size, lang) => {
    if (CHECKED_KEYS.length > 1) overlaps.push(...(await measureOverlaps(page)));
    // 每个玩家都按两次。第二次按下时动作还在冷却，被拒绝的标记显示出来
    await stepUntilAllCanAct(stepper);
    for (const { act } of CHECKED_KEYS) await page.keyboard.press(act);
    await stepper.step(Math.round((ACT_COOLDOWN_SECONDS / 2) * 60));
    for (const { act } of CHECKED_KEYS) await page.keyboard.press(act);
    await stepper.step();
    await measureFigures(page);
    // 场地上出现还没有量过的图形时也量一次
    let stepsLeft = 0;
    await playToEnd(page, async (count) => {
      await stepper.step(count);
      stepsLeft -= count;
      const shown = await readShownTextures(page);
      if (shown === null) return;
      const showsNewFigure =
        shown.players.some((texture, index) => texture !== null && !players[index].has(texture)) || shown.others.some((texture) => !things.has(texture));
      if (stepsLeft > 0 && !showsNewFigure) return;
      stepsLeft = STEPS_BETWEEN_MOMENTS;
      await measureFigures(page);
      await measureTexts(page, 'play', 'during a round', size, lang);
    });
  };

  // 打开每一个画面，量它的文字与图标。measuresRound 是 true 时，也在一局进行的时候量
  const measureScreens = async (size, lang, measuresRound) => {
    const { context, page, stepper } = await open(size, lang, 'reduce');
    // 音量的那一行也在里面：按下音量键之后它显示片刻。静音控件的两个状态都量
    const measureScreen = async (sceneKey, screen) => {
      await page.keyboard.press('Equal');
      await stepper.step();
      await measureTexts(page, sceneKey, screen, size, lang);
      for (let press = 0; press < 2; press += 1) {
        await page.keyboard.press('KeyM');
        await stepper.step();
        await measureSigns(page, sceneKey);
      }
    };
    await visitScreens(page, stepper, measureScreen, () => (measuresRound ? measureRound(page, stepper, size, lang) : stepToResult(stepper)));
    await context.close();
  };

  // 标题画面的后面是演示的时候，量它的文字：演示里的图形从文字的下面经过。量的那一刻演示停下，闪烁的那一行在它最亮的时候
  const measureTitleOverDemo = async (size, lang) => {
    const { context, page, stepper } = await open(size, lang, 'no-preference');
    for (let seconds = 0; seconds < TUNING.demo.seconds; seconds += SECONDS_BETWEEN_DEMO_MOMENTS) {
      await stepper.step(Math.round(SECONDS_BETWEEN_DEMO_MOMENTS * 60));
      await page.evaluate(() => {
        const { scene: scenes } = window.game;
        scenes.pause('demo');
        for (const tween of scenes.getScene('title').tweens.getTweens()) tween.seek(0).pause();
      });
      await stepper.step();
      await measureTexts(page, 'title', 'title screen over the demo', size, lang);
      await page.evaluate(() => window.game.scene.resume('demo'));
    }
    await context.close();
  };

  // 颜色来自 look，与语言和文字的尺寸无关；换一种语言或尺寸，文字在背景上的位置与宽度随之改变。
  // 全部语言用第一种尺寸，别的尺寸与演示用第一种语言。每种尺寸都量完整的一局，因为得分与失去生命的数字也是给观众读的
  for (const lang of LOCALES) await measureScreens(TEXT_SIZES[0], lang, lang === LOCALES[0]);
  for (const size of TEXT_SIZES.slice(1)) await measureScreens(size, LOCALES[0], true);
  for (const size of TEXT_SIZES) await measureTitleOverDemo(size, LOCALES[0]);
  return { texts, players, marks, things, signs, overlaps };
}

// 打印一个 look 量到的数值，返回它的全部问题
function report(look, { texts, players, marks, things, signs, overlaps }) {
  const problems = [];
  const print = (isWithin, line) => {
    if (!isWithin) problems.push(line);
    console.log(`${isWithin ? 'ok  ' : 'FAIL'} ${line}`);
  };

  const unread = texts.filter(({ contrast }) => contrast === null);
  for (const { place, words } of unread) print(false, `look ${look}: "${words}" does not show (${place})`);
  const read = texts.filter(({ contrast }) => contrast !== null).toSorted((first, second) => first.contrast - second.contrast);
  assert.ok(read.length > 0, `look ${look}: texts are read`);
  const floorOf = ({ isForAudience }) => (isForAudience ? ROOM_FLOOR : FLOORS.textContrast);
  const low = read.filter((text) => text.contrast < floorOf(text));
  // 时间与得分这样的文字只有数字不同，它们算作同一段文字
  const seen = new Set();
  for (const text of low) {
    const { place, words, contrast } = text;
    const wording = words.replaceAll(/\d+/g, '0');
    if (seen.has(wording)) continue;
    seen.add(wording);
    print(false, `look ${look}: "${words}" has ${contrast.toFixed(2)} to 1 against its ground, below ${floorOf(text)} (${place})`);
  }
  if (low.length === 0) {
    const describeLowest = (isChosen) => {
      const { place, words, contrast } = read.find(isChosen);
      return `${contrast.toFixed(2)} to 1 ("${words}", ${place})`;
    };
    print(
      true,
      `look ${look}: ${read.length} texts read, the lowest contrast is ${describeLowest(() => true)}, and of the texts for the room ${describeLowest(({ isForAudience }) => isForAudience)}`,
    );
  }

  const printFigures = (name, contrasts, place) => {
    const values = [...contrasts].map(([texture, contrast]) => `${texture} ${contrast.toFixed(2)}`).join(', ');
    const lowest = Math.min(...contrasts.values());
    print(lowest >= FLOORS.figureContrast, `look ${look}: ${name}, lowest contrast to 1 ${place}: ${values} (floor ${FLOORS.figureContrast})`);
  };
  for (const [index, contrasts] of players.entries()) {
    assert.deepEqual([...contrasts.keys()].sort(), Object.values(PLAYER_TEXTURES[index]).sort(), `look ${look}: every figure of player ${index + 1} is measured`);
    printFigures(`player ${index + 1} against the ground`, contrasts, 'during a round');
  }
  for (const [index, contrasts] of marks.entries()) {
    assert.deepEqual([...contrasts.keys()].sort(), MARK_TEXTURES.toSorted(), `look ${look}: every mark on player ${index + 1} is measured`);
    if (contrasts.size > 0) printFigures(`the marks on player ${index + 1} against what lies under them`, contrasts, 'during a round');
  }
  assert.deepEqual([...things.keys()].sort(), THING_TEXTURES.toSorted(), `look ${look}: every other figure of the field is measured`);
  printFigures('the other figures against the ground', things, 'during a round');
  assert.deepEqual([...signs.keys()].sort(), signTextures.toSorted(), `look ${look}: every sign is measured`);
  printFigures('the signs against the ground', signs, 'on the four screens');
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
