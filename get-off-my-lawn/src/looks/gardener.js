// 两个园丁的图形，全部 look 共用它，颜色来自每个 look 的 roles。
// 玩家 1 又高又窄，戴尖帽子；玩家 2 又矮又宽，戴宽边帽子，所以识别玩家不依赖颜色。
// 每个图形从外到内是一圈 role hole 的深色（下面叫 edge）与一圈 role figure 的浅色，然后才是衣服的颜色：草坪上与洞里都看得出边缘。
const SIZE = 120;
export const GARDENER_FIGURE = { width: SIZE, height: SIZE, centre: { x: SIZE / 2, y: SIZE / 2 } };

const EDGE_WIDTH = 17;
const RING_WIDTH = 8;
const ARM_WIDTH = 7;

const polygon = (points) => {
  const path = new Path2D();
  points.forEach(([x, y], index) => (index === 0 ? path.moveTo(x, y) : path.lineTo(x, y)));
  path.closePath();
  return path;
};
const ellipse = (x, y, radiusX, radiusY) => {
  const path = new Path2D();
  path.ellipse(x, y, radiusX, radiusY, 0, 0, Math.PI * 2);
  return path;
};

// hat 与 clothes 使用玩家的颜色，face 使用 figure 的颜色，eyes 使用 edge 的颜色。
// tools 是手与剪刀，每一项是一条折线：平时拿在身边，撕洞的那一刻伸出去
const SHAPES = [
  () => ({
    hat: [polygon([[60, 14], [77, 50], [43, 50]])],
    face: [ellipse(60, 57, 13, 10)],
    clothes: [polygon([[48, 66], [72, 66], [77, 100], [43, 100]])],
    eyes: [ellipse(55, 56, 2.5, 3), ellipse(65, 56, 2.5, 3)],
    tools: { ready: [[[72, 72], [82, 62], [82, 48]]], acting: [[[72, 72], [90, 54], [96, 34]], [[48, 72], [30, 54], [24, 34]]] },
    tumbleAngle: Math.PI / 2,
  }),
  () => ({
    hat: [ellipse(60, 48, 43, 9), ellipse(60, 41, 21, 12)],
    face: [ellipse(60, 60, 19, 10)],
    clothes: [polygon([[40, 68], [80, 68], [88, 86], [32, 86]])],
    eyes: [ellipse(53, 60, 2.5, 3), ellipse(67, 60, 2.5, 3)],
    tools: { ready: [[[36, 76], [22, 72], [16, 62]]], acting: [[[38, 76], [20, 80], [10, 70]], [[82, 76], [100, 80], [110, 70]]] },
    tumbleAngle: -Math.PI / 2,
  }),
];

function drawStars(context, colors) {
  for (const [x, y] of [[26, 22], [94, 22]]) {
    const points = Array.from({ length: 8 }, (unused, index) => {
      const radius = index % 2 === 0 ? 11 : 4;
      const angle = (index * Math.PI) / 4;
      return [x + Math.sin(angle) * radius, y - Math.cos(angle) * radius];
    });
    const star = polygon(points);
    context.lineWidth = 5;
    context.strokeStyle = colors.edge;
    context.stroke(star);
    context.fillStyle = colors.figure;
    context.fill(star);
  }
}

function drawBody(context, colors, shape, state) {
  const { hat, face, clothes, eyes, tools } = shape;
  const lines = { normal: tools.ready, acting: tools.acting, cooling: [], tumbling: [] }[state];
  const arms = lines.map((points) => {
    const path = new Path2D();
    points.forEach(([x, y], index) => (index === 0 ? path.moveTo(x, y) : path.lineTo(x, y)));
    return path;
  });
  context.lineJoin = 'round';
  context.lineCap = 'round';
  const outlines = [...hat, ...face, ...clothes];
  for (const [width, color] of [[EDGE_WIDTH, colors.edge], [RING_WIDTH, colors.figure]]) {
    context.strokeStyle = color;
    context.lineWidth = width;
    for (const path of outlines) context.stroke(path);
    context.lineWidth = ARM_WIDTH + (width === EDGE_WIDTH ? EDGE_WIDTH - RING_WIDTH : 0);
    for (const path of arms) context.stroke(path);
  }
  const fill = (paths, color) => {
    context.fillStyle = color;
    for (const path of paths) context.fill(path);
  };
  // 动作键还不能用的时候，园丁没有剪刀，衣服是深色的
  fill(clothes, state === 'cooling' ? colors.edge : colors.player);
  fill(face, colors.figure);
  fill(hat, colors.player);
  fill(eyes, colors.edge);
}

// 玩家 index 的四种图形，roles 是 look 的 roles
export function createGardener(index, roles) {
  const draw = (state) => (context, inks) => {
    const shape = SHAPES[index]();
    const colors = { player: inks[roles[index === 0 ? 'playerOne' : 'playerTwo']], edge: inks[roles.hole], figure: inks[roles.figure] };
    context.clearRect(0, 0, SIZE, SIZE);
    context.save();
    if (state === 'tumbling') {
      context.translate(SIZE / 2, SIZE / 2);
      context.rotate(shape.tumbleAngle);
      context.translate(-SIZE / 2, -SIZE / 2);
    }
    drawBody(context, colors, shape, state);
    context.restore();
    if (state === 'tumbling') drawStars(context, colors);
  };
  return { normal: draw('normal'), cooling: draw('cooling'), acting: draw('acting'), tumbling: draw('tumbling') };
}
