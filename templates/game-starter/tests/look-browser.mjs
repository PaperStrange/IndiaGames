// 量出每个 look 能不能看清（先运行 npm run build）：在每个画面与每种语言里读出文字与图标的对比度，大的文字与演示前面的标题画面也读，
// 用第一种语言在每个 mode 的一局进行的时候再读许多次，读出每个玩家与场地上其余图形对底色的对比度，再比较两个玩家的外形。
// 通过说明：读到的每一项都在 look-measures.mjs 的 FLOORS 以内。得分的文字从图形上面经过的时候也量，图形没有遮住得分、教学与 HUD 的文字。
// HUD 的图标有没有被图形遮住不在检查里。
// 它证明不了一个 look 好看，也代替不了人在投影前面看。文字的位置与大小由 layout-browser.mjs 检查。
// 用法：node tests/look-browser.mjs [--short] [--stray-light 0.1] [look 的 id ...]，没有写 id 时检查游戏使用的 look。
// --short 只检查第一种语言，用在修改一个 look 的途中；修改完成之后运行一次完整的检查。
// --stray-light 是房间里的光照在投影画面上的亮度，1 是画面里白色的亮度，没有写的时候是 0。大于 0 的时候，
// 全部文字使用 FLOORS 的 textContrast：在 0.1 的光照下，黑色与白色之间的对比度也只有 7.67。
// 每个 look 的全部问题一起打印出来，有问题的时候以错误结束。
import assert from 'node:assert/strict';
import { parseArgs } from 'node:util';
import { chromium } from 'playwright';
import { LOCALES } from '../src/locales.js';
import { GAME_LOOK_ID } from '../src/looks/index.js';
import { OFFERED_MODES } from '../src/modes.js';
import { TEXT_SIZES } from '../src/text-size.js';
import { TUNING } from '../src/tuning.js';
import { ACT_COOLDOWN_SECONDS, MARK_TEXTURES, PLAYER_KEYS, PLAYER_TEXTURES, SIGN_TEXTURES, THING_TEXTURES } from './game.mjs';
import { FLOORS, LARGEST_REACH, measureFigure, measureHiddenShare, measureMark, measureText, outlineOverlap } from './look-measures.mjs';
import { checkOnPages, openStepped, watch } from './page.mjs';
import {
  assertBuildIsCurrent,
  builtFileUrl,
  CHECKED_KEYS,
  CHECKED_MODE,
  playToEnd,
  stepToResult,
  stepUntilAllCanAct,
  visitEndings,
  visitRound,
  visitTitles,
} from './play.mjs';
import { isForRoom } from './room-texts.mjs';

assertBuildIsCurrent('dist');

// 一局进行的时候，每隔这么多步量一次
const STEPS_BETWEEN_MOMENTS = 90;
// 比这个更透明的文字是游戏有意变暗的内容，例如出局的玩家那一侧，不要求看得清
const SMALLEST_ALPHA = 0.5;
// 标题画面后面的演示里，每隔这么多秒的游戏时间量一次文字
const SECONDS_BETWEEN_DEMO_MOMENTS = 4.3;

const startedAt = performance.now();
const { values: options, positionals } = parseArgs({
  options: { short: { type: 'boolean', default: false }, 'stray-light': { type: 'string', default: '0' } },
  allowPositionals: true,
});
const lookIds = positionals.length > 0 ? positionals : [GAME_LOOK_ID];
const [firstLang] = LOCALES;
const checkedLocales = options.short ? [firstLang] : LOCALES;
const strayLight = Number(options['stray-light']);
assert.ok(strayLight >= 0 && strayLight < 1, `--stray-light is a share of white from 0 to 1, got "${options['stray-light']}"`);
const ROOM_FLOOR = strayLight === 0 ? FLOORS.roomTextContrast : FLOORS.textContrast;
// 画面上全部图标的 texture，两个玩家时玩家的标记也在里面
const signTextures = [...SIGN_TEXTURES, ...(CHECKED_KEYS.length > 1 ? PLAYER_TEXTURES.map(({ usual }) => usual) : [])];

// 页面里读取像素的函数，canvas 的一个像素是一个 world 像素：
//   hide(objects), show(objects)   camera 不画这些对象，再画出它们。游戏在每一步里自己改变 visible，它不改变 camera 的这个设置
//   areaAround(object)   object 的外框向四周扩大 LARGEST_REACH，取在画面里的部分；box 是外框在这一部分里的位置
//   readAreas(areas)     画出此刻的画面，不让游戏的时间前进，返回每个 area 的像素
//   settleGround()       一局的背景在每一步里得到的是上一步的位置。在读一个时刻之前再画一次，它就得到此刻的位置，这个时刻的每一个画面因此有相同的背景
//   readApart(footprints, change, restore)      footprints[index] 是一个对象占用的全部 area，返回一个 Map，从 index 到第一个 area 的像素。
//                        读一个对象之前执行 change(index)，之后执行 restore(index)。area 互相分开的对象在同一次画出的画面里读
//   readEach(entries, others)      读 entries 里的每一个图形，每一项是 { object, under }。读一个图形的那一刻，它的四周没有 entries 与 others 里
//                        其余的对象，under 里的除外：它们在这个图形的下面，两个画面里都有。
//                        返回的每一项是 { texture, box, shown, ground }：shown 是有这个图形的画面，ground 是没有它的画面
//   listTextsOverField() 一局进行的时候图形能够碰到的文字：得分与失去生命的数字、教学、HUD 的文字。每一项是 { text, above, meetings, readsContrast }：
//                        above 是场地上画在它上面的图形，它们与它相遇的时候会遮住笔画，相遇之前也在里面；
//                        meetings 是此刻与它重叠的图形，每一项是 { figure, isAtLetters }，isAtLetters 表示图形的中心在笔画的位置上；
//                        readsContrast 表示文字与它下面的图形之间的对比度也要量。教学只在文字的尺寸为 large 时这样量：
//                        那时它停在场地的上半部分，每一局都有图形经过它。正在从 HUD 下面经过的数字不在里面
const installPixelReader = (page, size) =>
  page.addInitScript(([reach, smallestAlpha, readsLessonContrast]) => {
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
    window.settleGround = () => window.game.step(window.game.loop.time, 0);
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
    window.listTextsOverField = () => {
      const { players, marks, others } = window.listFigures();
      const figures = [...players, ...marks.map(({ object }) => object), ...others].filter((object) => object !== null);
      const touch = (first, second) => meet(first.getBounds(), second.getBounds());
      const isAtLetters = (figure, text) => {
        const { left, top, right, bottom } = text.getBounds();
        const { padding } = text;
        const { centerX, centerY } = figure.getBounds();
        return centerX > left + padding.left && centerX < right - padding.right && centerY > top + padding.top && centerY < bottom - padding.bottom;
      };
      // Phaser 按 depth 从小到大画，depth 相同时按 list 里的顺序画
      const { list } = window.game.scene.getScene('play').children;
      const isAbove = (figure, text) => figure.depth > text.depth || (figure.depth === text.depth && list.indexOf(figure) > list.indexOf(text));
      const describe = (text, readsContrast) => {
        const meetings = figures.filter((figure) => touch(figure, text)).map((figure) => ({ figure, isAtLetters: isAtLetters(figure, text) }));
        return { text, above: figures.filter((figure) => isAbove(figure, text)), meetings, readsContrast };
      };
      const objects = list.filter((object) => object.visible && !figures.includes(object));
      const numbers = window.describeEffects().effects
        .map(({ object }) => object)
        .filter((object) => object.type === 'Text' && object.alpha >= smallestAlpha)
        .filter((text) => !objects.some((object) => object.depth > text.depth && touch(object, text)));
      const hudTexts = window.listHudTexts().filter(({ alpha }) => alpha >= smallestAlpha);
      return [
        ...numbers.map((text) => describe(text, true)),
        ...window.listLessons().map((text) => describe(text, readsLessonContrast)),
        ...hudTexts.map((text) => describe(text, false)),
      ];
    };
  }, [LARGEST_REACH, SMALLEST_ALPHA, size === 'large']);

// 一个 scene 的文字，返回 { still, overField }。一段文字的两个画面 { shown, recoloured }：平常的，与只有这段文字换成另一种颜色的。
//   still       停着的文字，每一项是 { words, box, shown, recoloured }，box 是文字在画面里的外框。一局进行的时候，场地上的图形与得分这样的数字
//               会从别的文字下面经过，所以量一段文字的那一刻把它们藏起来，底色是 look 画出的背景。leavesOutStill 为 true 时不读这些文字
//   overField   listTextsOverField 列出的文字，每一项是 { words, box, alone, among, meetings, readsContrast }：alone 是藏起全部图形时的两个画面，
//               among 是图形都在场地上时的两个画面；meetings 是与文字重叠的图形，每一项是 { texture, box, isAtLetters }
const readTexts = (page, sceneKey, leavesOutStill) =>
  page.evaluate(
    ([key, smallestAlpha, readsOverField]) => {
      window.settleGround();
      const scene = window.game.scene.getScene(key);
      const { players, marks, others } = key === 'play' ? window.listFigures() : { players: [], marks: [], others: [] };
      const passing = key === 'play' ? window.describeEffects().effects.map(({ object }) => object) : [];
      const isStill = (object) =>
        object.type === 'Text' && object.visible && object.alpha >= smallestAlpha && object.text.trim() !== '' && !passing.includes(object);
      const stillTexts = readsOverField ? [] : scene.children.list.filter(isStill);
      const entries = key === 'play' ? window.listTextsOverField() : [];
      const textsOverField = entries.map(({ text }) => text);
      const figures = [...players, ...marks.map(({ object }) => object), ...others].filter((object) => object !== null);
      const hidden = new Set([...figures, ...passing, ...stillTexts, ...textsOverField]);
      window.hide(hidden);
      // 与 ink 相差最多的颜色：每个通道取离它最远的一端
      const farthest = (ink) =>
        `#${[1, 3, 5].map((at) => (Number.parseInt(ink.slice(at, at + 2), 16) < 128 ? 'ff' : '00')).join('')}`;
      const boxInArea = (figure, area) => {
        const { left, top, width, height } = figure.getBounds();
        return { x: left - area.left, y: top - area.top, width, height };
      };
      // 每段文字的两个画面，按 texts 的顺序排列
      const readPictures = (texts) => {
        const footprints = texts.map((text) => [window.areaAround(text)]);
        const inks = texts.map(({ style }) => style.color);
        const hideAgain = (index) => window.hide([texts[index].setColor(inks[index])]);
        const shown = window.readApart(footprints, (index) => window.show([texts[index]]), hideAgain);
        const recoloured = window.readApart(footprints, (index) => window.show([texts[index].setColor(farthest(inks[index]))]), hideAgain);
        return texts.map((text, index) => ({ shown: shown.get(index), recoloured: recoloured.get(index) }));
      };
      const stillPictures = readPictures(stillTexts);
      const alone = readPictures(textsOverField);
      window.show(figures);
      const among = readPictures(textsOverField);
      window.show(hidden);
      return {
        still: stillTexts.map((text, index) => ({ words: text.text, box: window.areaAround(text).box, ...stillPictures[index] })),
        overField: entries.map(({ text, meetings, readsContrast }, index) => {
          const area = window.areaAround(text);
          return {
            words: text.text,
            box: area.box,
            alone: alone[index],
            among: among[index],
            meetings: meetings.map(({ figure, isAtLetters }) => ({ texture: figure.texture.key, box: boxInArea(figure, area), isAtLetters })),
            readsContrast,
          };
        }),
      };
    },
    [sceneKey, SMALLEST_ALPHA, leavesOutStill],
  );

// 场地上的每一个图形，返回 { players, marks, others }，每一项的形状见 readEach，players 与 marks 的每一项还有玩家的编号 player。
// 量图形的那一刻，文字、图标与其余的图形都藏起来，底色是 look 画出的背景；标记的下面是 listFigures 给出的 under 与它四周的背景
const readFigures = (page) =>
  page.evaluate((signs) => {
    window.settleGround();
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

// 正在进行的一局里画着的内容，没有正在进行的一局时返回 null：
//   textures      玩家与场地上其余图形的 texture
//   meetings      要量对比度的每一段文字与它碰到的每一个图形，每一项写成 "+10 meets mote"，图形的中心在笔画的位置上时写成
//                 "+10 meets the middle of mote"，没有碰到图形时写成 "+10"
//   raised        画在 listTextsOverField 的一段文字上面的图形，每一项是 { words, texture }
const readShown = (page) =>
  page.evaluate(() => {
    if (!window.game.scene.isActive('play')) return null;
    const { players, others } = window.listFigures();
    const texts = window.listTextsOverField();
    const describeMeeting = (words, { figure, isAtLetters }) => `${words} meets ${isAtLetters ? 'the middle of ' : ''}${figure.texture.key}`;
    return {
      textures: [...players, ...others].filter((figure) => figure !== null).map((figure) => figure.texture.key),
      meetings: texts
        .filter(({ readsContrast }) => readsContrast)
        .flatMap(({ text, meetings }) => (meetings.length === 0 ? [text.text] : meetings.map((meeting) => describeMeeting(text.text, meeting)))),
      raised: texts.flatMap(({ text, above }) => above.map((figure) => ({ words: text.text, texture: figure.texture.key }))),
    };
  });

// 一个 scene 里停着的图标，textures 是它们的 texture，每一项的形状见 readEach。
// 暂停画面的图标正好在 play scene 的图标上面，所以量的时候把全部 scene 的图标都藏起来，场地上的图形也藏起来
const readSigns = (page, sceneKey, textures) =>
  page.evaluate(
    ([key, signTextures, smallestAlpha]) => {
      window.settleGround();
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
//   raised    画在一段文字上面的图形，每一项是 { place, words, texture }
//   meetings  一段文字碰到一个图形的每一次，每一项是 { place, words, texture, hiddenShare }，hiddenShare 是图形的位置上被遮住的笔画的比例
//   players   players[index] 是一个 Map，从 texture 的 key 到量到的最低对比度
//   marks     marks[index] 是画在这个玩家上面的标记，与 players 的每一项形状相同
//   things    场地上其余的图形，signs 停在画面上的图标，都与 players 的每一项形状相同
//   overlaps  说明见 measureOverlaps，只有一个玩家时没有内容
async function measureLook(browser, look) {
  const texts = [];
  const raised = [];
  const meetings = [];
  const players = CHECKED_KEYS.map(() => new Map());
  const marks = CHECKED_KEYS.map(() => new Map());
  const things = new Map();
  const signs = new Map();
  const keepLowest = (contrasts, texture, contrast) => contrasts.set(texture, Math.min(contrasts.get(texture) ?? Infinity, contrast));

  const measureTexts = async ({ page, size, lang }, sceneKey, screen, { leavesOutStill = false } = {}) => {
    const place = `${screen}, ${size}, ${lang}`;
    const { still, overField } = await readTexts(page, sceneKey, leavesOutStill);
    assert.ok(still.length + overField.length > 0, `${place}: the screen has texts`);
    // 每个 box 里的笔画各量一次，取最低的对比度。没有笔画的 box 不计，例如图形正好在两个词之间；第一个 box 是整段文字
    const keepText = (words, { shown, recoloured }, boxes) => {
      const [whole, ...parts] = boxes.map((box) => measureText(shown, recoloured, box, strayLight));
      const contrast = whole === null ? null : Math.min(whole, ...parts.filter((part) => part !== null));
      texts.push({ place, words: words.replaceAll('\n', ' / '), contrast, isForAudience: size === 'large' && isForRoom(words, lang) });
    };
    for (const { words, box, ...pictures } of still) keepText(words, pictures, [box]);
    for (const { words, box, alone, among, meetings: met, readsContrast } of overField) {
      for (const { texture, box: figureBox } of met) {
        const hiddenShare = measureHiddenShare(alone, among, figureBox);
        if (hiddenShare !== null) meetings.push({ place, words, texture, hiddenShare });
      }
      if (readsContrast) keepText(words, among, [box, ...met.filter(({ isAtLetters }) => isAtLetters).map((meeting) => meeting.box)]);
    }
  };

  // 量此刻场地上的每一个图形，返回它们的 texture
  const measureFigures = async (page) => {
    const figures = await readFigures(page);
    for (const { player, texture, box, shown, ground } of figures.players) {
      keepLowest(players[player], texture, measureFigure(shown, ground, box, strayLight));
    }
    for (const { player, texture, box, shown, ground } of figures.marks) keepLowest(marks[player], texture, measureMark(shown, ground, box, strayLight));
    for (const { texture, box, shown, ground } of figures.others) keepLowest(things, texture, measureFigure(shown, ground, box, strayLight));
    return [...figures.players, ...figures.others].map(({ texture }) => texture);
  };

  const measureSigns = async (page, sceneKey) => {
    for (const { texture, box, shown, ground } of await readSigns(page, sceneKey, signTextures)) {
      keepLowest(signs, texture, measureFigure(shown, ground, box, strayLight));
    }
  };

  // 打开游戏的一个页面，返回 { context, page, stepper, size, lang }，下面的函数都从它读取
  const open = async (size, lang, reducedMotion) => {
    const context = await browser.newContext({ viewport: { width: 1280, height: 720 }, reducedMotion });
    const page = await context.newPage();
    await watch(page, `${look} ${size} ${lang}`);
    await installPixelReader(page, size);
    // 读取像素的函数自己画出画面，所以前进的时候画面只画第一步
    const stepper = await openStepped(page, builtFileUrl('dist', { look, size, lang, seed: 1 }), Infinity);
    return { context, page, stepper, size, lang };
  };

  // bot 玩完 mode 的一局，途中量出图形与文字
  const measureRound = async (opened, mode) => {
    const { page, stepper } = opened;
    const screen = `during a round, ${mode}`;
    // 每个玩家都按两次。第二次按下时动作还在冷却，被拒绝的标记显示出来
    await stepUntilAllCanAct(stepper);
    for (const { act } of PLAYER_KEYS[mode]) await page.keyboard.press(act);
    await stepper.step(Math.round((ACT_COOLDOWN_SECONDS / 2) * 60));
    for (const { act } of PLAYER_KEYS[mode]) await page.keyboard.press(act);
    await stepper.step();
    // 每隔一段时间量一次图形与文字，场地上出现这一局还没有量过的图形时也量一次。
    // 要量对比度的文字第一次出现、第一次碰到一种图形、这种图形的中心第一次到了笔画位置上的时候，单独量图形能够碰到的文字。
    // 画图的顺序每一次都读：一局里没有相遇的图形与文字，在另一局里会相遇。
    // 两个 Set 只属于这个页面，所以量哪些时刻与别的页面前进得多快无关
    const measuredTextures = new Set(await measureFigures(page));
    const measuredMeetings = new Set();
    let stepsLeft = 0;
    const stepAndMeasure = async (count) => {
      await stepper.step(count);
      stepsLeft -= count;
      const shown = await readShown(page);
      if (shown === null) return;
      for (const pair of shown.raised) raised.push({ place: `${screen}, ${opened.size}, ${opened.lang}`, ...pair });
      const isMoment = stepsLeft <= 0 || shown.textures.some((texture) => !measuredTextures.has(texture));
      const showsNewMeeting = shown.meetings.some((meeting) => !measuredMeetings.has(meeting));
      if (!isMoment && !showsNewMeeting) return;
      for (const meeting of shown.meetings) measuredMeetings.add(meeting);
      await measureTexts(opened, 'play', screen, { leavesOutStill: !isMoment });
      if (!isMoment) return;
      stepsLeft = STEPS_BETWEEN_MOMENTS;
      for (const texture of await measureFigures(page)) measuredTextures.add(texture);
    };
    await playToEnd(page, stepAndMeasure, { mode });
  };

  // 打开 mode 的一局经过的每一个画面，量它的文字与图标；第一种语言也在这一局进行的时候量。
  // 标题画面有全部的 mode，所以只在检查 CHECKED_MODE 的页面里量
  const measureScreens = async (size, lang, mode) => {
    const opened = await open(size, lang, 'reduce');
    const { context, page, stepper } = opened;
    // 音量的那一行也在里面：按下音量键之后它显示片刻。静音控件的两个状态都量
    const measureScreen = async (sceneKey, screen) => {
      await page.keyboard.press('Equal');
      await stepper.step();
      await measureTexts(opened, sceneKey, screen);
      for (let press = 0; press < 2; press += 1) {
        await page.keyboard.press('KeyM');
        await stepper.step();
        await measureSigns(page, sceneKey);
      }
    };
    if (mode === CHECKED_MODE) await visitTitles(page, measureScreen);
    await visitRound(page, stepper, mode, measureScreen, () => (lang === firstLang ? measureRound(opened, mode) : stepToResult(stepper)));
    await visitEndings(page, stepper, mode, measureScreen);
    await context.close();
  };

  // 标题画面的后面是演示的时候，量它的文字：演示里的图形从文字的下面经过。量的那一刻演示停下，闪烁的那一行在它最亮的时候
  const measureTitleOverDemo = async (size, lang) => {
    const opened = await open(size, lang, 'no-preference');
    const { context, page, stepper } = opened;
    for (let seconds = 0; seconds < TUNING.demo.seconds; seconds += SECONDS_BETWEEN_DEMO_MOMENTS) {
      await stepper.step(Math.round(SECONDS_BETWEEN_DEMO_MOMENTS * 60));
      await page.evaluate(() => {
        const { scene: scenes } = window.game;
        scenes.pause('demo');
        for (const tween of scenes.getScene('title').tweens.getTweens()) tween.seek(0).pause();
      });
      await stepper.step();
      await measureTexts(opened, 'title', 'title screen over the demo');
      await page.evaluate(() => window.game.scene.resume('demo'));
    }
    await context.close();
  };

  const measureOutlines = async () => {
    const { context, page } = await open(TEXT_SIZES[0], firstLang, 'reduce');
    const overlaps = await measureOverlaps(page);
    await context.close();
    return overlaps;
  };

  // 颜色来自 look，与语言和文字的尺寸无关；换一种语言或尺寸，文字在背景上的位置与宽度随之改变。
  // 玩家最多的 mode 用全部语言与每一种尺寸打开每一个画面。其余的 mode 有自己的 HUD、教学与结算画面，它们与演示用第一种语言。
  // 每种尺寸用第一种语言量每个 mode 完整的一局，因为得分与失去生命的数字也是给观众读的。
  // 每一项有自己的页面
  const localesOf = (mode) => (mode === CHECKED_MODE ? checkedLocales : [firstLang]);
  const measurements = TEXT_SIZES.flatMap((size) => [
    ...OFFERED_MODES.flatMap((mode) => localesOf(mode).map((lang) => () => measureScreens(size, lang, mode))),
    () => measureTitleOverDemo(size, firstLang),
  ]);
  await checkOnPages(measurements, (measure) => measure());
  const overlaps = CHECKED_KEYS.length > 1 ? await measureOutlines() : [];
  return { texts, raised, meetings, players, marks, things, signs, overlaps };
}

// 打印一个 look 量到的数值，返回它的全部问题
function report(look, { texts, raised, meetings, players, marks, things, signs, overlaps }) {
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
  // 时间与得分这样的文字只有数字不同，它们算作同一段文字。同一段文字的问题只写第一个
  const firstOfEach = (problemTexts, describe) => {
    const seen = new Set();
    return problemTexts.filter((text) => {
      const wording = describe(text).replaceAll(/\d+/g, '0');
      return !seen.has(wording) && seen.add(wording);
    });
  };
  for (const text of firstOfEach(low, ({ words }) => words)) {
    const { place, words, contrast } = text;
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

  const describePair = ({ words, texture }) => `${words} ${texture}`;
  for (const { place, words, texture } of firstOfEach(raised, describePair)) {
    print(false, `look ${look}: "${texture}" is drawn above "${words}" and hides it when the two meet (${place})`);
  }
  const hidden = meetings.filter(({ hiddenShare }) => hiddenShare > FLOORS.hiddenShare).toSorted((first, second) => second.hiddenShare - first.hiddenShare);
  for (const { place, words, texture, hiddenShare } of firstOfEach(hidden, describePair)) {
    print(false, `look ${look}: ${(hiddenShare * 100).toFixed(0)}% of the letters of "${words}" are hidden at the place of "${texture}" (${place})`);
  }
  if (raised.length === 0 && hidden.length === 0) {
    print(true, `look ${look}: every figure is drawn under each score, each lesson and each text of the HUD, and hides no letters in ${meetings.length} measured meetings`);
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
  await installPixelReader(page, TEXT_SIZES[0]);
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
