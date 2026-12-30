// 检查 LOOK.md 里九项改变（C1 到 C9）的规则（先运行 npm run build）：摆出一个个画面，从像素里量出光、颜色、边与外形。
// 每一条规则打印一行，写着量到的数与它的界限。通过说明：这些规则成立。它证明不了画面吸引人，那由人的眼睛决定。
// 用法：node tests/light-browser.mjs [C1 C2 ...]，没有写名称时检查 light-checked.mjs 里列出的改变。
// 全部问题一起打印出来，有问题的时候以错误结束。
//
// 背景（街道、墙、柜台与照在上面的光）全部在一个 Layer 里；人、物件与文字在它的外面，见 readGround。
// C7 的近处的人的头是 play scene 的 nearView：正在问的人在刀前面的时候是一个对象，其余的时候是 null。
import assert from 'node:assert/strict';
import { chromium } from 'playwright';
import { LOCALES, resources } from '../src/locales.js';
import { houseLights } from '../src/looks/house-lights.js';
import { mixInks } from '../src/looks/street.js';
import { PARTS, WAYS } from '../src/neighbours.js';
import { FACE_BLOCK, PEOPLE, personRects } from '../src/people.js';
import { createNeighbour, createRoundState, SHELF } from '../src/rules.js';
import { storyById, visitsOfNight } from '../src/stories.js';
import { TUNING } from '../src/tuning.js';
import { closeNight, createLedger, nextNight, rentOf, rulesOfNight } from '../src/week.js';
import { CHECKED_CHANGES } from './light-checked.mjs';
import { readResult } from './game.mjs';
import {
  areaOf,
  blocksOf,
  both,
  boundsOf,
  boundsOfPieces,
  contrastOf,
  countColorsOfShare,
  firstMark,
  largestRectangleWithoutEdge,
  lightnessOf,
  listColors,
  listOverlaps,
  maskOfBoxes,
  maskOfColors,
  maskOfSame,
  meanLightness,
  ringAround,
  shareOfCalmCells,
  shareOfDetailIn,
  shareOfLightness,
  shiftMask,
  widestDarkColumn,
  without,
} from './light-measures.mjs';
import { assertQuestion, listScreens, openScreen } from './look-measures.mjs';
import { openStepped, watch } from './page.mjs';
import { assertBuildIsCurrent, builtFileUrl, CHECKED_KEYS, CHECKED_MODE, fillText, playToEnd, startRound } from './play.mjs';

assertBuildIsCurrent('dist');
const startedAt = performance.now();

// ---- 颜色 ----

const { inks, steps } = houseLights;
const LIT_WALL = [steps.coralWall1, steps.coralWall2, steps.mintWall1, steps.mintWall2, steps.creamWall];
const LIT_WOOD = [steps.wood1, steps.wood2];
const LIT_BODY = [steps.personCoral1, steps.personCoral2, steps.personCoral3, steps.personMint1, steps.personMint2, steps.personMint3];
for (const colors of [LIT_WALL, LIT_WOOD, LIT_BODY]) assert.ok(!colors.includes(undefined), 'every lit step has a color in house-lights.js');
const STRONG = [inks.coral, inks.mint];

// ---- LOOK.md 里的位置，单位是 world 像素 ----

const { width, height } = TUNING.view;
const { shelfX, seatX } = TUNING.layout;
const WALL = { x: 0, y: 232, width, height: 244 };
const COUNTER_EDGE = { x: 0, y: 476, width, height: 8 };
const WOOD = { x: 0, y: 484, width, height: height - 484 };
// 方块的边长，一块光的边缘可以离计算出的位置这么远
const BLOCK = 8;
// 一个人的光：中心在 seat + centreX，刀前面的人向左右各到 reachX，不越过 right
const PATCH = { centreX: 24, reachX: 164, right: 1200 };
// 刀下面的光：两级各自向左右与向下到哪里
const POOL = { y: 548, outer: { x: 256, y: 128 }, inner: { x: 176, y: 88 } };
// 光柱从墙的上边缘开始，那里向左右各 20，到柜台时向左右各 82。它的边缘在方块上，所以比这里的位置多或者少半个方块
const BEAM = { top: 232, halfTop: 20, widening: 62 / 244 };
// 光柱的中心离开一个人的位置向左这么远之后，这个人的光回来
const SWEPT_DISTANCE = 60;
// 图形四周 navy 描边的宽度
const EDGE = 4;
// 坐在中间的人的头与牌子：第 0 到 12 行，两边留出空处
const SIGN_ROWS = { x: seatX[1] - 160, y: 276, width: 320, height: 13 * BLOCK };
// 状态的一行与柜台之间的街道，上下边缘是 16 的倍数
const STREET = { y: 64, height: 416 };
// 最上面一行与窗台之间的房子
const ROOFS = { x: 0, y: 76, width, height: 148 };
const DOOR = { x: 1208, y: 236, width: 64, height: 240 };
const DOOR_WINDOW = { x: 1224, y: 284, width: 32, height: 48 };
const MORNING_LIGHT = { x: 1144, y: 232, width: 136, height: 244 };
const GIFT = { x: 1026, y: 106 };
// 每个画面里柜台的上边缘，与 street.js 的 COUNTERS 相同
const COUNTER_TOPS = { title: 536, play: 476, over: 644 };
// 果子的边占的宽度，它里面是果肉
const RIM_DEPTH = 12;

// 代码 02fb8ff 的 build 里，seed 1 的第一夜由 tests/game.mjs 的 bot 用键盘玩完，与 frames-browser.mjs 的那一局相同
const SEED_NIGHT = { income: 163, served: 29, lost: 0 };

// ---- 画面 ----

const steadyRandom = () => 0.999;
const firstLedger = createLedger(TUNING, steadyRandom);

// 连续经营之后第 nightNumber 夜的早上，told[night] 是第几夜说出的 beat
function morningOf(nightNumber, told = {}, tools = []) {
  let ledger = firstLedger;
  for (let night = 1; night < nightNumber; night += 1) {
    if (night > 1) ledger = nextNight(TUNING, ledger, steadyRandom);
    const round = { ...createRoundState(rulesOfNight(TUNING, ledger.week), ledger.week.coins + rentOf(ledger.week) + 60), told: told[night] ?? [] };
    ledger = closeNight(TUNING, ledger, round);
  }
  const next = nextNight(TUNING, ledger, steadyRandom);
  return { ...next, week: { ...next.week, tools } };
}

// 两个故事都结束了：箱子在店里，Osric 的摊子在对面
const TOLD = {
  1: [{ story: 'hand', beat: 'ask', answer: 'sealed' }],
  2: [{ story: 'hand', beat: 'turn', answer: 'sealed' }, { story: 'meter', beat: 'ask', answer: 'serve' }],
  3: [{ story: 'hand', beat: 'end', answer: null }],
  4: [{ story: 'meter', beat: 'turn', answer: 'refuse' }],
  5: [{ story: 'meter', beat: 'end', answer: null }],
};
const lateLedger = morningOf(6, TOLD, ['maker', 'basket']);

const [wennaVisit] = visitsOfNight(firstLedger.week.stories, 1, TUNING);
const WENNA = { person: wennaVisit.person, part: 'hand', way: null, visit: wennaVisit };
const osricVisit = visitsOfNight(firstLedger.week.stories, 2, TUNING).find(({ story }) => story === 'meter');
const OSRIC = { person: osricVisit.person, part: 'ear', way: null, visit: osricVisit };
// assertQuestion 的第二个参数：这个人正在问 lineKey
const questionOf = ({ person, visit }, lineKey) => ({ person, nameKey: storyById(visit.story).nameKey, lineKey, isAnswered: false });
// 一个故事里要玩家回答的每一句话
const questionLines = (storyId) => (({ ask, turn }) => [...Object.values(ask), ...Object.values(turn)])(storyById(storyId).lines);

// 今晚已经得到果子的 20 个人，每人点亮一扇窗
const SERVED = Array.from({ length: 20 }, (unused, index) => (index % 10 < 7 ? 'wild' : 'sealed'));

// 三个不同的人，blocks 是各自还亮着几块
const threePeople = (blocks, ways = ['wild', 'sealed', 'wild']) =>
  [
    { person: 'stranger-0', part: 'hand' },
    { person: 'stranger-1', part: 'leg' },
    { person: 'stranger-3', part: 'eye' },
  ].map((person, seat) => ({ ...person, way: ways[seat], blocks }));
const ONE_WILD = { person: 'stranger-2', part: 'leg', way: 'wild' };

// openScreen 的一个画面：people[seat] 是 createNeighbour 的第一个参数，再加上 blocks 与 cutsDone；changes 改变 round 的其他内容。
// 有人一块也不亮的时候，一夜停在这一刻，因为规则会让这个人离开
function nightScreen(people, changes = {}, ledger = firstLedger) {
  const rules = rulesOfNight(TUNING, ledger.week);
  const seats = people.map((person) => {
    if (person === null) return null;
    const { blocks = TUNING.light.blocks, cutsDone = 0, ...identity } = person;
    const neighbour = createNeighbour(identity, rules);
    const lightSecondsLeft = Math.max(0, (neighbour.lightSeconds * blocks) / TUNING.light.blocks - 0.01);
    return { ...neighbour, lightSecondsLeft, cutsLeft: neighbour.cuts - cutsDone };
  });
  const round = {
    ...createRoundState(rules, 48),
    elapsedSeconds: 20,
    secondsLeft: 40,
    nextArrivalSeconds: TUNING.roundSeconds,
    visitsLeft: [],
    servedWays: SERVED,
    seats,
    finished: people.some((person) => person?.blocks === 0),
    ...changes,
  };
  const happenings = seats.flatMap((neighbour, seat) => (neighbour === null ? [] : [{ id: neighbour.visit === null ? 'arrive' : 'visit', seat, neighbour }]));
  return {
    sceneKey: 'play',
    ledger,
    learned: ['cut', 'turn', 'sealed', 'ready'],
    data: { mode: CHECKED_MODE, inputs: ['keys'] },
    opensShop: ledger !== firstLedger,
    stage: { round, happenings: [...happenings, { id: 'turn', place: round.place }] },
  };
}
const morningScreen = (ledger) => ({ ...nightScreen([null, null, null], {}, ledger), opensShop: false, stage: null });

// 店里什么都有的一夜
const fullScreen = (place, people = threePeople(8), changes = {}) =>
  nightScreen(people, { place, shelf: ['wild', 'sealed'], meter: { lit: 2, lightSecondsLeft: null, hasRung: false }, ...changes }, lateLedger);

// ---- 在页面里读取 ----

// readWhole()          画出此刻的画面，不让游戏的时间前进，返回全部像素
// readGround(key)      只有背景：scene 里的人、物件与文字都不画
// readAlone(objects)   只有这些对象，画在 BACKDROP 的颜色上面。container 里的对象也可以单独画
// thingsOf()           play scene 里的对象，按它们的意思取名
// boxOf(object)        对象的外框
const BACKDROP = '#00ff00';
const installLightReader = (page) =>
  page.addInitScript((backdrop) => {
    const setDrawn = (objects, isDrawn) => {
      for (const object of objects) {
        const { id } = object.scene.cameras.main;
        object.cameraFilter = isDrawn ? object.cameraFilter & ~id : object.cameraFilter | id;
      }
    };
    window.readWhole = () => {
      const { game } = window;
      const { gl } = game.renderer;
      game.step(game.loop.time, 0);
      const { width, height } = game.canvas;
      const upward = new Uint8Array(width * height * 4);
      gl.readPixels(0, 0, width, height, gl.RGBA, gl.UNSIGNED_BYTE, upward);
      // WebGL 从最下面的一行开始数
      const data = new Uint8Array(upward.length);
      const rowLength = width * 4;
      for (let row = 0; row < height; row += 1) data.set(upward.subarray(row * rowLength, (row + 1) * rowLength), (height - 1 - row) * rowLength);
      return { width, height, data };
    };
    window.readGround = (key) => {
      const scene = window.game.scene.getScene(key);
      const figures = scene.children.list.filter(({ type }) => type !== 'Layer');
      setDrawn(figures, false);
      const picture = window.readWhole();
      setDrawn(figures, true);
      return picture;
    };
    window.readAlone = (objects) => {
      const play = window.game.scene.getScene('play');
      const { list } = play.children;
      const kept = new Set(objects.flatMap((object) => (object.parentContainer ? [object, object.parentContainer] : [object, ...(object.list ?? [])])));
      const others = list.flatMap((object) => [object, ...(object.list ?? [])]).filter((object) => !kept.has(object));
      setDrawn(others, false);
      const { width, height } = window.game.canvas;
      const ground = play.add.rectangle(width / 2, height / 2, width, height, Number.parseInt(backdrop.slice(1), 16)).setDepth(-1000);
      const picture = window.readWhole();
      ground.destroy();
      setDrawn(others, true);
      return picture;
    };
    window.boxOf = (object) => {
      const { x, y, width, height } = object.getBounds();
      return { x, y, width, height };
    };
    window.thingsOf = () => {
      const play = window.game.scene.getScene('play');
      const shown = (list) => list.filter((object) => object?.visible);
      const figures = play.children.list.filter((object) => object.type === 'Container' && object.getData('part') !== undefined);
      const partsOf = (figure) => {
        const [part, want] = [figure.getData('part'), figure.getData('want')];
        const isOther = (object) => object === part || object === want || /^(arm|alarm)/.test(object.texture.key);
        return { part, want, body: figure.list.filter((object) => !isOther(object)) };
      };
      const tools = [...play.toolImages, play.knife];
      const box = [...play.boxPieces, play.roofBox, play.roofBoxLid, play.boxFront, play.boxFrontLid];
      const fruit = [...play.slices, play.glow, ...play.waitingPieces, ...play.shelfPieces];
      return {
        play,
        figures,
        partsOf,
        people: shown([...figures.flatMap(({ list }) => list), play.farewellFigure, play.nearView]),
        goods: shown([...tools, ...box, ...fruit, play.osricGift, ...play.answerPlates]),
        dots: shown(play.meterDots),
        // 文字与控件里属于状态的部分：钱、房租、目标、时间，电表与它的罚金，右上角的两个控件
        status: shown([
          ...play.children.list.filter((object) => object.type === 'Text' && ![play.doorSign, play.speech, play.alarm, play.boardText, play.lessons.text].includes(object)),
          play.muteControl,
          play.meterBox,
          ...play.meterDots,
        ]),
      };
    };
  }, BACKDROP);

const readWhole = (page) => page.evaluate(() => window.readWhole());
const readGround = (page, sceneKey = 'play') => page.evaluate((key) => window.readGround(key), sceneKey);
// names 是 thingsOf() 里几组对象的名称，返回它们全部的外框
const readBoxes = (page, names) =>
  page.evaluate((groups) => {
    const things = window.thingsOf();
    return groups.flatMap((group) => things[group].map(window.boxOf));
  }, names);

// ---- 每一项改变 ----

const percent = (share) => `${(share * 100).toFixed(1)}%`;
const maskOfBox = (picture, box) => maskOfBoxes(picture, [box]);
const within = (picture, colors, box) => both(maskOfColors(picture, colors), maskOfBox(picture, box));

// 一个人照在墙上的光：从他的光的中心向左右两边，一直到最近的一列暗的墙。两个人的光之间总有这样的一列
function patchOf(ground, seat) {
  const lit = within(ground, LIT_WALL, WALL);
  const isLitColumn = (x) => {
    for (let y = WALL.y; y < WALL.y + WALL.height; y += 1) if (lit[y * width + x]) return true;
    return false;
  };
  const centre = seatX[seat] + PATCH.centreX;
  let [left, right] = [centre, centre];
  while (left > 0 && isLitColumn(left - 1)) left -= 1;
  while (right < width && isLitColumn(right)) right += 1;
  return both(lit, maskOfBox(ground, { ...WALL, x: left, width: right - left }));
}

// 墙有多少照着光。behind 是整面墙的比例，人后面的一段也算在内，LOOK.md 给它界限；
// visible 是没有被人盖住的墙的比例，那里 whole 与 ground 相同，它随人的大小改变，写在旁边，没有界限
function litSharesOfWall(whole, ground) {
  const lit = within(ground, LIT_WALL, WALL);
  const dark = within(ground, [steps.wall, inks.navy], WALL);
  const shareIn = (mask) => areaOf(both(lit, mask)) / (areaOf(both(lit, mask)) + areaOf(both(dark, mask)));
  return { behind: shareIn(maskOfBox(ground, WALL)), visible: shareIn(maskOfSame(whole, ground)) };
}

const shapeOf = (picture) => maskOfColors(picture, [BACKDROP]).map((value) => 1 - value);
// 图形最外面的 depth 层以里的部分
function insetOf(shape, picture, depth) {
  let inner = shape;
  for (let layer = 0; layer < depth; layer += 1) inner = without(inner, ringAround(inner.map((value) => 1 - value), picture));
  return inner;
}

// 坐在中间的 person 的脸上，pieces 里的部分在 mood 里占的矩形，来自 people.js
const faceBoxes = (person, mood, pieces) =>
  personRects(person, mood)
    .filter(({ piece }) => pieces.includes(piece))
    .map(({ x, y, ...size }) => ({ x: seatX[1] + x, y: COUNTER_TOPS.play + y, width: size.width, height: size.height }));
const FACE_PIECES = ['face', 'band', 'eyes', 'mark', 'mouth'];

// 坐在中间的 person 的脸。states 是他的身体单独画出来的画面：waiting（coral 的光）、mint、worried、dark（没有光）与 served
function measureFace(person, { waiting, mint, worried, dark, served }) {
  const cells = maskOfBoxes(waiting, faceBoxes(person, 'waiting', FACE_PIECES));
  const face = boundsOf(cells, waiting);
  const faceMask = both(shapeOf(waiting), cells);
  // 右半边的皮肤比左半边亮多少。navy 与 cream 在每一种光里都相同，它们不算皮肤
  const differenceIn = (picture) => {
    const skin = without(both(shapeOf(picture), cells), maskOfColors(picture, [inks.navy, inks.cream]));
    const [left, right] = [0, 1].map((half) => meanLightness(picture, both(skin, maskOfBox(picture, { ...face, x: face.x + (half * face.width) / 2, width: face.width / 2 }))));
    return right - left;
  };
  const cream = both(faceMask, maskOfColors(waiting, [inks.cream]));
  const markContrasts = listColors(waiting, ringAround(cream, waiting)).map(({ color }) => contrastOf(inks.cream, color));
  const mouthMask = maskOfBoxes(waiting, ['waiting', 'worried', 'served'].flatMap((mood) => faceBoxes(person, mood, ['mouth'])));
  const [first, second, third] = [waiting, worried, served].map((picture) => both(mouthMask, maskOfColors(picture, [inks.navy])));
  const differenceOf = (one, other) => areaOf(without(one, other)) + areaOf(without(other, one));
  return {
    faceBox: face,
    faceShare: areaOf(faceMask) / (width * height),
    litColorCounts: [waiting, mint].map((picture) => countColorsOfShare(listColors(picture, faceMask), 0.9)),
    darkColorCount: countColorsOfShare(listColors(dark, faceMask), 0.9),
    litDifferences: [waiting, mint].map(differenceIn),
    darkDifference: Math.abs(differenceIn(dark)),
    markContrast: markContrasts.length === 0 ? 1 : Math.min(...markContrasts),
    mouthChange: Math.min(differenceOf(first, second), differenceOf(first, third), differenceOf(second, third)),
  };
}

// 坐在中间的一个人的身体与牌子，states 与 measureFace 的相同
function measureBody({ waiting, mint, dark }) {
  const shape = shapeOf(waiting);
  const inner = insetOf(shape, waiting, EDGE);
  // 身体在柜台的上边缘停下，那里没有描边
  const aboveCounter = maskOfBox(waiting, { x: 0, y: 0, width, height: COUNTER_TOPS.play - EDGE });
  const navy = maskOfColors(waiting, [inks.navy]);
  const edge = both(without(shape, inner), aboveCounter);
  // 紧靠着描边的一圈里，左半边与右半边各自最多的颜色
  const beside = without(both(without(inner, insetOf(inner, waiting, 1)), aboveCounter), navy);
  const bounds = boundsOf(shape, waiting);
  const contrasts = [0, 1].map((half) => {
    const [most] = listColors(waiting, both(beside, maskOfBox(waiting, { ...bounds, x: bounds.x + (half * bounds.width) / 2, width: bounds.width / 2 })));
    return most === undefined ? 1 : contrastOf(inks.navy, most.color);
  });
  const left = seatX[1] - 136 - EDGE;
  const allowed = maskOfBoxes(waiting, [
    { x: left, y: SIGN_ROWS.y - EDGE, width: 144 + 2 * EDGE, height: COUNTER_TOPS.play - SIGN_ROWS.y + EDGE },
    { x: left, y: SIGN_ROWS.y - EDGE, width: 208 + 2 * EDGE, height: 5 * BLOCK + 2 * EDGE },
  ]);
  const litAreaOf = (picture) => areaOf(maskOfColors(picture, LIT_BODY));
  return {
    edgeShare: areaOf(both(edge, navy)) / areaOf(edge),
    edgeContrast: Math.min(...contrasts),
    strayArea: areaOf(without(shape, allowed)),
    litAreas: [waiting, mint].map(litAreaOf),
    darkArea: litAreaOf(dark),
  };
}

// 近处的人的头与肩膀的高度：脖子是 NECK_ROWS 里图形最窄的一行，几行一样窄的时候取最下面的一行
const NECK_ROWS = { from: 372, to: 452 };
function measureNearView(shape, picture) {
  const bounds = boundsOf(shape, picture);
  let neck = { bottom: NECK_ROWS.from, area: Infinity };
  for (let y = NECK_ROWS.from; y < NECK_ROWS.to; y += 1) {
    const area = areaOf(shape.subarray(y * picture.width, (y + 1) * picture.width));
    if (area <= neck.area) neck = { bottom: y + 1, area };
  }
  // 头与肩膀的上面各有一圈描边，它不算在高度里
  const shoulderTop = neck.bottom + EDGE;
  return { head: shoulderTop - (bounds.y + EDGE), shoulders: bounds.y + bounds.height - shoulderTop };
}

// 街道上的窗户：墙的上面，大小像一扇窗的一块 grey、coral 或 mint
const WINDOW_INKS = [inks.grey, inks.coral, inks.mint, steps.quietCoral, steps.quietMint];
const SKY = { x: 0, y: 0, width, height: 224 };
const isWindowSized = (box) => box.width >= 24 && box.width <= 72 && box.height >= 24 && box.height <= 56;
const windowsOf = (ground) => boundsOfPieces(within(ground, WINDOW_INKS, SKY), ground).filter(isWindowSized);

// 第 y 行上从左到右的房子，一段颜色相同的像素是一座：{ ink, size }
const LEDGE_Y = 224;
function housesAlong(ground, y) {
  const houses = [];
  for (let x = 0; x < width; x += 1) {
    const at = (y * width + x) * 4;
    const ink = `#${[...ground.data.slice(at, at + 3)].map((channel) => channel.toString(16).padStart(2, '0')).join('')}`;
    if (houses.at(-1)?.ink === ink) houses.at(-1).size += 1;
    else houses.push({ ink, size: 1 });
  }
  return houses;
}

// 屋顶的高度，从高到低：一列里最上面的房子在哪一行，至少有 ROOF_WIDTH 列在同一行
const ROOF_WIDTH = 64;
function roofHeightsOf(ground) {
  const houses = within(ground, [steps.house, steps.houseFar], SKY);
  const widths = new Map();
  for (let x = 0; x < width; x += 1) {
    let y = 0;
    while (y < SKY.height && !houses[y * width + x]) y += 1;
    if (y < SKY.height) widths.set(y, (widths.get(y) ?? 0) + 1);
  }
  return [...widths].filter(([, columns]) => columns >= ROOF_WIDTH).map(([y]) => y).toSorted((first, second) => first - second);
}

// 每个函数检查一项改变。tools 是 { check, usePage, playFirstNight }：
//   check(rule, isWithin, measured, limit)   记下一条规则的结果
//   usePage(options, visit)                  打开一个页面，执行 visit({ page, stepper, open })，open(screen) 打开一个画面
//   playFirstNight()                         seed 1 的第一夜由 bot 用键盘玩完，几项改变使用同一局。返回 { twins, readCount, result }：
//                                            twins 是两个人有同样外形的时刻，result 是 { income, served, lost }
const CHANGES = {
  async C1({ check, usePage }) {
    await usePage({}, async ({ page, open }) => {
      for (const way of ['wild', 'sealed']) {
        const areas = {};
        for (const blocks of [4, 8]) {
          await open(nightScreen([null, { ...ONE_WILD, way, blocks }, null], { place: 1 }));
          areas[blocks] = patchOf(await readGround(page), 1);
        }
        const share = areaOf(areas[4]) / areaOf(areas[8]);
        check(`the patch of one ${way} person at 4 blocks, as a share of its area at 8`, share >= 0.5 && share <= 0.75, percent(share), '50% to 75%');
        const box = boundsOf(areas[8], { width });
        const [left, right] = [-1, 1].map((side) => seatX[1] + PATCH.centreX + side * PATCH.reachX);
        const isInPlace = box !== null && Math.abs(box.x - left) <= BLOCK && Math.abs(box.x + box.width - right) <= BLOCK && box.y === WALL.y && box.y + box.height === COUNTER_EDGE.y;
        const place = box === null ? 'no light' : `x ${box.x} to ${box.x + box.width}, y ${box.y} to ${box.y + box.height}`;
        check(`the place of the patch of one ${way} person at 8 blocks`, isInPlace, place, `x ${left} to ${right}, y 232 to 476, one block of tolerance`);
      }

      const shares = { 8: [], 2: [] };
      const gaps = [];
      const colors = new Map();
      let right = 0;
      for (const place of [0, 1, 2]) {
        for (const blocks of [8, 2]) {
          await open(nightScreen(threePeople(blocks), { place }));
          const [whole, ground] = [await readWhole(page), await readGround(page)];
          shares[blocks].push(litSharesOfWall(whole, ground));
          if (blocks === 2) continue;
          const lit = within(ground, LIT_WALL, WALL);
          right = Math.max(right, (boundsOf(lit, ground)?.x ?? 0) + (boundsOf(lit, ground)?.width ?? 0));
          for (const seat of [0, 1]) gaps.push(widestDarkColumn(lit, ground, seatX[seat] + PATCH.centreX, seatX[seat + 1] + PATCH.centreX));
          for (const { color, count } of listColors(ground, maskOfBox(ground, WALL))) colors.set(color, count);
        }
      }
      const describe = (list) => list.map(({ behind, visible }) => `${percent(behind)} with ${percent(visible)} beside the people`).join(', ');
      const [lowestShare, highestShare] = [Math.min(...shares[8].map(({ behind }) => behind)), Math.max(...shares[2].map(({ behind }) => behind))];
      check('three people with 8 blocks: the lit share of the wall at each faced place', lowestShare >= 0.45, describe(shares[8]), '45% or more');
      check('three people with 2 blocks: the lit share of the wall at each faced place', highestShare <= 0.25, describe(shares[2]), '25% or less');
      await open(nightScreen(threePeople(8), { place: 1 }));
      const litGround = await readGround(page);
      await open(nightScreen(threePeople(0), { place: 1 }));
      const darkGround = await readGround(page);
      const { behind } = litSharesOfWall(await readWhole(page), darkGround);
      check('three people with no block: the lit share of the wall', behind === 0, percent(behind), '0%');
      // 暗的墙是没有光时最多的颜色；光照在它上面的地方，同一个像素有光时是另一种颜色
      const [darkWall] = listColors(darkGround, maskOfBox(darkGround, WALL));
      const changedWall = without(within(darkGround, [darkWall.color], WALL), maskOfSame(litGround, darkGround));
      const litColors = listColors(litGround, changedWall).map(({ color }) => ({ color, lightness: lightnessOf(color) }));
      const [darkestLit] = litColors.toSorted((first, second) => first.lightness - second.lightness);
      const darkLightness = lightnessOf(darkWall.color);
      check('the darkest colour of the light on the wall is lighter than the dark wall under it', litColors.length > 0 && darkestLit.lightness > darkLightness, litColors.length > 0 ? `${darkestLit.lightness.toFixed(1)}, the darkest of ${litColors.length}` : 'no light', `above ${darkLightness.toFixed(1)}`);
      const isAnyLit = lowestShare > 0;
      check('the dark column between two patches, the narrowest of six', isAnyLit && Math.min(...gaps) >= BLOCK, isAnyLit ? `${Math.min(...gaps)} px` : 'no light', '8 px or more');
      check('the right end of the light on the wall', isAnyLit && right <= PATCH.right, isAnyLit ? `x ${right}` : 'no light', 'x 1200 or less');

      const named = [...Object.values(inks), ...Object.values(steps)];
      const unnamed = [...colors.keys()].filter((color) => !named.includes(color));
      check('colours on the wall that are neither an ink nor a named step', colors.size > 0 && unnamed.length === 0, unnamed.slice(0, 5).join(', ') || `none of ${colors.size}`, 'none');
    });
  },

  async C2({ check, usePage }) {
    // 木头上的光在 x 周围的两级，每一级的外框
    const measurePool = (ground) => ({ outer: boundsOf(within(ground, LIT_WOOD, WOOD), ground), inner: boundsOf(within(ground, [steps.wood2], WOOD), ground) });
    const isPoolAt = (box, x, reach) => {
      const [left, right] = [Math.max(0, x - reach.x), Math.min(width, x + reach.x)];
      const bottom = POOL.y + reach.y;
      return box !== null && Math.abs(box.x - left) <= BLOCK && Math.abs(box.x + box.width - right) <= BLOCK && Math.abs(box.y + box.height - bottom) <= BLOCK && box.y === WOOD.y;
    };
    const describe = (box) => (box === null ? 'none' : `x ${box.x} to ${box.x + box.width}, y ${box.y} to ${box.y + box.height}`);
    const checkPool = (rule, ground, x) => {
      for (const [step, box] of Object.entries(measurePool(ground))) {
        const reach = POOL[step];
        check(`${rule}: the ${step} step of the pool`, isPoolAt(box, x, reach), describe(box), `x ${Math.max(0, x - reach.x)} to ${Math.min(width, x + reach.x)}, y 484 to ${POOL.y + reach.y}, one block of tolerance`);
      }
    };

    await usePage({}, async ({ page, open, stepper }) => {
      for (const place of [SHELF, 0, 1, 2]) {
        await open(nightScreen(threePeople(8), { place }));
        checkPool(place === SHELF ? 'the knife at the shelf' : `the knife at place ${place + 1}`, await readGround(page), place === SHELF ? shelfX : seatX[place]);
      }
      await open(nightScreen([null, WENNA, null], { place: 1 }));
      checkPool('an open question at place 2', await readGround(page), seatX[1]);
      await open(morningScreen(morningOf(2)));
      const morningArea = areaOf(within(await readGround(page), LIT_WOOD, WOOD));
      check('lit wood in the morning', morningArea === 0, `${morningArea} px`, '0 px');

      // 刀前面的人的光与另外两个人的光的面积之比，三个位置一共六个。刀前面的人亮 faced 块，另外两个人亮 others 块
      const ratiosOf = async (faced, others) => {
        const ratios = [];
        for (const place of [0, 1, 2]) {
          const people = threePeople(others, ['sealed', 'sealed', 'sealed']).map((person, seat) => (seat === place ? { ...person, blocks: faced } : person));
          await open(nightScreen(people, { place }));
          const ground = await readGround(page);
          const areas = [0, 1, 2].map((seat) => areaOf(patchOf(ground, seat)));
          for (const seat of [0, 1, 2]) if (seat !== place) ratios.push(areas[place] / areas[seat]);
        }
        return ratios;
      };
      const same = [...(await ratiosOf(8, 8)), ...(await ratiosOf(4, 4))];
      check('the area of the faced patch against another with the same blocks, the lowest of twelve', Math.min(...same) > 1, Math.min(...same).toFixed(2), 'above 1');
      const shorter = { 6: Math.max(...(await ratiosOf(6, 8))), 4: Math.max(...(await ratiosOf(4, 8))) };
      check('the area of a faced patch with 6 and with 4 blocks against another with 8, the highest of six', Math.max(...Object.values(shorter)) < 1, Object.entries(shorter).map(([blocks, ratio]) => `${ratio.toFixed(2)} with ${blocks}`).join(', '), 'below 1');

      // 减少动态效果时，光柱停在刀的位置上，全部的光一起熄灭，再一起回来。
      // sealed 的人的一块光亮 1.7 秒，所以扫过的一秒里亮着的块数不变
      await open(nightScreen(threePeople(8, ['sealed', 'sealed', 'sealed']), { place: 1 }));
      const before = areaOf(maskOfColors(await readGround(page), LIT_WALL));
      await page.evaluate((place) => window.game.scene.getScene('play').show({ id: 'checkPasses', place, taken: 0 }), 1);
      await stepper.step();
      const swept = await readWhole(page);
      const [bodyPicture, frontPicture] = await page.evaluate(() => {
        const { play, figures, partsOf } = window.thingsOf();
        const { body, part } = partsOf(figures.find(({ x }) => x === play.placeX(1)));
        const front = play.children.list.filter((object) => object.visible && object !== play.beam && object.getData?.('part') === undefined && !['Rectangle', 'Layer'].includes(object.type));
        return [window.readAlone(body), window.readAlone([...figures, ...front, part])];
      });
      // 每个表面单独读：墙与木头从背景里读，身体在 BACKDROP 上读。整个画面里，文字与圆弧的边缘在木头上的过渡色与 wood1 相同
      const sweptGround = await readGround(page);
      const sweptBodies = await page.evaluate(() => (({ figures, partsOf }) => window.readAlone(figures.flatMap((figure) => partsOf(figure).body)))(window.thingsOf()));
      const litGround = without(maskOfColors(sweptGround, [...LIT_WALL, ...LIT_WOOD]), maskOfBox(sweptGround, COUNTER_EDGE));
      const litLeft = areaOf(litGround) + areaOf(maskOfColors(sweptBodies, LIT_BODY));
      check('lit steps of wall, wood and people in the middle of a sweep', before > 0 && litLeft === 0, before > 0 ? `${litLeft} px` : 'no light before the sweep', '0 px');

      const beam = new Uint8Array(width * height);
      for (let y = BEAM.top; y < COUNTER_EDGE.y; y += 1) {
        const half = Math.floor(BEAM.halfTop + (y - BEAM.top) * BEAM.widening) - 2;
        beam.fill(1, y * width + seatX[1] - half, y * width + seatX[1] + half);
      }
      const free = both(beam, maskOfColors(frontPicture, [BACKDROP]));
      const creamShare = areaOf(both(free, maskOfColors(swept, [inks.cream]))) / areaOf(free);
      check('the beam on the wall in full cream, as a share of its visible area', creamShare >= 0.95, percent(creamShare), '95% or more');
      const body = both(without(beam, maskOfColors(bodyPicture, [BACKDROP])), maskOfSame(bodyPicture, frontPicture));
      const bodyShare = areaOf(both(body, maskOfSame(bodyPicture, swept))) / areaOf(body);
      check('the person in the beam keeps its own colours', bodyShare >= 0.95, percent(bodyShare), '95% or more');
      const woodInBeam = areaOf(within(swept, [mixInks(inks.wood, inks.cream, 0.35)], WOOD));
      check('the beam keeps its present form over the wood', woodInBeam > 0, `${woodInBeam} px of wood under a third of cream`, 'above 0 px');
      await stepper.step(66);
      const after = areaOf(maskOfColors(await readGround(page), LIT_WALL));
      check('the light on the wall once the beam is gone, with reduced motion', before > 0 && after === before, `${after} px`, `${before} px`);
    });

    // 平常的样子：每个人的光在光柱离开他之后回来。光柱的 tween 跟随实际时间，所以这里让它停下，把光柱依次放在固定的位置
    await usePage({ reducedMotion: 'no-preference' }, async ({ page, open, stepper }) => {
      await open(nightScreen(threePeople(8, ['sealed', 'sealed', 'sealed']), { place: 1 }));
      // 人到来的 tween 也跟随实际时间，所以这里每一帧走一步，直到三个人都站好、完全看得见，然后才读
      await page.waitForFunction(() => {
        window.stepGame();
        const { play, figures } = window.thingsOf();
        return figures.length === 3 && figures.every((figure) => figure.alpha === 1 && !play.tweens.isTweening(figure));
      });
      const groundBefore = await readGround(page);
      const lightsBefore = [0, 1, 2].map((seat) => patchOf(groundBefore, seat));
      const poolOf = (ground) => areaOf(within(ground, LIT_WOOD, WOOD));
      // 每个位置上的人的身体与手臂上照着光的面积。C1 到 C9 读静止的人：读的时候 scene 停着，每个人回到静止的姿势，
      // 他的光是 scene 在停下之前决定的
      const readBodies = async () => {
        await page.evaluate(() => {
          const { play, figures } = window.thingsOf();
          play.scene.pause();
          for (const figure of figures) figure.setAct('none', 0).setSunk(0).setRest({ seconds: 0, gaze: 'down', isStill: true });
        });
        const bodies = await page.evaluate(() => (({ figures, partsOf }) => window.readAlone(figures.flatMap((figure) => [...partsOf(figure).body, ...figure.list.filter(({ texture }) => texture.key.startsWith('arm'))])))(window.thingsOf()));
        await page.evaluate(() => {
          window.thingsOf().play.scene.resume();
        });
        return seatX.map((x) => areaOf(within(bodies, LIT_BODY, { x: x - 144, y: 0, width: 320, height })));
      };
      const [poolBefore, bodiesBefore] = [poolOf(groundBefore), await readBodies()];
      const isSweeping = await page.evaluate(() => {
        const play = window.game.scene.getScene('play');
        play.show({ id: 'checkPasses', place: 1, taken: 0 });
        const isMoving = play.tweens.isTweening(play.beam);
        play.tweens.killTweensOf(play.beam);
        return isMoving;
      });
      // 每个人的光回来的位置，它右边一个像素的位置，与它们之间的位置，从右到左
      const returnX = seatX.map((x) => x - SWEPT_DISTANCE);
      const beamPlaces = [...returnX.flatMap((x) => [x, x + 1, x + 160]), width, 0].toSorted((first, second) => second - first);
      const [problems, bodyProblems, poolProblems] = [[], [], []];
      for (const x of beamPlaces) {
        await page.evaluate((beamX) => {
          window.game.scene.getScene('play').beam.x = beamX;
        }, x);
        await stepper.step();
        const ground = await readGround(page);
        // 光柱自己盖住墙的一部分，那里与它的斜边上的过渡色不比较
        const beam = maskOfColors(ground, [inks.cream]);
        const free = without(without(maskOfBox(ground, WALL), beam), ringAround(beam, ground));
        const lit = maskOfColors(ground, LIT_WALL);
        lightsBefore.forEach((lightBefore, seat) => {
          const place = both(lightBefore, free);
          const [area, areaBefore] = [areaOf(both(lit, place)), areaOf(place)];
          if (area !== (x <= returnX[seat] ? areaBefore : 0)) problems.push(`place ${seat + 1} has ${area} of ${areaBefore} px with the beam at x ${x}`);
        });
        (await readBodies()).forEach((area, seat) => {
          if (area !== (x <= returnX[seat] ? bodiesBefore[seat] : 0)) bodyProblems.push(`the person at place ${seat + 1} has ${area} of ${bodiesBefore[seat]} px with the beam at x ${x}`);
        });
        // 刀在中间的位置上
        const pool = poolOf(ground);
        if (pool !== (x <= returnX[1] ? poolBefore : 0)) poolProblems.push(`${pool} of ${poolBefore} px with the beam at x ${x}`);
      }
      const isLit = Math.min(...lightsBefore.map(areaOf)) > 0;
      const measured = problems[0] ?? `${beamPlaces.length} places of the beam, back at x ${returnX.join(', ')}`;
      check('each light is dark ahead of the beam and back in full behind it', isLit && isSweeping && problems.length === 0, isLit ? measured : 'no light before the sweep', 'back once the beam is at seat − 60');
      const isEachLit = Math.min(...bodiesBefore) > 0;
      check('the light on each person is gone ahead of the beam and back in full behind it', isEachLit && isSweeping && bodyProblems.length === 0, isEachLit ? (bodyProblems[0] ?? `${bodiesBefore.join(', ')} px at ${beamPlaces.length} places of the beam`) : 'no light before the sweep', 'back once the beam is at seat − 60');
      check('the pool is gone ahead of the beam and back in full behind it', poolBefore > 0 && isSweeping && poolProblems.length === 0, poolBefore > 0 ? (poolProblems[0] ?? `${poolBefore} px at ${beamPlaces.length} places of the beam`) : 'no pool before the sweep', 'back once the beam is at the faced seat − 60');
    });
  },

  async C3({ check, usePage }) {
    await usePage({}, async ({ page, open }) => {
      // 店里什么都有的几个画面里，强的颜色在人与物件的外框以外有多少
      const strays = [];
      const screens = [
        ...[SHELF, 0, 1, 2].map((place) => fullScreen(place)),
        fullScreen(2, threePeople(2)),
        nightScreen([threePeople(5)[0], WENNA, threePeople(5)[2]], { place: 1 }),
      ];
      for (const screen of screens) {
        await open(screen);
        const picture = await readWhole(page);
        const boxes = await readBoxes(page, ['people', 'goods', 'dots']);
        strays.push(areaOf(without(maskOfColors(picture, STRONG), maskOfBoxes(picture, boxes))));
      }
      check('pure coral and mint outside people and goods, the most of six screens', Math.max(...strays) === 0, `${Math.max(...strays)} px`, '0 px');

      await open(nightScreen([null, ONE_WILD, null], { place: 1, meter: { lit: 3, lightSecondsLeft: null, hasRung: false } }));
      const picture = await readWhole(page);
      const strong = maskOfColors(picture, STRONG);
      const share = areaOf(both(strong, maskOfBoxes(picture, await readBoxes(page, ['people', 'goods'])))) / areaOf(strong);
      check('one person and a wild fruit: the share of pure coral and mint on people and goods', share >= 0.8, percent(share), '80% or more');
      const mark = firstMark(picture);
      const isOnStatus = (await readBoxes(page, ['status'])).some((box) => mark.x >= box.x && mark.x < box.x + box.width && mark.y >= box.y && mark.y < box.y + box.height);
      check('the first mark of the attention model lies on no part of the status display', !isOnStatus, `x ${mark.x}, y ${mark.y}`, 'outside coins, rent, goal, time, meter and controls');

      const ground = await readGround(page);
      const quiet = areaOf(maskOfColors(ground, [steps.quietCoral, steps.quietMint]));
      check('the windows of served people in quiet coral and quiet mint', quiet > 0, `${quiet} px`, 'above 0 px');
      const edge = maskOfBox(ground, COUNTER_EDGE);
      const cream = both(edge, maskOfColors(ground, [inks.cream]));
      const creamBox = boundsOf(cream, ground);
      const isInPool = creamBox !== null && creamBox.x >= seatX[1] - POOL.outer.x && creamBox.x + creamBox.width <= seatX[1] + POOL.outer.x && areaOf(cream) === creamBox.width * COUNTER_EDGE.height;
      check('the bright edge of the counter is cream only inside the pool', isInPool, creamBox === null ? 'no cream' : `x ${creamBox.x} to ${creamBox.x + creamBox.width}`, `x ${seatX[1] - POOL.outer.x} to ${seatX[1] + POOL.outer.x}`);
      const woodShare = areaOf(both(without(edge, cream), maskOfColors(ground, [steps.wood2]))) / areaOf(without(edge, cream));
      check('the bright edge outside the pool in wood step 2', woodShare === 1, Number.isNaN(woodShare) ? 'no pool' : percent(woodShare), '100%');

      const [meter, dots, litDots] = await page.evaluate(() => {
        const { meterBox, meterDots } = window.game.scene.getScene('play');
        const shown = meterDots.filter(({ visible }) => visible);
        return [[meterBox], shown.slice(3), shown.slice(0, 3)].map(window.readAlone);
      });
      const colorArea = (read, color) => areaOf(maskOfColors(read, [color]));
      // 圆的边缘的过渡色里有几个像素碰巧是同一种颜色，所以表盘要有 100 个以上
      check('the dial of the meter in the ink of the meter at rest', colorArea(meter, steps.meterRest) >= 100 && colorArea(meter, inks.cream) === 0, `${colorArea(meter, steps.meterRest)} px at rest, ${colorArea(meter, inks.cream)} px cream`, '100 px or more at rest, 0 px cream');
      check('the unlit dots in the ink of the meter at rest', colorArea(dots, steps.meterRest) > 0 && colorArea(dots, inks.coral) === 0, `${colorArea(dots, steps.meterRest)} px at rest, ${colorArea(dots, inks.coral)} px coral`, 'above 0 px at rest, 0 px coral');
      check('the lit dots in coral', colorArea(litDots, inks.coral) > 0, `${colorArea(litDots, inks.coral)} px`, 'above 0 px');

      await page.evaluate(() => window.endRound('rentPaid'));
      const paid = await readGround(page);
      const [full, left] = [STRONG, [steps.quietCoral, steps.quietMint]].map((colors) => areaOf(maskOfColors(paid, colors)));
      check('the windows burn in full ink when the rent is paid', full > 0 && left === 0, `${full} px full, ${left} px quiet`, 'above 0 px full, 0 px quiet');
    });
  },

  async C4({ check, usePage, playFirstNight }) {
    // 这一夜在别的页面里玩，与下面的画面同时进行
    const firstNight = playFirstNight();
    await usePage({}, async ({ page, open }) => {
      // 坐在中间的一个人单独画出来：kind 是 'body'、'arm'、'part' 或 'want'
      const readPart = (kind) =>
        page.evaluate((wanted) => {
          const { play, figures, partsOf } = window.thingsOf();
          const figure = figures.find(({ x }) => x === play.placeX(1));
          const { body, part, want } = partsOf(figure);
          const kinds = { body, part: [part], want: [want], arm: figure.list.filter(({ texture }) => texture.key.startsWith('arm')) };
          return window.readAlone(kinds[wanted]);
        }, kind);
      const alone = (person, details = {}) => nightScreen([null, { person, part: 'hand', way: 'wild', ...details }, null], { place: 1 });

      const bodies = {};
      const outlines = {};
      const measures = [];
      const paidWords = [];
      for (const person of PEOPLE) {
        const states = {};
        for (const [state, details] of Object.entries({ waiting: {}, mint: { way: 'sealed' }, worried: { blocks: 2 }, dark: { blocks: 0 } })) {
          await open(alone(person, details));
          states[state] = await readPart('body');
        }
        // 得到果子的人离开之前的样子：他的位置已经空出来
        const { stage, ...screen } = alone(person);
        const [neighbour] = stage.round.seats.filter((seated) => seated !== null);
        const sale = { id: 'sale', seat: 1, neighbour, coins: TUNING.ways.wild.pay, thanks: TUNING.light.thanksCoins, isGift: false };
        await open({ ...screen, stage: { round: { ...stage.round, seats: [null, null, null] }, happenings: [...stage.happenings, sale] } });
        states.served = await readPart('body');
        const paidY = await page.evaluate(() => window.game.scene.getScene('play').children.list.filter(({ name }) => name === 'gain words').map(({ y }) => y));
        paidWords.push({ person, y: paidY.length === 1 ? paidY[0] : null });
        bodies[person] = shapeOf(states.waiting);
        // 描边不算在外形里，listOverlaps 把外形里面的 navy 填满
        outlines[person] = without(bodies[person], maskOfColors(states.waiting, [inks.navy]));
        measures.push({ person, ...measureFace(person, states), ...measureBody(states) });
      }
      const every = (rule, isWithin, describe, limit) =>
        check(rule, measures.every(isWithin), measures.map((measure) => `${measure.person} ${describe(measure)}`).join(', '), limit);
      every('the colours that cover 90% of a face with light, in coral and in mint', ({ litColorCounts }) => litColorCounts.every((count) => count === 5 || count === 6), ({ litColorCounts }) => litColorCounts.join('/'), '5 or 6');
      every('the colours that cover 90% of a face without light', ({ darkColorCount }) => darkColorCount === 4 || darkColorCount === 5, ({ darkColorCount }) => darkColorCount, '4 or 5');
      every('the lit half of the skin above the other, in coral and in mint', ({ litDifferences }) => Math.min(...litDifferences) >= 10, ({ litDifferences }) => litDifferences.map((value) => value.toFixed(1)).join('/'), '10 steps of lightness or more');
      every('the two halves of the skin without light', ({ darkDifference }) => darkDifference <= 3, ({ darkDifference }) => darkDifference.toFixed(1), '3 steps apart or less');
      every('eyes and mark on their ground', ({ markContrast }) => markContrast >= 7, ({ markContrast }) => markContrast.toFixed(1), '7 to 1 or more');
      every('the face as a share of the picture', ({ faceShare }) => faceShare >= 0.0055, ({ faceShare }) => `${(faceShare * 100).toFixed(2)}%`, '0.55% or more');
      every('the mouth changes between waiting, worried and served', ({ mouthChange }) => mouthChange >= 32, ({ mouthChange }) => `${mouthChange} px`, 'two blocks of 4, 32 px, or more');
      every('a navy edge of 4 around every person', ({ edgeShare }) => edgeShare >= 0.99, ({ edgeShare }) => percent(edgeShare), '99% of the outline or more');
      every('a person on its navy edge, the lit and the shade side', ({ edgeContrast }) => edgeContrast >= 3, ({ edgeContrast }) => edgeContrast.toFixed(2), '3 to 1 or more');
      every('a body with its sign stays in its place', ({ strayArea }) => strayArea === 0, ({ strayArea }) => `${strayArea} px`, '0 px outside seat − 136 to seat + 8, in rows 0 to 4 to seat + 72');
      check('the coins of a sale start at the same height above each of the eight', new Set(paidWords.map(({ y }) => y)).size === 1 && paidWords[0].y !== null, paidWords.map(({ person, y }) => `${person} ${y === null ? 'no coins' : `y ${y}`}`).join(', '), 'one height');
      every('the body takes the light of the part and is dark without it', ({ litAreas, darkArea }) => Math.min(...litAreas) > 0 && darkArea === 0, ({ litAreas, darkArea }) => `${litAreas.join('/')} px, ${darkArea} px dark`, 'above 0 px in coral and mint, 0 px with no block');

      await open(alone('baker'));
      const [arm, knife] = [await readPart('arm'), await page.evaluate(() => window.readAlone([window.thingsOf().play.knife]))];
      const armLight = areaOf(maskOfColors(arm, LIT_BODY));
      check('the arm takes the light', armLight > 0, `${armLight} px`, 'above 0 px');
      const knifeShape = shapeOf(knife);
      every('the face shares no pixel with the knife', ({ faceBox }) => areaOf(both(knifeShape, maskOfBox(knife, faceBox))) === 0, ({ faceBox }) => `${areaOf(both(knifeShape, maskOfBox(knife, faceBox)))} px`, '0 px');
      await page.evaluate((visit) => window.game.scene.getScene('play').show({ id: 'farewell', visit }), { ...wennaVisit, lineKey: 'handEndSealed' });
      const farewell = await page.evaluate(() => window.readAlone([window.thingsOf().play.farewellFigure]));
      const farewellLight = areaOf(maskOfColors(farewell, LIT_BODY));
      check('the farewell figure takes the light', farewellLight > 0, `${farewellLight} px`, 'above 0 px');

      const [overlap] = listOverlaps(Object.fromEntries(Object.entries(outlines).map(([person, shape]) => [person, blocksOf(shape, knife, SIGN_ROWS, FACE_BLOCK)])));
      check('head and sign of the most alike of 28 pairs', overlap.overlap <= 0.65, `${overlap.names.join(' and ')} ${overlap.overlap.toFixed(2)}`, 'an overlap of 0.65 or less');

      // 每个人的图形在每个位置都相同，所以别的位置上的东西是中间的那一个左右移动一个位置
      const others = [];
      for (const part of PARTS) {
        for (const way of WAYS) {
          await open(alone('stranger-0', { part, way }));
          for (const kind of ['part', 'want']) others.push({ name: `the ${kind} of ${kind === 'part' ? part : way}`, shape: shapeOf(await readPart(kind)), distances: [-1, 0, 1] });
        }
      }
      for (const [person, shape] of Object.entries(bodies)) others.push({ name: person, shape, distances: [-1, 1] });
      await open(fullScreen(0, [threePeople(8)[0], null, null], { meter: { lit: 4, lightSecondsLeft: 4, hasRung: false } }));
      const box = await page.evaluate(() => {
        const { play } = window.thingsOf();
        return window.readAlone([play.roofBox, play.roofBoxLid]);
      });
      others.push({ name: 'the roof box', shape: shapeOf(box), distances: [1] });
      const seatDistance = seatX[1] - seatX[0];
      const touches = Object.entries(bodies).flatMap(([person, body]) =>
        others.flatMap(({ name, shape, distances }) =>
          distances.map((distance) => ({ words: `${person} and ${name}`, area: areaOf(both(body, shiftMask(shape, knife, distance * seatDistance))) })).filter(({ area }) => area > 0),
        ),
      );
      check('a body or sign on a part, a wanted fruit, another body or the roof box', touches.length === 0, touches.length === 0 ? '0 px' : touches.slice(0, 3).map(({ words, area }) => `${words} ${area} px`).join(', '), '0 px');

      // wild 与 sealed 的光亮度不同，所以三个人想要的果子有四种组合
      const shares = [];
      for (const ways of [['wild', 'wild', 'wild'], ['wild', 'sealed', 'wild'], ['sealed', 'wild', 'sealed'], ['sealed', 'sealed', 'sealed']]) {
        await open(nightScreen(threePeople(8, ways), { place: 1 }));
        const picture = await readWhole(page);
        shares.push({ sealedCount: ways.filter((way) => way === 'sealed').length, share: shareOfLightness(picture, 33, 72), from35: shareOfLightness(picture, 35, 72) });
      }
      // 墙上与木头上里面的一级光的亮度是 33.2 与 34.7，所以从 33 开始
      check('three people with 8 blocks: the picture between lightness 33 and 72', shares.every(({ share }) => share >= 0.16), shares.map(({ sealedCount, share, from35 }) => `${percent(share)} with ${sealedCount} of 3 sealed (from 35: ${percent(from35)})`).join(', '), '16% or more');
    });

    const { twins, readCount } = await firstNight;
    check('two people with the same body in a played night', twins.length === 0, twins.length === 0 ? `none in ${readCount} readings` : `${twins.length} of ${readCount} readings, first ${twins[0]}`, 'none');
  },

  async C5({ check, usePage }) {
    const SCREENS = {
      nobody: nightScreen([null, null, null]),
      'one person': nightScreen([ONE_WILD, null, null]),
      'three people': nightScreen(threePeople(8).map((person, seat) => ({ ...person, blocks: [8, 5, 2][seat] })), { place: 2 }),
    };
    await usePage({}, async ({ page, open, stepper }) => {
      const rectangles = [];
      const calmShares = [];
      for (const [name, screen] of Object.entries(SCREENS)) {
        await open(screen);
        const picture = await readWhole(page);
        const { box, share } = largestRectangleWithoutEdge(picture, STREET.y, STREET.y + STREET.height);
        rectangles.push({ share, words: `${name} ${percent(share)}${box === null ? '' : ` at x ${box.x}, y ${box.y}`}` });
        calmShares.push({ share: shareOfCalmCells(picture), name });
      }
      check('the largest rectangle without an edge between y 64 and the counter', rectangles.every(({ share }) => share <= 0.1), rectangles.map(({ words }) => words).join(', '), '10% of the picture or less');
      check('the cells without edges', calmShares.every(({ share }) => share >= 0.3), calmShares.map(({ name, share }) => `${name} ${percent(share)}`).join(', '), '30% or more');

      await open(SCREENS.nobody);
      const ground = await readGround(page);
      const windows = windowsOf(ground);
      const walls = maskOfColors(ground, [steps.house, steps.houseFar, steps.wall, inks.grey]);
      const isInHouse = (box) => {
        const around = maskOfBox(ground, { x: box.x - 4, y: box.y - 4, width: box.width + 8, height: box.height + 8 });
        const ring = without(around, maskOfBox(ground, box));
        return areaOf(both(ring, walls)) === areaOf(ring);
      };
      const outside = windows.filter((box) => !isInHouse(box));
      check('every window inside a house', windows.length >= SERVED.length && outside.length === 0, `${windows.length - outside.length} of ${windows.length} windows`, `all, and ${SERVED.length} windows or more`);
      const roofs = roofHeightsOf(ground);
      check('the heights of the roofs', roofs.length >= 3, roofs.length === 0 ? 'no house' : `y ${roofs.join(', ')}`, '3 or more');
      const housesAbove = housesAlong(ground, LEDGE_Y - 1);
      check('the houses along the ledge, each in another ink than its neighbour', housesAbove.length === 6 && housesAbove.every(({ size }) => size >= ROOF_WIDTH), housesAbove.map(({ ink, size }) => `${ink} ${size}`).join(', '), `6 of ${ROOF_WIDTH} px or more`);
      const above = areaOf(without(maskOfBox(ground, { x: 0, y: 0, width, height: ROOFS.y }), maskOfColors(ground, [inks.navy])));
      check('what a house draws above y 76', above === 0, `${above} px`, '0 px');
      // 墙角：窗台下面 grey 的一条，与墙一样高
      const corners = boundsOfPieces(within(ground, [inks.grey], { ...WALL, width: DOOR.x }), ground).filter((box) => box.height >= WALL.height - BLOCK);
      const besideSeats = corners.filter((box) => seatX.some((x) => box.x < x + 164 && box.x + box.width > x - 136));
      check('the wall corners stand between the people', corners.length > 0 && besideSeats.length === 0, corners.map((box) => `x ${box.x} to ${box.x + box.width}`).join(', ') || 'no corner', 'none within seat - 136 to seat + 164');

      const gifts = await page.evaluate(() =>
        ['warning-bell', 'rival-stall'].map((id) => {
          const canvas = window.game.textures.get(id).getSourceImage();
          const { width: across, height: down } = canvas;
          return { id, width: across, height: down, data: new Uint8Array(canvas.getContext('2d').getImageData(0, 0, across, down).data) };
        }),
      );
      for (const gift of gifts) {
        const shareOf = (color) => areaOf(maskOfColors(gift, [color])) / (gift.width * gift.height);
        const foot = areaOf(within(gift, [inks.slate], { x: 0, y: gift.height - 1, width: gift.width, height: 1 }));
        const slateContrast = contrastOf(inks.slate, inks.navy);
        const isQuiet = shareOf(inks.slate) > shareOf(inks.coral) && shareOf(inks.cream) <= 0.05 && foot > 0 && slateContrast >= 3;
        check(`the ${gift.id} in slate, standing on the roof`, isQuiet, `slate ${percent(shareOf(inks.slate))} at ${slateContrast.toFixed(2)} on navy, coral ${percent(shareOf(inks.coral))}, cream ${percent(shareOf(inks.cream))}, foot ${foot} px`, 'most of it slate, 3 to 1 or more, cream 5% or less, a foot on the last row');
      }
      const ledge = { x: 0, y: 224, width, height: 8 };
      const ledgeShare = areaOf(within(ground, [inks.grey], ledge)) / (ledge.width * ledge.height);
      check('the ledge between y 224 and 232 in grey', ledgeShare >= 0.9, percent(ledgeShare), '90% or more');
      const [{ color: wallColor }] = listColors(ground, maskOfBox(ground, WALL));
      check('slate on the wall behind the people', wallColor === steps.wall && contrastOf(inks.slate, wallColor) >= 3, `${contrastOf(inks.slate, wallColor).toFixed(2)} on ${wallColor}`, `3 to 1 or more on ${steps.wall}`);
      // 门框的左右两边，门的中间没有它
      const sides = [DOOR.x, DOOR.x + DOOR.width - BLOCK].map((x) => ({ x, y: DOOR.y + BLOCK, width: BLOCK, height: DOOR.height - 2 * BLOCK }));
      const frameShares = sides.map((side) => boundsOf(within(ground, [inks.grey], side), ground)?.height ?? 0);
      check('the frame of the door at x 1208 and x 1272', frameShares.every((side) => side >= sides[0].height * 0.9), frameShares.map((side) => `${side} px high`).join(', '), `${sides[0].height * 0.9} px or more`);

      // 店里什么都有的一夜，最右边的人在场，故事里的人告别
      await open(fullScreen(2));
      const windowPixels = DOOR_WINDOW.width * DOOR_WINDOW.height;
      const creamIn = (picture) => areaOf(within(picture, [inks.cream], DOOR_WINDOW));
      const darkCream = creamIn(await readWhole(page));
      await page.evaluate((visit) => window.game.scene.getScene('play').show({ id: 'farewell', visit }), { ...wennaVisit, lineKey: 'handEndSealed' });
      await stepper.step();
      const [whole, bare] = [await readWhole(page), await readGround(page)];
      const seen = areaOf(both(maskOfSame(whole, bare), maskOfBox(whole, DOOR_WINDOW)));
      check('the window of the door is dark while a night runs', darkCream === 0, `${darkCream} px of cream`, '0 px');
      check('the window of the door is lit and in full view during a farewell', creamIn(whole) >= windowPixels / 2 && seen === windowPixels, `${creamIn(whole)} px of cream, ${seen} px in view`, `half of ${windowPixels} px or more, all in view`);
      const lightPieces = boundsOfPieces(within(whole, [inks.cream], DOOR), whole);
      const largest = lightPieces.toSorted((first, second) => second.width * second.height - first.width * first.height)[0];
      check('the largest piece of cream in the door during a farewell', lightPieces.every((piece) => piece.width <= 14 && piece.height <= 24), largest === undefined ? 'no cream' : `${largest.width} × ${largest.height}`, '14 × 24 or less');

      const readPlaces = () =>
        page.evaluate(() => {
          const { play } = window.thingsOf();
          return { sign: window.boxOf(play.doorSign), gift: window.boxOf(play.osricGift) };
        });
      const { sign, gift } = await readPlaces();
      const [giftX, giftY] = [gift.x + gift.width / 2, gift.y + gift.height / 2];
      check('the centre of the gift of Osric', Math.hypot(giftX - GIFT.x, giftY - GIFT.y) <= 2, `x ${giftX}, y ${giftY}`, `x ${GIFT.x}, y ${GIFT.y}`);
      const covered = windows.filter((box) => box.x < gift.x + gift.width && gift.x < box.x + box.width && box.y < gift.y + gift.height && gift.y < box.y + box.height);
      check('the windows under the gift of Osric', covered.length === 0, `${covered.length}`, '0');
      await open(morningScreen(lateLedger));
      await page.keyboard.press('ArrowRight');
      await stepper.step();
      const { sign: otherSign } = await readPlaces();
      const ends = [sign, otherSign].map((box) => box.x + box.width);
      check('the right end of the door sign, WILD and SEALED', ends.every((end) => Math.abs(end - DOOR.x - DOOR.width) <= 1), ends.map((end) => end.toFixed(0)).join(', '), `x ${DOOR.x + DOOR.width}`);
    });

    // 电表的罚金在三种语言里都在窗台的上面，与它的点分开
    const fines = [];
    for (const lang of LOCALES) {
      await usePage({ lang }, async ({ page, open }) => {
        await open(fullScreen(2));
        const [fine, dots] = await page.evaluate(() => {
          const { fineText, meterDots } = window.game.scene.getScene('play');
          return [[fineText], meterDots.filter(({ visible }) => visible)].map(window.readAlone);
        });
        const [words, row] = [fine, dots].map((picture) => boundsOf(shapeOf(picture), picture));
        fines.push({ lang, toLedge: LEDGE_Y - words.y - words.height, toDots: words.y - row.y - row.height });
      });
    }
    check('the fine of the meter between its dots and the ledge', fines.every(({ toLedge, toDots }) => toLedge >= 8 && toDots >= 0), fines.map(({ lang, toLedge, toDots }) => `${lang} ${toDots} px below the dots, ${toLedge} px above the ledge`).join(', '), '0 px or more and 8 px or more');
  },

  async C6({ check, usePage }) {
    const ledger = { ...firstLedger, bestCoins: 200 };
    const strays = [];
    const missingBest = [];
    for (const lang of LOCALES) {
      await usePage({ lang }, async ({ page, open }) => {
        const best = fillText(resources[lang].translation.bestWeek, { coins: ledger.bestCoins });
        const screens = [
          nightScreen([null, ONE_WILD, null], { place: 1 }, ledger),
          nightScreen([WENNA, null, ONE_WILD], { place: 2 }, ledger),
          fullScreen(2),
        ];
        for (const screen of screens) {
          await open(screen);
          const texts = await page.evaluate(() => {
            const { play } = window.thingsOf();
            // 暂停的控件是一个用文字画出的图标，它属于右上角的两个控件
            const passing = [play.pauseControl, play.doorSign, play.fineText, play.alarm, play.nearView ? play.speech : null];
            return play.children.list
              .filter((object) => object.type === 'Text' && object.visible && object.text !== '' && !passing.includes(object))
              .map((object) => {
                const { y, height } = window.boxOf(object);
                return { words: object.text, top: y, bottom: y + height };
              });
          });
          for (const { words, top, bottom } of texts.filter((text) => text.bottom > ROOFS.y && text.top < ROOFS.y + ROOFS.height)) {
            // 外框里有空的行，所以跨过边界的一段文字由它的笔画决定
            const isAcross = top < ROOFS.y || bottom > ROOFS.y + ROOFS.height;
            const letters = isAcross ? await page.evaluate((content) => window.readAlone([window.thingsOf().play.children.list.find((object) => object.visible && object.text === content)]), words) : null;
            if (!isAcross || areaOf(both(shapeOf(letters), maskOfBox(letters, ROOFS))) > 0) strays.push(`"${words}" ${lang}`);
          }
          if (texts.some(({ words }) => words === best)) missingBest.push(`the night shows it in ${lang}`);
        }
        await open({ ...screens[0], sceneKey: 'pause', stage: null });
        const isShown = await page.evaluate((words) => window.game.scene.getScene('pause').children.list.some((object) => object.type === 'Text' && object.visible && object.text.includes(words)), best);
        if (!isShown) missingBest.push(`the pause screen has no best week in ${lang}`);
      });
    }
    const uniqueStrays = [...new Set(strays)];
    check('texts that stand still between the row of counts and the ledge, y 76 to 224', strays.length === 0, uniqueStrays.length === 0 ? 'none' : uniqueStrays.slice(0, 4).join(', '), 'none');
    check('the best week stands on the pause screen alone', missingBest.length === 0, missingBest[0] ?? 'in three languages', 'in three languages');

    await usePage({}, async ({ page, open, stepper }) => {
      await open(nightScreen([null, ONE_WILD, null], { place: 1 }));
      const boxes = await page.evaluate(() => {
        const { play, status } = window.thingsOf();
        return status.filter((object) => ![play.fineText, play.meterBox, ...play.meterDots].includes(object)).map(window.boxOf);
      });
      const share = shareOfDetailIn(await readWhole(page), boxes);
      check('one person: the tiles with detail that the row of counts and the two controls hold', share <= 0.12, percent(share), '12% or less');
      await open(nightScreen([null, ONE_WILD, null], { place: 1, meter: { lit: 6, lightSecondsLeft: 4, hasRung: false } }));
      await page.evaluate(() => window.game.scene.getScene('play').show({ id: 'check' }));
      await stepper.step();
      const { alarmY, spotX } = await page.evaluate(() => (({ alarm, spot }) => ({ alarmY: alarm.visible ? alarm.y : null, spotX: spot.visible ? spot.x : null }))(window.game.scene.getScene('play')));
      check('the line for the search', alarmY === 100, `y ${alarmY}`, 'y 100');
      check('the ring of the search at rest, with reduced motion', spotX === 488, `x ${spotX}`, 'x 488');
    });
  },

  async C7({ check, usePage }) {
    // Wenna 与 Osric 在每一个位置问，箱子、礼物、探照灯与两个邻居都在场
    const askingAt = (person, place, blocks) => {
      const people = threePeople(8).map((other, seat) => (seat === place ? { ...person, blocks } : other));
      return fullScreen(place, people, { meter: { lit: 4, lightSecondsLeft: 4, hasRung: false } });
    };
    const hasNearView = (page) => page.evaluate(() => Boolean(window.game.scene.getScene('play').nearView?.visible));

    await usePage({}, async ({ page, open, stepper }) => {
      const sizes = [];
      const touches = [];
      const strays = [];
      const missing = [];
      for (const asker of [WENNA, OSRIC]) {
        const pictures = [];
        for (const blocks of [8, 2]) {
          for (const place of [0, 1, 2]) {
            await open(askingAt(asker, place, blocks));
            await page.evaluate(() => window.game.scene.getScene('play').show({ id: 'check' }));
            const name = `${asker.person} at place ${place + 1}`;
            if (!(await hasNearView(page))) {
              missing.push(name);
              continue;
            }
            await assertQuestion(page, questionOf(asker, asker.visit.lineKey), 'en', name);
            const near = await page.evaluate(() => {
              const { play, partsOf } = window.thingsOf();
              return window.readAlone(partsOf(play.nearView.parentContainer).body);
            });
            const shape = maskOfColors(near, [BACKDROP]).map((value) => 1 - value);
            if (place === 1) pictures.push(near);
            sizes.push({ name, ...measureNearView(shape, near) });
            const area = { x: seatX[place] - 136 - EDGE, y: 212 - EDGE, width: 144 + 2 * EDGE, height: 264 + EDGE };
            strays.push(areaOf(without(shape, maskOfBox(near, area))));
            const rest = await page.evaluate((asked) => {
              const { play, figures, partsOf } = window.thingsOf();
              const own = figures.find(({ x }) => x === play.placeX(asked));
              const neighbours = figures.filter((figure) => figure !== own).flatMap(({ list }) => list);
              const box = [play.roofBox, play.roofBoxLid, ...play.boxPieces];
              return window.readAlone([partsOf(own).part, ...neighbours, ...box, play.osricGift, play.doorSign, play.spot].filter(({ visible }) => visible));
            }, place);
            const touched = areaOf(both(shape, maskOfColors(rest, [BACKDROP]).map((value) => 1 - value)));
            if (touched > 0) touches.push(`${name} ${touched} px`);
          }
        }
        if (pictures.length === 2) check(`the near face of ${asker.person} changes when the light runs short`, areaOf(maskOfSame(...pictures)) < width * height, `${width * height - areaOf(maskOfSame(...pictures))} px`, 'above 0 px');
      }
      check('the near view shows for Wenna and Osric at each place', missing.length === 0, missing.length === 0 ? 'in 12 screens' : `missing for ${missing.length} of 12 screens`, 'in 12 screens');
      const isThere = sizes.length > 0;
      const list = (key) => (isThere ? [...new Set(sizes.map((size) => size[key]))].join(', ') : 'no near view');
      check('the height of the near head', isThere && sizes.every(({ head }) => head >= 184 && head <= 200), list('head'), '184 to 200 px');
      check('the height of the shoulders below it', isThere && sizes.every(({ shoulders }) => shoulders >= 64), list('shoulders'), '64 px or more');
      check('the near view outside its place', isThere && Math.max(...strays) === 0, isThere ? `${Math.max(...strays)} px` : 'no near view', '0 px outside seat − 136 to seat + 8, y 212 to 476');
      check('the near view on box, own part, gift, door sign, ring or neighbour', isThere && touches.length === 0, isThere ? (touches.slice(0, 3).join(', ') || '0 px') : 'no near view', '0 px');

      // 回答的那一步之后，与转开的那一步之后
      for (const [name, key] of [['the answer', 'ArrowUp'], ['a turn to another person', 'ArrowRight']]) {
        await open(askingAt(WENNA, 1, 8));
        const wasShown = await hasNearView(page);
        await page.keyboard.press(key);
        await stepper.step();
        const { isLeft, isSpoken, y } = await page.evaluate(() => {
          const { nearView, speech } = window.game.scene.getScene('play');
          return { isLeft: Boolean(nearView?.visible), isSpoken: speech.visible, y: speech.y };
        });
        check(`the near view is gone in the step after ${name}`, wasShown && !isLeft, wasShown ? (isLeft ? 'still there' : 'gone') : 'no near view', 'gone');
        if (key === 'ArrowUp') check('the reply returns to the usual line', wasShown && isSpoken && y === 248, wasShown ? `y ${y}` : 'no near view', 'y 248');
      }
    });

    const places = [];
    for (const lang of LOCALES) {
      await usePage({ lang }, async ({ page, open }) => {
        for (const asker of [WENNA, OSRIC]) {
          for (const place of [0, 1, 2]) {
            for (const lineKey of questionLines(asker.visit.story)) {
              await open(askingAt({ ...asker, visit: { ...asker.visit, lineKey } }, place, 8));
              await assertQuestion(page, questionOf(asker, lineKey), lang, `${lineKey} at place ${place + 1}, ${lang}`);
              const { box, y, isNear } = await page.evaluate(() => {
                const { speech, nearView } = window.game.scene.getScene('play');
                return { box: window.boxOf(speech), y: speech.y, isNear: Boolean(nearView?.visible) };
              });
              places.push({ left: box.x, right: box.x + box.width, y, isNear });
            }
          }
        }
      });
    }
    const isNearEverywhere = places.every(({ isNear }) => isNear);
    const [left, right] = [Math.min(...places.map((place) => place.left)), Math.max(...places.map((place) => place.right))];
    const lines = [...new Set(places.map(({ y }) => y))];
    check('the question above a near view, in three languages', isNearEverywhere && left >= 252 && right <= 1098 && lines.every((y) => y === 168), `x ${left.toFixed(0)} to ${right.toFixed(0)}, y ${lines.join(', ')}`, 'x 252 to 1098, y 168');
  },

  async C8({ check, usePage }) {
    const pages = listScreens();
    const pagesOf = (sceneKey) => pages.filter((screen) => screen.sceneKey === sceneKey);
    const screens = [
      ...pagesOf('title'),
      { ...nightScreen([null, ONE_WILD, null], { place: 1 }), name: 'a night' },
      { ...morningScreen(morningOf(2)), name: 'a morning' },
      ...pagesOf('over'),
    ];
    await usePage({}, async ({ page, open, stepper }) => {
      const dark = [];
      const contrasts = [];
      let lowestArea = Infinity;
      for (const { name, ...screen } of screens) {
        await open(screen);
        const { sceneKey } = screen;
        // 账本的最后一行在停留时间之后才出现，它在刀的光上面
        if (sceneKey === 'over') await stepper.step(Math.ceil(TUNING.input.resultHoldSeconds * 60) + 2);
        const ground = await readGround(page, sceneKey);
        // 柜台的亮边在每一页都有，它不算照着光的表面
        const edge = maskOfBox(ground, { ...COUNTER_EDGE, y: COUNTER_TOPS[sceneKey] });
        const lit = without(maskOfColors(ground, [...LIT_WALL, ...LIT_WOOD]), edge);
        const area = areaOf(lit);
        lowestArea = Math.min(lowestArea, area);
        if (area === 0) dark.push(name);
        const texts = await page.evaluate(
          (key) =>
            window.game.scene
              .getScene(key)
              .children.list.filter((object) => object.type === 'Text' && object.visible && object.text !== '' && !object.style.backgroundColor)
              .map((object) => ({ words: object.text, ink: object.style.color, box: window.boxOf(object) })),
          sceneKey,
        );
        for (const { words, ink, box } of texts) {
          for (const { color } of listColors(ground, both(lit, maskOfBox(ground, box)))) contrasts.push({ words: words.replaceAll('\n', ' / '), contrast: contrastOf(ink, color) });
        }
      }
      check('pixels in lit steps on the title, a night, a morning and every page of the ledger', dark.length === 0, dark.length === 0 ? `${lowestArea} px or more on ${screens.length} pages` : `none on ${dark.length} of ${screens.length} pages, first ${dark[0]}`, 'above 0 px on each');
      const lowest = contrasts.toSorted((first, second) => first.contrast - second.contrast)[0];
      check('texts on a lit step', lowest !== undefined && lowest.contrast >= 4.5, lowest === undefined ? 'no text stands on one' : `${lowest.contrast.toFixed(2)} to 1, "${lowest.words}"`, 'one text or more, 4.5 to 1 or more');

      await open(morningScreen(morningOf(2)));
      const morning = await readGround(page);
      const creamLight = maskOfColors(morning, [steps.creamWall]);
      const strayLight = areaOf(without(maskOfColors(morning, LIT_WALL), both(creamLight, maskOfBox(morning, MORNING_LIGHT))));
      check('the morning light at the door', areaOf(creamLight) > 0 && strayLight === 0, `${areaOf(creamLight)} px in cream, ${strayLight} px of other light or outside`, 'above 0 px, all in x 1144 to 1280, y 232 to 476');
      const doorCream = areaOf(within(morning, [inks.cream], DOOR_WINDOW));
      check('the window of the door is lit in the morning', doorCream >= (DOOR_WINDOW.width * DOOR_WINDOW.height) / 2, `${doorCream} px of cream`, `half of ${DOOR_WINDOW.width * DOOR_WINDOW.height} px or more`);
      await page.keyboard.press(CHECKED_KEYS[0].act);
      const left = areaOf(maskOfColors(await readGround(page), [steps.creamWall]));
      check('the morning light goes when the shop opens', areaOf(creamLight) > 0 && left === 0, areaOf(creamLight) > 0 ? `${left} px` : 'no morning light', '0 px');
    });

    // 早上的两行消息与招牌的说明：每一行的笔画从哪里到哪里，六个早上，三种语言
    const firstRows = [];
    const gaps = [];
    for (const lang of LOCALES) {
      await usePage({ lang }, async ({ page, open }) => {
        for (const nightNumber of [2, 3, 4, 5, 6, 7]) {
          await open(morningScreen(morningOf(nightNumber)));
          const lines = await page.evaluate(() =>
            window.game.scene
              .getScene('play')
              .children.list.filter((object) => object.type === 'Text' && object.visible && object.y > 240 && object.y < 350)
              .map((text) => {
                const { width: across, height: down } = text.canvas;
                const { data } = text.context.getImageData(0, 0, across, down);
                // 文字是 cream，底板是 navy，所以红色的一项大于 128 的像素属于笔画
                const rows = Array.from({ length: down }, (unused, y) => y).filter((y) => data.subarray(y * across * 4, (y + 1) * across * 4).some((value, at) => at % 4 === 0 && value > 128));
                const { y: top } = text.getBounds();
                return { first: top + rows[0], last: top + rows.at(-1) };
              })
              .toSorted((one, other) => one.first - other.first),
          );
          firstRows.push(lines.length === 3 ? lines[0].first : -Infinity);
          gaps.push(...lines.slice(1).map(({ first }, index) => first - lines[index].last - 1));
        }
      });
    }
    check('the first drawn row of the news of the morning, below the ledge, in 18 mornings', Math.min(...firstRows) >= 236, `y ${Math.min(...firstRows)} or more`, 'y 236 or more');
    check('the rows between the drawn lines of the news and the sign', Math.min(...gaps) >= 12, `${Math.min(...gaps)} px or more`, '12 px or more');

    // 提示文字最暗的时候，它在亮的木头上
    await usePage({ reducedMotion: 'no-preference' }, async ({ page, open, stepper }) => {
      const pulses = [];
      for (const screen of [pagesOf('title')[0], pagesOf('over')[0]]) {
        await open(screen);
        const readPulse = () =>
          page.evaluate((key) => {
            const tweens = window.game.scene.getScene(key).tweens.getTweens().filter(({ targets: [target] }) => target.type === 'Text');
            return tweens.map(({ targets: [text], data }) => ({ ink: text.style.color, alpha: data.find(({ key: property }) => property === 'alpha').getEndValue() }));
          }, screen.sceneKey);
        // 账本的提示在停留时间之后才出现
        for (let second = 0; second < 10 && (await readPulse()).length === 0; second += 1) await stepper.step(60);
        pulses.push(...(await readPulse()));
      }
      const lows = pulses.map(({ ink, alpha }) => contrastOf(mixInks(steps.wood2, ink, alpha), steps.wood2));
      check('the lines that pulse on the title and the ledger, at their darkest on wood step 2', lows.length === 2 && Math.min(...lows) >= 4.5, lows.map((low, index) => `${low.toFixed(2)} at ${pulses[index].alpha}`).join(', '), 'two lines, 4.5 to 1 or more');
    });
  },

  async C9({ check, usePage, playFirstNight }) {
    await usePage({}, async ({ page, open }) => {
      const fruit = await page.evaluate(
        (ways) =>
          Object.fromEntries(
            ways.map((way) => {
              const canvas = window.game.textures.get(`fruit-${way}`).getSourceImage();
              const { width, height } = canvas;
              return [way, { width, height, data: new Uint8Array(canvas.getContext('2d').getImageData(0, 0, width, height).data) }];
            }),
          ),
        WAYS,
      );
      const shapes = Object.fromEntries(Object.entries(fruit).map(([way, { data }]) => [way, new Uint8Array(data.length / 4).map((value, index) => (data[index * 4 + 3] === 255 ? 1 : 0))]));
      const pictureShare = areaOf(shapes.wild) / (width * height);
      check('the wild fruit as a share of the picture', pictureShare >= 0.014, `${(pictureShare * 100).toFixed(2)}%`, '1.4% or more');
      const sizes = WAYS.map((way) => `${fruit[way].width} × ${fruit[way].height}`);
      check('the size of both textures', sizes.every((size) => size === '224 × 128'), sizes.join(', '), '224 × 128');
      // LOOK.md 给 sealed 三种颜色：mint 的边、安静的 mint 与 navy
      for (const [way, toneCount] of [['wild', 4], ['sealed', 3]]) {
        const area = areaOf(shapes[way]);
        const tones = listColors(fruit[way], shapes[way]).filter(({ count }) => count >= 0.03 * area);
        check(`the tones that each cover 3% of the ${way} fruit`, tones.length >= toneCount, tones.map(({ color, count }) => `${color} ${percent(count / area)}`).join(', '), `${toneCount} or more`);
        // 果肉：离果子的外面 RIM_DEPTH 像素以上的部分
        // sealed 一直画到 texture 的左右边缘，那里也是果子的外面
        const inside = { x: RIM_DEPTH, y: RIM_DEPTH, width: fruit[way].width - 2 * RIM_DEPTH, height: fruit[way].height - 2 * RIM_DEPTH };
        const flesh = both(insetOf(shapes[way], fruit[way], RIM_DEPTH), maskOfBox(fruit[way], inside));
        const fleshTones = listColors(fruit[way], flesh).filter(({ count }) => count >= 0.03 * areaOf(flesh));
        const contrasts = fleshTones.map(({ color }) => contrastOf(inks.cream, color));
        check(`the cream bar of the glow on every tone of the ${way} flesh`, Math.min(...contrasts) >= 3, fleshTones.map(({ color }, index) => `${color} ${contrasts[index].toFixed(2)}`).join(', '), '3.0 to 1 or more');
      }
      const mintShare = areaOf(both(shapes.sealed, maskOfColors(fruit.sealed, [inks.mint]))) / areaOf(shapes.sealed);
      check('pure mint in the sealed fruit', mintShare >= 0.2, percent(mintShare), '20% or more');
      // 案板上完整的果子：rim 是紧靠着描边的一圈里最多的颜色，wood 是果子外面一圈的木头的颜色
      const rims = [];
      for (const way of WAYS) {
        await open(nightScreen([null, { person: 'stranger-0', part: 'hand', way }, null], { place: 1 }));
        const alone = await page.evaluate(() => window.readAlone(window.thingsOf().play.slices.filter(({ visible }) => visible)));
        const shape = shapeOf(alone);
        const edge = without(shape, insetOf(shape, alone, EDGE));
        const bright = without(both(shape, ringAround(edge, alone)), maskOfColors(alone, [inks.navy]));
        const ground = await readGround(page);
        const woods = listColors(ground, both(ringAround(shape, alone), maskOfColors(ground, [inks.wood, ...LIT_WOOD])));
        const [rim] = listColors(alone, bright);
        for (const { color } of woods) if (rim !== undefined) rims.push({ words: `${way} ${rim.color} on ${color}`, contrast: contrastOf(rim.color, color) });
      }
      const isRead = WAYS.every((way) => rims.some(({ words }) => words.startsWith(way)));
      check('the rim of each fruit on the wood around it', isRead && rims.every(({ contrast }) => contrast >= 3), isRead ? rims.map(({ words, contrast }) => `${words} ${contrast.toFixed(2)}`).join(', ') : 'no rim or no wood', '3 to 1 or more');
      const [{ overlap }] = listOverlaps(Object.fromEntries(WAYS.map((way) => [way, { ...fruit[way], mask: shapes[way] }])));
      check('wild and sealed in outline', overlap <= 0.6, overlap.toFixed(2), 'an overlap of 0.60 or less');
    });
    const { result } = await playFirstNight();
    const describe = ({ income, served, lost }) => `${income} coins earned, ${served} served, ${lost} lost`;
    check('the night of seed 1, played with keys', describe(result) === describe(SEED_NIGHT), describe(result), describe(SEED_NIGHT));
  },
};

// ---- 运行 ----

const names = process.argv.length > 2 ? process.argv.slice(2) : CHECKED_CHANGES;
for (const name of names) assert.ok(name in CHANGES, `"${name}" is no change of LOOK.md, expected some of ${Object.keys(CHANGES).join(', ')}`);

// 同时打开这么多个页面
const PAGE_COUNT = 4;

async function usePageIn(browser, name, { reducedMotion = 'reduce', lang = 'en' }, visit) {
  const context = await browser.newContext({ viewport: { width, height }, reducedMotion });
  const page = await context.newPage();
  await watch(page, `${name} ${lang}`);
  await installLightReader(page);
  // 读取像素的函数自己画出画面，所以前进的时候画面只画第一步
  const stepper = await openStepped(page, builtFileUrl('dist', { look: houseLights.id, lang, seed: 1 }), Infinity);
  await visit({ page, stepper, open: (screen) => openScreen(page, stepper, screen) });
  await context.close();
}

// 在页面里执行。比较此刻在场的每一个人（正在离开的也在内）的身体的外形，嘴与光的不同不算。
// 返回外形相同的两个人的 texture，没有这样的两个人时返回 null
function findTwins() {
  const { figures, partsOf } = window.thingsOf();
  window.outlines ??= new Map();
  const outlineOf = ({ texture, flipX }) => {
    if (!window.outlines.has(texture.key)) {
      const canvas = texture.getSourceImage();
      const { data } = canvas.getContext('2d').getImageData(0, 0, canvas.width, canvas.height);
      window.outlines.set(texture.key, `${canvas.width} ${data.filter((value, at) => at % 4 === 3).join('')}`);
    }
    return `${flipX} ${window.outlines.get(texture.key)}`;
  };
  const people = figures.map((figure) => partsOf(figure).body).map((body) => ({ keys: body.map(({ texture }) => texture.key).join(' + '), outline: body.map(outlineOf).join(' ') }));
  const twins = people.flatMap((person, index) => people.slice(0, index).filter(({ outline }) => outline === person.outline).map(({ keys }) => `${keys} and ${person.keys}`));
  return twins[0] ?? null;
}

async function playFirstNightIn(browser) {
  const night = { twins: [], readCount: 0, result: null };
  await usePageIn(browser, 'the night of seed 1', {}, async ({ page, stepper }) => {
    await startRound(page, stepper);
    const stepAndLook = async (count) => {
      await stepper.step(count);
      const twin = await page.evaluate(findTwins);
      night.readCount += 1;
      if (twin !== null) night.twins.push(twin);
    };
    await playToEnd(page, stepAndLook);
    const { income, servedWays, lostCount } = await readResult(page);
    night.result = { income, served: servedWays.length, lost: lostCount };
  });
  return night;
}

async function checkChange(browser, name, playFirstNight) {
  const results = [];
  const check = (rule, isWithin, measured, limit) => results.push({ isWithin, line: `${name} ${rule}: ${measured} (${limit})` });
  await CHANGES[name]({ check, usePage: (options, visit) => usePageIn(browser, name, options, visit), playFirstNight });
  assert.ok(results.length > 0, `${name} has checks`);
  return results;
}

const browser = await chromium.launch();
try {
  const results = new Map();
  const waiting = [...names];
  let firstNight = null;
  const playFirstNight = () => (firstNight ??= playFirstNightIn(browser));
  const work = async () => {
    while (waiting.length > 0) {
      const name = waiting.shift();
      results.set(name, await checkChange(browser, name, playFirstNight));
    }
  };
  await Promise.all(Array.from({ length: PAGE_COUNT }, work));
  const lines = names.flatMap((name) => results.get(name));
  for (const { isWithin, line } of lines) console.log(`${isWithin ? 'ok  ' : 'FAIL'} ${line}`);
  const problems = lines.filter(({ isWithin }) => !isWithin).map(({ line }) => line);
  assert.equal(problems.length, 0, `${problems.length} of ${lines.length} rules of the light do not hold:\n${problems.join('\n')}`);
  const seconds = ((performance.now() - startedAt) / 1000).toFixed(1);
  console.log(`\nlight checks passed for ${names.length === 0 ? 'no change yet' : names.join(', ')}: ${lines.length} rules in ${seconds} seconds`);
} finally {
  await browser.close();
}
