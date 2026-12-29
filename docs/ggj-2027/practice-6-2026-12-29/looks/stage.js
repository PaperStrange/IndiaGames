// 三个 look 共用的场地、人形与时间线。每个 look 的文件把自己放进 LOOKS。
const WORLD = { width: 1280, height: 720 };
const FIELD = { left: 30, right: 1250, top: 166, bottom: 590 };
const ROOM = { left: 460, right: 820, top: 268, bottom: 488 };
const FIRE = { x: 640, y: 378 };
const OPENING_HALF = 32;
const DOORWAYS = { left: 302, right: 454 };
const HOLE = { x: 820, y: 345, half: 42 };
const WALL_WIDTH = 18;

const WORDS = {
  goal: 'Be alone by the fire. Throw the other one through the wall!',
  lesson: 'Hold your key to run up. Let go to dash!',
  warm: 'warm',
};

const LOOKS = [];

// 测量脚本读取这一帧画出的每段文字：{ content, x, y, width, height, size, ink }
let drawnTexts = [];

function drawText(context, { content, x, y, size, ink, font, align = 'center', isHidden = false }) {
  context.font = `bold ${size}px ${font}`;
  context.textAlign = align;
  context.textBaseline = 'middle';
  const metrics = context.measureText(content);
  drawnTexts.push({
    content,
    x: x - metrics.actualBoundingBoxLeft,
    y: y - metrics.actualBoundingBoxAscent,
    width: metrics.actualBoundingBoxLeft + metrics.actualBoundingBoxRight,
    height: metrics.actualBoundingBoxAscent + metrics.actualBoundingBoxDescent,
    size,
    ink,
  });
  if (isHidden) return;
  context.fillStyle = ink;
  context.fillText(content, x, y);
}

// ---- 人形 ----
// 原点是站位的中心，面向右。'long' 高而窄，头发竖起；'round' 矮而宽，头上有两个发髻。
const BUILDS = {
  long: { limbWidth: 9, hip: 7, hipY: 16, footY: 44, shoulder: 9, shoulderY: -10, reach: 32, leg: 44 },
  round: { limbWidth: 14, hip: 13, hipY: 24, footY: 42, shoulder: 20, shoulderY: 2, reach: 20, leg: 28 },
};

function limbsOf(build, pose, phase) {
  const { hip, hipY, footY, shoulder, shoulderY, reach } = BUILDS[build];
  const swing = pose === 'walk' ? Math.sin(phase * 14) * 12 : 0;
  const armEnds = {
    stand: [[-shoulder - reach * 0.6, shoulderY + reach * 0.7], [shoulder + reach * 0.6, shoulderY + reach * 0.7]],
    walk: [[-shoulder - reach * 0.7, shoulderY + reach * 0.4 + swing], [shoulder + reach * 0.7, shoulderY + reach * 0.4 - swing]],
    runup: [[-shoulder - reach * 0.8, shoulderY - reach * 0.2], [shoulder + reach * 0.3, shoulderY + reach * 0.6]],
    dash: [[shoulder + reach * 0.9, shoulderY - 6], [shoulder + reach, shoulderY + 8]],
    glow: [[shoulder + reach * 0.8, shoulderY + 4], [shoulder + reach * 0.9, shoulderY + 18]],
    fly: [[-shoulder - reach, shoulderY - reach * 0.6], [shoulder + reach, shoulderY - reach * 0.6]],
  }[pose];
  const spread = { stand: 4, walk: 4, runup: 12, dash: 14, glow: 4, fly: 18 }[pose];
  const legs = [-1, 1].map((side) => {
    const footX = side * (hip + spread) + (side < 0 ? swing : -swing);
    return [[side * hip, hipY], [footX, footY], [footX + (pose === 'fly' ? side * 9 : 9), footY]];
  });
  const arms = armEnds.map((end, index) => [[(index === 0 ? -1 : 1) * shoulder, shoulderY], end]);
  return [...arms, ...legs];
}

const HEADS = { long: { x: 3, y: -34, rx: 13, ry: 17 }, round: { x: 3, y: -20, rx: 20, ry: 18 } };

function bodyShapes(build) {
  const head = new Path2D();
  const { x, y, rx, ry } = HEADS[build];
  head.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
  const torso = new Path2D();
  const hair = new Path2D();
  const shorts = new Path2D();
  if (build === 'long') {
    torso.roundRect(-12, -20, 24, 38, 7);
    hair.addPath(new Path2D('M -11 -40 L -17 -60 L -5 -52 L -2 -68 L 6 -53 L 16 -65 L 17 -40 Q 3 -52 -11 -40 Z'));
    shorts.addPath(new Path2D('M -14 5 H 14 L 15 25 H 3 L 0 17 L -3 25 H -15 Z'));
  } else {
    torso.ellipse(0, 11, 27, 21, 0, 0, Math.PI * 2);
    hair.ellipse(-13, -38, 10, 10, 0, 0, Math.PI * 2);
    hair.ellipse(19, -38, 10, 10, 0, 0, Math.PI * 2);
    hair.addPath(new Path2D('M -17 -22 Q -14 -39 3 -39 Q 20 -39 23 -22 Q 3 -34 -17 -22 Z'));
    shorts.addPath(new Path2D('M -27 11 H 27 Q 26 30 16 33 L 3 33 L 0 27 L -3 33 L -16 33 Q -26 30 -27 11 Z'));
  }
  return { head, torso, hair, shorts };
}

const SHAPES = { long: bodyShapes('long'), round: bodyShapes('round') };

function strokeLimbs(context, limbs, width, ink) {
  context.strokeStyle = ink;
  context.lineWidth = width;
  context.lineCap = 'round';
  context.lineJoin = 'round';
  for (const points of limbs) {
    context.beginPath();
    points.forEach(([x, y], index) => (index === 0 ? context.moveTo(x, y) : context.lineTo(x, y)));
    context.stroke();
  }
}

// 长人的短裤有竖条，圆人的短裤有圆点，所以两个人不只靠颜色区分
function drawShorts(context, build, { shorts, shortsMark }) {
  context.fillStyle = shorts;
  context.fill(SHAPES[build].shorts);
  context.fillStyle = shortsMark;
  if (build === 'long') for (const x of [-10, -2, 6]) context.fillRect(x, 7, 4, 12);
  else {
    for (const [x, y] of [[-17, 18], [-6, 22], [6, 18], [17, 22]]) {
      context.beginPath();
      context.arc(x, y, 3, 0, Math.PI * 2);
      context.fill();
    }
  }
}

function drawFace(context, build, pose, { detail }) {
  const { x, y } = HEADS[build];
  context.fillStyle = detail;
  for (const offset of [1, 10]) {
    context.beginPath();
    context.arc(x + offset - 2, y - 3, pose === 'fly' ? 4 : 2.8, 0, Math.PI * 2);
    context.fill();
  }
  context.beginPath();
  if (pose === 'fly') context.ellipse(x + 4, y + 8, 4, 6, 0, 0, Math.PI * 2);
  else if (pose === 'glow') context.arc(x + 4, y + 3, 7, 0, Math.PI);
  else context.rect(x - 1, y + 5, 11, 3);
  context.fill();
}

// style 的每一项是一种 ink：fill、head、hair、shorts、shortsMark、detail；line 与 lineWidth 可以省略
function drawPerson(context, { build, pose, x, y, facing = 1, phase = 0 }, style) {
  const limbs = limbsOf(build, pose, phase);
  const { limbWidth } = BUILDS[build];
  const { head, torso, hair } = SHAPES[build];
  context.save();
  context.translate(x, y);
  context.scale(facing, 1);
  if (pose === 'fly') context.rotate(Math.PI / 2);
  if (pose === 'runup') context.rotate(-0.12);
  if (pose === 'dash') context.rotate(0.35);
  if (style.line) {
    strokeLimbs(context, limbs, limbWidth + style.lineWidth * 2, style.line);
    context.lineWidth = style.lineWidth * 2;
    for (const shape of [head, torso, hair, SHAPES[build].shorts]) context.stroke(shape);
  }
  strokeLimbs(context, limbs, limbWidth, style.fill);
  context.fillStyle = style.fill;
  context.fill(torso);
  drawShorts(context, build, style);
  context.fillStyle = style.head;
  context.fill(head);
  context.fillStyle = style.hair;
  context.fill(hair);
  drawFace(context, build, pose, style);
  context.restore();
}

// 只有轮廓的人形，用来画墙上的洞
function drawPersonShape(context, build, x, y, ink) {
  drawPerson(context, { build, pose: 'fly', x, y }, { fill: ink, head: ink, hair: ink, shorts: ink, shortsMark: ink, detail: ink });
}

// 雪面上露出的两条腿，原点在雪面上
function drawStuckLegs(context, build, x, y, kick, style) {
  const { limbWidth, hip, leg } = BUILDS[build];
  const limbs = [-1, 1].map((side) => {
    const bend = side * (hip + 9) + kick * 7;
    return [[side * hip, 0], [bend, -leg * 0.55], [side * (hip + 2) + kick * 10 * side, -leg], [side * (hip + 2) + kick * 10 * side + side * 13, -leg - 3]];
  });
  context.save();
  context.translate(x, y);
  if (style.line) strokeLimbs(context, limbs, limbWidth + style.lineWidth * 2, style.line);
  strokeLimbs(context, limbs, limbWidth, style.fill);
  context.translate(0, -12);
  context.scale(1, -1);
  context.beginPath();
  context.rect(-40, -24, 80, 60);
  context.clip();
  context.translate(0, -24);
  if (style.line) {
    context.strokeStyle = style.line;
    context.lineWidth = style.lineWidth * 2;
    context.stroke(SHAPES[build].shorts);
  }
  drawShorts(context, build, style);
  context.restore();
}

// ---- 墙 ----

// 每段墙是 [x, y, width, height]，门洞与身体撞出的洞不在里面
function wallPieces(isBroken) {
  const half = WALL_WIDTH / 2;
  const { left, right, top, bottom } = ROOM;
  const vertical = (x, from, to) => [x - half, from, WALL_WIDTH, to - from];
  const rightPieces = isBroken
    ? [vertical(right, top - half, HOLE.y - HOLE.half), vertical(right, HOLE.y + HOLE.half, DOORWAYS.right - OPENING_HALF)]
    : [vertical(right, top - half, DOORWAYS.right - OPENING_HALF)];
  return [
    [left - half, top - half, right - left + WALL_WIDTH, WALL_WIDTH],
    [left - half, bottom - half, right - left + WALL_WIDTH, WALL_WIDTH],
    vertical(left, DOORWAYS.left + OPENING_HALF, bottom + half),
    ...rightPieces,
    vertical(right, DOORWAYS.right + OPENING_HALF, bottom + half),
  ].filter(([, , , height]) => height > 0);
}

// ---- 时间线，秒与 world 像素 ----

const LAND_X = 1090;
const LOOP = { hit: 1.14, land: 1.64, stand: 2.84, end: 4.4 };
const between = (time, from, to) => Math.min(1, Math.max(0, (time - from) / (to - from)));
const mix = (from, to, share) => from + (to - from) * share;

// 承诺的瞬间：飞出去的人与雪里的两条腿是同一次投掷的两个时刻，画在同一个画面里
const MOMENT = {
  time: 1.4,
  one: { build: 'long', pose: 'glow', x: 566, y: 390, facing: 1, phase: 0 },
  two: { build: 'round', pose: 'fly', x: 912, y: HOLE.y, facing: 1, phase: 0 },
  legs: { build: 'round', x: 1110, y: 372, kick: 0.4 },
  isAlone: true,
  isBroken: true,
  warm: ['5.8', '1.2'],
  seconds: '24',
};

function stateAt(totalSeconds) {
  const time = totalSeconds % LOOP.end;
  const one = { build: 'long', facing: 1, phase: time, y: HOLE.y };
  if (time < 1) Object.assign(one, { pose: 'runup', x: 500 + Math.sin(time * 40) * 2 });
  else if (time < LOOP.hit) Object.assign(one, { pose: 'dash', x: mix(500, 592, between(time, 1, LOOP.hit)) });
  else if (time < 3.9) {
    const walked = between(time, 1.3, 1.6);
    Object.assign(one, { pose: walked < 1 ? 'walk' : 'glow', x: mix(592, 566, walked), y: mix(HOLE.y, 390, walked) });
  } else {
    const walked = between(time, 3.9, LOOP.end);
    Object.assign(one, { pose: 'walk', x: mix(566, 500, walked), y: mix(390, HOLE.y, walked), facing: walked < 0.8 ? -1 : 1 });
  }
  let two = null;
  let legs = null;
  if (time < LOOP.hit) two = { build: 'round', pose: 'walk', x: mix(756, 640, between(time, 0, 1)), y: HOLE.y, facing: -1, phase: time };
  else if (time < LOOP.land) two = { build: 'round', pose: 'fly', x: mix(640, LAND_X, between(time, LOOP.hit, LOOP.land)), y: HOLE.y, facing: 1, phase: 0 };
  else if (time < LOOP.stand) legs = { build: 'round', x: LAND_X, y: 372, kick: Math.sin(time * 26) };
  else two = { build: 'round', pose: 'walk', x: mix(LAND_X, 756, between(time, LOOP.stand, LOOP.end)), y: HOLE.y, facing: -1, phase: time };
  const isAlone = legs !== null || two.x > ROOM.right;
  const aloneSeconds = between(time, 1.34, 4.12) * 2.78;
  return {
    time,
    one,
    two,
    legs,
    isAlone,
    isBroken: totalSeconds > 1.34,
    warm: [(5.8 + aloneSeconds).toFixed(1), '1.2'],
    seconds: String(Math.ceil(24 - time)),
  };
}
