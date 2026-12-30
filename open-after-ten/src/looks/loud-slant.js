// Loud Slant：每个人用光大声说话，斜着的光柱穿过一条紫色的街，房子是黑的。
// 来历与每种颜色的对比度在 LOOK.md 的 L4。ink 与 step 的名称是 House lights 的，说明在 street.js。
import { TUNING } from '../tuning.js';
import { COUNTERS, createStreetLook, drawDoor, fillSeams, fillSlanted, FOOTLIGHT_COUNT, FULL_INKS, HOUSES, isFootlightLit, LEDGE,MORNING_LIGHT, PATCH, PATCH_STEPS, PIXEL, POOL, ROOF_SHAPES } from './street.js';

// 每往上一个像素，图形向旁边移动这么多。wild 的光向右倾斜，sealed 的光向左倾斜，所以相邻的两条光柱永远不平行
const LEAN = 0.25;
const LIGHT_LEANS = { wild: LEAN, sealed: -LEAN };
// 光柱的中心到左右两边的距离：熄灭之前是 base，每亮一块增加 perBlock。里面的一半更亮
const LIGHT_WIDTH = { base: 10, perBlock: 9.75, innerShare: 0.5 };
// 墙与柜台上斜着的条纹，墙上的一条在柜台的上边缘与木头上的一条相接
const STRIPE = { width: 32, spacing: 128 };
const LINE = 4;
// 刀下面的光向下的距离。斜着的一块在下边缘与上边缘一样宽，所以它在教学与 look 的名称的上面结束
const POOL_HALF_HEIGHT = 108;

const halfWidthOf = ({ litShare, isFaced, outerShare }) =>
  (LIGHT_WIDTH.base + LIGHT_WIDTH.perBlock * litShare * TUNING.light.blocks) * (isFaced ? 1 : PATCH.othersShare) * outerShare;

function fillStripes(context, color, { counterTop, top, bottom, width }) {
  const halfWidth = STRIPE.width / 2;
  for (let x = -STRIPE.spacing; x < width + STRIPE.spacing; x += STRIPE.spacing) fillSlanted(context, color, { x, y: counterTop, halfWidth, lean: LEAN }, { top, bottom });
}

// 光柱站满整面墙，方块越少，它越窄
const beamShape = {
  hasWallGrid: false,
  momentOf: ({ innerGrowth }) => ({ innerGrowth, phase: 0 }),
  boundsOf(place) {
    const half = halfWidthOf(place) + 2;
    const shift = LIGHT_LEANS[place.way] * (place.bottom - place.top);
    return { left: place.x - half + Math.min(0, shift), right: place.x + half + Math.max(0, shift), top: place.top };
  },
};

const parts = {
  sky(context, colors, { sceneKey, width, height }) {
    context.fillStyle = colors.wood;
    context.fillRect(0, 0, width, height);
    // 账本没有墙，文字的后面是墙的颜色，它把文字与柜台分开
    context.fillStyle = colors.wall;
    if (sceneKey === 'over') context.fillRect(0, 0, width, COUNTERS.over.top);
  },

  houses(context, colors, { width }) {
    HOUSES.forEach(({ left, right, roof }, index) => {
      context.fillStyle = index % 2 === 0 ? colors.houseFar : colors.house;
      context.fillRect(left, roof, right - left, LEDGE.top - roof);
    });
    for (const { left, top, width: shapeWidth, height, ink } of ROOF_SHAPES) {
      context.fillStyle = colors[ink];
      context.fillRect(left, top, shapeWidth, height);
    }
    context.fillStyle = colors.grey;
    context.fillRect(0, LEDGE.top, width, LEDGE.height);
  },

  wall(context, colors, { top, bottom, width, corners }) {
    context.fillStyle = colors.wall;
    context.fillRect(0, top, width, bottom - top);
    fillStripes(context, colors.wallStripe, { counterTop: bottom, top, bottom, width });
    context.fillStyle = colors.grey;
    for (const x of corners) context.fillRect(x - PIXEL / 2, top, PIXEL, bottom - top);
  },

  light(context, colors, { way, x, innerGrowth, isFullInk, top, bottom, ...place }) {
    const [outer, inner] = PATCH_STEPS[way];
    const halfWidth = halfWidthOf(place);
    const beam = { x, y: bottom, lean: LIGHT_LEANS[way] };
    fillSlanted(context, colors[isFullInk ? FULL_INKS[way] : outer], { ...beam, halfWidth }, { top, bottom });
    fillSlanted(context, colors[inner], { ...beam, halfWidth: Math.min(halfWidth, halfWidth * LIGHT_WIDTH.innerShare + innerGrowth) }, { top, bottom });
  },

  lossColumn(context, colors, { x, top, bottom, width }) {
    context.fillStyle = colors.navy;
    context.fillRect(x - width / 2, top, width, bottom - top);
  },

  door(context, colors, { isLit, isMorning, growth, top, bottom }) {
    const { x, halfWidth } = MORNING_LIGHT;
    if (isMorning) fillSlanted(context, colors.creamWall, { x, y: bottom, halfWidth: halfWidth + growth, lean: LEAN }, { top, bottom });
    drawDoor(context, colors, { isLit });
  },

  wood(context, colors, { top, bottom, width, seamY }) {
    context.fillStyle = colors.wood;
    context.fillRect(0, top, width, bottom - top);
    fillStripes(context, colors.wood1, { counterTop: top, top, bottom, width });
    context.fillStyle = colors.wood2;
    context.fillRect(0, top, width, PIXEL);
    fillSeams(context, colors, { seamY });
  },

  // 两块斜着的木头，左右最远的地方与 POOL 的椭圆一样远，外面有一条线
  pool(context, colors, { x, growth, isWeak, top, seamY }) {
    const y = top + POOL.y;
    // 一块木头 { shape, area }，outward 是左右两边与下边缘向外移动的像素数，topInset 是上边缘向下移动的像素数
    const slab = ({ halfWidth, halfHeight }, outward, topInset) => ({
      shape: { x, y, halfWidth: halfWidth - Math.max(POOL.y - PIXEL, halfHeight) * LEAN + outward, lean: LEAN },
      area: { top: top + PIXEL + topInset, bottom: y + halfHeight + outward },
    });
    const fill = (color, { shape, area }) => fillSlanted(context, color, shape, area);
    const [level, inner] = POOL.levels;
    const outer = { ...level, halfHeight: POOL_HALF_HEIGHT };
    const edge = slab(outer, 0, 0);
    fill(colors.coralWall1, edge);
    fill(colors[outer.step], slab(outer, -LINE, LINE));
    if (!isWeak) fill(colors[inner.step], slab(inner, growth, LINE));
    fill(colors.cream, { ...edge, area: { top, bottom: top + PIXEL } });
    fillSeams(context, colors, { seamY });
  },

  footlights(context, colors, { phase, top, bottom }) {
    for (let index = 0; index < FOOTLIGHT_COUNT; index += 1) {
      const left = index * PIXEL * 4;
      context.fillStyle = isFootlightLit(index, phase) ? colors.cream : colors.grey;
      context.beginPath();
      context.moveTo(left, bottom);
      context.lineTo(left + PIXEL, top);
      context.lineTo(left + 2 * PIXEL, bottom);
      context.fill();
    }
  },
};

export const loudSlant = createStreetLook({
  id: 'loud-slant',
  nameKey: 'lookLoudSlant',
  inks: {
    navy: '#14062b',
    coral: '#ffa51f',
    mint: '#5ff2ea',
    cream: '#fff7dc',
    grey: '#4a1a9e',
    slate: '#b09ef2',
    wood: '#8a0f5a',
  },
  steps: {
    wall: '#6526d2',
    wallStripe: '#5a1fc0',
    house: '#37166e',
    houseFar: '#220d47',
    coralWall1: '#d92f86',
    coralWall2: '#ff6a2b',
    mintWall1: '#2f6bf0',
    mintWall2: '#17b4e6',
    creamWall: '#a878e8',
    wood1: '#960f62',
    wood2: '#9f1168',
    personShade: '#7a5fd0',
    personDeep: '#5a3fb0',
    personCoral1: '#ee6a8a',
    personCoral2: '#ff8a4a',
    personCoral3: '#ffc05a',
    personMint1: '#6fa2ff',
    personMint2: '#5cc8ff',
    personMint3: '#9cfff4',
    quietCoral: '#c9741c',
    quietMint: '#2a7f92',
    wildFlesh1: '#cf7a14',
    wildFlesh2: '#a8520f',
    meterRest: '#b7a6cf',
  },
  personStyle: { shadow: 8, rows: false },
  lightShape: beamShape,
  parts,
});
