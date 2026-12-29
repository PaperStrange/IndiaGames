// 两个告示牌上的小人。一个人是一个圆头、一条粗的身体、两条手臂与两条腿，姿势是一组关节角度。
// 这个文件只计算，draw 开头的函数才使用 Phaser Graphics。
//
// 角度的单位是度，从肩膀或者胯部量起：0 向下，90 朝向同伴，180 向上，负数背向同伴。lean 与 head 从竖直向上量起，正数朝向同伴。
// turn 在 -1 与 1 之间：1 表示同伴在画面的右边，-1 在左边，0 表示同伴在上方或者下方。小人像一张纸牌绕着竖直的轴转动，
// 只有朝向同伴的距离随 turn 变短，所以手的高度与 turn 无关。
// 位置的原点是脚底的中心，y 向下，与画面相同。

// 长度与宽度是 world 像素。edge 是图形外面一圈描边的宽度，shoulder 是肩膀到胯部的距离，neck 是头的圆心到肩膀的距离
const LIMBS = { arm: [32, 34], leg: [30, 30], shoulder: 36, neck: 37 };
export const FIGURES = [
  { fill: 'white', edgeInk: 'black', edge: 4, headRadius: 14, bodyWidth: 34, armWidth: 14, legWidth: 17, shoulderGap: 11, hipGap: 8 },
  { fill: 'black', edgeInk: 'white', edge: 6, headRadius: 12, bodyWidth: 28, armWidth: 11, legWidth: 14, shoulderGap: 9, hipGap: 8 },
];

// spin 把整个小人绕脚底转动，flat 是压扁之后剩下的高度的比例，这两项只用在摔倒的姿势里。
// pack 是玩家 2 的箱子离身体中线的距离，单位是 world 像素
const pose = (parts) => ({ lean: 0, head: 0, spin: 0, flat: 1, pack: 42, ...parts });
const LEGS_TOGETHER = [[-6, -6], [6, 6]];
const ARMS_LOW = [[12, 62], [18, 66]];
const ARMS_HIGH = [[136, 166], [142, 172]];

export const POSES = {
  stand: pose({ arms: ARMS_LOW, legs: LEGS_TOGETHER }),
  walkOne: pose({ lean: 4, arms: ARMS_LOW, legs: [[-30, -38], [34, 14]] }),
  walkTwo: pose({ lean: 2, arms: ARMS_LOW, legs: [[-4, -46], [8, 0]] }),
  // pull 是被同伴拖着的人：身体向后靠，脚跟顶住地面。push 是往前拖的人，身体朝着他自己走的方向，背向同伴
  pull: pose({ lean: -26, head: -10, arms: [[58, 66], [62, 70]], legs: [[26, 40], [40, 46]] }),
  tow: pose({ lean: -12, head: -20, arms: [[36, 60], [40, 64]], legs: [[-44, -30], [20, 4]] }),
  lifted: pose({ arms: ARMS_HIGH, legs: [[-10, -10], [10, 10]] }),
  tired: pose({ lean: 14, head: 34, arms: [[2, 14], [8, 20]], legs: [[-14, -4], [16, -8]] }),
  // 四种玻璃破碎的原因，每一种有自己的样子
  smashWorker: pose({ spin: -96, flat: 0.62, pack: 88, arms: [[-128, -128], [128, 128]], legs: [[-34, -34], [34, 34]] }),
  smashLow: pose({ lean: -10, head: 12, arms: [[-24, -10], [20, 40]], legs: [[84, 88], [98, 86]] }),
  smashTall: pose({ head: -22, arms: [[-172, -176], [172, 176]], legs: [[-12, -12], [12, 12]] }),
  smashSlide: pose({ lean: 8, head: 44, arms: [[22, 116], [36, 126]], legs: LEGS_TOGETHER }),
  cheer: pose({ lean: -4, head: -10, pack: 50, arms: [[-140, -152], [140, 152]], legs: [[-12, -12], [52, -10]] }),
};

export const SMASH_POSES = { worker: 'smashWorker', low: 'smashLow', tall: 'smashTall', slide: 'smashSlide' };

const mix = (from, to, share) => from + (to - from) * share;
const mixJoints = (from, to, share) => from.map((joints, side) => joints.map((angle, index) => mix(angle, to[side][index], share)));

export function mixPoses(from, to, share) {
  const values = Object.fromEntries(['lean', 'head', 'spin', 'flat', 'pack'].map((name) => [name, mix(from[name], to[name], share)]));
  return { ...values, arms: mixJoints(from.arms, to.arms, share), legs: mixJoints(from.legs, to.legs, share) };
}

// 抬着玻璃的姿势。legs 是 POSES 里的一个名称，腿与身体来自它；手臂按 height（0 到 1）从低处举到高处，两者可以同时发生
export function carryPose(legs, height) {
  const base = POSES[legs];
  return { ...base, arms: mixJoints(base.arms, ARMS_HIGH, height) };
}

const toRadians = (degrees) => (degrees * Math.PI) / 180;

// 正对画面的时候，腿仍然保留这个比例的步幅，看得出小人在走路
const SMALLEST_LEG_TURN = 0.45;

// 从 start 开始的两段线
function limb(start, angles, lengths, turn) {
  const points = [start];
  angles.forEach((angle, index) => {
    const { x, y } = points[index];
    points.push({ x: x + Math.sin(toRadians(angle)) * lengths[index] * turn, y: y + Math.cos(toRadians(angle)) * lengths[index] });
  });
  return points;
}

// 一个小人的全部部分，从后到前排列。每一项是 { layer, points, width, isClosed, ink }：
//   一条粗线，两端与关节都是圆的；一个点的线是一个圆；isClosed 的是填满的多边形，它的 width 是 0
//   layer 'body' 的部分连成一片，layer 'arm' 的部分有自己的描边，在身体前面也看得见；layer 'detail' 没有描边
// hands 是玻璃这一端所在的位置
export function layOutFigure(player, { lean, head, spin, flat, pack, arms, legs }, turn) {
  const figure = FIGURES[player];
  // 手臂向两侧摊开的姿势正对画面，它们不随 turn 变窄
  const isSpread = arms[0][0] < -90;
  const armTurn = isSpread ? Math.sign(turn || 1) : turn;
  const legTurn = isSpread ? armTurn : Math.sign(turn || 1) * Math.max(Math.abs(turn), SMALLEST_LEG_TURN);
  const sides = [-1, 1];

  const hip = { x: 0, y: 0 };
  const shoulder = { x: Math.sin(toRadians(lean)) * LIMBS.shoulder * turn, y: -Math.cos(toRadians(lean)) * LIMBS.shoulder };
  const skull = {
    x: shoulder.x + Math.sin(toRadians(lean + head)) * LIMBS.neck * turn,
    y: shoulder.y - Math.cos(toRadians(lean + head)) * LIMBS.neck,
  };
  const legLines = legs.map((angles, side) => limb({ x: sides[side] * figure.hipGap * legTurn, y: 0 }, angles, LIMBS.leg, legTurn));
  const armLines = arms.map((angles, side) => limb({ x: shoulder.x + sides[side] * figure.shoulderGap * Math.sign(turn || 1), y: shoulder.y }, angles, LIMBS.arm, armTurn));

  const parts = [];
  const add = (layer, points, width, more = {}) => parts.push({ layer, points, width, isClosed: false, ink: figure.fill, ...more });

  const along = { x: shoulder.x - hip.x, y: shoulder.y - hip.y };
  if (player === 1) {
    // 背上的箱子：从侧面看是窄的，从正面看比身体宽
    const halfWidth = 21 + 27 * (1 - armTurn * armTurn);
    const middle = { x: hip.x + along.x * 0.55 - pack * armTurn, y: hip.y + along.y * 0.55 };
    const place = (x, y) => ({ x: middle.x + x, y: middle.y + y });
    add('body', [place(-halfWidth, -31), place(halfWidth, -31), place(halfWidth, 31), place(-halfWidth, 31)], 0, { isClosed: true });
    add('body', [place(-8, -31), place(-8, -40), place(8, -40), place(8, -31)], 5);
    for (const at of [-0.55, 0.55]) add('detail', [place(halfWidth * at, -26), place(halfWidth * at, 26)], 4, { ink: 'white' });
  }
  for (const points of legLines) add('body', points, figure.legWidth);
  add('body', [hip, shoulder], figure.bodyWidth);
  add('body', [skull], figure.headRadius * 2);
  if (player === 0) {
    // 安全帽：半个圆加上一条伸向前方的帽檐，帽檐与脸之间是一条黑线
    const tilt = toRadians(lean + head) * turn;
    const place = (x, y) => ({ x: skull.x + x * Math.cos(tilt) - y * Math.sin(tilt), y: skull.y + x * Math.sin(tilt) + y * Math.cos(tilt) });
    const dome = Array.from({ length: 13 }, (unused, index) => {
      const angle = Math.PI + (index * Math.PI) / 12;
      return place(Math.cos(angle) * 19, Math.sin(angle) * 19 - 1);
    });
    add('body', dome, 0, { isClosed: true });
    add('body', [place(-20 + 6 * turn, -3), place(20 + 6 * turn, -3)], 6);
    add('detail', [place(-13, 2.5), place(13, 2.5)], 3, { ink: 'black' });
  }
  for (const points of armLines) add('arm', points, figure.armWidth);

  // 最低的部分站在地面上，摔倒的时候也是这样
  const spinAngle = toRadians(spin) * Math.sign(turn || 1);
  const roll = ({ x, y }) => ({ x: x * Math.cos(spinAngle) - y * Math.sin(spinAngle), y: (x * Math.sin(spinAngle) + y * Math.cos(spinAngle)) * flat });
  const rolled = parts.map((part) => ({ ...part, points: part.points.map(roll) }));
  const lowest = Math.max(...rolled.filter(({ layer }) => layer === 'body').flatMap(({ points, width }) => points.map(({ y }) => y + width / 2)));
  // 躺着的小人以身体的中间为中心，站着的以胯部为中心
  const middleX = spin === 0 ? 0 : roll(shoulder).x;
  const settle = ({ x, y }) => ({ x: x - middleX, y: y - lowest });
  const palms = armLines.map((points) => settle(roll(points[2])));
  return {
    parts: rolled.map((part) => ({ ...part, points: part.points.map(settle) })),
    hands: { x: (palms[0].x + palms[1].x) / 2, y: (palms[0].y + palms[1].y) / 2 },
    head: settle(roll(skull)),
  };
}

// 粗线的两端与关节是圆的
export function drawThickLine(graphics, color, points, width) {
  graphics.lineStyle(width, color);
  points.slice(1).forEach((point, index) => graphics.lineBetween(points[index].x, points[index].y, point.x, point.y));
  graphics.fillStyle(color);
  for (const { x, y } of points) graphics.fillCircle(x, y, width / 2);
}

function drawPart(graphics, color, { points, width, isClosed }, growth) {
  if (isClosed) graphics.fillStyle(color).fillPoints(points, true);
  const line = isClosed ? [...points, points[0]] : points;
  const lineWidth = width + growth * 2;
  if (lineWidth > 0) drawThickLine(graphics, color, line, lineWidth);
}

// 把一个小人画进 graphics，脚底的中心在 x 与 y。inks 是 { 名称: 0xrrggbb }。返回 hands，玻璃的这一端就放在那里
export function drawFigure(graphics, inks, player, figurePose, turn, x, y) {
  const { edge, edgeInk } = FIGURES[player];
  const { parts, hands, head } = layOutFigure(player, figurePose, turn);
  const move = (point) => ({ x: point.x + x, y: point.y + y });
  const placed = parts.map((part) => ({ ...part, points: part.points.map(move) }));
  for (const layer of ['body', 'arm']) {
    const members = placed.filter((part) => part.layer === layer);
    for (const part of members) drawPart(graphics, inks[edgeInk], part, edge);
    for (const part of members) drawPart(graphics, inks[part.ink], part, 0);
    if (layer === 'body') for (const part of placed.filter((other) => other.layer === 'detail')) drawPart(graphics, inks[part.ink], part, 0);
  }
  return { hands: move(hands), head: move(head) };
}
