// 全部 look 共用的街道：房子、墙、光、门、窗户、柜台、前沿的小灯与刀。一个 look 只写自己的颜色，与它要换掉的画法：
//
//   export const myLook = createStreetLook({ id, nameKey, inks, steps, roles, texts, figure, players, personStyle, lightShape, parts });
//
//   id, nameKey, inks          必须写。inks 的名称与 STREET_INKS 相同，另外的 ink 可以自己加
//   steps                      可以省略。{ 名称: '#rrggbb' }，换掉或者加入光的几级，没有写的由 mixSteps 混合
//   roles, texts               可以省略。写出的 role 换掉 STREET_ROLES 与 STREET_TEXTS 里同名的一项
//   figure, players            可以省略。刀的图形与它的尺寸，没有写的时候是 KNIFE 与 KNIFE_DRAWINGS
//   personStyle                可以省略。{ shadow, rows }，人的影子与衣服上的条纹，见 src/look.js，没有写的时候两样都没有
//   lightShape                 可以省略。一个人的光占的范围与它的时刻，与 parts.light 一起换掉，见 OVAL_LIGHT
//   parts                      可以省略。{ 名称: (context, colors, place) => void }，换掉 STREET_PARTS 里同名的一项
//
// part 画在 2D canvas 上，坐标是 world 像素，colors 是 inks 与 steps 合起来的 { 名称: '#rrggbb' }，place 是要画的位置，见 STREET_PARTS。
// 站着不动的部分（sky、houses、熄灭的 window、wall、熄着灯的 door、wood、edges）合成一张 texture，每个 scene 一张；
// 会改变的部分（light、door、window、pool、beam、footlights）每一种样子一张，第一次用到的时候画出，以后只换 texture。
// 所以一个 part 画多少笔都不影响一帧的时间，盖在街道上的面积才影响它。同样的 place 要画出同样的图形，因为 texture 会留下来。
import { PERSON_INKS } from '../people.js';
import { TUNING } from '../tuning.js';

const { width: SCREEN_WIDTH, height: SCREEN_HEIGHT } = TUNING.view;

// 背景由边长 PIXEL 的方块组成。文字留在它自己的分辨率上，因为日文与中文的字形需要更多的像素
export const PIXEL = 8;

// 街道、人与果子都按这些名称取颜色，所以每个 look 的 inks 都有它们。名称来自 House lights，另一个 look 可以给它完全不同的颜色：
// navy 是夜空与描边，coral 与 mint 是两种果子，cream 是光与文字，grey 是石头与底板，slate 是没有光的身体，wood 是柜台
export const STREET_INKS = ['navy', 'coral', 'mint', 'cream', 'grey', 'slate', 'wood'];

// 两种颜色混在一起，share 是 over 占的比例，颜色都写成 '#rrggbb'
export function mixInks(under, over, share) {
  const channels = [1, 3, 5].map((at) => {
    const [from, to] = [under, over].map((color) => Number.parseInt(color.slice(at, at + 2), 16));
    return Math.round(from + (to - from) * share).toString(16).padStart(2, '0');
  });
  return `#${channels.join('')}`;
}

// 光的每一级都是一种平的颜色，由被照的表面与光的 ink 混合。名称后面的数字越大，光越强。own 是 look 自己写的几级
export function mixSteps(inks, own = {}) {
  const wall = own.wall ?? mixInks(inks.navy, inks.slate, 0.15);
  return {
    // 没有光的墙，与墙上面的房子
    wall,
    // 墙上的条纹，没有条纹的 look 里它与墙相同
    wallStripe: wall,
    house: mixInks(inks.navy, inks.slate, 0.3),
    houseFar: mixInks(inks.navy, inks.slate, 0.2),
    // 墙上的光
    coralWall1: mixInks(wall, inks.coral, 0.28),
    coralWall2: mixInks(wall, inks.coral, 0.48),
    mintWall1: mixInks(wall, inks.mint, 0.2),
    mintWall2: mixInks(wall, inks.mint, 0.36),
    creamWall: mixInks(wall, inks.cream, 0.15),
    // 柜台木头上的光
    wood1: mixInks(inks.wood, inks.cream, 0.1),
    wood2: mixInks(inks.wood, inks.cream, 0.2),
    // 人的身体上的光与背光的一面，混合的比例在 people.js 里
    ...Object.fromEntries(
      Object.entries(PERSON_INKS)
        .filter(([, mixture]) => mixture !== null)
        .map(([name, { base, added, share }]) => [name, mixInks(inks[base], inks[added], share)]),
    ),
    // 窗户里安静的光，与电表上没有亮的部分
    quietCoral: mixInks(inks.navy, inks.coral, 0.6),
    quietMint: mixInks(inks.navy, inks.mint, 0.5),
    // wild 的果肉，越靠近果心越深。sealed 的果肉是 quietMint
    wildFlesh1: mixInks(inks.coral, inks.navy, 0.18),
    wildFlesh2: mixInks(inks.coral, inks.navy, 0.36),
    meterRest: mixInks(inks.navy, inks.cream, 0.5),
    ...own,
  };
}

// grey 属于背景与文字的底板；玩家要看清的没有光的图形使用 slate，它对 navy 与 wood 的对比度都在 3 以上
export const STREET_ROLES = {
  ground: 'navy',
  edge: 'navy',
  wild: 'coral',
  sealed: 'mint',
  body: 'slate',
  spark: 'cream',
  control: 'cream',
  meter: 'meterRest',
};

// coral 与 mint 属于两种果子，所以每个数字都是 cream；失去的部分用反过来的颜色
export const STREET_TEXTS = {
  title: { ink: 'cream', fontStyle: 'bold' },
  main: { ink: 'cream', fontStyle: 'bold' },
  quiet: { ink: 'cream' },
  gain: { ink: 'cream', plate: 'navy', fontStyle: 'bold' },
  loss: { ink: 'navy', plate: 'cream', fontStyle: 'bold' },
  other: { ink: 'cream', plate: 'grey', fontStyle: 'bold' },
};

// ---- 位置 ----

// 一个人的机器部分照在墙上的光：一个椭圆，里面一级更强。x 与 y 从这个人的位置与柜台的上边缘算起，reach 是亮满时向上的距离，
// 没有面对刀的人只有 othersShare 倍，所以光的大小主要说明还剩几块。更强的一级向右移动 innerShift 倍的 reach，照在机器部分的四周。
// 光的面积与亮着的方块数成正比，光只落在 top 与柜台之间
export const PATCH = { x: 24, y: -70, reach: 205, othersShare: 0.9, widthShare: 0.8, innerShare: 0.62, innerShift: 0.24, top: -244, right: 1200 };
// 标题画面上光的 reach 最多这么大，它停在文字的下面
const TITLE_REACH = 122;
export const PATCH_STEPS = { wild: ['coralWall1', 'coralWall2'], sealed: ['mintWall1', 'mintWall2'] };
export const FULL_INKS = { wild: 'coral', sealed: 'mint' };
// 光熄灭的人后面的柱子的宽度，它的中心在座位的左边，那里是他的身体
const LOSS_COLUMN = { width: 200, left: 64 };

// 刀下面的木头上的光，两级，大小是向左右与向上下的距离，y 从柜台的上边缘算起
export const POOL = { y: 72, levels: [{ halfWidth: 256, halfHeight: 128, step: 'wood1' }, { halfWidth: 176, halfHeight: 88, step: 'wood2' }] };

// 探照灯的光柱照在墙上的一段，从墙的上边缘到柜台，越往下越宽，每一行的宽度是方块的整数倍。
// 它与 art.js 的 texture 'beam' 是同一条光柱，那里画出柜台上的一段
export const BEAM = { halfTopWidth: 20, halfBottomWidth: 82 };

// 光照亮的砖，一行一行错开。它是一块光里面更弱的一级，所以墙只在有光的地方显出砖
export const BRICK = { width: 24, spacingX: 64, spacingY: 32, firstY: 24 };

// 街道上的窗户。每扇窗是一个邻居的家：得到光的人回家点亮一扇，光熄灭的人家里留下一扇黑的
export const WINDOW = { width: 48, height: 32 };
// 标题画面与账本的窗户，两排，在画面的中间，GRID_TOPS 是上边缘。账本上它们在前四行与故事之间
const WINDOW_GRID = { rowCount: 2, columnCount: 12, spacingX: 68, spacingY: 48 };
const GRID_TOPS = { title: 24, over: 372 };
const LONGEST_PAGE_WITH_STREET = 4;

// 一夜的街道：六座房子从左到右，窗台在它们的脚下。roof 是屋顶的位置，columns 与 rows 是窗户的左边缘与上边缘。
// 电表在第一座房子上，这座房子的颜色与下面的墙相同。Osric 的礼物站在第五座的屋顶上，店门在最后一座
export const LEDGE = { top: 224, height: 8 };
export const HOUSES = [
  { left: 0, right: 248, roof: 136, ink: 'wall', columns: [], rows: [] },
  { left: 248, right: 440, roof: 104, ink: 'house', columns: [260, 320, 380], rows: [120, 172] },
  { left: 440, right: 696, roof: 80, ink: 'houseFar', columns: [456, 516, 576, 636], rows: [92, 132, 172] },
  { left: 696, right: 992, roof: 96, ink: 'house', columns: [708, 780, 852, 924], rows: [116, 172] },
  { left: 992, right: 1144, roof: 136, ink: 'houseFar', columns: [1016], rows: [172] },
  { left: 1144, right: 1280, roof: 88, ink: 'house', columns: [], rows: [] },
];
// 屋顶上的形状：第二座是一级一级的山墙，第四座有一根烟囱
export const ROOF_SHAPES = [
  { left: 272, top: 96, width: 144, height: 8, ink: 'house' },
  { left: 296, top: 88, width: 96, height: 8, ink: 'house' },
  { left: 320, top: 80, width: 48, height: 8, ink: 'house' },
  { left: 936, top: 80, width: 24, height: 16, ink: 'houseFar' },
  { left: 928, top: 76, width: 40, height: 8, ink: 'grey' },
];
// 窗台下面的墙角站在两个座位之间，所以每个人的后面是自己的一段墙。光盖住它们
const WALL_CORNERS = [252, 576, 896];
export const DOOR = { left: 1208, top: 236, width: 64, height: 240, frame: 8, window: { left: 1224, top: 284, width: 32, height: 48 } };
export const MORNING_LIGHT = { x: 1240, y: 340, halfWidth: 96, halfHeight: 152 };

// 柜台：上边缘是一条线，刀照亮的一段最强，下面是一块木头，一直到画面的下边缘。
// 每个画面一项：top 是柜台的上边缘，seamY 是木头上面一排接缝的位置，null 是没有接缝
export const COUNTERS = { title: { top: 536, seamY: 624 }, play: { top: 476, seamY: 628 }, over: { top: 644, seamY: null } };

export const FOOTLIGHT_COUNT = 40;
const FOOTLIGHT_GROUP = 4;
// 前沿的灯与标题画面的窗户每隔这么久走一格
export const WALK_STEP_MILLISECONDS = 400;

const range = (count) => Array.from({ length: count }, (unused, index) => index);

// ---- 画法 ----

// 一块光是一个椭圆 { x, y, halfWidth, halfHeight }，由边长 PIXEL 的方块组成，边缘没有过渡色。中心在里面的方块属于它，
// area 是光能到的范围 { top, bottom, right }，方块从 area.top 开始排。
// lightRow 返回从 top 开始的一行方块的左右边缘，这一行在椭圆的外面时 right 不大于 left
export function lightRow({ x, y, halfWidth, halfHeight }, area, top) {
  const share = Math.min(1, Math.abs(top + PIXEL / 2 - y) / halfHeight);
  const half = halfWidth * Math.sqrt(1 - share * share);
  return {
    left: Math.max(0, Math.ceil((x - half) / PIXEL - 0.5) * PIXEL),
    right: Math.min(area.right, Math.floor((x + half) / PIXEL + 0.5) * PIXEL),
  };
}

export function fillLight(context, color, light, area) {
  context.fillStyle = color;
  for (let top = area.top; top < area.bottom; top += PIXEL) {
    const { left, right } = lightRow(light, area, top);
    if (right > left) context.fillRect(left, top, right - left, Math.min(PIXEL, area.bottom - top));
  }
}

// 完整地在光里面的砖
export function fillBricks(context, color, light, area) {
  context.fillStyle = color;
  for (let top = area.top + BRICK.firstY, row = 0; top < area.bottom; top += BRICK.spacingY, row += 1) {
    const { left, right } = lightRow(light, area, top);
    const firstX = (row % 2) * (BRICK.spacingX / 2);
    for (let x = firstX; x + BRICK.width <= right; x += BRICK.spacingX) if (x >= left) context.fillRect(x, top, BRICK.width, PIXEL);
  }
}

// 一个人的光的两级椭圆，外面的一级在前。place 与 STREET_PARTS.light 的相同
// innerGrowth 是里面的一级向每一边变大的像素数
export const lightLevels = ({ x, y, reach, innerGrowth = 0 }) =>
  [1, PATCH.innerShare].map((share, level) => ({
    x: x + level * PATCH.innerShift * reach,
    y,
    halfWidth: reach * PATCH.widthShare * share + level * innerGrowth,
    halfHeight: reach * share + level * innerGrowth,
  }));

// 斜着的一块，左右两边平行，边缘有过渡色。它在高度 y 上的中心是 x，左右各 halfWidth；
// 每往上一个像素，中心向右移动 lean 个像素，lean 是负数时向左
export function fillSlanted(context, color, { x, y, halfWidth, lean }, { top, bottom }) {
  const middleAt = (height) => x + (y - height) * lean;
  context.fillStyle = color;
  context.beginPath();
  context.moveTo(middleAt(top) - halfWidth, top);
  context.lineTo(middleAt(top) + halfWidth, top);
  context.lineTo(middleAt(bottom) + halfWidth, bottom);
  context.lineTo(middleAt(bottom) - halfWidth, bottom);
  context.fill();
}

// 椭圆的一块 { x, y, halfWidth, halfHeight }，边缘有过渡色，只画在 area 里
export function fillOval(context, color, { x, y, halfWidth, halfHeight }, { top, bottom, right }) {
  context.save();
  context.beginPath();
  context.rect(0, top, right, bottom - top);
  context.clip();
  context.fillStyle = color;
  context.beginPath();
  context.ellipse(x, y, halfWidth, halfHeight, 0, 0, 2 * Math.PI);
  context.fill();
  context.restore();
}

export function fillSeams(context, colors, { seamY }) {
  if (seamY === null) return;
  context.fillStyle = colors.navy;
  for (const column of range(SCREEN_WIDTH / (PIXEL * 8))) context.fillRect(column * PIXEL * 8 + PIXEL / 2, seamY - PIXEL / 2, PIXEL * 7, PIXEL);
}

// 店门与它的窗户，四周没有光。place 与 STREET_PARTS.door 的相同
export function drawDoor(context, colors, { isLit }) {
  const { left, top, width, height, frame, window: pane } = DOOR;
  context.fillStyle = colors.grey;
  context.fillRect(left, top, width, height);
  context.fillStyle = colors.wall;
  context.fillRect(left + frame, top + frame, width - 2 * frame, height - frame);
  context.fillStyle = isLit ? colors.cream : colors.navy;
  context.fillRect(pane.left, pane.top, pane.width, pane.height);
  // 窗户的十字窗框
  context.fillStyle = colors.grey;
  context.fillRect(pane.left + 14, pane.top, 4, pane.height);
  context.fillRect(pane.left, pane.top + 20, pane.width, 4);
}

// 前沿的灯在 seconds 的 phase，每 WALK_STEP_MILLISECONDS 走一格
export const footlightPhaseAt = (seconds) => Math.floor((seconds * 1000) / WALK_STEP_MILLISECONDS) % FOOTLIGHT_GROUP;
// 第 index 盏灯在这个 phase 亮不亮
export const isFootlightLit = (index, phase) => phase === 'all' || (phase !== 'none' && (index + phase) % FOOTLIGHT_GROUP === 0);

// 街道的每一个部分，从后到前。place 里的 width 与 height 是画面的尺寸，top 与 bottom 是这个部分的上下边缘，超出它们的图形可能会被切掉
export const STREET_PARTS = {
  // 整个画面的底色。place 是 { sceneKey, width, height }
  sky(context, colors, { width, height }) {
    context.fillStyle = colors.navy;
    context.fillRect(0, 0, width, height);
  },

  // 六座房子与窗台，相邻的两座颜色不同。只有一夜的街道有它们。place 是 { width }
  houses(context, colors, { width }) {
    for (const { left, right, roof, ink } of HOUSES) {
      context.fillStyle = colors[ink];
      context.fillRect(left, roof, right - left, LEDGE.top - roof);
    }
    for (const { left, top, width: shapeWidth, height, ink } of ROOF_SHAPES) {
      context.fillStyle = colors[ink];
      context.fillRect(left, top, shapeWidth, height);
    }
    context.fillStyle = colors.grey;
    context.fillRect(0, LEDGE.top, width, LEDGE.height);
  },

  // 一扇窗。ink 是里面的光的名称，熄灭的窗是 null。isHalfClosed 为 true 时上面的一半拉下来，躲开探照灯。
  // place 是 { left, top, width, height, ink, isHalfClosed }，亮着的窗画在 (0, 0)，然后放到每一个位置
  window(context, colors, { left, top, width, height, ink, isHalfClosed }) {
    context.fillStyle = colors.grey;
    context.fillRect(left, top, width, height);
    context.fillStyle = colors[ink ?? 'navy'];
    context.fillRect(left + PIXEL / 2, top + PIXEL / 2, width - PIXEL, height - PIXEL);
    context.fillStyle = colors.navy;
    if (isHalfClosed) context.fillRect(left + PIXEL / 2, top + PIXEL / 2, width - PIXEL, height / 2 - PIXEL / 2);
    // 窗户中间的窗框
    context.fillStyle = colors.grey;
    context.fillRect(left + width / 2 - PIXEL / 4, top + PIXEL / 2, PIXEL / 2, height - PIXEL);
  },

  // 人后面的墙，corners 是墙角的 x。place 是 { top, bottom, width, corners }
  wall(context, colors, { top, bottom, width, corners }) {
    context.fillStyle = colors.wall;
    context.fillRect(0, top, width, bottom - top);
    context.fillStyle = colors.grey;
    for (const x of corners) context.fillRect(x - PIXEL / 2, top, PIXEL, bottom - top);
  },

  // 一个人照在墙上的光，中心在 x 与 y，way 是 'wild' 或 'sealed'。它画在墙角的上面、门的左边。lightShape.boundsOf 以外的图形会被切掉。
  // place 是 { way, x, y, reach, fullReach, innerGrowth, isFullInk, phase, litShare, isFaced, outerShare, top, bottom, right }：
  // reach 是这一刻向上的距离，fullReach 是方块全部亮着、光全部打开时的距离；innerGrowth 与 phase 来自 lightShape.momentOf；
  // litShare、isFaced、outerShare 与 isFullInk 见 src/look.js
  light(context, colors, { way, top, bottom, right, ...place }) {
    const area = { top, bottom, right };
    const [outer, inner] = PATCH_STEPS[way];
    const steps = [place.isFullInk ? FULL_INKS[way] : outer, inner];
    lightLevels(place).forEach((light, level) => {
      fillLight(context, colors[steps[level]], light, area);
      fillBricks(context, colors[level === 0 ? 'wall' : steps[level - 1]], light, area);
    });
  },

  // 光熄灭的人后面的柱子，从窗台到柜台，中心在 x。place 是 { x, top, bottom, width }
  lossColumn(context, colors, { x, top, bottom, width }) {
    context.fillStyle = colors.grey;
    context.fillRect(x - width / 2, top, width, bottom - top);
  },

  // 店门：灰色的门框，中间一扇窗。isLit 表示门里有灯，isMorning 表示灯光照亮四周的墙，growth 是这块光向每一边变大的像素数。
  // place 是 { isLit, isMorning, growth, top, bottom, width }
  door(context, colors, { isLit, isMorning, growth, top: wallTop, bottom, width: right }) {
    const { halfWidth, halfHeight, ...middle } = MORNING_LIGHT;
    if (isMorning) fillLight(context, colors.creamWall, { ...middle, halfWidth: halfWidth + growth, halfHeight: halfHeight + growth }, { top: wallTop, bottom, right });
    drawDoor(context, colors, { isLit });
  },

  // 光柱照在墙上的一段，中心在 x，在每个人的后面。place 是 { x, top, bottom }
  beam(context, colors, { x, top, bottom }) {
    context.fillStyle = colors.cream;
    for (let y = top; y < bottom; y += PIXEL) {
      const share = (y + PIXEL / 2 - top) / (bottom - top);
      const half = Math.round((BEAM.halfTopWidth + (BEAM.halfBottomWidth - BEAM.halfTopWidth) * share) / PIXEL) * PIXEL;
      context.fillRect(x - half, y, 2 * half, Math.min(PIXEL, bottom - y));
    }
  },

  // 柜台的木头与它的上边缘。place 是 { top, bottom, width, seamY }
  wood(context, colors, { top, bottom, width, seamY }) {
    context.fillStyle = colors.wood;
    context.fillRect(0, top, width, bottom - top);
    context.fillStyle = colors.wood2;
    context.fillRect(0, top, width, PIXEL);
    fillSeams(context, colors, { seamY });
  },

  // 刀照亮的木头，中心在 x。上边缘的一段最强，接缝留在光的上面。
  // 中心左右 POOL.levels[0].halfWidth 再加 PIXEL 以外的图形会被切掉。place 与 wood 的相同，再加上 x，
  // 里面的一级向每一边变大的像素数 growth，与 isWeak：刀卡住的时候里面的一级不见了
  pool(context, colors, { x, growth, isWeak, top, bottom, width, seamY }) {
    const area = { top: top + PIXEL, bottom, right: width };
    POOL.levels.slice(0, isWeak ? 1 : 2).forEach(({ step, halfWidth, halfHeight }, level) => {
      fillLight(context, colors[step], { x, y: top + POOL.y, halfWidth: halfWidth + level * growth, halfHeight: halfHeight + level * growth }, area);
    });
    fillLight(context, colors.cream, { x, y: top + POOL.y, ...POOL.levels[0] }, { top, bottom: top + PIXEL, right: width });
    fillSeams(context, colors, { seamY });
  },

  // 舞台前沿的一排小灯，每 FOOTLIGHT_GROUP 盏里有一盏亮着。phase 改变时，亮着的灯移动一格；
  // 它是 'all' 时每一盏都亮着，是 'none' 时全部熄灭，见 isFootlightLit。place 是 { phase, top, bottom }
  footlights(context, colors, { phase, top, bottom }) {
    for (const index of range(FOOTLIGHT_COUNT)) {
      context.fillStyle = isFootlightLit(index, phase) ? colors.cream : colors.grey;
      context.fillRect(index * PIXEL * 4, top, PIXEL * 2, bottom - top);
    }
  },

  // 站着不动的部分全部画完之后最后一次画，给一个 look 加上面与面之间的线。会改变的部分画在它的上面。
  // place 是 { sceneKey, width, height, counterTop }
  edges() {},
};

// ---- 刀，画在 figure 大小的 2D canvas 上 ----

export const KNIFE = { width: 88, height: 112 };

// 一把宽刃的刀：上面是柄，下面是刃。fill 是里面的 ink，bladeBottom 是刃的下边缘
export function drawKnife(context, inks, { fill, bladeBottom }) {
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

const KNIFE_DRAWINGS = {
  normal: (context, inks) => drawKnife(context, inks, { fill: 'cream', bladeBottom: 104 }),
  cooling: (context, inks) => drawKnife(context, inks, { fill: 'navy', bladeBottom: 104 }),
  dash: (context, inks) => drawKnife(context, inks, { fill: 'coral', bladeBottom: 104 }),
};

// ---- 窗户的颜色 ----

// 窗户的左上角：一夜里每座房子有自己的几扇，标题画面与账本上它们排成两排
export const HOUSE_WINDOWS = HOUSES.flatMap(({ columns, rows }) => rows.flatMap((top) => columns.map((left) => ({ left, top }))));
function gridWindows(top) {
  const { rowCount, columnCount, spacingX, spacingY } = WINDOW_GRID;
  const firstLeft = (SCREEN_WIDTH - (columnCount - 1) * spacingX - WINDOW.width) / 2;
  return range(rowCount).flatMap((row) => range(columnCount).map((column) => ({ left: firstLeft + column * spacingX, top: top + row * spacingY })));
}

// 一夜里每扇窗的 ink，熄灭的窗没有。熄灭的人关掉一扇窗，从最后点亮的一扇开始。
// ending 是 'rentPaid' 时整条街亮起来，是 'shopClosed' 时整条街熄灭，一夜还没有结束时是 null。
// 完整的 coral 与 mint 属于人与果子，窗户只在付得起房租的那一刻使用它们
const QUIET_WINDOWS = { wild: 'quietCoral', sealed: 'quietMint' };
const PAID_WINDOWS = { wild: 'coral', sealed: 'mint' };
export function nightWindows({ servedWays, lostCount, ending }) {
  if (ending === 'shopClosed') return [];
  const wayInks = ending === 'rentPaid' ? PAID_WINDOWS : QUIET_WINDOWS;
  const lit = servedWays.slice(0, Math.max(0, servedWays.length - lostCount)).map((way) => wayInks[way]);
  return ending === 'rentPaid' ? range(HOUSE_WINDOWS.length).map((index) => lit[index] ?? 'cream') : lit;
}

// 标题画面上总有 TITLE_WALKING_COUNT 扇窗亮着，每一步有 TITLE_WINDOWS_PER_STEP 扇亮起，同样多的几扇熄灭。step 是 null 时停在 TITLE_LIT_AT_REST 扇
const TITLE_LIT_AT_REST = 7;
const TITLE_WALKING_COUNT = 12;
const TITLE_WINDOWS_PER_STEP = 3;
const GRID_COUNT = WINDOW_GRID.rowCount * WINDOW_GRID.columnCount;
export function titleWindows(step) {
  const [firstLit, litCount] = step === null ? [0, TITLE_LIT_AT_REST] : [(step * TITLE_WINDOWS_PER_STEP) % GRID_COUNT, TITLE_WALKING_COUNT];
  return range(GRID_COUNT).map((index) => ((index * 7 + GRID_COUNT - firstLit) % GRID_COUNT < litCount ? QUIET_WINDOWS[index % 3 === 0 ? 'wild' : 'sealed'] : null));
}

// ---- 背景，由 Phaser 的 Image 组成 ----

// Phaser 的 FilterMode.NEAREST：背景的方块在小数的位置上仍然没有过渡色
const NEAREST_FILTER = 1;

// 一个人的光怎样变成 texture。同样的 place 使用同一张 texture，所以两个函数都只留下会改变图形的部分。
//   hasWallGrid              true 表示图形里有按墙的位置排列的东西，例如砖，这时每个座位有自己的 texture
//   momentOf(light, seconds) 返回这一刻的 { innerGrowth, phase }，light 的形状见 src/look.js；seconds 一直是 0 表示画面站着不动
//   boundsOf(place)          返回图形的范围 { left, right, top }，place 见 STREET_PARTS.light；下面到柜台为止，超出墙的部分自动切掉
const OVAL_LIGHT = {
  hasWallGrid: true,
  momentOf: ({ innerGrowth }) => ({ innerGrowth, phase: 0 }),
  boundsOf: ({ x, y, reach }) => ({ left: x - reach * PATCH.widthShare - 2 * PIXEL, right: x + reach * PATCH.widthShare + 2 * PIXEL, top: y - reach - 2 * PIXEL }),
};
const FOOTLIGHT_PLACE = { top: SCREEN_HEIGHT - PIXEL, bottom: SCREEN_HEIGHT };

const toNumber = (color) => Number.parseInt(color.slice(1), 16);

// 站着不动的部分分成边长 TILE_SIZE 的格子，同一排里相邻的同类格子连成一段。每一段是 { left, top, width, color }：
// 整段只有一种颜色时 color 是 0xrrggbb，画着图形时是 null，texture 里有这一段的 frame。一张 texture 只计算一次
const TILE_SIZE = 40;
const frameOf = (left, top, width) => `${left},${top},${width}`;
const runsByTexture = new WeakMap();
function runsOf(texture) {
  if (runsByTexture.has(texture)) return runsByTexture.get(texture);
  const { width, height } = texture;
  // 每个像素一个数，相同的颜色是相同的数
  const pixels = new Uint32Array(texture.getContext().getImageData(0, 0, width, height).data.buffer);
  const colorOfTile = (left, top) => {
    const first = pixels[top * width + left];
    for (let y = top; y < top + TILE_SIZE; y += 1) for (let x = left; x < left + TILE_SIZE; x += 1) if (pixels[y * width + x] !== first) return null;
    // ImageData 的次序是 r、g、b、a，读成一个数之后 r 在最低的一位
    return ((first & 0xff) << 16) | (first & 0xff00) | ((first >> 16) & 0xff);
  };
  const runs = [];
  for (let top = 0; top < height; top += TILE_SIZE) {
    for (let left = 0; left < width; left += TILE_SIZE) {
      const color = colorOfTile(left, top);
      const last = runs.at(-1);
      if (last?.top === top && last.color === color) last.width += TILE_SIZE;
      else runs.push({ left, top, width: TILE_SIZE, color });
    }
  }
  for (const { left, top, width: runWidth, color } of runs) if (color === null) texture.add(frameOf(left, top, runWidth), 0, left, top, runWidth, TILE_SIZE);
  runsByTexture.set(texture, runs);
  return runs;
}

// 一个 scene 的背景：一个 layer，里面从后到前是一张张 Image，每个 add 函数加上一层。
// look 的 id 在每个 texture 的名称里，所以几个 look 的 texture 同时存在
function createGround(scene, { lookId, parts, lightShape }, colors) {
  const layer = scene.add.layer();

  // 画在 box（world 坐标的矩形）里的 texture 的名称，第一次用到的时候画出
  const bake = (name, box, draw) => {
    const key = `ground-${lookId}-${name}`;
    if (scene.textures.exists(key)) return key;
    // 画完之后再交给 textures，所以图形只上传到显卡一次
    const canvas = document.createElement('canvas');
    Object.assign(canvas, { width: box.width, height: box.height });
    const context = canvas.getContext('2d');
    context.translate(-box.left, -box.top);
    draw(context);
    scene.textures.addCanvas(key, canvas).setFilter(NEAREST_FILTER);
    return key;
  };

  // x 与 y 是左上角
  const addImage = (x, y, key) => {
    const image = scene.add.image(x, y, key).setOrigin(0);
    layer.add(image);
    return image;
  };
  const addHidden = (x, y) => addImage(x, y).setVisible(false);

  // 站着不动的部分。hasWall 与 hasHouses 说明这个画面有没有墙，有没有房子与门
  const addStill = (name, { sceneKey, windows, corners = [], hasWall = true, hasHouses = false }) => {
    const [width, height] = [SCREEN_WIDTH, SCREEN_HEIGHT];
    const counter = COUNTERS[sceneKey];
    const wall = { top: counter.top + PATCH.top, bottom: counter.top, width };
    const key = bake(`still-${name}`, { left: 0, top: 0, width, height }, (context) => {
      parts.sky(context, colors, { sceneKey, width, height });
      if (hasHouses) parts.houses(context, colors, { width });
      for (const place of windows) parts.window(context, colors, { ...place, ...WINDOW, ink: null, isHalfClosed: false });
      if (hasWall) parts.wall(context, colors, { ...wall, corners });
      if (hasHouses) parts.door(context, colors, { ...wall, isLit: false, isMorning: false, growth: 0 });
      parts.wood(context, colors, { ...counter, bottom: height, width });
      parts.edges(context, colors, { sceneKey, width, height, counterTop: counter.top });
    });
    // 一种颜色的地方由 Graphics 填满，它比画出 texture 快一倍；与画面底色相同的地方不用画
    const flat = scene.add.graphics();
    layer.add(flat);
    for (const { left, top, width: runWidth, color } of runsOf(scene.textures.get(key))) {
      if (color === null) addImage(left, top, key).setFrame(frameOf(left, top, runWidth));
      else if (color !== toNumber(colors.navy)) flat.fillStyle(color).fillRect(left, top, runWidth, TILE_SIZE);
    }
  };

  // places 是窗户的左上角。返回的函数按 inkNames 点亮窗户，null 与没有写的是熄灭的窗。isHalfClosed(index) 是亮着的窗有没有拉下一半
  const addWindows = (places) => {
    const box = { left: 0, top: 0, ...WINDOW };
    const images = places.map(({ left, top }) => addHidden(left, top));
    return (inkNames, isHalfClosed = () => false) =>
      images.forEach((image, index) => {
        const ink = inkNames[index] ?? null;
        image.setVisible(ink !== null);
        if (ink === null) return;
        const place = { ...box, ink, isHalfClosed: isHalfClosed(index) };
        image.setTexture(bake(`window-${ink}-${place.isHalfClosed}`, box, (context) => parts.window(context, colors, place)));
      });
  };

  // 最多 count 个人的光。返回的函数的参数 lights 的形状见 src/look.js 的 grounds
  const addLights = (count, counterTop, largestReach = PATCH.reach) => {
    const images = range(count).map(() => addHidden(0, 0));
    const wall = { top: counterTop + PATCH.top, bottom: counterTop, right: PATCH.right };
    return (lights, seconds) => {
      const shown = lights.filter(({ litShare, outerShare }) => litShare > 0 && outerShare !== 0);
      images.forEach((image, index) => {
        image.setVisible(index < shown.length);
        if (index >= shown.length) return;
        const light = { outerShare: 1, innerGrowth: 0, isFullInk: false, ...shown[index] };
        const { x: seatX, way, litShare, isFaced, outerShare, isFullInk } = light;
        const facedShare = isFaced ? 1 : PATCH.othersShare;
        const reach = Math.min(largestReach, PATCH.reach * Math.sqrt(litShare) * facedShare) * outerShare;
        const fullReach = Math.min(largestReach, PATCH.reach) * facedShare;
        const { innerGrowth, phase } = lightShape.momentOf(light, seconds);
        const x = seatX + PATCH.x;
        const place = { way, x, y: counterTop + PATCH.y, reach, fullReach, innerGrowth, isFullInk, phase, litShare, isFaced, outerShare, ...wall };
        const bounds = lightShape.boundsOf(place);
        const left = Math.max(0, Math.floor(bounds.left));
        const right = Math.min(place.right, Math.ceil(bounds.right));
        const top = Math.max(place.top, Math.floor(bounds.top));
        // 不按墙的位置排列的光在每个座位上相同，只有碰到墙的尽头的一块不同，左右两边到中心的距离说明这一点
        const placeName = lightShape.hasWallGrid ? seatX : `${left - x},${right - x}`;
        const name = `light-${way}-${placeName}-${counterTop}-${isFaced}-${litShare}-${outerShare}-${innerGrowth}-${isFullInk}-${phase}`;
        image.setTexture(bake(name, { left, top, width: right - left, height: counterTop - top }, (context) => parts.light(context, colors, place))).setPosition(left, top);
      });
    };
  };

  // 亮着灯的门，它四周的光照在墙上。夜里熄着灯的门属于站着不动的部分
  const addDoor = (counterTop) => {
    const wall = { top: counterTop + PATCH.top, bottom: counterTop, width: SCREEN_WIDTH };
    const left = MORNING_LIGHT.x - MORNING_LIGHT.halfWidth - PIXEL;
    const box = { left, top: wall.top, width: SCREEN_WIDTH - left, height: counterTop - wall.top };
    const image = addHidden(left, wall.top);
    return (isLit, isMorning, growth) => {
      image.setVisible(isLit || isMorning);
      if (image.visible) image.setTexture(bake(`door-${isLit}-${isMorning}-${growth}`, box, (context) => parts.door(context, colors, { ...wall, isLit, isMorning, growth })));
    };
  };

  // 返回的函数的参数是光熄灭的人的位置
  const addLossColumns = (count, counterTop) => {
    const { width, left } = LOSS_COLUMN;
    const box = { left: 0, top: LEDGE.top + LEDGE.height, width, height: counterTop - LEDGE.top - LEDGE.height };
    const key = bake('loss-column', box, (context) => parts.lossColumn(context, colors, { x: width / 2, top: box.top, bottom: counterTop, width }));
    const images = range(count).map(() => addImage(0, box.top, key).setVisible(false));
    return (seatXs) => images.forEach((image, index) => image.setVisible(index < seatXs.length).setX((seatXs[index] ?? 0) - left - width / 2));
  };

  // 返回的函数的参数是光柱的中心，null 是没有光柱
  const addBeam = (counterTop) => {
    const half = BEAM.halfBottomWidth + PIXEL;
    const box = { left: 0, top: counterTop + PATCH.top, width: 2 * half, height: -PATCH.top };
    const image = addImage(0, box.top, bake('beam', box, (context) => parts.beam(context, colors, { x: half, top: box.top, bottom: counterTop }))).setVisible(false);
    return (beamX) => image.setVisible(beamX !== null).setX((beamX ?? 0) - half);
  };

  // 返回的函数让木头上的光照在 poolX 的四周，null 是没有光
  const addPool = (sceneKey) => {
    const counter = COUNTERS[sceneKey];
    const [{ halfWidth, halfHeight }] = POOL.levels;
    const image = addHidden(0, counter.top);
    return (poolX, growth, isWeak) => {
      image.setVisible(poolX !== null);
      if (poolX === null) return;
      const left = Math.max(0, poolX - halfWidth - PIXEL);
      const width = Math.min(SCREEN_WIDTH, poolX + halfWidth + PIXEL) - left;
      const height = Math.min(SCREEN_HEIGHT - counter.top, POOL.y + halfHeight + PIXEL);
      const place = { ...counter, x: poolX, growth, isWeak, bottom: SCREEN_HEIGHT, width: SCREEN_WIDTH };
      image.setTexture(bake(`pool-${sceneKey}-${poolX}-${growth}-${isWeak}`, { left, top: counter.top, width, height }, (context) => parts.pool(context, colors, place))).setX(left);
    };
  };

  // 返回的函数的参数是 parts.footlights 的 phase
  const addFootlights = () => {
    const box = { left: 0, top: FOOTLIGHT_PLACE.top, width: SCREEN_WIDTH, height: PIXEL };
    const image = addImage(0, box.top);
    return (phase) => image.setTexture(bake(`footlights-${phase}`, box, (context) => parts.footlights(context, colors, { ...FOOTLIGHT_PLACE, phase })));
  };

  return { layer, addStill, addWindows, addLights, addLossColumns, addDoor, addBeam, addPool, addFootlights };
}

// 每个画面的背景，说明见 src/look.js 的 grounds。street 是 { lookId, parts, lightShape }
function createGrounds(street) {
  return {
    title(scene, colors) {
      const windows = gridWindows(GRID_TOPS.title);
      const ground = createGround(scene, street, colors);
      ground.addStill('title', { sceneKey: 'title', windows });
      const showWindows = ground.addWindows(windows);
      const showLights = ground.addLights(2, COUNTERS.title.top, TITLE_REACH);
      const showFootlights = ground.addFootlights();
      const show = ({ seconds, windowInks, lights, footlightPhase }) => {
        showWindows(windowInks);
        showLights(lights, seconds);
        showFootlights(footlightPhase);
      };
      return { layer: ground.layer, show };
    },

    play(scene, colors) {
      const { top } = COUNTERS.play;
      const ground = createGround(scene, street, colors);
      ground.addStill('play', { sceneKey: 'play', windows: HOUSE_WINDOWS, corners: WALL_CORNERS, hasHouses: true });
      const showWindows = ground.addWindows(HOUSE_WINDOWS);
      const showLights = ground.addLights(TUNING.layout.seatX.length, top);
      const showLossColumns = ground.addLossColumns(TUNING.layout.seatX.length, top);
      const showDoor = ground.addDoor(top);
      const showBeam = ground.addBeam(top);
      const showPool = ground.addPool('play');
      const showFootlights = ground.addFootlights();
      const show = ({ seconds, windowInks, lights, lossColumns, poolX, poolGrowth, isPoolWeak, beamX, isDoorLit, isMorning, doorGrowth, isSearched, searchedFromX, footlightPhase }) => {
        showWindows(windowInks, (index) => isSearched && HOUSE_WINDOWS[index].left >= searchedFromX);
        showLights(lights, seconds);
        showLossColumns(lossColumns);
        showDoor(isDoorLit, isMorning, doorGrowth);
        showBeam(beamX);
        showPool(poolX, poolGrowth, isPoolWeak);
        showFootlights(footlightPhase);
      };
      return { layer: ground.layer, show };
    },

    // 一层半透明的 navy 盖住停下的一夜
    pause(scene, colors) {
      const layer = scene.add.layer();
      layer.add(scene.add.rectangle(SCREEN_WIDTH / 2, SCREEN_HEIGHT / 2, SCREEN_WIDTH, SCREEN_HEIGHT, toNumber(colors.navy), 0.85));
      return { layer, show() {} };
    },

    // 账本还短的时候，下面是这一夜结束时的街道
    over(scene, colors) {
      const { nightNumber } = scene.result;
      const hasStreet = nightNumber <= LONGEST_PAGE_WITH_STREET;
      const windows = hasStreet ? gridWindows(GRID_TOPS.over) : [];
      const ground = createGround(scene, street, colors);
      ground.addStill(hasStreet ? 'over-street' : 'over', { sceneKey: 'over', windows, hasWall: false });
      const showWindows = ground.addWindows(windows);
      // 继续的提示下面的木头亮着
      const showPool = ground.addPool('over');
      const showFootlights = ground.addFootlights();
      const show = ({ windowInks, poolGrowth, footlightPhase }) => {
        showWindows(windowInks);
        showPool(SCREEN_WIDTH / 2, poolGrowth, false);
        showFootlights(footlightPhase);
      };
      return { layer: ground.layer, show };
    },
  };
}

export function createStreetLook({ id, nameKey, inks, steps, roles, texts, figure = { ...KNIFE }, players = [KNIFE_DRAWINGS], personStyle = { shadow: 0, rows: false }, lightShape = OVAL_LIGHT, parts = {} }) {
  for (const name of STREET_INKS) if (!Object.hasOwn(inks, name)) throw new Error(`look "${id}": inks.${name} is missing`);
  for (const name of Object.keys(parts)) if (!Object.hasOwn(STREET_PARTS, name)) throw new Error(`look "${id}": parts.${name} is not a part of the street`);
  return {
    id,
    nameKey,
    inks,
    steps: mixSteps(inks, steps),
    roles: { ...STREET_ROLES, ...roles },
    texts: { ...STREET_TEXTS, ...texts },
    figure,
    players,
    personStyle,
    grounds: createGrounds({ lookId: id, parts: { ...STREET_PARTS, ...parts }, lightShape }),
  };
}
