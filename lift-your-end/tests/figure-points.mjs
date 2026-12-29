// 从姿势的数据算出人的几个位置应该是什么颜色：头顶、脸与两只手。look-browser.mjs 把它们与画出来的像素比较
import { CARRYING_BODIES, FIGURES, layOutCarrying, layOutFigure, POSES } from '../src/sign-figures.js';

export function distanceToSegment(x, y, from, to) {
  const [deltaX, deltaY] = [to.x - from.x, to.y - from.y];
  const length = deltaX * deltaX + deltaY * deltaY;
  const share = length === 0 ? 0 : Math.min(1, Math.max(0, ((x - from.x) * deltaX + (y - from.y) * deltaY) / length));
  return Math.hypot(x - from.x - deltaX * share, y - from.y - deltaY * share);
}

function isInsidePolygon(x, y, points) {
  return points.reduce((isInside, from, index) => {
    const to = points[(index + 1) % points.length];
    const crosses = from.y > y !== to.y > y && x < from.x + ((to.x - from.x) * (y - from.y)) / (to.y - from.y);
    return crosses ? !isInside : isInside;
  }, false);
}

function covers({ points, width, isClosed }, growth, x, y) {
  if (isClosed && isInsidePolygon(x, y, points)) return true;
  const line = isClosed ? [...points, points[0]] : points;
  return line.some((to, index) => distanceToSegment(x, y, line[Math.max(0, index - 1)], to) <= width / 2 + growth);
}

// 一个姿势画在街上的全部部分，人面向右：抬着玻璃的姿势是 texture 里的身体加上另外画的手臂，其余的姿势有自己的手臂
function layOutDrawn(player, name) {
  if (!Object.hasOwn(CARRYING_BODIES, name)) {
    const { parts, head } = layOutFigure(player, POSES[name === 'mark' ? 'stand' : name], 1);
    return { parts, head, arms: parts.filter(({ layer }) => layer === 'arm') };
  }
  const { parts, head } = layOutFigure(player, POSES[CARRYING_BODIES[name]], 1);
  const strain = name === 'pull' || name === 'tow' ? name : 'stand';
  const { arms } = layOutCarrying(player, name.startsWith('lift') ? 1 : 0, 1, strain);
  return { parts: [...parts.filter(({ layer }) => layer !== 'arm'), ...arms], head, arms };
}

// 一个位置上最后画出的 ink，画的顺序与 paintParts 相同。没有画到的位置是 null
function topInk(player, parts, x, y) {
  const { edge, edgeInk } = FIGURES[player];
  let ink = null;
  for (const layer of ['body', 'arm']) {
    const members = parts.filter((part) => part.layer === layer);
    if (members.some((part) => covers(part, edge, x, y))) ink = edgeInk;
    for (const part of members) if (covers(part, 0, x, y)) ink = part.ink;
    if (layer === 'body') for (const part of parts) if (part.layer === 'detail' && covers(part, 0, x, y)) ink = part.ink;
  }
  return ink;
}

// 离开颜色的交界处至少这么多 world 像素，那里的像素没有过渡色
const CLEARANCE = 1.5;
const AROUND = [[0, 0], [CLEARANCE, 0], [-CLEARANCE, 0], [0, CLEARANCE], [0, -CLEARANCE]];

// 从 start 沿着 direction 找到第一个四周颜色相同的位置
function clearPlace(player, parts, start, direction, farthest) {
  for (let distance = 0; distance <= farthest; distance += 0.5) {
    const [x, y] = [start.x + direction.x * distance, start.y + direction.y * distance];
    const inks = AROUND.map(([besideX, besideY]) => topInk(player, parts, x + besideX, y + besideY));
    if (inks.every((ink) => ink === inks[0])) return { x, y, ink: inks[0] };
  }
  throw new Error(`no place of one colour within ${farthest} px of ${start.x}, ${start.y}`);
}

// 每一项是 { name, x, y, ink }，x 与 y 从脚底的中心量起，人面向右。脸在头的圆心与肩膀之间，头顶在圆心的另一边；
// isFaceFree 说明脸上没有手臂经过
export function listFigurePoints(player, pose) {
  const { parts, head, arms } = layOutDrawn(player, pose);
  const { bodyWidth, fill, headRadius } = FIGURES[player];
  const shoulder = parts.find(({ width, points }) => width === bodyWidth && points.length === 2).points[1];
  const neck = Math.hypot(shoulder.x - head.x, shoulder.y - head.y);
  const down = { x: (shoulder.x - head.x) / neck, y: (shoulder.y - head.y) / neck };
  const up = { x: -down.x, y: -down.y };
  const faceStart = { x: head.x + down.x * 6, y: head.y + down.y * 6 };
  const face = clearPlace(player, parts, faceStart, down, headRadius - 6);
  const crownStart = { x: head.x + up.x * 7, y: head.y + up.y * 7 };
  const hands = arms.map(({ points }, side) => ({ name: `hand ${side + 1}`, ...clearPlace(player, parts, points[2], up, FIGURES[player].armWidth) }));
  return { points: [{ name: 'head', ...clearPlace(player, parts, crownStart, up, headRadius) }, { name: 'face', ...face }, ...hands], isFaceFree: face.ink === fill };
}
