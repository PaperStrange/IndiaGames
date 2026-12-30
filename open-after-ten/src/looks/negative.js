// Negative：一夜冲洗成一张底片，街道是浅色的，光是里面深色的墨。
// 来历与每种颜色的对比度在 LOOK.md 的 L5。ink 与 step 的名称是 House lights 的，说明在 street.js；
// 所以这里 navy 是最浅的底色，cream 是最深的文字与光。
import { TUNING } from '../tuning.js';
import { createStreetLook, DOOR, drawDoor, fillOval, fillSeams, FULL_INKS, HOUSES, LEDGE, MORNING_LIGHT, PATCH, PATCH_STEPS, PIXEL, POOL, ROOF_SHAPES, STREET_PARTS } from './street.js';

const LINE = 4;
// 一块光里每一块亮着的方块是一个环。环的宽度在光缩小的时候按比例缩小；wideWidth 是走到外面去的那一个环的宽度，
// 一个环停留 stepSeconds
const RING = { width: 5, wideWidth: 8, stepSeconds: 0.125 };
// innerGrowth 到这么大的时候是光回来的一刻，每个环都变宽；更小的是呼吸，这里由走到外面去的环表示
const ALL_RINGS_GROWTH = 16;

const blocksOf = (litShare) => Math.round(litShare * TUNING.light.blocks);
// 最外面的一个环到中心的距离，面积与亮着的方块数成正比
const outerReachOf = ({ fullReach, litShare, outerShare }) => fullReach * Math.sqrt(litShare) * outerShare;

const ringShape = {
  hasWallGrid: false,
  momentOf({ litShare, innerGrowth }, seconds) {
    if (innerGrowth >= ALL_RINGS_GROWTH) return { innerGrowth, phase: null };
    // seconds 是 0 的时候画面站着不动，每个环的宽度相同
    return { innerGrowth: 0, phase: seconds === 0 ? null : Math.floor(seconds / RING.stepSeconds) % blocksOf(litShare) };
  },
  boundsOf(place) {
    const reach = outerReachOf(place) + 1;
    return { left: place.x - reach * PATCH.widthShare, right: place.x + reach * PATCH.widthShare, top: place.y - reach };
  },
};

// 矩形里面紧靠边缘的一圈线
function strokeInside(context, color, { left, top, width, height }) {
  context.strokeStyle = color;
  context.lineWidth = LINE;
  context.strokeRect(left + LINE / 2, top + LINE / 2, width - LINE, height - LINE);
}

const parts = {
  // 浅色的墙上，窗框与店门也是画出来的线
  window(context, colors, place) {
    STREET_PARTS.window(context, colors, place);
    strokeInside(context, colors.slate, place);
  },

  // 每座房子有一圈线。先画出向外扩大的外形，再画出房子，所以山墙与房子之间没有线
  houses(context, colors, { width }) {
    HOUSES.forEach(({ left, right, roof }, index) => {
      const shapes = [
        { left, top: roof, width: right - left, height: LEDGE.top - roof },
        ...ROOF_SHAPES.filter((shape) => shape.left >= left && shape.left < right && shape.ink !== 'grey'),
      ];
      context.fillStyle = colors.slate;
      for (const shape of shapes) context.fillRect(shape.left - LINE, shape.top - LINE, shape.width + 2 * LINE, shape.height + LINE);
      context.fillStyle = index % 2 === 0 ? colors.houseFar : colors.house;
      for (const shape of shapes) context.fillRect(shape.left, shape.top, shape.width, shape.height);
    });
    context.fillStyle = colors.slate;
    for (const { left, top, width: shapeWidth, height } of ROOF_SHAPES.filter(({ ink }) => ink === 'grey')) context.fillRect(left, top, shapeWidth, height);
    context.fillStyle = colors.grey;
    context.fillRect(0, LEDGE.top, width, LEDGE.height);
  },

  light(context, colors, { way, x, y, innerGrowth, isFullInk, phase, top, bottom, right, ...place }) {
    const [outer, inner] = PATCH_STEPS[way];
    const reach = outerReachOf(place);
    const blocks = blocksOf(place.litShare);
    fillOval(context, colors[isFullInk ? FULL_INKS[way] : outer], { x, y, halfWidth: reach * PATCH.widthShare, halfHeight: reach }, { top, bottom, right });
    context.strokeStyle = colors[inner];
    for (let ring = 1; ring <= blocks; ring += 1) {
      const ringReach = reach * Math.sqrt(ring / blocks);
      const isWide = innerGrowth >= ALL_RINGS_GROWTH || phase === ring - 1;
      const lineWidth = ((isWide ? RING.wideWidth : RING.width) * place.outerShare * place.fullReach) / PATCH.reach;
      context.lineWidth = lineWidth;
      context.beginPath();
      context.ellipse(x, y, ringReach * PATCH.widthShare - lineWidth / 2, ringReach - lineWidth / 2, 0, 0, 2 * Math.PI);
      context.stroke();
    }
  },

  lossColumn(context, colors, { x, top, bottom, width }) {
    context.fillStyle = colors.slate;
    context.fillRect(x - width / 2, top, width, bottom - top);
  },

  door(context, colors, { isLit, isMorning, growth, top, bottom, width: right }) {
    const { x, y, halfWidth, halfHeight } = MORNING_LIGHT;
    if (isMorning) fillOval(context, colors.creamWall, { x, y, halfWidth: halfWidth + growth, halfHeight: halfHeight + growth }, { top, bottom, right });
    drawDoor(context, colors, { isLit });
    strokeInside(context, colors.slate, DOOR);
  },

  // 两个椭圆，每个外面有一条线
  pool(context, colors, { x, growth, isWeak, top, bottom, width, seamY }) {
    const y = top + POOL.y;
    const area = { top: top + PIXEL, bottom, right: width };
    POOL.levels.slice(0, isWeak ? 1 : 2).forEach(({ step, halfWidth, halfHeight }, level) => {
      const size = { halfWidth: halfWidth + level * growth, halfHeight: halfHeight + level * growth };
      fillOval(context, colors.coralWall2, { x, y, ...size }, area);
      fillOval(context, colors[step], { x, y, halfWidth: size.halfWidth - LINE, halfHeight: size.halfHeight - LINE }, area);
    });
    fillOval(context, colors.cream, { x, y, ...POOL.levels[0] }, { top, bottom: top + PIXEL, right: width });
    fillSeams(context, colors, { seamY });
  },
};

export const negative = createStreetLook({
  id: 'negative',
  nameKey: 'lookNegative',
  inks: {
    navy: '#e4f59a',
    coral: '#c00f42',
    mint: '#1a53b0',
    cream: '#1c0b38',
    grey: '#ffc4dc',
    slate: '#7a6d94',
    wood: '#ffd3e2',
  },
  steps: {
    wall: '#d6e58e',
    house: '#b9c58a',
    houseFar: '#c8d68c',
    coralWall1: '#e9b48a',
    coralWall2: '#d9566a',
    mintWall1: '#a3c9b4',
    mintWall2: '#5b8fc4',
    creamWall: '#aeb886',
    wood1: '#fbc2d6',
    wood2: '#f5b0c9',
    personShade: '#82769b',
    personDeep: '#a49cb0',
    personCoral1: '#a84470',
    personCoral2: '#a8264f',
    personCoral3: '#8f0a34',
    personMint1: '#4a68a8',
    personMint2: '#2f55a4',
    personMint3: '#123c8c',
    quietCoral: '#dd8f7a',
    quietMint: '#9bbfae',
    wildFlesh1: '#dd8079',
    wildFlesh2: '#eba98c',
    meterRest: '#6c695f',
  },
  personStyle: { shadow: 0, rows: true },
  lightShape: ringShape,
  parts,
});
