// 检查三个 look 各自的规则，LOOK.md 的 L1 到 L8（先运行 npm run build）：减少动态效果，摆出画面，从像素里量出颜色与光的形状。
// 每一条规则打印一行，写着量到的数与它的界限。通过说明：这些规则成立。它证明不了一个 look 好看，那由人的眼睛决定。
// L2 的按键与点按由 switch-browser.mjs 检查，画面上每一段文字与每一个图形的对比度由 look-browser.mjs 检查。
// 用法：node tests/looks-browser.mjs。全部问题一起打印出来，有问题的时候以错误结束。
import assert from 'node:assert/strict';
import { chromium } from 'playwright';
import { LOCALES } from '../src/locales.js';
import { GAME_LOOK_ID, LOOKS } from '../src/looks/index.js';
import { loudSlant } from '../src/looks/loud-slant.js';
import { negative } from '../src/looks/negative.js';
import { FULL_INKS, mixInks } from '../src/looks/street.js';
import { personRects } from '../src/people.js';
import { createNeighbour, createRoundState } from '../src/rules.js';
import { TUNING } from '../src/tuning.js';
import { createLedger, rulesOfNight } from '../src/week.js';
import {
  areaOf,
  both,
  boundsOf,
  boundsOfPieces,
  contrastOf,
  labOf,
  largestRectangleWithoutEdge,
  lightnessOf,
  listColors,
  maskOfBoxes,
  maskOfColors,
  meanLightness,
  shareOfCalmCells,
  without,
} from './light-measures.mjs';
import { openScreen } from './look-measures.mjs';
import { openStepped, watch } from './page.mjs';
import { assertBuildIsCurrent, builtFileUrl, CHECKED_MODE, pressLookKey } from './play.mjs';

assertBuildIsCurrent('dist');

// ---- LOOK.md 里的界限与位置，单位是 world 像素 ----

const { width, height } = TUNING.view;
const { seatX } = TUNING.layout;
const { blocks: FULL_BLOCKS } = TUNING.light;
const WALL = { x: 0, y: 232, width, height: 244 };
const WOOD = { x: 0, y: 484, width, height: 228 };
const FOOTLIGHTS = { x: 0, y: 712, width, height: 8 };
const SMALL_SIZE = { width: 427, height: 240 };
const SMALLEST_COLOR_DIFFERENCE = 30;
// 一个人的光的中心从座位向右这么远，椭圆与环的中心在 y 406
const LIGHT_CENTRE = { x: 24, y: 406 };
// 标题画面的开始提示占的 x，与墙的上边缘
const START_LINE = { from: 408, to: 871 };
const TITLE_WALL_TOP = 292;
// L3 的表，每一项是 [最小, 最大]。share 是像素的比例，lightness 是 CIELAB 的 L*
const PICTURE_LIMITS = {
  'house-lights': { dark: [0.5, 1], light: [0, 0.1], colorful: [0, 0.1], lightness: [20, 32] },
  'loud-slant': { dark: [0, 0.25], light: [0, 0.12], colorful: [0.65, 1], lightness: [30, 42] },
  negative: { dark: [0, 0.06], light: [0.7, 1], colorful: [0.3, 1], lightness: [72, 84] },
};
const PULSE_ALPHA = 0.75;

const LIT_WALL = { wild: ['coralWall1', 'coralWall2'], sealed: ['mintWall1', 'mintWall2'] };
const colorsOf = (look) => ({ ...look.inks, ...look.steps });
const percent = (share) => `${(share * 100).toFixed(1)}%`;
const isIn = (value, [smallest, largest]) => value >= smallest && value <= largest;
const describeLimit = ([smallest, largest], describe) => `${describe(smallest)} to ${describe(largest)}`;

const problems = [];
function check(rule, isWithin, measured, limit) {
  const line = `${rule}: ${measured} (limit ${limit})`;
  console.log(`${isWithin ? 'ok  ' : 'FAIL'} ${line}`);
  if (!isWithin) problems.push(line);
}

// ---- 画面 ----

// 三个不同的人，blocks 是各自还亮着几块，null 是空着的位置，刀在中间的人前面
function threePeople(blocks) {
  const ledger = createLedger(TUNING, () => 0.999);
  const rules = rulesOfNight(TUNING, ledger.week);
  const seats = [
    { person: 'stranger-0', part: 'hand', way: 'wild' },
    { person: 'stranger-1', part: 'leg', way: 'sealed' },
    { person: 'stranger-3', part: 'eye', way: 'wild' },
  ].map((identity, seat) => {
    if (blocks[seat] === null) return null;
    const neighbour = createNeighbour(identity, rules);
    return { ...neighbour, lightSecondsLeft: (neighbour.lightSeconds * blocks[seat]) / FULL_BLOCKS - 0.01 };
  });
  const servedWays = ['wild', 'wild', 'sealed', 'wild', 'wild', 'sealed', 'wild'];
  const round = { ...createRoundState(rules, 48), servedWays, seats, place: 1, nextArrivalSeconds: TUNING.roundSeconds, visitsLeft: [] };
  return {
    sceneKey: 'play',
    ledger,
    learned: ['cut', 'turn', 'sealed', 'ready'],
    data: { mode: CHECKED_MODE, inputs: ['keys'] },
    stage: { round, happenings: seats.flatMap((neighbour, seat) => (neighbour === null ? [] : [{ id: 'arrive', seat, neighbour }])) },
  };
}

// 背景的 show 的一个 state，说明见 src/look.js 的 grounds。seconds 是 0 的时候画面站着不动
const groundState = (change) => ({
  seconds: 0,
  windowInks: [],
  lights: [],
  lossColumns: [],
  poolX: null,
  poolGrowth: 0,
  isPoolWeak: false,
  beamX: null,
  isDoorLit: false,
  isMorning: false,
  doorGrowth: 0,
  isSearched: false,
  searchedFromX: 0,
  footlightPhase: 0,
  ...change,
});
const lightAt = (seat, way, blocks, change = {}) => ({ x: seatX[seat], way, litShare: blocks / FULL_BLOCKS, isFaced: true, ...change });
const threeLights = (blocks, faced = 1) => ['wild', 'sealed', 'wild'].map((way, seat) => lightAt(seat, way, blocks, { isFaced: seat === faced }));

// readWhole()           画出此刻的画面，不让游戏的时间前进，返回全部像素
// readGroundOf(state)   play scene 的背景画出 state，画面上只有背景
// readPeople()          画面上只有三个人，四周的颜色是 backdrop
// readSmall(size)       缩小的画面
// listPlaces(key)       scene 里看得见的文字与图形的位置，写成文字
const BACKDROP = '#00ff00';
const installReader = (page) =>
  page.addInitScript((backdrop) => {
    const readPixels = () => {
      const { game } = window;
      const { gl } = game.renderer;
      game.step(game.loop.time, 0);
      const { width: columns, height: rows } = game.canvas;
      const upward = new Uint8Array(columns * rows * 4);
      gl.readPixels(0, 0, columns, rows, gl.RGBA, gl.UNSIGNED_BYTE, upward);
      // WebGL 从最下面的一行开始数
      const data = new Uint8Array(upward.length);
      const rowLength = columns * 4;
      for (let row = 0; row < rows; row += 1) data.set(upward.subarray(row * rowLength, (row + 1) * rowLength), (rows - 1 - row) * rowLength);
      return { width: columns, height: rows, data };
    };
    const readOnly = (scene, isShown) => {
      const hidden = scene.children.list.filter((object) => !isShown(object));
      const { id } = scene.cameras.main;
      for (const object of hidden) object.cameraFilter |= id;
      const picture = readPixels();
      for (const object of hidden) object.cameraFilter &= ~id;
      return picture;
    };
    window.readWhole = readPixels;
    window.readGroundOf = (state) => {
      const play = window.game.scene.getScene('play');
      play.refreshGround = () => play.updateGround(state);
      const picture = readOnly(play, ({ type }) => type === 'Layer');
      delete play.refreshGround;
      return picture;
    };
    window.readPeople = () => {
      const play = window.game.scene.getScene('play');
      const { width: columns, height: rows } = window.game.canvas;
      const ground = play.add.rectangle(columns / 2, rows / 2, columns, rows, Number.parseInt(backdrop.slice(1), 16)).setDepth(-1000);
      const picture = readOnly(play, (object) => object === ground || (object.type === 'Container' && object.getData('part') !== undefined));
      ground.destroy();
      return picture;
    };
    window.readSmall = (size) => {
      window.game.step(window.game.loop.time, 0);
      const small = document.createElement('canvas');
      Object.assign(small, size);
      const drawing = small.getContext('2d');
      drawing.drawImage(window.game.canvas, 0, 0, size.width, size.height);
      return [...drawing.getImageData(0, 0, size.width, size.height).data];
    };
    window.listPlaces = (key) => {
      const { list } = window.game.scene.getScene(key).children;
      return list
        .flatMap((object) => [object, ...(object.type === 'Container' ? object.list : [])])
        .filter((object) => object.visible && (object.type === 'Image' || object.type === 'Text'))
        .map((object) => `${object.type === 'Text' ? object.text : object.texture.key} at ${object.x}, ${object.y}`);
    };
  }, BACKDROP);

const readGroundOf = (page, change) => page.evaluate((state) => window.readGroundOf(state), groundState(change));

// 颜色的名称在 names 里、位置在 box 里的像素
const maskOf = (look, picture, names, box) => both(maskOfColors(picture, names.map((name) => colorsOf(look)[name])), maskOfBoxes(picture, [box]));

// 第 y 行上从 fromX 到 toX，颜色是 color 的每一段，每一项是 { left, right }，right 不属于这一段
function runsInRow({ data, width: columns }, color, y, fromX = 0, toX = columns) {
  const channels = [1, 3, 5].map((at) => Number.parseInt(color.slice(at, at + 2), 16));
  const runs = [];
  for (let x = fromX; x < toX; x += 1) {
    const at = (y * columns + x) * 4;
    if (channels.some((value, channel) => data[at + channel] !== value)) continue;
    if (runs.at(-1)?.right === x) runs.at(-1).right += 1;
    else runs.push({ left: x, right: x + 1 });
  }
  return runs;
}
const spanInRow = (picture, colors, y, fromX, toX) => {
  const runs = colors.flatMap((color) => runsInRow(picture, color, y, fromX, toX));
  return { left: Math.min(...runs.map(({ left }) => left)), right: Math.max(...runs.map(({ right }) => right)) };
};

// 刀下面的光的中间一行上，color 的每一段的宽度。两种颜色之间的过渡色偶尔正好是第三种颜色，这样的一段只有一个像素，它不计
const POOL_ROW_Y = 560;
const widthsInPool = (picture, color) => runsInRow(picture, color, POOL_ROW_Y).map(({ left, right }) => right - left).filter((size) => size > 1);

// 整个画面的几个比例与平均的 lightness，见 PICTURE_LIMITS
function measurePicture(picture) {
  const colors = listColors(picture, new Uint8Array(picture.width * picture.height).fill(1)).map(({ color, count }) => {
    const [lightness, a, b] = labOf(...[1, 3, 5].map((at) => Number.parseInt(color.slice(at, at + 2), 16)));
    return { lightness, chroma: Math.hypot(a, b), count };
  });
  const total = picture.width * picture.height;
  const shareOf = (isCounted) => colors.filter(isCounted).reduce((sum, { count }) => sum + count, 0) / total;
  return {
    dark: shareOf(({ lightness }) => lightness < 20),
    light: shareOf(({ lightness }) => lightness > 72),
    colorful: shareOf(({ chroma }) => chroma >= 40),
    lightness: colors.reduce((sum, { lightness, count }) => sum + lightness * count, 0) / total,
  };
}

function meanColorDifference(first, second) {
  let sum = 0;
  for (let at = 0; at < first.length; at += 4) {
    const [one, other] = [first, second].map((data) => labOf(...data.slice(at, at + 3)));
    sum += Math.hypot(...one.map((value, channel) => value - other[channel]));
  }
  return sum / (first.length / 4);
}

// ---- 规则 ----

// 每个 look 的 { title, people }：缩小的标题画面与三个人的画面，places 是每个画面里文字与图形的位置
async function readLook(usePage, look) {
  const reading = { id: look.id, places: {} };
  await usePage(look, async ({ page, open }) => {
    reading.title = await page.evaluate((size) => window.readSmall(size), SMALL_SIZE);
    reading.places.title = await page.evaluate(() => window.listPlaces('title'));
    await open(threePeople([8, 5, 2]));
    reading.people = await page.evaluate((size) => window.readSmall(size), SMALL_SIZE);
    reading.places.play = await page.evaluate(() => window.listPlaces('play'));
    const measured = measurePicture(await page.evaluate(() => window.readWhole()));
    const limits = PICTURE_LIMITS[look.id];
    const names = { dark: 'darker than lightness 20', light: 'lighter than lightness 72', colorful: 'of chroma 40 or more' };
    for (const [part, name] of Object.entries(names)) check(`L3 ${look.id}, three people at 8, 5 and 2 blocks, the share ${name}`, isIn(measured[part], limits[part]), percent(measured[part]), describeLimit(limits[part], percent));
    check(`L3 ${look.id}, the mean lightness`, isIn(measured.lightness, limits.lightness), measured.lightness.toFixed(1), describeLimit(limits.lightness, String));
  });
  return reading;
}

// 街道上没有大片空着的地方，也留下安静的地方（LOOK.md 的 C5）。House lights 的同一条规则在 light-browser.mjs 里
async function checkCalm(usePage, look, smallestCalmShare) {
  await usePage(look, async ({ page, open }) => {
    const readings = [];
    for (const [name, blocks] of [['nobody', [null, null, null]], ['one person', [null, 8, null]], ['three people', [8, 5, 2]]]) {
      await open(threePeople(blocks));
      const picture = await page.evaluate(() => window.readWhole());
      readings.push({ name, flat: largestRectangleWithoutEdge(picture, 64, 480).share, calm: shareOfCalmCells(picture) });
    }
    const describe = (part) => readings.map((reading) => `${reading.name} ${percent(reading[part])}`).join(', ');
    check(`C5 ${look.id}, the largest rectangle without an edge between y 64 and the counter`, readings.every(({ flat }) => flat <= 0.1), describe('flat'), '10% of the picture or less');
    check(`C5 ${look.id}, the cells without edges`, readings.every(({ calm }) => calm >= smallestCalmShare), describe('calm'), `${percent(smallestCalmShare)} or more`);
  });
}

function checkApart(readings) {
  const [first] = readings;
  // 写着 look 的名称的文字与静音控件在每个 look 里不同，其余的文字与图形站在同样的位置
  for (const sceneKey of ['title', 'play']) {
    const placesOf = (reading) => reading.places[sceneKey].filter((place) => !/Look|^C: /.test(place)).sort();
    for (const other of readings.slice(1)) {
      const isSame = JSON.stringify(placesOf(other)) === JSON.stringify(placesOf(first));
      check(`L1 ${other.id}, the places of the texts and figures on ${sceneKey}`, isSame, isSame ? `the same ${placesOf(first).length} places` : 'other places', `as in ${first.id}`);
    }
  }
  for (const { id, inks } of LOOKS) {
    const [wild, sealed] = [inks.coral, inks.mint].map((color) => labOf(...[1, 3, 5].map((at) => Number.parseInt(color.slice(at, at + 2), 16))));
    check(`L1 ${id}, wild is warmer than sealed on the axis from green to red`, wild[1] - sealed[1] >= 40, `${wild[1].toFixed(0)} and ${sealed[1].toFixed(0)}`, '40 or more between them');
  }
  for (const picture of ['title', 'people']) {
    readings.forEach((one, index) => {
      for (const other of readings.slice(index + 1)) {
        const mean = meanColorDifference(one[picture], other[picture]);
        check(`L3 ${one.id} and ${other.id}, the mean color difference with ${picture}`, mean >= SMALLEST_COLOR_DIFFERENCE, mean.toFixed(1), `${SMALLEST_COLOR_DIFFERENCE} or more`);
      }
    });
  }
}

async function checkLoudSlant(usePage) {
  const look = loudSlant;
  const colors = colorsOf(look);
  const lit = Object.values(LIT_WALL).flat();
  await usePage(look, async ({ page, open }) => {
    await open(threePeople([8, 5, 2]));
    for (const [way, side] of [['wild', 1], ['sealed', -1]]) {
      const areas = {};
      const middles = {};
      for (const blocks of [4, 8]) {
        const ground = await readGroundOf(page, { lights: [lightAt(1, way, blocks)] });
        areas[blocks] = areaOf(maskOf(look, ground, lit, WALL));
        middles[blocks] = [240, 470].map((y) => {
          const { left, right } = spanInRow(ground, LIT_WALL[way].map((name) => colors[name]), y);
          return (left + right) / 2;
        });
      }
      const [top, bottom] = middles[8];
      check(`L4 a ${way} beam, from its middle at y 470 to its middle at y 240`, (top - bottom) * side >= 40, `${(top - bottom).toFixed(1)} px to the right`, `${40 * side} or further to that side`);
      const share = areas[4] / areas[8];
      check(`L4 a ${way} beam at 4 blocks, as a share of its area at 8`, isIn(share, [0.5, 0.65]), percent(share), '50% to 65%');
    }
    for (const [blocks, limit] of [[8, [0.35, 1]], [2, [0, 0.15]]]) {
      const shares = [];
      const gaps = [];
      for (const faced of [0, 1, 2]) {
        const ground = await readGroundOf(page, { lights: threeLights(blocks, faced) });
        shares.push(areaOf(maskOf(look, ground, lit, WALL)) / (WALL.width * WALL.height));
        for (let y = WALL.y; y < WALL.y + WALL.height; y += 1) {
          const litNow = ['wild', 'sealed', 'wild'].map((way, seat) => spanInRow(ground, LIT_WALL[way].map((name) => colors[name]), y, seat === 0 ? 0 : seatX[seat] - 200, Math.min(width, seatX[seat] + 200)));
          gaps.push(litNow[1].left - litNow[0].right, litNow[2].left - litNow[1].right);
        }
      }
      const extreme = limit[0] > 0 ? Math.min(...shares) : Math.max(...shares);
      check(`L4 three beams of ${blocks} blocks, their share of the wall at each faced place`, isIn(extreme, limit), shares.map(percent).join(', '), describeLimit(limit, percent));
      if (blocks === 8) check('L4 the dark column between two beams, the narrowest row of 1464', Math.min(...gaps) >= 8, `${Math.min(...gaps)} px`, '8 or more');
    }
    const ground = await readGroundOf(page, { poolX: seatX[1] });
    const stripes = areaOf(maskOf(look, ground, ['wallStripe'], WALL)) / (WALL.width * WALL.height);
    check('L4 the slanted stripes on the wall without light', isIn(stripes, [0.2, 0.3]), percent(stripes), '20% to 30% of the wall');
    const slats = areaOf(maskOf(look, await readGroundOf(page, {}), ['wood1'], WOOD)) / (WOOD.width * WOOD.height);
    check('L4 the slats on the counter without a pool', isIn(slats, [0.2, 0.3]), percent(slats), '20% to 30% of the wood');
    const lines = widthsInPool(ground, colors.coralWall1);
    check('L4 the line around the pool, from left to right', lines.length === 2 && lines.every((size) => isIn(size, [3, 5])), `${lines.join(', ')} px`, 'two lines, 3 to 5 each');
  });
}

// 三个人的脸，右半边对着机器部分。颜色与眼睛、描边相同的像素不算皮肤
function faceDifferences(look, picture) {
  const people = ['stranger-0', 'stranger-1', 'stranger-3'];
  return people.map((person, seat) => {
    const boxes = personRects(person, 'waiting')
      .filter(({ piece }) => piece === 'face')
      .map(({ x, y, ...size }) => ({ x: seatX[seat] + x, y: 476 + y, width: size.width, height: size.height }));
    const cells = maskOfBoxes(picture, boxes);
    const { x, width: faceWidth } = boundsOf(cells, picture);
    const skin = without(cells, maskOfColors(picture, [look.inks.navy, look.inks.cream, BACKDROP]));
    const [left, right] = [0, 1].map((half) => meanLightness(picture, both(skin, maskOfBoxes(picture, [{ x: x + (half * faceWidth) / 2, y: 0, width: faceWidth / 2, height }]))));
    return right - left;
  });
}

async function checkNegative(usePage) {
  const look = negative;
  const colors = colorsOf(look);
  await usePage(look, async ({ page, open }) => {
    await open(threePeople([8, 8, 8]));
    const differences = faceDifferences(look, await page.evaluate(() => window.readPeople()));
    check('L5 the lit half of a face against the other half, three people', Math.max(...differences) <= -8, differences.map((value) => value.toFixed(1)).join(', '), '-8 or below, darker');
    for (const way of ['wild', 'sealed']) {
      const counts = [];
      for (const blocks of [8, 5, 2, 1]) {
        const ground = await readGroundOf(page, { lights: [lightAt(1, way, blocks)] });
        const centre = seatX[1] + LIGHT_CENTRE.x;
        counts.push(runsInRow(ground, colors[LIT_WALL[way][1]], LIGHT_CENTRE.y, centre - 200, centre).length);
      }
      check(`L5 the rings of a ${way} light to the left of its centre at 8, 5, 2 and 1 blocks`, counts.join() === '8,5,2,1', counts.join(', '), '8, 5, 2, 1');
    }
    const steps = Object.values(LIT_WALL).flat();
    const [lightest] = steps.map((name) => ({ name, lightness: lightnessOf(colors[name]) })).toSorted((one, other) => other.lightness - one.lightness);
    const wallLightness = lightnessOf(colors.wall);
    check('L5 the lightest lit step is darker than the wall', lightest.lightness < wallLightness, `${lightest.name} ${lightest.lightness.toFixed(1)}`, `below ${wallLightness.toFixed(1)}`);
    const sweep = await readGroundOf(page, { beamX: 560 });
    const dark = runsInRow(sweep, colors.cream, 400).reduce((sum, { left, right }) => sum + right - left, 0);
    check('L5 the sweep in the row at y 400', dark >= 120, `${dark} px of the dark ink`, '120 or more');
    const outline = areaOf(maskOf(look, sweep, ['slate'], { x: 0, y: 76, width, height: 148 }));
    check('L5 the drawn lines of the houses', outline >= 5000, `${outline} px`, '5000 or more');
    const lines = widthsInPool(await readGroundOf(page, { poolX: seatX[1] }), colors.coralWall2);
    check('L5 the lines around the two ovals of the pool, from left to right', lines.length === 4 && lines.every((size) => isIn(size, [3, 5])), `${lines.join(', ')} px`, 'four lines, 3 to 5 each');
  });
}

// 两个新 look 都画出 play 的 state 里的每一项（LOOK.md 的 “What B hands to A and C”）
async function checkInputs(usePage, look, { lossInk, isRing }) {
  const colors = colorsOf(look);
  await usePage(look, async ({ page, open }) => {
    await open(threePeople([8, 5, 2]));
    const read = (change) => readGroundOf(page, change);
    const [outer, inner] = LIT_WALL.wild;
    const areaIn = (picture, names, box = WALL) => areaOf(maskOf(look, picture, names, box));
    const rest = await read({ lights: [lightAt(1, 'wild', 4)] });

    if (isRing) {
      // 走到外面去的环比其余的宽，它每 125 ms 向外走一个环
      const places = [];
      for (const step of [0, 1, 2, 3, 4]) {
        const centre = seatX[1] + LIGHT_CENTRE.x;
        const rings = runsInRow(await read({ seconds: 5 + 0.125 * step + 0.01, lights: [lightAt(1, 'wild', 4)] }), colors[inner], LIGHT_CENTRE.y, centre - 200, centre).toReversed();
        const widths = rings.map(({ left, right }) => right - left);
        places.push(widths.indexOf(Math.max(...widths)) + 1);
      }
      check(`L5 the wide ring of a light of 4 blocks, every 125 ms`, places.join() === '1,2,3,4,1', `ring ${places.join(', ')}`, 'one ring outward each time');
    } else {
      const grown = await read({ lights: [lightAt(1, 'wild', 4, { innerGrowth: 8 })] });
      const widthOf = (picture) => runsInRow(picture, colors[inner], 300).reduce((sum, { left, right }) => sum + right - left, 0);
      check(`L4 the inner half of a beam at innerGrowth 8`, isIn(widthOf(grown) - widthOf(rest), [15, 17]), `${widthOf(grown) - widthOf(rest)} px wider`, '15 to 17');
    }
    const returned = areaIn(await read({ lights: [lightAt(1, 'wild', 4, { innerGrowth: 16 })] }), [inner]) - areaIn(rest, [inner]);
    check(`F8 ${look.id}, the inner step of a light that returns`, returned >= 2000, `${returned} px more`, '2000 or more');
    const fullInk = areaIn(await read({ lights: [lightAt(1, 'wild', 8, { isFullInk: true })] }), [FULL_INKS.wild]);
    check(`F3 ${look.id}, the full ink of a sale`, fullInk >= 15000, `${fullInk} px`, '15000 or more');
    const opened = [];
    for (const outerShare of [0.25, 0.5, 0.75, 1]) opened.push(areaIn(await read({ lights: [lightAt(1, 'wild', 8, { outerShare })] }), [outer, inner]));
    check(`F11 ${look.id}, the light opens in four steps`, opened.every((area, index) => area > (opened[index - 1] ?? 0)), opened.join(', '), 'each larger than the last');
    const lossBounds = boundsOf(maskOf(look, await read({ lossColumns: [seatX[1]] }), [lossInk], { ...WALL, x: seatX[1] - 200, width: 300 }), { width });
    check(`F4 ${look.id}, the column behind a lost guest`, lossBounds?.width === 200 && lossBounds.height === WALL.height, `${lossBounds?.width} x ${lossBounds?.height} of ${lossInk}`, `200 x ${WALL.height}`);
    const lossContrast = contrastOf(colors[lossInk], colors.wall);
    check(`F4 ${look.id}, the column against the wall`, lossContrast >= 1.7, `${lossContrast.toFixed(2)} to 1`, '1.7 or more');
    const innerWidth = async (change) => widthsInPool(await read({ poolX: seatX[1], ...change }), colors.wood2).reduce((sum, size) => sum + size, 0);
    const poolChange = (await innerWidth({ poolGrowth: 8 })) - (await innerWidth({}));
    check(`M2 ${look.id}, the pool at poolGrowth 8`, isIn(poolChange, [10, 18]), `${poolChange} px wider`, '10 to 18');
    const weak = await innerWidth({ isPoolWeak: true });
    check(`F2 ${look.id}, the inner step of a weak pool`, weak === 0, `${weak} px`, '0');
    const windowInks = Array.from({ length: 8 }, () => 'quietCoral');
    const roofs = { x: 0, y: 76, width, height: 148 };
    const [open8, closed8] = [await read({ windowInks }), await read({ windowInks, isSearched: true })].map((picture) => areaIn(picture, ['quietCoral'], roofs));
    check(`F5 ${look.id}, the lit part of the searched windows`, isIn(closed8 / open8, [0.4, 0.6]), percent(closed8 / open8), '40% to 60% of the open windows');
    const lamps = [];
    for (const footlightPhase of ['none', 0, 'all']) lamps.push(boundsOfPieces(maskOf(look, await read({ footlightPhase }), ['cream'], FOOTLIGHTS), { width }).length);
    check(`F9 ${look.id}, the footlights that burn at none, one phase and all`, lamps.join() === '0,10,40', lamps.join(', '), '0, 10, 40');
    const morning = boundsOf(maskOf(look, await read({ isMorning: true, isDoorLit: true }), ['creamWall'], WALL), { width });
    check(`C8 ${look.id}, the light at the door of the morning`, morning !== null && morning.x >= 1136 && morning.x <= 1160, `from x ${morning?.x}`, 'from x 1136 to 1160');
  });
}

// 文字的 ink 在它的每一种底色上，闪烁的一行也算上最暗的一刻
function checkFloors() {
  for (const look of LOOKS) {
    const colors = colorsOf(look);
    const grounds = ['navy', 'wood', 'wood1', 'wood2', 'wall', 'wallStripe', 'house', 'houseFar', 'grey'];
    const readings = grounds.flatMap((name) => [
      { name, contrast: contrastOf(colors.cream, colors[name]) },
      { name: `${name}, pulsing`, contrast: contrastOf(mixInks(colors[name], colors.cream, PULSE_ALPHA), colors[name]) },
    ]);
    const lowestOf = (list) => list.toSorted((one, other) => one.contrast - other.contrast)[0];
    // 闪烁的一行只站在墙、木头与夜空上
    const text = lowestOf(readings.filter(({ name }) => !/^(house|houseFar|grey), pulsing/.test(name)));
    check(`L6 ${look.id}, text on its weakest ground`, text.contrast >= 4.5, `${text.contrast.toFixed(2)} to 1 on ${text.name}`, '4.5 or more');
    const persons = Object.keys(colors).filter((name) => /^person/.test(name) && name !== 'personDeep');
    const person = lowestOf([...persons, 'slate'].map((name) => ({ name, contrast: contrastOf(colors.navy, colors[name]) })));
    check(`L6 ${look.id}, a figure against its edge`, person.contrast >= 3, `${person.contrast.toFixed(2)} to 1 for ${person.name}`, '3 or more');
    const glow = lowestOf(['wildFlesh1', 'wildFlesh2', 'quietMint'].map((name) => ({ name, contrast: contrastOf(colors.cream, colors[name]) })));
    check(`L6 ${look.id}, the glow on the flesh`, glow.contrast >= 3, `${glow.contrast.toFixed(2)} to 1 on ${glow.name}`, '3 or more');
    const goods = lowestOf(['coral', 'mint'].flatMap((name) => ['wood', 'wood1', 'wood2'].map((ground) => ({ name: `${name} on ${ground}`, contrast: contrastOf(colors[name], colors[ground]) }))));
    check(`L6 ${look.id}, a fruit on the wood`, goods.contrast >= 3, `${goods.contrast.toFixed(2)} to 1 for ${goods.name}`, '3 or more');
  }
}

// 标题画面上两块光让开开始的提示，也留在墙里
async function checkTitle(usePage, look, lang) {
  await usePage(look, async ({ page }) => {
    const picture = await page.evaluate(() => window.readWhole());
    const lit = Object.values(LIT_WALL).flat();
    const between = areaOf(maskOf(look, picture, lit, { x: START_LINE.from, y: TITLE_WALL_TOP, width: START_LINE.to - START_LINE.from, height: 536 - TITLE_WALL_TOP }));
    const above = areaOf(maskOf(look, picture, lit, { x: 0, y: 150, width, height: TITLE_WALL_TOP - 150 }));
    const inWall = areaOf(maskOf(look, picture, lit, { x: 0, y: TITLE_WALL_TOP, width, height: 536 - TITLE_WALL_TOP }));
    check(`L7 ${look.id}, ${lang}, the light on the title`, inWall > 0 && between === 0 && above === 0, `${inWall} px on the wall, ${between} at the start line, ${above} above the wall`, 'more than 0, then 0 and 0');
    // 按下 C 的同一帧里，画面以外的底色变成下一个 look 的 navy
    await pressLookKey(page);
    const ground = await page.evaluate(() => {
      window.stepGame();
      return getComputedStyle(document.documentElement).getPropertyValue('--ground');
    });
    const next = LOOKS[(LOOKS.indexOf(look) + 1) % LOOKS.length];
    check(`L8 ${next.id}, the page around the picture in the first frame after the key`, ground === next.inks.navy, ground, next.inks.navy);
  }, lang);
}

const browser = await chromium.launch();
// 打开一个页面，执行 visit({ page, open })，open(screen) 打开一个画面
async function usePage(look, visit, lang = 'en') {
  const context = await browser.newContext({ viewport: { width, height }, reducedMotion: 'reduce' });
  const page = await context.newPage();
  await watch(page, look.id);
  await installReader(page);
  const stepper = await openStepped(page, builtFileUrl('dist', { look: look.id, lang, seed: 1 }), 1);
  await stepper.step(2);
  await visit({ page, open: async (screen) => {
    await openScreen(page, stepper, screen);
    await stepper.step();
  } });
  await context.close();
}

try {
  assert.equal(LOOKS[0].id, GAME_LOOK_ID, 'the game starts with the first look');
  const readings = [];
  for (const look of LOOKS) readings.push(await readLook(usePage, look));
  checkApart(readings);
  await checkLoudSlant(usePage);
  await checkNegative(usePage);
  await checkCalm(usePage, loudSlant, 0.2);
  await checkCalm(usePage, negative, 0.3);
  await checkInputs(usePage, loudSlant, { lossInk: 'navy', isRing: false });
  await checkInputs(usePage, negative, { lossInk: 'slate', isRing: true });
  checkFloors();
  for (const look of LOOKS) for (const lang of look === LOOKS[0] ? LOCALES.slice(0, 1) : LOCALES) await checkTitle(usePage, look, lang);
  assert.deepEqual(problems, [], `${problems.length} rules of the looks do not hold`);
  console.log('\nthe rules of the three looks hold');
} finally {
  await browser.close();
}
