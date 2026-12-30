// House lights：街道像剧场里熄了灯的舞台，只有柜台前面亮着，每个得到光的邻居点亮自己家的一扇窗。
// 写法的说明在 src/look.js，这个 look 的来历在 docs/jam-readiness-2026-12-22/LOOK.md（编号 8）。
//
// 背景由边长 PIXEL 的方块组成。文字留在它自己的分辨率上，因为日文与中文的字形需要更多的像素。
import { prefersReducedMotion } from '../motion.js';
import { PERSON_INKS } from '../people.js';

const PIXEL = 8;

const INKS = {
  navy: '#101a3a',
  coral: '#ff7a59',
  mint: '#b9f5dc',
  cream: '#fff0c2',
  grey: '#424b72',
  slate: '#6673a6',
  wood: '#45201f',
};

// 两种颜色混在一起，share 是 over 占的比例，颜色都写成 '#rrggbb'
export function mixInks(under, over, share) {
  const channels = [1, 3, 5].map((at) => {
    const [from, to] = [under, over].map((color) => Number.parseInt(color.slice(at, at + 2), 16));
    return Math.round(from + (to - from) * share).toString(16).padStart(2, '0');
  });
  return `#${channels.join('')}`;
}

// 光的每一级都是一种平的颜色，由被照的表面与光的 ink 混合。名称后面的数字越大越亮
const WALL = mixInks(INKS.navy, INKS.slate, 0.15);
const STEPS = {
  // 没有光的墙，与墙上面的房子
  wall: WALL,
  house: mixInks(INKS.navy, INKS.slate, 0.3),
  // 墙上的光
  coralWall1: mixInks(WALL, INKS.coral, 0.2),
  coralWall2: mixInks(WALL, INKS.coral, 0.34),
  mintWall1: mixInks(WALL, INKS.mint, 0.2),
  mintWall2: mixInks(WALL, INKS.mint, 0.36),
  creamWall: mixInks(WALL, INKS.cream, 0.15),
  // 柜台木头上的光
  wood1: mixInks(INKS.wood, INKS.cream, 0.1),
  wood2: mixInks(INKS.wood, INKS.cream, 0.2),
  // 人的身体上的光与背光的一面，混合的比例在 people.js 里
  ...Object.fromEntries(
    Object.entries(PERSON_INKS)
      .filter(([, mixture]) => mixture !== null)
      .map(([name, { base, added, share }]) => [name, mixInks(INKS[base], INKS[added], share)]),
  ),
  // 窗户里安静的光，与电表上没有亮的部分
  quietCoral: mixInks(INKS.navy, INKS.coral, 0.6),
  quietMint: mixInks(INKS.navy, INKS.mint, 0.5),
  meterRest: mixInks(INKS.navy, INKS.cream, 0.5),
};

// 一个人的机器部分照在墙上的光：一个椭圆，里面一级更亮。x 与 y 从这个人的位置与柜台的上边缘算起，reach 是亮满时向上的距离，
// 没有面对刀的人只有 othersShare 倍。光的面积与亮着的方块数成正比，光只落在 top 与柜台之间
const PATCH = { x: 18, y: -70, reach: 232, othersShare: 0.7, widthShare: 0.8, innerShare: 0.62, top: -244, right: 1200 };
// 标题画面上光的 reach 最多这么大，它停在文字的下面
const TITLE_REACH = 122;
const PATCH_STEPS = { wild: ['coralWall1', 'coralWall2'], sealed: ['mintWall1', 'mintWall2'] };

// 刀下面的木头上的光，两级，大小是向左右与向上下的距离，y 从柜台的上边缘算起
const POOL = { y: 72, levels: [{ halfWidth: 256, halfHeight: 128, step: 'wood1' }, { halfWidth: 176, halfHeight: 88, step: 'wood2' }] };

// 探照灯的光柱照在墙上的一段，从墙的上边缘到柜台，越往下越宽，每一行的宽度是方块的整数倍。
// 它与 art.js 的 texture 'beam' 是同一条光柱，那里画出柜台上的一段
const BEAM = { halfTopWidth: 20, halfBottomWidth: 82 };

// 街道上的窗户，两排。每扇窗是一个邻居的家：得到光的人回家点亮一扇，光熄灭的人家里留下一扇黑的
const WINDOWS = { rowCount: 2, columnCount: 12, width: 48, height: 32, spacingX: 68, spacingY: 48 };
const WINDOW_COUNT = WINDOWS.rowCount * WINDOWS.columnCount;
const WINDOWS_WIDTH = (WINDOWS.columnCount - 1) * WINDOWS.spacingX + WINDOWS.width;
// 每个画面里窗户的上边缘与左边缘，left 是 null 时窗户在画面的中间。
// 一夜里它们在最好的星期与电表的右边、招牌的左边；账本上它们在前四行与故事之间
const STREETS = { title: { top: 24, left: null }, play: { top: 124, left: 264 }, over: { top: 372, left: null } };
const LONGEST_PAGE_WITH_STREET = 4;

// 柜台：上边缘是一条亮线，刀照亮的一段最亮，下面是一块深色的木头，一直到画面的下边缘。柜台是街上唯一的暖色的面。
// 每个画面一项：top 是柜台的上边缘，seamY 是木头上面一排接缝的位置，null 是没有接缝
const COUNTERS = { title: { top: 536, seamY: 624 }, play: { top: 476, seamY: 628 }, over: { top: 644, seamY: null } };

const FOOTLIGHT_COUNT = 40;
const FOOTLIGHT_GROUP = 4;
const WALK_STEP_MILLISECONDS = 400;

// ---- 刀，画在 2D canvas 上 ----

const KNIFE = { width: 88, height: 112 };

// 一把宽刃的刀：上面是柄，下面是刃。outline 是轮廓的 ink，fill 是里面的 ink，bladeBottom 是刃的下边缘
function drawKnife(context, inks, { fill, bladeBottom }) {
  const middle = KNIFE.width / 2;
  const trace = (growth) => {
    context.beginPath();
    context.roundRect(middle - 9 - growth, 4 - growth, 18 + 2 * growth, 40 + 2 * growth, 8);
    context.roundRect(middle - 36 - growth, 40 - growth, 72 + 2 * growth, bladeBottom - 40 + 2 * growth, [6, 6, 14, 14]);
    context.fill();
  };
  context.fillStyle = inks.navy;
  trace(4);
  context.fillStyle = inks.cream;
  trace(0);
  context.fillStyle = inks[fill];
  context.beginPath();
  context.roundRect(middle - 31, 45, 62, bladeBottom - 54, 4);
  context.fill();
  context.fillStyle = inks.grey;
  context.beginPath();
  context.roundRect(middle - 5, 9, 10, 27, 4);
  context.fill();
  // 刀尖的中线，光要到的位置
  context.fillStyle = inks.navy;
  context.fillRect(middle - 1.5, bladeBottom - 22, 3, 22);
}

// ---- 背景，由 Phaser 的对象组成 ----

const range = (count) => Array.from({ length: count }, (unused, index) => index);

// 一个椭圆的光，由边长 PIXEL 的方块组成，边缘没有过渡色。中心在里面的方块属于它，area 是光能到的矩形，方块从 area.top 开始排
function drawLight(graphics, color, { x, y, halfWidth, halfHeight }, area) {
  graphics.fillStyle(color);
  for (let top = area.top; top < area.bottom; top += PIXEL) {
    const share = Math.abs(top + PIXEL / 2 - y) / halfHeight;
    if (share >= 1) continue;
    const half = halfWidth * Math.sqrt(1 - share * share);
    const left = Math.max(0, Math.ceil((x - half) / PIXEL - 0.5) * PIXEL);
    const right = Math.min(area.right, Math.floor((x + half) / PIXEL + 0.5) * PIXEL);
    if (right > left) graphics.fillRect(left, top, right - left, Math.min(PIXEL, area.bottom - top));
  }
}

// 人后面的墙，与每个人照在墙上的光。返回的函数的参数 lights 的形状见 src/look.js 的 grounds，值改变的时候才重新画
function addWall(scene, inks, counterTop, largestReach = PATCH.reach) {
  const { width } = scene.scale;
  const top = counterTop + PATCH.top;
  scene.add.rectangle(width / 2, (top + counterTop) / 2, width, counterTop - top, inks.wall);
  const graphics = scene.add.graphics();
  let drawn = '';
  return (lights) => {
    const wanted = JSON.stringify(lights);
    if (wanted === drawn) return;
    drawn = wanted;
    graphics.clear();
    for (const { x, way, litShare, isFaced } of lights) {
      if (litShare === 0) continue;
      const reach = Math.min(largestReach, PATCH.reach * Math.sqrt(litShare) * (isFaced ? 1 : PATCH.othersShare));
      [1, PATCH.innerShare].forEach((share, step) => {
        const light = { x: x + PATCH.x, y: counterTop + PATCH.y, halfWidth: reach * PATCH.widthShare * share, halfHeight: reach * share };
        drawLight(graphics, inks[PATCH_STEPS[way][step]], light, { top, bottom: counterTop, right: PATCH.right });
      });
    }
  };
}

// 光柱照在墙上的一段，在每个人的后面。返回的函数的参数是光柱的中心，null 是没有光柱
function addWallBeam(scene, inks, counterTop) {
  const { halfTopWidth, halfBottomWidth } = BEAM;
  const beam = scene.add.graphics().fillStyle(inks.cream).setVisible(false);
  for (let y = PATCH.top; y < 0; y += PIXEL) {
    const share = 1 - (y + PIXEL / 2) / PATCH.top;
    const half = Math.round((halfTopWidth + (halfBottomWidth - halfTopWidth) * share) / PIXEL) * PIXEL;
    beam.fillRect(-half, counterTop + y, 2 * half, Math.min(PIXEL, -y));
  }
  return (beamX) => beam.setVisible(beamX !== null).setX(beamX ?? 0);
}

// 返回的函数按 inkNames 给每扇窗上色，null 是熄灭的窗
function addWindows(scene, inks, { top, left }) {
  const firstX = (left ?? (scene.scale.width - WINDOWS_WIDTH) / 2) + WINDOWS.width / 2;
  const panes = range(WINDOW_COUNT).map((index) => {
    const x = firstX + (index % WINDOWS.columnCount) * WINDOWS.spacingX;
    const y = top + WINDOWS.height / 2 + Math.floor(index / WINDOWS.columnCount) * WINDOWS.spacingY;
    scene.add.rectangle(x, y, WINDOWS.width, WINDOWS.height, inks.grey);
    const pane = scene.add.rectangle(x, y, WINDOWS.width - PIXEL, WINDOWS.height - PIXEL, inks.navy);
    // 窗户中间的窗框
    scene.add.rectangle(x, y, PIXEL / 2, WINDOWS.height - PIXEL, inks.grey);
    return pane;
  });
  return (inkNames) => panes.forEach((pane, index) => pane.setFillStyle(inks[inkNames[index] ?? 'navy']));
}

// 一夜里每扇窗的颜色，形状与 addWindows 返回的函数的参数相同。熄灭的人关掉一扇窗，从最后点亮的一扇开始。
// ending 是 'rentPaid' 时整条街亮起来，是 'shopClosed' 时整条街熄灭，一夜还没有结束时是 null。
// 完整的珊瑚色与薄荷色属于人与果子，窗户只在付得起房租的那一刻使用它们
const QUIET_WINDOWS = { wild: 'quietCoral', sealed: 'quietMint' };
const PAID_WINDOWS = { wild: 'coral', sealed: 'mint' };
function nightWindows({ servedWays, lostCount, ending }) {
  if (ending === 'shopClosed') return [];
  const wayInks = ending === 'rentPaid' ? PAID_WINDOWS : QUIET_WINDOWS;
  const lit = servedWays.slice(0, Math.max(0, servedWays.length - lostCount)).map((way) => wayInks[way]);
  return ending === 'rentPaid' ? range(WINDOW_COUNT).map((index) => lit[index] ?? 'cream') : lit;
}

// 舞台前沿的一排小灯，每 FOOTLIGHT_GROUP 盏里有一盏亮着。phase 改变时，亮着的灯移动一格
function addFootlights(scene, inks) {
  const { height } = scene.scale;
  const lamps = range(FOOTLIGHT_COUNT).map((index) =>
    scene.add.rectangle((index + 0.25) * PIXEL * 4, height - PIXEL / 2, PIXEL * 2, PIXEL, inks.grey),
  );
  const show = (phase) => lamps.forEach((lamp, index) => lamp.setFillStyle((index + phase) % FOOTLIGHT_GROUP === 0 ? inks.cream : inks.grey));
  show(0);
  return show;
}

// 返回的函数让木头上的光照在 poolX 的四周，null 是没有光。值改变的时候才重新画
function addCounter(scene, inks, { top, seamY }) {
  const { width, height } = scene.scale;
  scene.add.rectangle(width / 2, (top + height) / 2, width, height - top, inks.wood);
  const pool = scene.add.graphics();
  scene.add.rectangle(width / 2, top + PIXEL / 2, width, PIXEL, inks.wood2);
  const brightEdge = scene.add.graphics();
  if (seamY !== null) {
    for (const column of range(20)) {
      scene.add.rectangle((column + 0.5) * PIXEL * 8, seamY, PIXEL * 7, PIXEL, inks.navy);
    }
  }
  let drawnX = null;
  return (poolX) => {
    if (poolX === drawnX) return;
    drawnX = poolX;
    pool.clear();
    brightEdge.clear();
    if (poolX === null) return;
    const area = { top: top + PIXEL, bottom: height, right: width };
    for (const { step, ...size } of POOL.levels) drawLight(pool, inks[step], { x: poolX, y: top + POOL.y, ...size }, area);
    drawLight(brightEdge, inks.cream, { x: poolX, y: top + POOL.y, ...POOL.levels[0] }, { top, bottom: top + PIXEL, right: width });
  };
}

// 标题画面的窗户一扇一扇亮起，全部亮起之后重新开始
const TITLE_LIT_AT_REST = 7;
const titleWindows = (step) => range(WINDOW_COUNT).map((index) => ((index * 7) % WINDOW_COUNT < step ? (index % 3 === 0 ? QUIET_WINDOWS.wild : QUIET_WINDOWS.sealed) : null));

export const houseLights = {
  id: 'house-lights',

  inks: INKS,
  steps: STEPS,

  // grey 属于背景与文字的底板；玩家要看清的暗色图形使用更亮的 slate，它对 navy 与 wood 的对比度都在 3 以上
  roles: {
    ground: 'navy',
    edge: 'navy',
    wild: 'coral',
    sealed: 'mint',
    body: 'slate',
    spark: 'cream',
    control: 'cream',
    meter: 'meterRest',
  },

  // 珊瑚色与薄荷色属于两种果子，所以每个数字都是奶油色；失去的部分用反过来的颜色
  texts: {
    title: { ink: 'cream', fontStyle: 'bold' },
    main: { ink: 'cream', fontStyle: 'bold' },
    quiet: { ink: 'cream' },
    gain: { ink: 'cream', plate: 'navy', fontStyle: 'bold' },
    loss: { ink: 'navy', plate: 'cream', fontStyle: 'bold' },
    other: { ink: 'cream', plate: 'grey', fontStyle: 'bold' },
  },

  figure: { width: KNIFE.width, height: KNIFE.height },

  players: [
    {
      normal: (context, inks) => drawKnife(context, inks, { fill: 'cream', bladeBottom: 104 }),
      cooling: (context, inks) => drawKnife(context, inks, { fill: 'navy', bladeBottom: 104 }),
      dash: (context, inks) => drawKnife(context, inks, { fill: 'coral', bladeBottom: 104 }),
    },
  ],

  grounds: {
    title(scene, inks) {
      const show = addWindows(scene, inks, STREETS.title);
      const showLights = addWall(scene, inks, COUNTERS.title.top, TITLE_REACH);
      addCounter(scene, inks, COUNTERS.title);
      const showFootlights = addFootlights(scene, inks);
      show(titleWindows(TITLE_LIT_AT_REST));
      if (prefersReducedMotion()) return showLights;
      let step = 0;
      scene.time.addEvent({
        delay: WALK_STEP_MILLISECONDS,
        loop: true,
        callback: () => {
          step += 1;
          show(titleWindows(step % (WINDOW_COUNT + 6)));
          showFootlights(step);
        },
      });
      return showLights;
    },

    play(scene, inks) {
      const showWindows = addWindows(scene, inks, STREETS.play);
      const showLights = addWall(scene, inks, COUNTERS.play.top);
      const showBeam = addWallBeam(scene, inks, COUNTERS.play.top);
      const showPool = addCounter(scene, inks, COUNTERS.play);
      const showFootlights = addFootlights(scene, inks);
      return ({ servedWays, lostCount, lights, poolX, beamX, secondsLeft, ending, reducedMotion }) => {
        showLights(lights);
        showPool(poolX);
        showBeam(beamX);
        showWindows(nightWindows({ servedWays, lostCount, ending }));
        if (!reducedMotion) showFootlights(Math.floor((secondsLeft * 1000) / WALK_STEP_MILLISECONDS));
      };
    },

    pause(scene, inks) {
      scene.add.rectangle(640, 360, 1280, 720, inks.navy, 0.85);
    },

    // 账本还短的时候，下面是这一夜结束时的街道。scene.result 是账本的最后一行，见 over-scene.js
    over(scene, inks) {
      const { nightNumber, servedWays, lostCount, reason } = scene.result;
      if (nightNumber <= LONGEST_PAGE_WITH_STREET) addWindows(scene, inks, STREETS.over)(nightWindows({ servedWays, lostCount, ending: reason }));
      addCounter(scene, inks, COUNTERS.over);
      addFootlights(scene, inks);
    },
  },
};
