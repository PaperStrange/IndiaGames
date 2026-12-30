// 检查 LOOK.md 里九项改变（C1 到 C9）的规则（先运行 npm run build）：摆出一个个画面，从像素里量出光、颜色、边与外形。
// 每一条规则打印一行，写着量到的数与它的界限。通过说明：这些规则成立。它证明不了画面吸引人，那由人的眼睛决定。
// 用法：node tests/light-browser.mjs [C1 C2 ...]，没有写名称时检查 light-checked.mjs 里列出的改变。
// 全部问题一起打印出来，有问题的时候以错误结束。
//
// 背景（街道、墙、柜台与照在上面的光）由 Rectangle 与 Graphics 组成；人、物件与文字是 Image、Container 与 Text，见 readGround。
// C7 的近处的人是 play scene 的 nearView：正在问的人在刀前面的时候是一个对象，其余的时候是 null。
import assert from 'node:assert/strict';
import { chromium } from 'playwright';
import { houseLights } from '../src/looks/house-lights.js';
import { createNeighbour, createRoundState, SHELF } from '../src/rules.js';
import { visitsOfNight } from '../src/stories.js';
import { TUNING } from '../src/tuning.js';
import { closeNight, createLedger, nextNight, rentOf, rulesOfNight } from '../src/week.js';
import { CHECKED_CHANGES } from './light-checked.mjs';
import {
  areaOf,
  both,
  boundsOf,
  firstMark,
  lightnessOf,
  listColors,
  maskOfBoxes,
  maskOfColors,
  maskOfSame,
  widestDarkColumn,
  without,
} from './light-measures.mjs';
import { openScreen } from './look-measures.mjs';
import { openStepped, watch } from './page.mjs';
import { assertBuildIsCurrent, builtFileUrl, CHECKED_MODE } from './play.mjs';

assertBuildIsCurrent('dist');
const startedAt = performance.now();

// ---- 颜色 ----

const { inks } = houseLights;

// under 与 over 混在一起，share 是 over 占的比例
function mix(under, over, share) {
  const channels = [1, 3, 5].map((at) => {
    const [from, to] = [under, over].map((color) => Number.parseInt(color.slice(at, at + 2), 16));
    return Math.round(from + (to - from) * share).toString(16).padStart(2, '0');
  });
  return `#${channels.join('')}`;
}

// 光的每一级，来自 LOOK.md 与它引用的表格
const wall = mix(inks.navy, inks.slate, 0.15);
const steps = {
  wall,
  house: mix(inks.navy, inks.slate, 0.3),
  coralWall1: mix(wall, inks.coral, 0.2),
  coralWall2: mix(wall, inks.coral, 0.34),
  mintWall1: mix(wall, inks.mint, 0.2),
  mintWall2: mix(wall, inks.mint, 0.36),
  creamWall: mix(wall, inks.cream, 0.15),
  wood1: mix(inks.wood, inks.cream, 0.1),
  wood2: mix(inks.wood, inks.cream, 0.2),
  coralBody1: mix(inks.slate, inks.coral, 0.45),
  coralBody2: mix(inks.slate, inks.coral, 0.65),
  coralBody3: mix(inks.slate, inks.coral, 0.9),
  mintBody1: mix(inks.slate, inks.mint, 0.35),
  mintBody2: mix(inks.slate, inks.mint, 0.5),
  mintBody3: mix(inks.slate, inks.mint, 0.7),
  quietCoral: mix(inks.navy, inks.coral, 0.6),
  quietMint: mix(inks.navy, inks.mint, 0.5),
  meterRest: mix(inks.navy, inks.cream, 0.5),
};
const LIT_WALL = [steps.coralWall1, steps.coralWall2, steps.mintWall1, steps.mintWall2, steps.creamWall];
const LIT_WOOD = [steps.wood1, steps.wood2];
const LIT_BODY = [steps.coralBody1, steps.coralBody2, steps.coralBody3, steps.mintBody1, steps.mintBody2, steps.mintBody3];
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
const PATCH = { centreX: 10, reachX: 186, right: 1200 };
// 刀下面的光：两级各自向左右与向下到哪里
const POOL = { y: 548, outer: { x: 256, y: 128 }, inner: { x: 176, y: 88 } };
// 光柱从 y 270 开始，上边缘向左右各 30，每向下 354 像素宽出 90
const BEAM = { top: 270, halfTop: 30, widening: 90 / 354 };
// 光柱的中心离开一个人的位置向左这么远之后，这个人的光回来
const SWEPT_DISTANCE = 60;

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
      const shelfBoard = scene.shelfObjects?.slice(0, 1) ?? [];
      const figures = [...scene.children.list.filter(({ type }) => !['Rectangle', 'Graphics'].includes(type)), ...shelfBoard];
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

// 一个人照在墙上的光，place 是刀的位置。两个人的光之间总有一列是暗的，那一列离刀前面的人更远
function patchOf(ground, seat, place) {
  const reach = seat === place ? PATCH.reachX + BLOCK / 2 : seatX[1] - seatX[0] - PATCH.reachX - BLOCK / 2;
  return within(ground, LIT_WALL, { ...WALL, x: seatX[seat] + PATCH.centreX - reach, width: 2 * reach });
}

// 墙有多少照着光。behind 把人后面的墙也算在内，LOOK.md 的界限与它比较；
// visible 只算没有被盖住的墙，那里 whole 与 ground 相同，它随人的大小改变
function litSharesOfWall(whole, ground) {
  const lit = within(ground, LIT_WALL, WALL);
  const dark = within(ground, [steps.wall, inks.navy], WALL);
  const shareIn = (mask) => areaOf(both(lit, mask)) / (areaOf(both(lit, mask)) + areaOf(both(dark, mask)));
  return { behind: shareIn(maskOfBox(ground, WALL)), visible: shareIn(maskOfSame(whole, ground)) };
}

// 每个函数检查一项改变。tools 是 { check, usePage }：
//   check(rule, isWithin, measured, limit)   记下一条规则的结果
//   usePage(options, visit)                  打开一个页面，执行 visit({ page, stepper, open })，open(screen) 打开一个画面
const CHANGES = {
  async C1({ check, usePage }) {
    await usePage({}, async ({ page, open }) => {
      for (const way of ['wild', 'sealed']) {
        const areas = {};
        for (const blocks of [4, 8]) {
          await open(nightScreen([null, { ...ONE_WILD, way, blocks }, null], { place: 1 }));
          areas[blocks] = patchOf(await readGround(page), 1, 1);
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
      await open(nightScreen(threePeople(0), { place: 1 }));
      const { behind } = litSharesOfWall(await readWhole(page), await readGround(page));
      check('three people with no block: the lit share of the wall', behind === 0, percent(behind), '0%');
      const isAnyLit = lowestShare > 0;
      check('the dark column between two patches, the narrowest of six', isAnyLit && Math.min(...gaps) >= BLOCK, isAnyLit ? `${Math.min(...gaps)} px` : 'no light', '8 px or more');
      check('the right end of the light on the wall', isAnyLit && right <= PATCH.right, isAnyLit ? `x ${right}` : 'no light', 'x 1200 or less');

      const named = [...Object.values(inks), ...Object.values(steps)];
      const unnamed = [...colors.keys()].filter((color) => !named.includes(color));
      check('colours on the wall that are neither an ink nor a named step', unnamed.length === 0, unnamed.slice(0, 5).join(', ') || 'none', 'none');
      const lit = [...colors.keys()].filter((color) => LIT_WALL.includes(color));
      const lowest = Math.min(...lit.map(lightnessOf));
      check('the darkest lit step on the wall is lighter than the dark wall', lit.length > 0 && lowest > lightnessOf(steps.wall), lit.length > 0 ? lowest.toFixed(1) : 'no light', `above ${lightnessOf(steps.wall).toFixed(1)}`);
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

      const ratios = [];
      for (const blocks of [8, 4]) {
        for (const place of [0, 1, 2]) {
          await open(nightScreen(threePeople(blocks, ['sealed', 'sealed', 'sealed']), { place }));
          const ground = await readGround(page);
          const areas = [0, 1, 2].map((seat) => areaOf(patchOf(ground, seat, place)));
          for (const seat of [0, 1, 2]) if (seat !== place) ratios.push(areas[place] / areas[seat]);
        }
      }
      const lowest = Math.min(...ratios);
      check('the area of the faced patch against another with the same blocks, the lowest of twelve', lowest >= 1.5, lowest.toFixed(2), '1.5 or more');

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
        const front = play.children.list.filter((object) => object.visible && object !== play.beam && object.getData?.('part') === undefined && !['Rectangle', 'Graphics'].includes(object.type));
        return [window.readAlone(body), window.readAlone([...figures, ...front, part])];
      });
      const outside = maskOfBox(swept, COUNTER_EDGE);
      const litLeft = areaOf(without(maskOfColors(swept, [...LIT_WALL, ...LIT_WOOD, ...LIT_BODY]), outside));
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
      const woodInBeam = areaOf(within(swept, [mix(inks.wood, inks.cream, 0.35)], WOOD));
      check('the beam keeps its present form over the wood', woodInBeam > 0, `${woodInBeam} px of wood under a third of cream`, 'above 0 px');
      await stepper.step(66);
      const after = areaOf(maskOfColors(await readGround(page), LIT_WALL));
      check('the light on the wall once the beam is gone, with reduced motion', before > 0 && after === before, `${after} px`, `${before} px`);
    });

    // 平常的样子：每个人的光在光柱离开他之后回来
    await usePage({ reducedMotion: 'no-preference' }, async ({ page, open, stepper }) => {
      await open(nightScreen(threePeople(8, ['sealed', 'sealed', 'sealed']), { place: 1 }));
      await stepper.step(30);
      const readAreas = async () => {
        const ground = await readGround(page);
        return [0, 1, 2].map((seat) => areaOf(patchOf(ground, seat, 1)));
      };
      const areasBefore = await readAreas();
      await page.evaluate(() => window.game.scene.getScene('play').show({ id: 'checkPasses', place: 1, taken: 0 }));
      const readBeam = () => page.evaluate(() => (({ visible, x }) => ({ visible, x }))(window.game.scene.getScene('play').beam));
      const problems = [];
      const returnedAt = [null, null, null];
      let readCount = 0;
      for (let stepCount = 0; stepCount < 70; stepCount += 1) {
        await stepper.step();
        const { visible, x } = await readBeam();
        if (!visible) break;
        if (stepCount % 3 !== 0) continue;
        readCount += 1;
        (await readAreas()).forEach((area, seat) => {
          const edge = seatX[seat] - SWEPT_DISTANCE;
          // 光柱在一步里走过的距离以内，光可以亮着，也可以熄灭
          if (Math.abs(x - edge) <= 45) return;
          const isPassed = x < edge;
          if (isPassed && returnedAt[seat] === null) returnedAt[seat] = x;
          if (area !== (isPassed ? areasBefore[seat] : 0)) problems.push(`place ${seat + 1} has ${area} px with the beam at x ${Math.round(x)}`);
        });
      }
      const isLit = Math.min(...areasBefore) > 0;
      check('each light is dark ahead of the beam and back in full behind it', isLit && readCount >= 10 && problems.length === 0, isLit ? (problems[0] ?? `${readCount} moments, back at x ${returnedAt.map((x) => (x === null ? 'none' : Math.round(x))).join(', ')}`) : 'no light before the sweep', 'back once the beam is at seat − 60');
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
      check('the bright edge outside the pool in wood step 2', woodShare === 1, percent(woodShare), '100%');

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
};

// ---- 运行 ----

const names = process.argv.length > 2 ? process.argv.slice(2) : CHECKED_CHANGES;
for (const name of names) assert.ok(name in CHANGES, `"${name}" is no change of LOOK.md, expected some of ${Object.keys(CHANGES).join(', ')}`);

// 同时打开这么多个页面
const PAGE_COUNT = 4;

async function checkChange(browser, name) {
  const results = [];
  const check = (rule, isWithin, measured, limit) => results.push({ isWithin, line: `${name} ${rule}: ${measured} (${limit})` });
  const usePage = async ({ reducedMotion = 'reduce', lang = 'en' }, visit) => {
    const context = await browser.newContext({ viewport: { width, height }, reducedMotion });
    const page = await context.newPage();
    await watch(page, `${name} ${lang}`);
    await installLightReader(page);
    // 读取像素的函数自己画出画面，所以前进的时候画面只画第一步
    const stepper = await openStepped(page, builtFileUrl('dist', { lang, seed: 1 }), Infinity);
    await visit({ page, stepper, open: (screen) => openScreen(page, stepper, screen) });
    await context.close();
  };
  await CHANGES[name]({ check, usePage });
  assert.ok(results.length > 0, `${name} has checks`);
  return results;
}

const browser = await chromium.launch();
try {
  const results = new Map();
  const waiting = [...names];
  const work = async () => {
    while (waiting.length > 0) {
      const name = waiting.shift();
      results.set(name, await checkChange(browser, name));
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
