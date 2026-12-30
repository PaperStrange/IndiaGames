// 量出每个 look 能不能看清（先运行 npm run build）：在 look-measures.mjs 的 listScreens 列出的每一个画面与每种语言里读出文字与图标的对比度，
// 用第一种语言再读出画面上的每一个图形，每一种 texture 对底色的对比度，光对果子的对比度，以及 wild 与 sealed 的外形有多像。
// bot 还玩完第一夜，得到的钱这样的文字从图形上面经过的时候也量。
// 通过说明：读到的每一项都在 look-measures.mjs 的 FLOORS 以内。它证明不了一个 look 好看，也代替不了人在投影前面看。
// 用法：node tests/look-browser.mjs [--short] [look 的 id ...]，没有写 id 时检查全部 look。
// --short 只检查第一种语言，用在修改一个 look 的途中；修改完成之后运行一次完整的检查。
// 每个 look 的全部问题一起打印出来，有问题的时候以错误结束。
import assert from 'node:assert/strict';
import { parseArgs } from 'node:util';
import { chromium } from 'playwright';
import { LOCALES } from '../src/locales.js';
import { LOOKS } from '../src/looks/index.js';
import { PARTS, WAYS } from '../src/neighbours.js';
import { LIGHTS, MOODS, PEOPLE, peopleIn, VIEWS } from '../src/people.js';
import { MARK_TEXTURES, PLAYER_TEXTURES, SIGN_TEXTURES, THING_TEXTURES } from './game.mjs';
import {
  FLOORS,
  LARGEST_REACH,
  listScreens,
  measureFigure,
  measureMark,
  measureText,
  openScreen,
  outlineOverlap,
  reachMoment,
  assertQuestion,
} from './look-measures.mjs';
import { openStepped, watch } from './page.mjs';
import { assertBuildIsCurrent, builtFileUrl, playToEnd, startRound } from './play.mjs';

assertBuildIsCurrent('dist');

// 第一夜进行的时候，每隔这么多步量一次
const STEPS_BETWEEN_MOMENTS = 180;
// 比这个更透明的内容是游戏有意变暗的，例如买不起的工具，不要求看得清
const SMALLEST_ALPHA = 0.5;
// 每种语言的画面分给这么多个页面，它们同时前进
const PAGES_PER_LOCALE = 3;

const startedAt = performance.now();
const { values: options, positionals } = parseArgs({ options: { short: { type: 'boolean', default: false } }, allowPositionals: true });
const lookIds = positionals.length > 0 ? positionals : LOOKS.map(({ id }) => id);
const checkedLocales = options.short ? LOCALES.slice(0, 1) : LOCALES;
// 逐一放在柜台前面量的 texture：刀的每一种样子、每一种身体、店里的每一件东西，以及每一种机器部分全部熄灭的样子
const sheetTextures = [
  ...new Set([
    ...Object.values(PLAYER_TEXTURES[0]),
    ...PEOPLE.flatMap((person) => MOODS.flatMap((mood) => LIGHTS.map((light) => `person-${person}-${mood}-${light}`))),
    ...peopleIn('near').flatMap((person) => VIEWS.near.moods.flatMap((mood) => LIGHTS.map((light) => `near-${person}-${mood}-${light}`))),
    ...THING_TEXTURES,
    ...PARTS.flatMap((part) => WAYS.map((way) => `part-${part}-${way}-0`)),
  ]),
];
// wild 与 sealed 用外形区分的图形
const WAY_FIGURES = ['want', 'fruit'];

// 页面里读取像素的函数，canvas 的一个像素是一个 world 像素：
//   hide(objects), show(objects)   camera 不画这些对象，再画出它们。游戏在每一步里自己改变 visible，它不改变 camera 的这个设置
//   areaAround(object)   object 的外框向四周扩大 LARGEST_REACH，取在画面里的部分；box 是外框在这一部分里的位置
//   readAreas(areas)     画出此刻的画面，不让游戏的时间前进，返回每个 area 的像素
//   readApart(footprints, change, restore)      footprints[index] 是一个对象占用的全部 area，返回一个 Map，从 index 到第一个 area 的像素。
//                        读一个对象之前执行 change(index)，之后执行 restore(index)。area 互相分开的对象在同一次画出的画面里读
//   readEach(entries, others)      读 entries 里的每一个图形，每一项是 { object, under }。读一个图形的那一刻，它的四周没有 entries 与 others 里
//                        其余的对象，under 里的除外：它们在这个图形的下面，两个画面里都有。
//                        返回的每一项是 { texture, box, top, shown, ground }：shown 是有这个图形的画面，ground 是没有它的画面，
//                        top 是这两个画面的第一行在 canvas 里的 y
//   listPassingTexts()   一局进行的时候从图形上面经过的文字，例如得分，每一项是 { text, under }：under 是此刻在它下面的图形，
//                        每一项是 { texture, isUnderLetters }，isUnderLetters 表示图形的中心在笔画的下面。正在从 HUD 下面经过的文字不在里面
const installPixelReader = (page) =>
  page.addInitScript(([reach, smallestAlpha]) => {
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
      const { gl } = game.renderer;
      const readClock = () => (game.scene.isActive('play') ? window.describeRound().elapsedSeconds : null);
      const drawnAt = readClock();
      game.step(game.loop.time, 0);
      // 内存不够的时候，系统终止浏览器的 GPU process，这之后读到的像素没有意义
      if (gl.isContextLost()) throw new Error('the WebGL context is lost: run fewer browser suites at the same time');
      // 一局按 update 的次数计时的时候，比较的两个画面来自不同的时刻，量出的对比度没有意义
      if (readClock() !== drawnAt) throw new Error('the round moves on in a step with a delta of 0: count its time with the delta of update');
      return areas.map(({ left, top, width, height }) => {
        const rowLength = width * 4;
        // WebGL 从最下面的一行开始数
        const upward = new Uint8Array(rowLength * height);
        gl.readPixels(left, game.canvas.height - top - height, width, height, gl.RGBA, gl.UNSIGNED_BYTE, upward);
        const data = new Uint8Array(rowLength * height);
        for (let row = 0; row < height; row += 1) data.set(upward.subarray(row * rowLength, (row + 1) * rowLength), (height - 1 - row) * rowLength);
        return { width, height, data };
      });
    };
    const meet = (one, other) =>
      one.left < other.left + other.width && other.left < one.left + one.width && one.top < other.top + other.height && other.top < one.top + one.height;
    window.readApart = (footprints, change, restore) => {
      const isApart = (first, second) => !footprints[first].some((area) => footprints[second].some((other) => meet(area, other)));
      const groups = [];
      for (const index of footprints.keys()) {
        const group = groups.find((members) => members.every((member) => isApart(member, index)));
        if (group === undefined) groups.push([index]);
        else group.push(index);
      }
      const pictures = new Map();
      for (const group of groups) {
        for (const index of group) change(index);
        const read = window.readAreas(group.map((index) => footprints[index][0]));
        for (const [position, index] of group.entries()) {
          restore(index);
          pictures.set(index, read[position]);
        }
      }
      return pictures;
    };
    window.readEach = (entries, others) => {
      const hidden = [...entries.map(({ object }) => object), ...others];
      window.hide(hidden);
      const footprints = entries.map(({ object, under }) => [object, ...under].map(window.areaAround));
      const grounds = window.readApart(footprints, (index) => window.show(entries[index].under), (index) => window.hide(entries[index].under));
      const drawn = entries.map(({ object, under }) => [object, ...under]);
      const shown = window.readApart(footprints, (index) => window.show(drawn[index]), (index) => window.hide(drawn[index]));
      window.show(hidden);
      return entries.map(({ object }, index) => ({
        texture: object.texture?.key ?? 'a plate',
        box: footprints[index][0].box,
        top: footprints[index][0].top,
        shown: shown.get(index),
        ground: grounds.get(index),
      }));
    };
    window.listPassingTexts = () => {
      const objects = window.game.scene.getScene('play').children.list.filter(({ visible }) => visible);
      const { players, marks, others } = window.listFigures();
      const figures = [...players, ...marks.map(({ object }) => object), ...others].filter((object) => object !== null);
      const passing = window.describeEffects().effects.map(({ object }) => object);
      const touch = (first, second) => meet(first.getBounds(), second.getBounds());
      const isUnderLetters = (figure, text) => {
        const { left, top, right, bottom } = text.getBounds();
        const { padding } = text;
        const { centerX, centerY } = figure.getBounds();
        return centerX > left + padding.left && centerX < right - padding.right && centerY > top + padding.top && centerY < bottom - padding.bottom;
      };
      const listUnder = (text) =>
        figures.filter((figure) => touch(figure, text)).map((figure) => ({ texture: figure.texture.key, isUnderLetters: isUnderLetters(figure, text) }));
      return passing
        .filter((object) => object.type === 'Text' && object.alpha >= smallestAlpha)
        .filter((text) => !objects.some((object) => object.depth > text.depth && touch(object, text)))
        .map((text) => ({ text, under: listUnder(text) }));
    };
  }, [LARGEST_REACH, SMALLEST_ALPHA]);

// 一个 scene 的文字，牌子上的文字也在里面。每一项是 { words, box, shown, recoloured }：文字四周的两个画面，平常的，与只有这段文字换成另一种颜色的。
// 一局进行的时候，场地上的图形与得分这样的文字会从别的文字下面经过，所以量一段文字的那一刻把它们藏起来，
// 底色是 look 画出的背景。得分这样的文字从图形的上面经过，量它的那一刻图形留在它的下面。onlyPassing 为 true 时只读得分这样的文字
const readTexts = (page, sceneKey, onlyPassing) =>
  page.evaluate(
    ([key, smallestAlpha, leavesOutStill]) => {
      const scene = window.game.scene.getScene(key);
      const { players, marks, others } = key === 'play' ? window.listFigures() : { players: [], marks: [], others: [] };
      const passing = key === 'play' ? window.describeEffects().effects.map(({ object }) => object) : [];
      const isStill = (object) =>
        object.type === 'Text' && object.visible && object.alpha >= smallestAlpha && object.text.trim() !== '' && !passing.includes(object);
      const inContainers = scene.children.list.filter(({ type, visible }) => type === 'Container' && visible).flatMap(({ list }) => list);
      const stillTexts = leavesOutStill ? [] : [...scene.children.list, ...inContainers].filter(isStill);
      const passingTexts = key === 'play' ? window.listPassingTexts().map(({ text }) => text) : [];
      const figures = [...players, ...marks.map(({ object }) => object), ...others].filter((object) => object !== null);
      const hidden = new Set([...figures, ...passing, ...stillTexts]);
      window.hide(hidden);
      // 与 ink 相差最多的颜色：每个通道取离它最远的一端
      const farthest = (ink) =>
        `#${[1, 3, 5].map((at) => (Number.parseInt(ink.slice(at, at + 2), 16) < 128 ? 'ff' : '00')).join('')}`;
      const readAll = (texts) => {
        const footprints = texts.map((text) => [window.areaAround(text)]);
        const inks = texts.map(({ style }) => style.color);
        const hideAgain = (index) => window.hide([texts[index].setColor(inks[index])]);
        const shown = window.readApart(footprints, (index) => window.show([texts[index]]), hideAgain);
        const recoloured = window.readApart(footprints, (index) => window.show([texts[index].setColor(farthest(inks[index]))]), hideAgain);
        return texts.map((text, index) => ({
          words: text.text,
          box: footprints[index][0].box,
          shown: shown.get(index),
          recoloured: recoloured.get(index),
        }));
      };
      const readStill = readAll(stillTexts);
      window.show(figures);
      const readPassing = readAll(passingTexts);
      window.show(hidden);
      return [...readStill, ...readPassing];
    },
    [sceneKey, SMALLEST_ALPHA, onlyPassing],
  );

// 邻居与他们的手臂站在柜台上，这是柜台的上边缘，与 play-scene.js 的 COUNTER_TOP 相同
const COUNTER_TOP = 476;

// play scene 上停着的与飞着的每一个图形，返回 { figures, marks }，每一项的形状见 readEach。
// figures 对着 look 画出的背景量；牌子与上面的图标分开量，牌子对着背景，图标对着牌子。
// marks 对着它们盖住的图形量：光在果子的上面，被拒绝的标记在刀的上面。
// 飞蛾与一个人习惯的小动作（people.js 的 HABITS，例如 4 像素宽的水滴）只是装饰，规则里没有它们，所以这里不量它们
const readFigures = (page) =>
  page.evaluate((smallestAlpha) => {
    const play = window.game.scene.getScene('play');
    const { marks } = window.listFigures();
    const shownOf = (list) => list.filter((object) => object.visible && object.alpha >= smallestAlpha);
    const top = shownOf(play.children.list);
    const markEntries = marks.map(({ object, under }) => ({ object, under: [under] }));
    if (play.glow.visible) markEntries.push({ object: play.glow, under: shownOf(play.slices) });
    const isPlate = ({ type, input }) => type === 'Container' && input !== null;
    const plates = top.filter(isPlate);
    const people = top.filter((object) => object.type === 'Container' && !isPlate(object)).flatMap(({ list }) => shownOf(list));
    const isOrnament = ({ type, texture, frame }) => type === 'Image' && (/^moth-/.test(texture.key) || /^(habit|bit)-/.test(frame.name));
    const images = [...top, ...people].filter((object) => object.type === 'Image' && !object.texture.key.startsWith('sound-') && !isOrnament(object));
    const isMark = (object) => markEntries.some((entry) => entry.object === object);
    const imageEntries = images.filter((object) => !isMark(object)).map((object) => ({ object, under: [] }));
    const onPlates = plates.flatMap(({ list }) => list);
    const icons = onPlates.filter(({ type }) => type === 'Image');
    const others = [...play.children.list, ...people, ...onPlates].filter((object) => object.type === 'Text' || isOrnament(object));
    const plateEntries = plates.map((object) => ({ object, under: [] }));
    const figures = window.readEach([...imageEntries, ...plateEntries], [...others, ...icons, ...markEntries.map(({ object }) => object)]);
    const readIcons = window.readEach(icons.map((object) => ({ object, under: [] })), [...others, ...images]);
    const readMarks = window.readEach(markEntries, [...others, ...images.filter((object) => !isMark(object)), ...plates]);
    return { figures: [...figures, ...readIcons], marks: readMarks };
  }, SMALLEST_ALPHA);

// 把 textures 并排放在柜台前面的背景上，每一项的形状见 readEach。人像一夜里那样站在柜台上：图形的最后一行正好在柜台的上边缘的上面。
// 一排放得下 SHEET_COLUMNS 个，它们在同一次画出的画面里读
const SHEET_COLUMNS = 5;
const readSheet = (page, textures) =>
  page.evaluate(([keys, counterTop]) => {
    const play = window.game.scene.getScene('play');
    const heightAboveFoot = (key) => {
      const canvas = play.textures.get(key).getSourceImage();
      const { data } = canvas.getContext('2d').getImageData(0, 0, canvas.width, canvas.height);
      const lastPixel = data.findLastIndex((value, index) => index % 4 === 3 && value > 0);
      return Math.floor(lastPixel / 4 / canvas.width) + 1 - canvas.height / 2;
    };
    const middleOf = (key) => (/^(person|near)-/.test(key) ? counterTop - heightAboveFoot(key) : 380);
    const images = keys.map((key, column) => play.add.image(140 + column * 250, middleOf(key), key).setDepth(100));
    const read = window.readEach(images.map((object) => ({ object, under: [] })), play.children.list.filter((object) => !images.includes(object) && ['Image', 'Text', 'Container'].includes(object.type)));
    for (const image of images) image.destroy();
    return read;
  }, [textures, COUNTER_TOP]);

// 正在进行的一夜里从图形上面经过的文字与它们下面的图形，每一项写成 "+10 over fruit-wild"，图形的中心在笔画的下面时写成
// "+10 over the middle of fruit-wild"，下面没有图形时写成 "+10"。没有正在进行的一夜时返回 null
const readPassings = (page) =>
  page.evaluate(() => {
    if (!window.game.scene.isActive('play')) return null;
    const describePassing = ({ text }, { texture, isUnderLetters }) => `${text.text} over ${isUnderLetters ? 'the middle of ' : ''}${texture}`;
    return window.listPassingTexts().flatMap((passing) =>
      passing.under.length === 0 ? [passing.text.text] : passing.under.map((figure) => describePassing(passing, figure)),
    );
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

// 一个图形的外形，来自它的 texture：不透明的像素属于图形。影子与描边是同一种颜色，它不算外形（LOOK.md 的 C4），
// 所以有影子的 look 读另一个没有影子的 look 的同一个图形，每个 look 的图形有同样的外形
const SHADOWLESS_LOOK_ID = LOOKS.find(({ personStyle }) => personStyle.shadow === 0).id;
const readFigure = (page, textureKey) =>
  page.evaluate(([key, shadowlessLookId]) => {
    const { textures } = window.game;
    const shadowlessKey = `${shadowlessLookId}/${key}`;
    const canvas = textures.get(textures.exists(shadowlessKey) ? shadowlessKey : key).getSourceImage();
    const { width, height } = canvas;
    const { data } = canvas.getContext('2d').getImageData(0, 0, width, height);
    return { width, height, mask: new Uint8Array(width * height).map((value, index) => (data[index * 4 + 3] > 127 ? 1 : 0)) };
  }, [textureKey, SHADOWLESS_LOOK_ID]);

// wild 与 sealed 的外形有多像，每一项是 { figure, overlap }
async function measureOverlaps(page) {
  const overlaps = [];
  for (const figure of WAY_FIGURES) {
    const [wild, sealed] = await Promise.all(WAYS.map((way) => readFigure(page, `${figure}-${way}`)));
    overlaps.push({ figure, overlap: outlineOverlap(wild, sealed) });
  }
  return overlaps;
}

// 一个 look 量到的全部数值：
//   texts     每一项是 { place, words, contrast }
//   sheet     一个 Map，从 sheetTextures 的每一项到它在柜台前面的背景上的对比度
//   figures   各个画面上的图形，marks 画在别的图形上面的标记与光，signs 停在画面上的图标，都与 sheet 的形状相同，值是量到的最低对比度
//   overlaps  说明见 measureOverlaps
async function measureLook(browser, look) {
  const texts = [];
  const questions = [];
  const [sheet, figures, marks, signs] = [new Map(), new Map(), new Map(), new Map()];
  const overlaps = [];
  // 每种 texture 对比度最低的一次读数，{ contrast, againstGround, againstEdge }；标记的读数只有 contrast
  const keepLowest = (readings, texture, reading) => {
    if (reading.contrast < (readings.get(texture)?.contrast ?? Infinity)) readings.set(texture, reading);
  };

  const measureTexts = async (page, sceneKey, place, { onlyPassing = false } = {}) => {
    const found = await readTexts(page, sceneKey, onlyPassing);
    assert.ok(found.length > 0, `${place}: the screen has texts`);
    for (const { words, box, shown, recoloured } of found) {
      texts.push({ place, words: words.replaceAll('\n', ' / '), contrast: measureText(shown, recoloured, box) });
    }
  };

  const measureFigures = async (page) => {
    const found = await readFigures(page);
    for (const { texture, box, top, shown, ground } of found.figures) keepLowest(figures, texture, measureFigure(shown, ground, box, COUNTER_TOP - top));
    for (const { texture, box, shown, ground } of found.marks) keepLowest(marks, texture, { contrast: measureMark(shown, ground, box) });
  };

  const measureSigns = async (page, sceneKey) => {
    for (const { texture, box, shown, ground } of await readSigns(page, sceneKey, SIGN_TEXTURES)) keepLowest(signs, texture, measureFigure(shown, ground, box));
  };

  // 打开一个页面，执行 visit(page, stepper)，然后关闭它
  const usePage = async (lang, visit) => {
    const context = await browser.newContext({ viewport: { width: 1280, height: 720 }, reducedMotion: 'reduce' });
    const page = await context.newPage();
    await watch(page, `${look} ${lang}`);
    await installPixelReader(page);
    // 读取像素的函数自己画出画面，所以前进的时候画面只画第一步
    const stepper = await openStepped(page, builtFileUrl('dist', { look, lang, seed: 1 }), Infinity);
    await visit(page, stepper);
    await context.close();
  };

  // 一部分画面的全部文字与图标。音量的那一行也在里面：按下音量键之后它显示片刻。静音控件的两个状态都量。
  // 图形与图标跟语言无关，只在第一种语言里量
  const measureScreens = (lang, screens) =>
    usePage(lang, async (page, stepper) => {
      for (const screen of screens) {
        await openScreen(page, stepper, screen);
        for (const [index, moment] of screen.moments.entries()) {
          await reachMoment(page, moment);
          await page.keyboard.press('Equal');
          await stepper.step();
          if (moment.question !== undefined) questions.push(await assertQuestion(page, moment.question, lang, `${screen.name}, ${moment.name}, ${lang}`));
          await measureTexts(page, screen.sceneKey, `${screen.name}, ${moment.name}, ${lang}`);
          if (index > 0 || lang !== checkedLocales[0]) continue;
          if (screen.sceneKey === 'play') await measureFigures(page);
          for (let press = 0; press < 2; press += 1) {
            await page.keyboard.press('KeyM');
            await stepper.step();
            await measureSigns(page, screen.sceneKey);
          }
        }
      }
    });

  // 每一种 texture，然后 bot 玩完第一夜，途中每隔一段时间量一次图形与文字。
  // 得到的钱这样的文字第一次出现、第一次碰到一种图形、这种图形的中心第一次到了笔画下面的时候，单独量这样的文字
  const measureRound = (lang) =>
    usePage(lang, async (page, stepper) => {
      await startRound(page, stepper);
      overlaps.push(...(await measureOverlaps(page)));
      for (let first = 0; first < sheetTextures.length; first += SHEET_COLUMNS) {
        const row = await readSheet(page, sheetTextures.slice(first, first + SHEET_COLUMNS));
        for (const { texture, box, top, shown, ground } of row) keepLowest(sheet, texture, measureFigure(shown, ground, box, COUNTER_TOP - top));
      }
      const measuredPassings = new Set();
      let stepsLeft = 0;
      await playToEnd(page, async (count) => {
        await stepper.step(count);
        stepsLeft -= count;
        const passings = await readPassings(page);
        if (passings === null) return;
        const isMoment = stepsLeft <= 0;
        const showsNewPassing = passings.some((passing) => !measuredPassings.has(passing));
        if (!isMoment && !showsNewPassing) return;
        for (const passing of passings) measuredPassings.add(passing);
        await measureTexts(page, 'play', `the first night, played, ${lang}`, { onlyPassing: !isMoment });
        if (!isMoment) return;
        stepsLeft = STEPS_BETWEEN_MOMENTS;
        await measureFigures(page);
      });
    });

  const allScreens = listScreens();
  const parts = Array.from({ length: PAGES_PER_LOCALE }, (unused, part) => allScreens.filter((screen, index) => index % PAGES_PER_LOCALE === part));
  await Promise.all([measureRound(checkedLocales[0]), ...checkedLocales.flatMap((lang) => parts.map((screens) => measureScreens(lang, screens)))]);
  assert.ok(questions.length > 0, 'some screens show a question');
  console.log(`ok   on ${questions.length} screens of a question or its answer the game showed the person, the words, the plates and the line of the speech that belong to it`);
  return { texts, sheet, figures, marks, signs, overlaps };
}

// 打印一个 look 量到的数值，返回它的全部问题
function report(look, { texts, sheet, figures, marks, signs, overlaps }) {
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

  // 图形的两个读数都写出来：对底色的，与对它自己的描边的；描边不完整时写 "no whole edge"
  const describe = ({ contrast, againstGround, againstEdge }) => {
    if (againstGround === undefined) return contrast.toFixed(2);
    return `${contrast.toFixed(2)} (ground ${againstGround.toFixed(2)}, ${againstEdge === null ? 'no whole edge' : `edge ${againstEdge.toFixed(2)}`})`;
  };
  const printFigures = (name, readings, place) => {
    const values = [...readings].map(([texture, reading]) => `${texture} ${describe(reading)}`).join(', ');
    const lowest = Math.min(...[...readings.values()].map(({ contrast }) => contrast));
    print(lowest >= FLOORS.figureContrast, `look ${look}: ${name}, lowest contrast to 1 ${place}: ${values} (floor ${FLOORS.figureContrast})`);
  };
  assert.deepEqual([...sheet.keys()].sort(), sheetTextures.toSorted(), `look ${look}: every texture is measured`);
  printFigures('every texture against the ground', sheet, 'in front of the counter');
  printFigures('the figures against the ground', figures, 'on the screens of a night and a morning');
  assert.deepEqual([...marks.keys()].sort(), [...MARK_TEXTURES, 'glow'].sort(), `look ${look}: every mark is measured`);
  printFigures('the marks against what lies under them', marks, 'on the screens of a night');
  assert.deepEqual([...signs.keys()].sort(), SIGN_TEXTURES.toSorted(), `look ${look}: every sign is measured`);
  printFigures('the signs against the ground', signs, 'on the four screens');
  const values = overlaps.map(({ figure, overlap }) => `${figure} ${overlap.toFixed(2)}`).join(', ');
  const largest = Math.max(...overlaps.map(({ overlap }) => overlap));
  print(largest <= FLOORS.outlineOverlap, `look ${look}: overlap of the outlines of wild and sealed: ${values} (limit ${FLOORS.outlineOverlap})`);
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
  const seconds = ((performance.now() - startedAt) / 1000).toFixed(1);
  console.log(`\nlook checks passed for ${lookIds.join(', ')} (${checkedLocales.join(', ')}) in ${seconds} seconds`);
} finally {
  await browser.close();
}
