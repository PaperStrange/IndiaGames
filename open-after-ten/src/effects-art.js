// 回答一次动作的图形：光芒、碎片、钱、裂纹、窗户的框、光柱的边线、柱子。它们只属于 feel.js 的 effect，人与物件在 art.js 里。
// art.js 为每个 look 执行一次 drawEffectTextures，所以换 look 的时候它们跟着改变。
// palette 是 art.js 的 PALETTE。texture 都很小；没有画到的地方是透明的
import { WAYS } from './neighbours.js';

const EDGE = 4;
const BLOCK = 8;

export const raysTexture = (way, stage) => `rays-${way}-${stage}`;
export const shardTexture = (way) => `shard-${way}`;
export const mothTexture = (wings) => `moth-${wings}`;
const MOTH_SIZE = 8;

// 一刀的光芒：RAY_COUNT 条从切口向外变宽的光，在一个 width × height 的椭圆里。
// 每个 stage 写出光从哪里开始，到哪里结束，椭圆的边缘是 1：open 是刚刚打开，full 是最大，end 是离开的时候
export const RAYS = { width: 320, height: 200, count: 12 };
export const RAY_STAGES = { open: [0.3, 0.72], full: [0.36, 0.97], end: [0.76, 0.97] };
const RAY_HALF_ANGLES = [0.06, 0.17];

function drawRays(graphics, palette, way, [from, to]) {
  const reachX = RAYS.width / 2 - EDGE;
  const reachY = RAYS.height / 2 - EDGE;
  const pointAt = (share, angle) => ({ x: RAYS.width / 2 + reachX * share * Math.cos(angle), y: RAYS.height / 2 + reachY * share * Math.sin(angle) });
  const halfAngleAt = (share) => RAY_HALF_ANGLES[0] + (RAY_HALF_ANGLES[1] - RAY_HALF_ANGLES[0]) * share;
  for (let ray = 0; ray < RAYS.count; ray += 1) {
    const middle = ((ray + 0.5) / RAYS.count) * Math.PI * 2;
    const wedge = (start, end, width) => [
      pointAt(start, middle - halfAngleAt(start) * width),
      pointAt(end, middle - halfAngleAt(end) * width),
      pointAt(end, middle + halfAngleAt(end) * width),
      pointAt(start, middle + halfAngleAt(start) * width),
    ];
    const shape = wedge(from, to, 1);
    graphics.lineStyle(2 * EDGE, palette.edge).strokePoints(shape, true, true);
    graphics.fillStyle(palette[way]).fillPoints(shape, true);
    // 每条光中间有一条最亮的线，所以在两种果子的颜色里，光芒里最亮与最暗的颜色都相差 8 比 1 以上
    graphics.fillStyle(palette.spark).fillPoints(wedge(from + (to - from) * 0.4, to, 0.3), true);
  }
}

// 从得到果子的人飞到钱箱的一个钱
export const COIN_SIZE = 12;
// 刀卡住的时候，果子上从刀刃散开的三条裂纹。每条是相连的点，从 (96, 56) 开始
export const CRACKS = { width: 192, height: 112 };
const CRACK_LINES = [
  [{ x: 96, y: 56 }, { x: 74, y: 40 }, { x: 58, y: 46 }, { x: 34, y: 26 }],
  [{ x: 96, y: 56 }, { x: 118, y: 44 }, { x: 132, y: 54 }, { x: 160, y: 38 }],
  [{ x: 96, y: 56 }, { x: 88, y: 76 }, { x: 104, y: 84 }, { x: 100, y: 104 }],
];

// 刚刚亮起来的窗户四周的框，中间是空的
export const WINDOW_FRAME = { width: 80, height: 64 };

// 探照灯的光柱的两条边线，从墙的上边缘 top 到 bottom，画在人的前面。这里画左边的一条，右边的是它的镜像：
// 它的右边缘在光柱的中心。halfWidths 是光柱在 top、柜台与 bottom 的一半宽度，与 street.js 的 BEAM 和 art.js 的 'beam' 相同
export const BEAM_EDGE = { top: 232, counterTop: 476, bottom: 624, width: 124, halfWidths: [20, 82, 120] };

function drawBeamEdge(graphics, palette) {
  const { top, counterTop, bottom, width, halfWidths } = BEAM_EDGE;
  graphics.fillStyle(palette.spark);
  for (let y = top; y < bottom; y += BLOCK) {
    const middle = y + BLOCK / 2;
    const isOnWall = middle < counterTop;
    const share = isOnWall ? (middle - top) / (counterTop - top) : (middle - counterTop) / (bottom - counterTop);
    const [from, to] = isOnWall ? halfWidths.slice(0, 2) : halfWidths.slice(1);
    const half = Math.round((from + (to - from) * share) / BLOCK) * BLOCK;
    graphics.fillRect(width - half, y - top, BLOCK, BLOCK);
  }
}

export function drawEffectTextures(graphics, palette) {
  const keep = (key, width, height) => {
    graphics.generateTexture(key, width, height);
    graphics.clear();
  };

  // 飞蛾的两种翅膀：张开与合起
  graphics.fillStyle(palette.spark).fillRect(0, 0, 2, 8).fillRect(6, 0, 2, 8).fillRect(2, 2, 4, 4);
  keep(mothTexture(0), MOTH_SIZE, MOTH_SIZE);
  graphics.fillStyle(palette.spark).fillRect(2, 0, 4, 8);
  keep(mothTexture(1), MOTH_SIZE, MOTH_SIZE);
  graphics.fillStyle(palette.edge).fillRect(2, 0, 8, 8).fillRect(0, 8, 12, 8);
  keep('head-at-home', 12, 16);

  for (const way of WAYS) {
    for (const [stage, reach] of Object.entries(RAY_STAGES)) {
      drawRays(graphics, palette, way, reach);
      keep(raysTexture(way, stage), RAYS.width, RAYS.height);
    }
    // 碎片是一个方块，亮的一角朝着左上方。粒子把它放大到两倍
    graphics.fillStyle(palette[way]).fillRect(0, 0, BLOCK, BLOCK);
    graphics.fillStyle(palette.spark).fillRect(0, 0, BLOCK / 2, BLOCK / 2);
    keep(shardTexture(way), BLOCK, BLOCK);
  }

  graphics.fillStyle(palette.edge).fillRect(0, 0, COIN_SIZE, COIN_SIZE);
  graphics.fillStyle(palette.spark).fillRect(1, 1, COIN_SIZE - 2, COIN_SIZE - 2);
  graphics.fillStyle(palette.edge).fillRect(5, 3, 2, 6);
  keep('coin', COIN_SIZE, COIN_SIZE);

  for (const [width, color] of [[5 + 2 * EDGE, palette.edge], [5, palette.spark]]) {
    graphics.lineStyle(width, color);
    for (const line of CRACK_LINES) graphics.strokePoints(line);
  }
  keep('cracks', CRACKS.width, CRACKS.height);

  const { width, height } = WINDOW_FRAME;
  graphics.fillStyle(palette.spark).fillRect(0, 0, width, BLOCK).fillRect(0, height - BLOCK, width, BLOCK);
  graphics.fillRect(0, 0, BLOCK, height).fillRect(width - BLOCK, 0, BLOCK, height);
  keep('window-frame', width, height);

  drawBeamEdge(graphics, palette);
  keep('beam-edge', BEAM_EDGE.width, BEAM_EDGE.bottom - BEAM_EDGE.top);
}
