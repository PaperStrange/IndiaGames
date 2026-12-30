// 量出每个 look 能不能看清（先运行 npm run build）：在每个画面与每种语言里读出文字与图标的对比度，
// 用第一种语言在一局进行的时候再读许多次，读出每个玩家与场地上其余图形对底色的对比度，再比较两个玩家的外形。
// 通过说明：读到的每一项都在 look-measures.mjs 的 FLOORS 以内。得分的文字从图形上面经过的时候也量；从 HUD 下面经过的图形不计在内。
// 它证明不了一个 look 好看，也代替不了人在投影前面看。
// 用法：node tests/look-browser.mjs [--short] [look 的 id ...]，没有写 id 时检查游戏使用的 look。
// --short 只检查第一种语言，用在修改一个 look 的途中；修改完成之后运行一次完整的检查。
// 每个 look 的全部问题一起打印出来，有问题的时候以错误结束。
import assert from 'node:assert/strict';
import { parseArgs } from 'node:util';
import { chromium } from 'playwright';
import { LOCALES } from '../src/locales.js';
import { GAME_LOOK_ID, LOOKS } from '../src/looks/index.js';
import { ANIMALS } from '../src/rules.js';
import { ACT_COOLDOWN_SECONDS, MARK_TEXTURES, PLAYER_TEXTURES, SIGN_TEXTURES, THING_TEXTURES } from './game.mjs';
import { FLOORS, LARGEST_REACH, measureFigure, measureMark, measureText, outlineOverlap } from './look-measures.mjs';
import { openStepped, watch } from './page.mjs';
import {
  assertBuildIsCurrent,
  builtFileUrl,
  CHECKED_KEYS,
  CHECKED_MODE,
  playToEnd,
  startRound,
  stepToResult,
  stepUntilAllCanAct,
  visitEndings,
  visitRound,
  visitTitles,
} from './play.mjs';

assertBuildIsCurrent('dist');

// 一局进行的时候，每隔这么多步量一次
const STEPS_BETWEEN_MOMENTS = 90;
// 比这个更透明的文字是游戏有意变暗的内容，例如出局的玩家那一侧，不要求看得清
const SMALLEST_ALPHA = 0.5;

const startedAt = performance.now();
const { values: options, positionals } = parseArgs({ options: { short: { type: 'boolean', default: false } }, allowPositionals: true });
const lookIds = positionals.length > 0 ? positionals : [GAME_LOOK_ID];
const checkedLocales = options.short ? LOCALES.slice(0, 1) : LOCALES;
// 画面上全部图标的 texture，两个玩家时玩家的标记也在里面
// 玩家的标记使用 art.js 的 MARK_ANIMAL，也就是第一种动物
const signTextures = [...SIGN_TEXTURES, ...(CHECKED_KEYS.length > 1 ? PLAYER_TEXTURES.map((animals) => animals[ANIMALS[0]].usual) : [])];
// 一名玩家的全部 texture
const texturesOfPlayer = (index) => Object.values(PLAYER_TEXTURES[index]).flatMap(Object.values);

// 页面里读取像素的函数，canvas 的一个像素是一个 world 像素：
//   hide(objects), show(objects)   camera 不画这些对象，再画出它们。游戏在每一步里自己改变 visible，它不改变 camera 的这个设置
//   areaAround(object)   object 的外框向四周扩大 LARGEST_REACH，取在画面里的部分；box 是外框在这一部分里的位置
//   readAreas(areas)     画出此刻的画面，不让游戏的时间前进，返回每个 area 的像素
//   readApart(footprints, change, restore)      footprints[index] 是一个对象占用的全部 area，返回一个 Map，从 index 到第一个 area 的像素。
//                        读一个对象之前执行 change(index)，之后执行 restore(index)。area 互相分开的对象在同一次画出的画面里读
//   readEach(entries, others)      读 entries 里的每一个图形，每一项是 { object, under }。读一个图形的那一刻，它的四周没有 entries 与 others 里
//                        其余的对象，under 里的除外：它们在这个图形的下面，两个画面里都有。
//                        返回的每一项是 { texture, box, shown, ground }：shown 是有这个图形的画面，ground 是没有它的画面
//   listFieldTexts()     场地上跟着图形走的文字：得分这样浮起的文字，与动物上面的字
//   listPassingTexts()   一局进行的时候从图形上面经过的文字，即 listFieldTexts()，每一项是 { text, under }：under 是此刻在它下面的图形，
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
        texture: object.texture.key,
        box: footprints[index][0].box,
        shown: shown.get(index),
        ground: grounds.get(index),
      }));
    };
    window.listFieldTexts = () => [
      ...window.describeEffects().effects.map(({ object }) => object),
      ...window.listMovingTexts().filter(({ visible }) => visible),
    ];
    window.listPassingTexts = () => {
      const objects = window.game.scene.getScene('play').children.list.filter(({ visible }) => visible);
      const { players, marks, others } = window.listFigures();
      const figures = [...players, ...marks.map(({ object }) => object), ...others].filter((object) => object !== null);
      const passing = window.listFieldTexts();
      // 比分条是 Graphics，没有 getBounds。这个长方形是 play-scene.js 的 SCORE_BAR 连同黑边与中间刻度占的范围
      const { scoreBar } = window.game.scene.getScene('play');
      const boundsOf = (object) => (object === scoreBar ? { left: 484, top: 74, width: 312, height: 36 } : object.getBounds());
      const touch = (first, second) => meet(boundsOf(first), boundsOf(second));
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

// 一个 scene 的文字。每一项是 { words, box, shown, recoloured }：文字四周的两个画面，平常的，与只有这段文字换成另一种颜色的。
// 一局进行的时候，场地上的图形与得分这样的文字会从别的文字下面经过，所以量一段文字的那一刻把它们藏起来，
// 底色是 look 画出的背景。得分这样的文字从图形的上面经过，量它的那一刻图形留在它的下面。onlyPassing 为 true 时只读得分这样的文字
const readTexts = (page, sceneKey, onlyPassing) =>
  page.evaluate(
    ([key, smallestAlpha, leavesOutStill]) => {
      const scene = window.game.scene.getScene(key);
      const { players, marks, others } = key === 'play' ? window.listFigures() : { players: [], marks: [], others: [] };
      const passing = key === 'play' ? window.listFieldTexts() : [];
      const isStill = (object) =>
        object.type === 'Text' && object.visible && object.alpha >= smallestAlpha && object.text.trim() !== '' && !passing.includes(object);
      const stillTexts = leavesOutStill ? [] : scene.children.list.filter(isStill);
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

// 场地上的每一个图形，返回 { players, marks, others }，每一项的形状见 readEach，players 与 marks 的每一项还有玩家的编号 player。
// 量图形的那一刻，文字、图标与其余的图形都藏起来，底色是 look 画出的背景；标记的下面是 listFigures 给出的 under 与它四周的背景
const readFigures = (page) =>
  page.evaluate((signs) => {
    const { players, marks, others } = window.listFigures();
    const isOverField = (object) => object.type === 'Text' || (object.type === 'Image' && signs.includes(object.texture.key));
    const overField = window.game.scene.getScene('play').children.list.filter((object) => isOverField(object) && !players.includes(object));
    const present = players.flatMap((object, player) => (object === null ? [] : [{ object, player, under: [] }]));
    const read = window.readEach(
      [
        ...present,
        ...marks.map(({ object, under }) => ({ object, under: [under] })),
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

// 正在进行的一局里画着的内容：players[index] 是玩家 index 的 texture，看不见的玩家是 null；others 是场地上其余图形的 texture；
// passings 是每一段经过图形的文字与它下面的每一个图形，每一项写成 "+10 over mote"，图形的中心在笔画的下面时写成
// "+10 over the middle of mote"，下面没有图形时写成 "+10"。没有正在进行的一局时返回 null
const readShown = (page) =>
  page.evaluate(() => {
    if (!window.game.scene.isActive('play')) return null;
    const { players, others } = window.listFigures();
    const describePassing = ({ text }, { texture, isUnderLetters }) => `${text.text} over ${isUnderLetters ? 'the middle of ' : ''}${texture}`;
    return {
      players: players.map((figure) => (figure === null ? null : figure.texture.key)),
      others: others.map((figure) => figure.texture.key),
      passings: window.listPassingTexts().flatMap((passing) =>
        passing.under.length === 0 ? [passing.text.text] : passing.under.map((figure) => describePassing(passing, figure)),
      ),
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

// 玩家 1 的每种动物与玩家 2 的每种动物的外形有多像，共九对，每一项是 { pair, overlap }。同一个玩家的各个状态外形相同
async function measureOverlaps(page) {
  const [first, second] = PLAYER_TEXTURES;
  const overlaps = [];
  for (const one of ANIMALS) {
    for (const other of ANIMALS) {
      const overlap = outlineOverlap(await readFigure(page, first[one].usual), await readFigure(page, second[other].usual));
      overlaps.push({ pair: `${one}/${other}`, overlap });
    }
  }
  return overlaps;
}

// 每一个场地上的 texture 画在 look 的每一种颜色上，量出它对这块颜色的对比度。
// 有人被抓到时地面变白，长板是黑色的，所以一局里碰到的画面之外也要看得出。返回 { texture, ink, contrast }
async function measureOnInks(page, textures) {
  const look = LOOKS.find(({ id }) => id === GAME_LOOK_ID);
  const measured = [];
  for (const texture of textures) {
    for (const [ink, color] of Object.entries(look.inks)) {
      const { width, height, shown, ground } = await page.evaluate(
        ([key, fill, margin]) => {
          const image = window.game.textures.get(key).getSourceImage();
          const canvas = new OffscreenCanvas(image.width + 2 * margin, image.height + 2 * margin);
          const context = canvas.getContext('2d');
          const read = () => Array.from(context.getImageData(0, 0, canvas.width, canvas.height).data);
          context.fillStyle = fill;
          context.fillRect(0, 0, canvas.width, canvas.height);
          const ground = read();
          context.drawImage(image, margin, margin);
          return { width: canvas.width, height: canvas.height, shown: read(), ground };
        },
        [texture, color, LARGEST_REACH],
      );
      const box = { x: 0, y: 0, width, height };
      measured.push({ texture, ink, contrast: measureFigure({ width, height, data: shown }, { width, height, data: ground }, box) });
    }
  }
  return measured;
}

// 一个 look 量到的全部数值：
//   texts     每一项是 { place, words, contrast }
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

  const measureTexts = async (page, sceneKey, place, { onlyPassing = false } = {}) => {
    const found = await readTexts(page, sceneKey, onlyPassing);
    assert.ok(found.length > 0, `${place}: the screen has texts`);
    for (const { words, box, shown, recoloured } of found) {
      texts.push({ place, words: words.replaceAll('\n', ' / '), contrast: measureText(shown, recoloured, box) });
    }
  };

  const measureFigures = async (page) => {
    const figures = await readFigures(page);
    for (const { player, texture, box, shown, ground } of figures.players) keepLowest(players[player], texture, measureFigure(shown, ground, box));
    for (const { player, texture, box, shown, ground } of figures.marks) keepLowest(marks[player], texture, measureMark(shown, ground, box));
    for (const { texture, box, shown, ground } of figures.others) keepLowest(things, texture, measureFigure(shown, ground, box));
  };

  const measureSigns = async (page, sceneKey) => {
    for (const { texture, box, shown, ground } of await readSigns(page, sceneKey, signTextures)) keepLowest(signs, texture, measureFigure(shown, ground, box));
  };

  const overlaps = [];
  const onInks = [];
  for (const lang of checkedLocales) {
    const context = await browser.newContext({ viewport: { width: 1280, height: 720 }, reducedMotion: 'reduce' });
    const page = await context.newPage();
    await watch(page, `${look} ${lang}`);
    await installPixelReader(page);
    // 读取像素的函数自己画出画面，所以前进的时候画面只画第一步
    const stepper = await openStepped(page, builtFileUrl('dist', { look, lang, seed: 1 }), Infinity);
    const { step } = stepper;
    // 一个画面的全部文字与图标。音量的那一行也在里面：按下音量键之后它显示片刻。静音控件的两个状态都量
    const measureScreen = async (sceneKey, place) => {
      await page.keyboard.press('Equal');
      await step();
      await measureTexts(page, sceneKey, `${place}, ${lang}`);
      for (let press = 0; press < 2; press += 1) {
        await page.keyboard.press('KeyM');
        await step();
        await measureSigns(page, sceneKey);
      }
    };

    // bot 玩完这一局，途中量出图形与文字
    const measureRound = async () => {
      overlaps.push(...(await measureOverlaps(page)));
      onInks.push(...(await measureOnInks(page, [...texturesOfPlayer(0), ...texturesOfPlayer(1), ...THING_TEXTURES, ...MARK_TEXTURES])));
      // 每个玩家都按两次。第二次按下时动作还在冷却，被拒绝的标记显示出来
      await stepUntilAllCanAct(stepper);
      for (const { act } of CHECKED_KEYS) await page.keyboard.press(act);
      await step(Math.round((ACT_COOLDOWN_SECONDS / 2) * 60));
      for (const { act } of CHECKED_KEYS) await page.keyboard.press(act);
      await step();
      await measureFigures(page);
      // 每隔一段时间量一次图形与文字，场地上出现还没有量过的图形时也量一次。
      // 得分这样的文字第一次出现、第一次碰到一种图形、这种图形的中心第一次到了笔画下面的时候，单独量这样的文字
      const measuredPassings = new Set();
      let stepsLeft = 0;
      await playToEnd(page, async (count) => {
        await step(count);
        stepsLeft -= count;
        const shown = await readShown(page);
        if (shown === null) return;
        const showsNewFigure =
          shown.players.some((texture, index) => texture !== null && !players[index].has(texture)) || shown.others.some((texture) => !things.has(texture));
        const isMoment = stepsLeft <= 0 || showsNewFigure;
        const showsNewPassing = shown.passings.some((passing) => !measuredPassings.has(passing));
        if (!isMoment && !showsNewPassing) return;
        for (const passing of shown.passings) measuredPassings.add(passing);
        await measureTexts(page, 'play', `during a round, ${lang}`, { onlyPassing: !isMoment });
        if (!isMoment) return;
        stepsLeft = STEPS_BETWEEN_MOMENTS;
        await measureFigures(page);
      });
    };

    await visitTitles(page, measureScreen);
    // 玩家的图形与语言无关，只在第一种语言里量
    await visitRound(page, stepper, CHECKED_MODE, measureScreen, () => (lang === checkedLocales[0] ? measureRound() : stepToResult(stepper)));
    await visitEndings(page, stepper, CHECKED_MODE, measureScreen);
    await context.close();
  }
  return { texts, players, marks, things, signs, overlaps, onInks };
}

// 追与跑反过来的那一下看得见多少（docs/knowledge 的 L9）。两个 bot 玩几局，画面每 SAMPLE_STEPS 步读一次，
// 每 SAMPLE_PIXELS 个像素取一个，比较相隔 0.2 秒的两个画面里改变了的像素所占的比例
const TURN_SEEDS = [1, 2, 3];
const SAMPLE_STEPS = 4;
const SAMPLES_APART = 3;
const SAMPLE_PIXELS = 4;
// 两个画面在一个像素上的差距超过这么多才算改变
const CHANGED_LEVEL = 8;
const SAMPLES_PER_SECOND = 60 / SAMPLE_STEPS;

// 返回 { turns, usual }：turns 是每一次追的玩家换人时改变的比例，usual 是每一个什么也没有发生的整秒里最大的改变比例
async function measureTurns(browser, look) {
  const turns = [];
  const usual = [];
  for (const seed of TURN_SEEDS) {
    const page = await browser.newPage({ viewport: { width: 1280, height: 720 } });
    await watch(page, `${look} turns ${seed}`);
    const stepper = await openStepped(page, builtFileUrl('dist', { look, lang: 'en', seed }), Infinity);
    await startRound(page, stepper);
    await page.evaluate(
      ([stride, apart, level]) => {
        const frames = [];
        window.turnSamples = [];
        window.takeSample = () => {
          const { game } = window;
          const { gl } = game.renderer;
          const { width, height } = game.canvas;
          game.step(game.loop.time, 0);
          const pixels = new Uint8Array(width * height * 4);
          gl.readPixels(0, 0, width, height, gl.RGBA, gl.UNSIGNED_BYTE, pixels);
          const frame = [];
          for (let y = 0; y < height; y += stride) {
            for (let x = 0; x < width; x += stride) {
              const at = (y * width + x) * 4;
              frame.push(pixels[at], pixels[at + 1], pixels[at + 2]);
            }
          }
          frames.push(frame);
          let share = null;
          if (frames.length > apart) {
            const before = frames.shift();
            let changed = 0;
            for (let at = 0; at < frame.length; at += 3) {
              if (Math.max(...[0, 1, 2].map((channel) => Math.abs(frame[at + channel] - before[at + channel]))) > level) changed += 1;
            }
            share = changed / (frame.length / 3);
          }
          if (!window.game.scene.isActive('play')) return;
          const play = window.game.scene.getScene('play');
          const { introSecondsLeft, pauseSecondsLeft, endReason } = play.state;
          // 追的玩家头上的字说明他在追
          const hunter = play.signTexts.findIndex((text) => text.getData('sign') === 'hunts');
          window.turnSamples.push({
            share,
            hunter: hunter === -1 ? null : hunter,
            isStill: introSecondsLeft > 0 || pauseSecondsLeft > 0 || endReason !== null,
          });
        };
      },
      [SAMPLE_PIXELS, SAMPLES_APART, CHANGED_LEVEL],
    );
    await playToEnd(
      page,
      async (count) => {
        await stepper.step(count);
        await page.evaluate(() => window.takeSample());
      },
      { stepsPerDecision: SAMPLE_STEPS },
    );
    const samples = await page.evaluate(() => window.turnSamples);
    await page.close();

    // 被抓到之后回到自己一侧时追的玩家也换人，那不是踩 pad 反过来的，所以静止的时间之后重新开始
    let lastHunter = null;
    const isEvent = samples.map(({ hunter, isStill }, index) => {
      if (isStill) {
        lastHunter = null;
        return true;
      }
      const isTurn = hunter !== null && lastHunter !== null && hunter !== lastHunter;
      if (hunter !== null) lastHunter = hunter;
      const following = samples.slice(index, index + SAMPLES_APART);
      if (isTurn && following.length === SAMPLES_APART) turns.push(Math.max(...following.map(({ share }) => share)));
      return index > 0 && hunter !== samples[index - 1].hunter;
    });
    for (let from = SAMPLES_APART; from + SAMPLES_PER_SECOND <= samples.length; from += SAMPLES_PER_SECOND) {
      // 比较的两个画面之间也没有事件，这一秒才算数
      if (isEvent.slice(from - SAMPLES_APART, from + SAMPLES_PER_SECOND).includes(true)) continue;
      usual.push(Math.max(...samples.slice(from, from + SAMPLES_PER_SECOND).map(({ share }) => share)));
    }
  }
  return { turns, usual };
}

const median = (values) => values.toSorted((first, second) => first - second)[Math.floor(values.length / 2)];

function reportTurns(look, { turns, usual }) {
  assert.ok(turns.length > 0 && usual.length > 0, `look ${look}: rounds of bots have turns (${turns.length}) and usual seconds (${usual.length})`);
  const [turn, usualSecond] = [median(turns), median(usual)];
  const ratio = turn / usualSecond;
  const line =
    `look ${look}: a turned chase changes ${(turn * 100).toFixed(1)}% of the picture within 0.2 s (median of ${turns.length} turns, ` +
    `smallest ${(Math.min(...turns) * 100).toFixed(1)}%), ${ratio.toFixed(2)} times a usual second (${(usualSecond * 100).toFixed(1)}%, ` +
    `median of ${usual.length}); floors ${FLOORS.turnShare * 100}% and ${FLOORS.turnRatio} times`;
  const isWithin = turn >= FLOORS.turnShare && ratio >= FLOORS.turnRatio;
  console.log(`${isWithin ? 'ok  ' : 'FAIL'} ${line}`);
  return isWithin ? [] : [line];
}

// 打印一个 look 量到的数值，返回它的全部问题
function report(look, { texts, players, marks, things, signs, overlaps, onInks }) {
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

  const printFigures = (name, contrasts, place) => {
    const values = [...contrasts].map(([texture, contrast]) => `${texture} ${contrast.toFixed(2)}`).join(', ');
    const lowest = Math.min(...contrasts.values());
    print(lowest >= FLOORS.figureContrast, `look ${look}: ${name}, lowest contrast to 1 ${place}: ${values} (floor ${FLOORS.figureContrast})`);
  };
  for (const [index, contrasts] of players.entries()) {
    // 一局里遇到哪些动物与状态由随机决定，每个 texture 在每种颜色上的对比度另外在 onInks 里量
    assert.ok(contrasts.size > 0 && [...contrasts.keys()].every((texture) => texturesOfPlayer(index).includes(texture)), `look ${look}: figures of player ${index + 1} are measured`);
    printFigures(`player ${index + 1} against the ground`, contrasts, 'during a round');
  }
  for (const [index, contrasts] of marks.entries()) {
    assert.deepEqual([...contrasts.keys()].sort(), MARK_TEXTURES.toSorted(), `look ${look}: every mark on player ${index + 1} is measured`);
    if (contrasts.size > 0) printFigures(`the marks on player ${index + 1} against what lies under them`, contrasts, 'during a round');
  }
  // 有人在追的时候，亮着的 pad 上画着被追的玩家平时的样子，它也在场地的图形里
  const padFigures = PLAYER_TEXTURES.flatMap((animals) => Object.values(animals).map(({ usual }) => usual));
  const ownThings = [...things.keys()].filter((texture) => !padFigures.includes(texture));
  assert.deepEqual(ownThings.sort(), THING_TEXTURES.toSorted(), `look ${look}: every other figure of the field is measured`);
  printFigures('the other figures against the ground', things, 'during a round');
  assert.deepEqual([...signs.keys()].sort(), signTextures.toSorted(), `look ${look}: every sign is measured`);
  printFigures('the signs against the ground', signs, 'on the four screens');
  const values = overlaps.map(({ pair, overlap }) => `${pair} ${overlap.toFixed(2)}`).join(', ');
  const largest = Math.max(...overlaps.map(({ overlap }) => overlap));
  print(largest <= FLOORS.outlineOverlap, `look ${look}: overlap of the outlines, player 1 / player 2: ${values} (limit ${FLOORS.outlineOverlap})`);
  const [lowest] = onInks.toSorted((first, second) => first.contrast - second.contrast);
  print(
    lowest.contrast >= FLOORS.figureContrast,
    `look ${look}: ${onInks.length} pairs of a texture and an ink, the lowest contrast is ${lowest.contrast.toFixed(2)} to 1 (${lowest.texture} on ${lowest.ink}, floor ${FLOORS.figureContrast})`,
  );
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
  for (const look of lookIds) {
    problems.push(...report(look, await measureLook(browser, look)));
    problems.push(...reportTurns(look, await measureTurns(browser, look)));
  }
  assert.equal(problems.length, 0, `${problems.length} measures of the looks lie outside their limits:\n${problems.join('\n')}`);
  const seconds = ((performance.now() - startedAt) / 1000).toFixed(1);
  console.log(`\nlook checks passed for ${lookIds.join(', ')} (${checkedLocales.join(', ')}) in ${seconds} seconds`);
} finally {
  await browser.close();
}
