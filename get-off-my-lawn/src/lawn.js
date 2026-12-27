import { cellFrame, LAWN_TEXTURE, PALETTE, SIGN_TEXTURES } from './art.js';
import { GROWTH_STAGES } from './looks/lawn-cells.js';
import { clamp, colourAhead, holeSteps } from './rules.js';
import { STEPS_PER_SECOND } from './steps.js';
import { TUNING } from './tuning.js';

// 草坪的画面：每个格子一个 image，洞的四周一圈发光的线，洞的中央一个标记说明它属于谁。
// 线与洞里的草使用洞现在闭合时会变成的颜色；两种颜色一样多时线是 role figure 的颜色，由短线组成，洞里没有草。
const RIM_WIDTH = 7;
const FRESH_SECONDS = 0.45;
const SIGN_MARGIN = 26;
// 标记在草坪的上面，在园丁的下面
export const SIGN_DEPTH = 1;

const { left, top, columns, rows, cellSize } = TUNING.field;
const placeOf = (cell) => ({ x: left + (cell % columns) * cellSize, y: top + Math.floor(cell / columns) * cellSize });

// 洞的中心可以在草坪外面，它的标记总是留在草坪里面
export const keepOnLawn = ({ x, y }) => ({
  x: clamp(x, left + SIGN_MARGIN, left + columns * cellSize - SIGN_MARGIN),
  y: clamp(y, top + SIGN_MARGIN, top + rows * cellSize - SIGN_MARGIN),
});

// 洞四周的线，每一项是 { x1, y1, x2, y2 }：洞的每个格子在与洞外相邻的每一边画一条，画在格子的里面。
// ahead 是洞现在闭合时的颜色，那时线是完整的；ahead 是 null 时每一边只画中间的 DASH_LENGTH，所以两种颜色一样多的洞看得出来
const DASH_LENGTH = 20;
export function rimLines(open, holeId, ahead) {
  const inset = RIM_WIDTH / 2;
  const [start, end] = ahead === null ? [(cellSize - DASH_LENGTH) / 2, (cellSize + DASH_LENGTH) / 2] : [0, cellSize];
  const lines = [];
  open.forEach((cellHoleId, cell) => {
    if (cellHoleId !== holeId) return;
    const { x, y } = placeOf(cell);
    const column = cell % columns;
    const isOutside = (neighbour, isOnLawn) => !isOnLawn || open[neighbour] !== holeId;
    const addLevelLine = (lineY) => lines.push({ x1: x + start, y1: lineY, x2: x + end, y2: lineY });
    const addUprightLine = (lineX) => lines.push({ x1: lineX, y1: y + start, x2: lineX, y2: y + end });
    if (isOutside(cell - columns, cell >= columns)) addLevelLine(y + inset);
    if (isOutside(cell + columns, cell + columns < open.length)) addLevelLine(y + cellSize - inset);
    if (isOutside(cell - 1, column > 0)) addUprightLine(x + inset);
    if (isOutside(cell + 1, column < columns - 1)) addUprightLine(x + cellSize - inset);
  });
  return lines;
}

// 一局结束时的草坪与站在上面的两个园丁，缩小成一幅图，中心在 x 与 y。lawn 是 rules.js 的 roundResult 里的 lawn，
// poses[index] 是玩家 index 的 texture
export function addLawnPicture(scene, { owner, gardeners }, { x, y, scale, poses }) {
  const centreX = left + (columns * cellSize) / 2;
  const centreY = top + (rows * cellSize) / 2;
  const cells = owner.map((player, cell) => {
    const place = placeOf(cell);
    return scene.make.image({ x: place.x - centreX, y: place.y - centreY, key: LAWN_TEXTURE, frame: cellFrame({ owner: player }), origin: 0, add: false });
  });
  const figures = gardeners.map((gardener, index) =>
    scene.make.image({ x: gardener.x - centreX, y: gardener.y - centreY, key: poses[index], add: false }),
  );
  return scene.add.container(x, y, [...cells, ...figures]).setScale(scale);
}

// 在背景之后、其他图形之前调用。返回 { show, freshen, signs }：show(round) 画出这一刻的草坪；
// freshen(cells) 让这些格子明亮 FRESH_SECONDS 秒；signs 是一个 Map，从洞的 id 到它中央的标记
export function addLawn(scene, round) {
  const images = round.owner.map((owner, cell) => {
    const { x, y } = placeOf(cell);
    return scene.add.image(x, y, LAWN_TEXTURE, cellFrame({ owner })).setOrigin(0, 0);
  });
  const rims = scene.add.graphics();
  const signs = new Map();
  // freshUntil[cell] 是格子的明亮结束的那一步
  const freshUntil = round.owner.map(() => 0);
  let latest = round;

  const drawRim = (open, hole, ahead) => {
    rims.lineStyle(RIM_WIDTH, ahead === null ? PALETTE.figure : [PALETTE.playerOne, PALETTE.playerTwo][ahead]);
    for (const { x1, y1, x2, y2 } of rimLines(open, hole.id, ahead)) rims.lineBetween(x1, y1, x2, y2);
  };

  const showSigns = (holes) => {
    for (const [id, sign] of signs) {
      if (holes.some((hole) => hole.id === id)) continue;
      sign.destroy();
      signs.delete(id);
    }
    for (const hole of holes) {
      if (signs.has(hole.id)) continue;
      const { x, y } = keepOnLawn(hole);
      signs.set(hole.id, scene.add.image(x, y, SIGN_TEXTURES[hole.player]).setDepth(SIGN_DEPTH));
    }
  };

  const show = (shown) => {
    latest = shown;
    const { owner, open, holes, stepCount } = shown;
    rims.clear();
    const holeKinds = new Map();
    for (const hole of holes) {
      const ahead = colourAhead(shown, hole, TUNING);
      const age = (stepCount - hole.bornAtStep) / holeSteps(TUNING);
      holeKinds.set(hole.id, { ahead, stage: Math.min(GROWTH_STAGES, 1 + Math.floor(age * GROWTH_STAGES)) });
      drawRim(open, hole, ahead);
    }
    images.forEach((image, cell) => {
      const kind = open[cell] === 0 ? { owner: owner[cell], isFresh: freshUntil[cell] > stepCount } : holeKinds.get(open[cell]);
      const frame = cellFrame(kind);
      if (image.frame.name !== frame) image.setFrame(frame);
    });
    showSigns(holes);
  };

  const freshen = (cells) => {
    for (const cell of cells) freshUntil[cell] = latest.stepCount + Math.round(FRESH_SECONDS * STEPS_PER_SECOND);
    show(latest);
  };

  show(round);
  return { show, freshen, signs };
}
