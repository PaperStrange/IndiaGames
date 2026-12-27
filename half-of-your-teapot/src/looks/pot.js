// 茶壶的图形，三个 look 共用它，颜色来自每个 look 的 roles。
// 两个茶壶一个高、一个扁，壶嘴朝着相反的方向，玩家 2 的碎片上有一个圆点，所以识别玩家与碎片不依赖颜色。
//
// appearance 是茶壶此刻的样子：
//   slots  24 个位置，null 是缺口，数值是这块碎片原来属于哪个玩家（见 src/rules.js）
//   drops  身上的蜜滴，0 到 3
//   lid    'closed'、'left'、'right' 或 'open'：盖着、向左或者向右翘起（盖子在响）、升起（发光）
const SIZE = 136;
export const POT_FIGURE = { width: SIZE, height: SIZE, centre: { x: SIZE / 2, y: 64 } };

const SHAPES = [
  { radiusX: 30, radiusY: 42, spoutSide: 1, legX: 25, footY: 66 },
  { radiusX: 47, radiusY: 28, spoutSide: -1, legX: 32, footY: 56 },
];

// 位置 0 到 15 在外圈，16 到 23 在内圈。from 与 to 是半径的比例
const RINGS = [
  { count: 16, from: 0.6, to: 1 },
  { count: 8, from: 0.14, to: 0.54 },
];
const PIECE_GAP_RADIANS = 0.05;
const ARC_POINTS = 4;
const EDGE_WIDTH = 4;
const FRAME_WIDTH = 7;
const SEAM_WIDTH = 2.5;
const DROP_RADIUS = 6;
const DROP_X = [-13, 0, 13];
const DROP_GAP = 11;
const LID_ANGLES = { closed: 0, left: -0.4, right: 0.4, open: 0 };
const LID_LIFTS = { closed: 0, left: 5, right: 5, open: 9 };

const PIECE_ROLES = ['pieceOne', 'pieceTwo'];

const { centre } = POT_FIGURE;

function tracePoints(context, points) {
  context.beginPath();
  points.forEach(([x, y], index) => (index === 0 ? context.moveTo(x, y) : context.lineTo(x, y)));
  context.closePath();
}

function pieceCorners({ radiusX, radiusY }, slot) {
  const isOuter = slot < RINGS[0].count;
  const { count, from, to } = RINGS[isOuter ? 0 : 1];
  const position = isOuter ? slot : slot - RINGS[0].count;
  const start = (position / count) * Math.PI * 2 - Math.PI / 2 + PIECE_GAP_RADIANS;
  const length = (Math.PI * 2) / count - 2 * PIECE_GAP_RADIANS;
  const pointAt = (share, radius) => {
    const angle = start + share * length;
    return [centre.x + Math.cos(angle) * radius * radiusX, centre.y + Math.sin(angle) * radius * radiusY];
  };
  const shares = Array.from({ length: ARC_POINTS }, (unused, index) => index / (ARC_POINTS - 1));
  return [...shares.map((share) => pointAt(share, to)), ...shares.toReversed().map((share) => pointAt(share, from))];
}

function drawBody(context, colors, { radiusX, radiusY }, outlineWidth) {
  context.beginPath();
  context.ellipse(centre.x, centre.y, radiusX, radiusY, 0, 0, Math.PI * 2);
  context.lineWidth = outlineWidth + EDGE_WIDTH;
  context.strokeStyle = colors.edge;
  context.stroke();
  context.lineWidth = outlineWidth;
  context.strokeStyle = colors.frame;
  context.stroke();
  context.fillStyle = colors.hollow;
  context.fill();
}

function drawPiece(context, colors, shape, slot, origin, owner) {
  const corners = pieceCorners(shape, slot);
  tracePoints(context, corners);
  context.fillStyle = colors.pieces[origin];
  context.fill();
  if (origin === 1) {
    const middle = [0, 1].map((axis) => corners.reduce((sum, corner) => sum + corner[axis], 0) / corners.length);
    context.fillStyle = colors.hollow;
    context.beginPath();
    context.arc(middle[0], middle[1], 1.8, 0, Math.PI * 2);
    context.fill();
  }
  if (origin === owner) return;
  context.lineWidth = SEAM_WIDTH;
  context.strokeStyle = colors.seam;
  tracePoints(context, corners);
  context.stroke();
}

// 把手、壶嘴与两条腿：没有碎片的茶壶只剩下它们与身体的轮廓
function drawFrame(context, colors, { radiusX, radiusY, spoutSide, legX, footY }) {
  const { x, y } = centre;
  const lines = () => {
    context.beginPath();
    for (const side of [-1, 1]) {
      context.moveTo(x + side * legX, y + radiusY * 0.4);
      context.lineTo(x + side * legX, y + footY);
      context.lineTo(x + side * (legX + 7), y + footY);
    }
    context.moveTo(x - spoutSide * radiusX, y - 13);
    context.arc(x - spoutSide * radiusX, y, 13, -Math.PI / 2, Math.PI / 2, spoutSide === 1);
    context.moveTo(x + spoutSide * (radiusX - 4), y + 6);
    context.lineTo(x + spoutSide * (radiusX + 8), y - 2);
    context.lineTo(x + spoutSide * (radiusX + 13), y - 18);
  };
  context.lineCap = 'round';
  context.lineJoin = 'round';
  for (const [width, color] of [[FRAME_WIDTH + EDGE_WIDTH, colors.edge], [FRAME_WIDTH, colors.frame]]) {
    lines();
    context.lineWidth = width;
    context.strokeStyle = color;
    context.stroke();
  }
  if (!colors.isHollowFrame) return;
  lines();
  context.lineWidth = FRAME_WIDTH - 4;
  context.strokeStyle = colors.hollow;
  context.stroke();
}

function drawLid(context, colors, { radiusX, radiusY }, lid) {
  const halfWidth = radiusX * 0.55;
  context.save();
  context.translate(centre.x, centre.y - radiusY + 5 - LID_LIFTS[lid]);
  context.rotate(LID_ANGLES[lid]);
  const trace = () => {
    context.beginPath();
    context.ellipse(0, 0, halfWidth, 9, 0, Math.PI, 0);
    context.closePath();
    context.moveTo(5, -11);
    context.arc(0, -11, 5, 0, Math.PI * 2);
  };
  trace();
  context.lineWidth = EDGE_WIDTH;
  context.strokeStyle = colors.edge;
  context.stroke();
  context.fillStyle = colors.frame;
  context.fill();
  context.restore();
}

function drawDrops(context, colors, { radiusY }, drops) {
  for (const offset of DROP_X.slice(0, drops)) {
    context.beginPath();
    context.arc(centre.x + offset, centre.y + radiusY + DROP_GAP, DROP_RADIUS, 0, Math.PI * 2);
    context.lineWidth = EDGE_WIDTH;
    context.strokeStyle = colors.edge;
    context.stroke();
    context.fillStyle = colors.honey;
    context.fill();
  }
}

// 玩家 index 的三种图形，roles 是 look 的 roles
export function createPot(index, roles) {
  const draw = (state) => (context, inks, { slots, drops, lid }) => {
    const shape = SHAPES[index];
    const pieces = PIECE_ROLES.map((role) => inks[roles[role]]);
    const colors = {
      pieces,
      frame: pieces[index],
      edge: inks[roles.edge],
      hollow: inks[roles.hollow],
      seam: inks[roles.seam],
      honey: inks[roles.honey],
      isHollowFrame: state === 'cooling',
    };
    context.clearRect(0, 0, SIZE, SIZE);
    drawFrame(context, colors, shape);
    drawBody(context, colors, shape, state === 'dash' ? 11 : 5);
    slots.forEach((origin, slot) => {
      if (origin !== null) drawPiece(context, colors, shape, slot, origin, index);
    });
    drawDrops(context, colors, shape, drops);
    drawLid(context, colors, shape, lid);
  };
  return { normal: draw('normal'), cooling: draw('cooling'), dash: draw('dash') };
}
