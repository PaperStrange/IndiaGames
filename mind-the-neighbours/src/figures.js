// 墙、房子、邻居、工人、锤子与纪念物的形状。每个函数把一个图形画进一个 Phaser Graphics，颜色来自 src/art.js 的 PALETTE。
// 图形自己的坐标以它的脚为原点，y 向上为负。同样的输入总得到同样的图形，所以画面只由 round 决定。
import { PALETTE } from './art.js';

export const WALL = { halfWidth: 75, heights: { low: 250, high: 420 } };
// 房子从墙的脚边这么远的地方开始，宽度是 width
export const HOUSE = { nearX: 205, width: 134, bodyHeight: 112, roofHeight: 66 };
// 画面上的倾斜是规则里的角度乘以这个数，所以远处的观众也看得出墙往哪里去
export const DRAWN_TILT = 1.9;
// 减少动态效果时，画面的时钟停在这一刻：眼睛睁着
export const STILL_SECONDS = 1;

const EDGE = 9;
const toPoints = (corners) => corners.map(([x, y]) => ({ x, y }));

// 一块带白边的黑色形状
function fillSlab(graphics, corners, { fill = PALETTE.wall, edge = PALETTE.edge, width = EDGE } = {}) {
  graphics.lineStyle(width, edge).strokePoints(toPoints(corners), true, true);
  graphics.fillStyle(fill).fillPoints(toPoints(corners), true);
}

const fillPlain = (graphics, color, corners) => graphics.fillStyle(color).fillPoints(toPoints(corners), true);

// 绕原点转动 angle（弧度），再移动到 x、y
function place(corners, { x = 0, y = 0, angle = 0, scale = 1 }) {
  const [cos, sin] = [Math.cos(angle) * scale, Math.sin(angle) * scale];
  return corners.map(([cornerX, cornerY]) => [x + cornerX * cos - cornerY * sin, y + cornerX * sin + cornerY * cos]);
}

// ---- 墙 ----

const FOOT_ROWS = 4;
const FOOT_BRICK = { width: 34, height: 21 };
const JOINTS = { rowHeight: 42, x: 24, shift: 12 };

// 一侧第 index 块凿掉的砖的位置：先从外面的一列往上，然后是里面的一列
function footBrick(side, index) {
  const row = index % FOOT_ROWS;
  const column = Math.floor(index / FOOT_ROWS);
  const outer = side * (WALL.halfWidth + 3 - column * (FOOT_BRICK.width + 2));
  const inner = outer - side * FOOT_BRICK.width;
  const bottom = -5 - row * (FOOT_BRICK.height + 3);
  return [[outer, bottom], [outer, bottom - FOOT_BRICK.height + 2], [inner, bottom - FOOT_BRICK.height - 1], [inner, bottom - 3]];
}

// 一面歪斜的墙。height 是 'low' 或 'high'，chips 是 { left, right }，number 让前后两面墙的窗户不同。
// litSide 是第一块砖正在亮着的一侧：-1、1，或者 0，表示没有砖亮着
export function drawWall(graphics, { height, chips, number, isTobit }, litSide = 0) {
  const top = -WALL.heights[height];
  const half = WALL.halfWidth;
  graphics.clear();
  // 墙的上面是空的，看得见它的厚度
  fillSlab(graphics, [[-half - 5, top], [half - 14, top - 18], [half, top - 30], [-half + 11, top - 13]], { fill: PALETTE.edge, edge: PALETTE.wall, width: 5 });
  fillSlab(graphics, [[-half, 0], [-half + 7, top * 0.5], [-half - 5, top], [half - 14, top - 18], [half - 4, top * 0.45], [half, 0]]);

  // 砖缝：横的一行一行歪斜得不同，两行之间有两条竖的。最下面留给凿松的砖
  graphics.lineStyle(3, PALETTE.stripe, 0.7);
  const lineOf = (row) => -row * JOINTS.rowHeight - 60;
  for (let row = 1; lineOf(row) > top + 12; row += 1) {
    const slope = ((row * 5) % 7) - 3;
    graphics.lineBetween(-half + 12, lineOf(row) - slope, half - 14, lineOf(row) + slope);
    if (lineOf(row + 1) <= top + 12) break;
    const shift = row % 2 === 0 ? -JOINTS.shift : JOINTS.shift;
    for (const x of [-JOINTS.x + shift, JOINTS.x + shift]) graphics.lineBetween(x, lineOf(row), x, lineOf(row + 1));
  }

  const drawWindow = (x, y, width, tall) => fillPlain(graphics, PALETTE.edge, [[x, y], [x + width, y - 5], [x + width - 3, y + tall], [x + 3, y + tall + 4]]);
  if (isTobit) {
    // Tobit 自己的房子：一扇门，一扇挂着窗帘的窗
    drawWindow(-28, -190, 56, 78);
    fillPlain(graphics, PALETTE.wall, [[10, -156], [18, -157], [18, -148], [10, -147]]);
    drawWindow(-38, top + 44, 76, 66);
    fillPlain(graphics, PALETTE.stripe, [[-34, top + 44], [0, top + 42], [-30, top + 98]]);
    fillPlain(graphics, PALETTE.stripe, [[34, top + 41], [2, top + 42], [30, top + 98]]);
  } else {
    const shift = ((number * 3) % 5) * 5 - 10;
    drawWindow(-50 + shift, top + 112, 34, 42);
    if (number % 2 === 0) drawWindow(16 + shift * 0.4, top + 108, 30, 46);
    else fillPlain(graphics, PALETTE.edge, [[14, top + 116], [44, top + 110], [36, top + 130], [46, top + 152], [18, top + 158]]);
  }

  for (let index = 0; index < chips.left; index += 1) fillPlain(graphics, PALETTE.edge, footBrick(-1, index));
  for (let index = 0; index < chips.right; index += 1) fillPlain(graphics, PALETTE.edge, footBrick(1, index));
  if (litSide !== 0) fillSlab(graphics, footBrick(litSide, 0), { fill: PALETTE.ground, width: 4 });
}

// 墙倒下之后的六大块。progress 从 0 到 1，side 是 0（落在自己的脚下）、-1 或 1（落在那一侧的屋顶上）
const SLAB_COUNT = 6;
export function drawRubble(graphics, { height, side, progress }) {
  graphics.clear();
  const total = WALL.heights[height];
  const slabHeight = total / SLAB_COUNT;
  const fallen = Math.min(1, progress * 1.6) ** 2;
  for (let index = 0; index < SLAB_COUNT; index += 1) {
    const from = -slabHeight * (index + 0.5);
    const turn = ((index * 37) % 11) / 11 - 0.5;
    const half = WALL.halfWidth - 6 - (index % 3) * 9;
    const slab = [[-half, slabHeight * 0.36], [-half + 9, -slabHeight * 0.44], [half - 12, -slabHeight * 0.36], [half, slabHeight * 0.44]];
    if (side === 0) {
      const landed = -14 - (index % 3) * 24;
      const y = from + (landed - from) * fallen;
      fillSlab(graphics, place(slab, { x: turn * 150 * fallen, y, angle: turn * 1.5 * fallen, scale: 1 - 0.32 * fallen }), { width: 7 });
    } else {
      // 它们从倒下的位置落进屋顶
      const x = side * (70 + index * slabHeight * 0.72);
      const startY = -60 - index * 10;
      const landed = index < 2 ? -18 : -40 - (index % 2) * 34;
      fillSlab(graphics, place(slab, { x, y: startY + (landed - startY) * fallen, angle: side * (1.2 + turn * 1.4 * fallen), scale: 0.8 }), { width: 7 });
    }
  }
}

// 两条线从墙的脚向上，墙的外边碰到哪一条，就往哪一侧倒下。warning 从 0 到 1，越大线越粗
const LIMIT = { dash: 20, step: 34, closedFrom: 0.6, arrowsFrom: 0.35 };
// 右侧三个箭头的中心与方向，左侧是它们的镜像
const ROOF_ARROWS = [
  { x: 191, y: -238, degrees: 26 },
  { x: 219, y: -222, degrees: 33 },
  { x: 245, y: -203, degrees: 40 },
];
export function drawLimits(graphics, { height, fallLean, warningLeft, warningRight }) {
  graphics.clear();
  const tilt = (fallLean * DRAWN_TILT * Math.PI) / 180;
  const length = WALL.heights[height] + 26;
  for (const [side, warning] of [[-1, warningLeft], [1, warningRight]]) {
    const at = (distance, out) => [side * (WALL.halfWidth * Math.cos(tilt) + Math.sin(tilt) * distance + out), -Math.cos(tilt) * distance + WALL.halfWidth * Math.sin(tilt)];
    const width = 5 + 13 * warning;
    // 墙很近的时候，一段一段的线连成一条
    const dash = warning < LIMIT.closedFrom ? LIMIT.dash : LIMIT.step;
    for (let distance = 70; distance < length; distance += LIMIT.step) {
      fillPlain(graphics, PALETTE.wall, [at(distance, 0), at(distance + dash, 0), at(distance + dash, width), at(distance, width)]);
    }
    if (warning < LIMIT.arrowsFrom) continue;
    // 三个箭头从线飞向那一侧的屋顶
    const size = 7 + 9 * warning;
    for (const { x, y, degrees } of ROOF_ARROWS) {
      const arrow = [[-size, -size * 0.8], [size, 0], [-size, size * 0.8]];
      const turned = place(arrow, { x, y, angle: (degrees * Math.PI) / 180 });
      fillSlab(graphics, turned.map(([cornerX, cornerY]) => [side * cornerX, cornerY]), { width: 4 });
    }
  }
}

// ---- 两边的邻居 ----

// 右边的房子住着 Tobit Larch，左边的房子住着一只猫。lean 是墙的角度，fallLean 是它倒下的角度；
// isDear 是第五天的新屋顶。isBroken 的时候屋顶有一个洞，Tobit 与猫都已经走开。
// push 是刮风那一天的风，从 -1 到 1，别的日子是 null；seconds 是画面的时钟，眨眼与尾巴跟着它
export function drawHouse(graphics, { side, lean, fallLean, isBroken, isDear, push = null, seconds }) {
  graphics.clear();
  const flip = (corners) => corners.map(([x, y]) => [side * x, y]);
  const near = HOUSE.nearX;
  const far = near + HOUSE.width;
  const middle = near + HOUSE.width / 2;
  const { bodyHeight, roofHeight } = HOUSE;
  const eaves = -bodyHeight;
  // 墙往这一侧来的程度，0 到 1
  const danger = Math.min(1, Math.max(0, (side * lean) / fallLean));

  // 离墙远的一侧看得见房子的侧面与屋顶的侧面
  fillSlab(graphics, flip([[far, 4], [far + 26, -4], [far + 24, eaves - 4], [far - 3, eaves - 4]]), { fill: PALETTE.ground, edge: PALETTE.wall, width: 6 });
  if (!isBroken) fillSlab(graphics, flip([[middle - 6, eaves - roofHeight], [middle + 32, eaves - roofHeight + 6], [far + 44, eaves - 2], [far + 14, eaves + 2]]), { width: 6 });
  fillSlab(graphics, flip([[near, 6], [near + 4, eaves], [far - 3, eaves - 4], [far, 4]]), { fill: PALETTE.edge, edge: PALETTE.wall, width: 8 });

  const roof = isBroken
    ? [[near - 14, eaves + 6], [near + 12, eaves - 34], [near + 34, eaves - 8], [near + 52, eaves - 30], [near + 74, eaves + 2], [far - 26, eaves - 26], [far + 14, eaves + 2]]
    : [[near - 14, eaves + 6], [middle - 6, eaves - roofHeight], [far + 14, eaves + 2]];
  fillSlab(graphics, flip(roof), { width: 6 });
  if (isDear && !isBroken) {
    // 新屋顶：第二层与一个尖顶
    fillSlab(graphics, flip([[near + 14, eaves - 40], [middle - 5, eaves - roofHeight - 42], [far - 12, eaves - 44]]), { width: 6 });
    fillPlain(graphics, PALETTE.wall, flip([[middle - 9, eaves - roofHeight - 40], [middle - 5, eaves - roofHeight - 84], [middle + 1, eaves - roofHeight - 40]]));
  }
  if (push !== null && !isBroken) drawStreamer(graphics, side * (middle - 4), side, push);

  // 窗户
  const left = near + 30;
  const right = far - 30;
  const windowTop = eaves + 20;
  const sill = -26;
  fillPlain(graphics, PALETTE.wall, flip([[left - 6, windowTop - 6], [right + 6, windowTop - 9], [right + 7, sill + 4], [left - 7, sill + 6]]));
  if (isBroken) return;
  fillPlain(graphics, PALETTE.ground, flip([[left, windowTop], [right, windowTop - 3], [right, sill], [left, sill]]));
  if (side > 0) drawTobit(graphics, { middle, sill, danger, slide: Math.max(-1, Math.min(1, lean / fallLean)), seconds });
  else drawCat(graphics, { middle, sill, danger, seconds });
}

// 屋顶上的一根杆与一条飘带，它们指出风往哪里去。x 是杆的中央，push 为 0 的时候飘带垂下来
function drawStreamer(graphics, x, side, push) {
  const strength = Math.abs(push);
  const toward = push === 0 ? side : Math.sign(push);
  const reach = 34 + 60 * strength;
  fillPlain(graphics, PALETTE.wall, [[x - 4, -172], [x - 2, -236], [x + 3, -236], [x + 3, -172]]);
  fillSlab(graphics, [[x, -236], [x + toward * reach, -230 + 30 * (1 - strength)], [x, -214]], { width: 4 });
}

// 每隔 every 秒，眼睛闭上 BLINK_SECONDS 秒
const BLINK_SECONDS = 0.12;
const isBlinking = (seconds, every) => seconds % every > every - BLINK_SECONDS;

// Tobit 在窗户的左边看着墙，害怕的时候他低下头，帽子留在上面。他的茶杯在窗台的右边，墙往他来的时候滑开
function drawTobit(graphics, { middle, sill, danger, slide, seconds }) {
  const headX = middle - 16;
  const headY = sill - 30 + danger * 16;
  graphics.fillStyle(PALETTE.wall).fillCircle(headX, headY, 21);
  graphics.fillStyle(PALETTE.edge).fillCircle(headX, headY + 1, 17);
  const hatY = sill - 43 - danger * 6;
  fillPlain(graphics, PALETTE.wall, [[headX - 25, hatY + 2], [headX + 24, hatY - 2], [headX + 24, hatY + 4], [headX - 25, hatY + 8]]);
  fillPlain(graphics, PALETTE.wall, [[headX - 14, hatY + 2], [headX - 11, hatY - 15], [headX + 14, hatY - 17], [headX + 15, hatY]]);
  const eyes = [headX - 9, headX + 5];
  if (isBlinking(seconds, 3.1)) {
    graphics.lineStyle(2.5, PALETTE.wall);
    for (const x of eyes) graphics.lineBetween(x - 3.5, headY - 1, x + 3.5, headY - 1);
  } else {
    graphics.fillStyle(PALETTE.wall);
    for (const x of eyes) graphics.fillCircle(x, headY - 1, 2.6 + danger * 3.4);
  }
  fillPlain(graphics, PALETTE.wall, [[headX - 11, headY + 7], [headX + 7, headY + 6], [headX + 6, headY + 9 + danger * 6], [headX - 9, headY + 10 + danger * 6]]);
  // 窗台与茶杯
  fillSlab(graphics, [[middle - 58, sill + 2], [middle + 60, sill - 1], [middle + 60, sill + 7], [middle - 58, sill + 10]], { fill: PALETTE.wall, width: 3 });
  drawCup(graphics, middle + 22 + Math.max(0, slide) * 34, sill - 1, slide * 0.5);
}

export function drawCup(graphics, x, y, angle, scale = 1) {
  const cup = place([[-12, -24], [13, -25], [8, 0], [-8, 0]], { x, y, angle, scale });
  const handle = place([[10, -21], [21, -18], [19, -7], [8, -5]], { x, y, angle, scale });
  graphics.lineStyle(5 * scale, PALETTE.wall).strokePoints(toPoints(handle), false);
  fillSlab(graphics, cup, { fill: PALETTE.edge, edge: PALETTE.wall, width: 5 * scale });
}

// 猫睡在窗台上，尾巴的尖慢慢地摆；墙靠近的时候它抬起头，背也拱起来
function drawCat(graphics, { middle, sill, danger, seconds }) {
  const wag = 7 * Math.sin(seconds * 2);
  const at = (corners) => corners.map(([x, y]) => [-middle + x, sill + y]);
  const back = 16 + danger * 22;
  fillPlain(graphics, PALETTE.wall, at([[-34, 0], [-28, -back * 0.8], [-6, -back], [16, -back * 0.7], [22, 0]]));
  const headY = -14 - danger * 22;
  graphics.fillStyle(PALETTE.wall).fillCircle(-middle + 21, sill + headY, 13);
  fillPlain(graphics, PALETTE.wall, at([[9, headY - 6], [12, headY - 22], [21, headY - 11], [30, headY - 22], [33, headY - 5]]));
  fillPlain(graphics, PALETTE.wall, at([[-34, 0], [-40 + wag, -18 - danger * 26], [-35 + wag, -20 - danger * 26], [-27, -4]]));
  if (danger > 0.25) {
    graphics.fillStyle(PALETTE.edge).fillCircle(-middle + 16, sill + headY, 2 + danger * 3).fillCircle(-middle + 27, sill + headY, 2 + danger * 3);
  } else {
    graphics.lineStyle(2.5, PALETTE.edge).lineBetween(-middle + 12, sill + headY, -middle + 18, sill + headY + 1).lineBetween(-middle + 24, sill + headY + 1, -middle + 30, sill + headY);
  }
  fillSlab(graphics, at([[-60, 2], [58, -1], [58, 7], [-60, 10]]), { fill: PALETTE.wall, width: 3 });
}

// ---- 工人 ----

// 工人站在凿墙的那一侧。side 是他站着的一侧，lunge 是凿子伸出去的程度（0 到 1），
// swing 是锤子落下的程度（0 到 1），没有挥锤子的时候是 null，stride 是走路的步伐（-1 到 1），
// seconds 是画面的时钟，呼吸与眨眼跟着它
export function drawWorker(graphics, { side, lunge, swing, stride, seconds }) {
  graphics.clear();
  // 脸朝着墙
  const at = (corners) => corners.map(([x, y]) => [-side * x, y]);
  const reach = lunge * 16;
  fillSlab(graphics, at([[-10, 0], [-13 - stride * 9, 0], [-9, -26], [3, -26], [1, 0]]), { width: 4 });
  fillSlab(graphics, at([[2 + stride * 11, 0], [11 + stride * 11, 0], [9, -26], [-2, -26]]), { width: 4 });
  const bob = 2.5 * Math.sin(seconds * 5);
  fillSlab(graphics, at([[-14, -22], [-9 + reach * 0.4, -60 + bob], [13 + reach * 0.4, -58 + bob], [12, -20]]), { width: 4 });
  const headX = 4 + reach * 0.5;
  graphics.fillStyle(PALETTE.wall).fillCircle(-side * headX, -70 + bob, 13);
  graphics.fillStyle(PALETTE.edge).fillCircle(-side * (headX + 2), -68 + bob, 9);
  fillPlain(graphics, PALETTE.wall, at([[headX + 9, -69 + bob], [headX + 16, -64 + bob], [headX + 9, -62 + bob]]));
  if (isBlinking(seconds, 2.3)) graphics.lineStyle(2.5, PALETTE.wall).lineBetween(-side * (headX + 4), -69 + bob, -side * (headX + 8), -69 + bob);
  else graphics.fillStyle(PALETTE.wall).fillCircle(-side * (headX + 6), -69 + bob, 2.4);
  fillPlain(graphics, PALETTE.wall, at([[headX - 15, -72 + bob], [headX - 11, -88 + bob], [headX + 11, -87 + bob], [headX + 20, -74 + bob]]));
  if (swing === null) {
    fillSlab(graphics, at([[6 + reach, -46 + bob], [30 + reach, -36], [30 + reach, -29], [4 + reach, -36 + bob]]), { width: 3 });
    fillPlain(graphics, PALETTE.wall, at([[28 + reach, -35], [46 + reach, -31], [46 + reach, -27], [28 + reach, -29]]));
    return;
  }
  // 大锤从身后绕过头顶落到墙的脚上
  const angle = -2.4 + 3.5 * swing ** 2;
  const handle = place([[0, -4], [66, -4], [66, 4], [0, 4]], { x: 4, y: -48, angle });
  const head = place([[58, -30], [90, -26], [88, 28], [57, 26]], { x: 4, y: -48, angle });
  fillPlain(graphics, PALETTE.wall, at(handle));
  fillSlab(graphics, at(head), { width: 6 });
}

// ---- 锤子与八块砖 ----

// 八块砖是一小块墙：两行，每行四块，下面的一行在前
const SLOTS = { count: 8, columns: 4, left: -113, width: 52, height: 22, stepX: 58, stepY: 28 };
// 凿松的砖歪了这么多，弧度
const LOOSE_ANGLE = (4 * Math.PI) / 180;
const slotPlace = (index) => ({
  x: SLOTS.left + (index % SLOTS.columns) * SLOTS.stepX,
  y: index < SLOTS.columns ? SLOTS.stepY : 0,
});

// 大锤子。原点是锤头的中心；锤头里面的数字是一个文字，由 scene 放上去。isReady 表示现在能够打，scene 这时也让它斜着举起来
export function drawHammer(graphics, { isReady }) {
  const [fill, edge] = isReady ? [PALETTE.wall, PALETTE.edge] : [PALETTE.edge, PALETTE.wall];
  graphics.clear();
  fillSlab(graphics, [[-18, 42], [14, 42], [-58, 165], [-90, 160]], { width: 5 });
  fillPlain(graphics, PALETTE.wall, [[-14, -48], [-12, -70], [12, -72], [14, -52]]);
  fillSlab(graphics, [[-92, -44], [-104, -28], [-100, 36], [-84, 48], [86, 38], [102, 22], [98, -42], [82, -56]], { fill, edge, width: isReady ? 10 : 7 });
  fillPlain(graphics, edge, [[-76, -46], [-70, -46], [-66, 47], [-72, 47]]);
  fillPlain(graphics, edge, [[64, -54], [70, -54], [74, 39], [68, 39]]);
}

// 墙的八块砖，颜色与墙上的相同：还在墙里的是黑色，凿松了的是白色，并且歪了一点。least 块下面有一条粗线：到这里就能打。
// blinks 是还缺的几块正在闪；keepsake 是藏在第八块后面的纪念物，没有的时候是 null
export function drawSlots(graphics, { loose, least, blinks, keepsake }) {
  graphics.clear();
  for (let index = 0; index < SLOTS.count; index += 1) {
    const { x, y } = slotPlace(index);
    const isLoose = index < loose || (blinks && index < least);
    const half = { x: SLOTS.width / 2, y: SLOTS.height / 2 };
    const corners = [[-half.x, -half.y], [half.x, -half.y - 1], [half.x, half.y], [-half.x, half.y + 1]];
    const centre = { x: x + half.x, y: y + half.y };
    if (isLoose) fillSlab(graphics, place(corners, { x: centre.x, y: centre.y - 3, angle: LOOSE_ANGLE }), { fill: PALETTE.edge, edge: PALETTE.wall, width: 5 });
    else fillPlain(graphics, PALETTE.wall, place(corners, centre));
  }
  const end = SLOTS.left + least * SLOTS.stepX - 6;
  fillPlain(graphics, PALETTE.wall, [[SLOTS.left - 2, 58], [end, 55], [end, 62], [SLOTS.left - 2, 65]]);
  if (keepsake !== null) drawKeepsake(graphics, { id: keepsake, x: slotPlace(7).x + 36, y: -34, scale: 0.62, isFound: true });
}

// 脚边的两个箭头：按哪一边的键，凿子就在哪一边，墙也往哪一边去。askedSide 是第一下应该凿的一侧，没有的时候是 0：
// 那一侧的箭头更大，另一个变成黑色
export function drawArrow(graphics, { side, askedSide, isActive }) {
  graphics.clear();
  const size = side === askedSide ? 1.25 : 1;
  const isOther = side === -askedSide;
  const plate = [[-30, -25], [29, -29], [31, 25], [-29, 29]].map(([x, y]) => [x * size, y * size]);
  const tip = [[-15, 0], [11, -17], [11, 17]].map(([x, y]) => [-side * x * size, y * size]);
  const fill = isActive ? PALETTE.edge : PALETTE.ground;
  fillSlab(graphics, plate, { fill: isOther ? PALETTE.wall : fill, edge: PALETTE.edge, width: 5 });
  fillPlain(graphics, isOther ? PALETTE.edge : PALETTE.wall, tip);
}

// ---- 纪念物与新房子 ----

const KEEPSAKE_SHAPES = {
  spoon: [[[-4, 28], [4, 28], [3, -4], [-3, -4]], [[-10, -12], [-6, -28], [6, -29], [11, -13], [4, -2], [-4, -2]]],
  key: [[[-4, 28], [4, 28], [3, -8], [-3, -8]], [[3, 26], [16, 25], [16, 18], [3, 18]], [[3, 13], [13, 12], [13, 6], [3, 6]], [[-13, -18], [0, -31], [13, -18], [0, -5]]],
  medal: [[[-14, -30], [-3, -30], [5, -6], [-5, -4]], [[14, -30], [3, -30], [-5, -6], [5, -4]], [[-16, 10], [-9, -5], [8, -6], [17, 9], [8, 26], [-9, 26]]],
  boot: [[[-14, -28], [7, -30], [8, 6], [24, 12], [24, 26], [-14, 28]]],
  bird: [[[-26, -6], [-8, -14], [2, -26], [16, -22], [26, -14], [15, -11], [12, 6], [-4, 13], [-12, 2]], [[-2, 10], [2, 10], [3, 28], [-1, 28]]],
  kite: [[[0, -31], [19, -9], [0, 18], [-19, -9]], [[-2, 16], [10, 22], [-4, 27], [4, 32], [0, 33], [-12, 27], [2, 22]]],
};

// 一个纪念物，中心在 x 与 y。没有找到的只有虚的轮廓
export function drawKeepsake(graphics, { id, x, y, scale, isFound }) {
  const colors = isFound ? { fill: PALETTE.wall, edge: PALETTE.edge } : { fill: PALETTE.stripe, edge: PALETTE.wall };
  if (id === 'cup') {
    if (isFound) drawCup(graphics, x - 3 * scale, y + 22 * scale, -0.08, 1.7 * scale);
    else fillSlab(graphics, place([[-20, -20], [22, -21], [14, 22], [-13, 22]], { x, y, scale }), { ...colors, width: 3 });
    return;
  }
  const shapes = KEEPSAKE_SHAPES[id].map((corners) => place(corners, { x, y, scale }));
  for (const corners of shapes) graphics.lineStyle(isFound ? 7 * scale : 4, colors.edge).strokePoints(toPoints(corners), true, true);
  for (const corners of shapes) graphics.fillStyle(colors.fill).fillPoints(toPoints(corners), true);
}

// 房子至少画到这么高，才放得下 Tobit 的窗户
const LEAST_HOUSE_WITH_TOBIT = 170;

// Tobit 的新房子：每一天砌一层，一层的高度与那天加上的砖成比例。原点是房子脚下的中央。
// layers 是每一天之后房子的砖，full 是画到 height 高的砖。身后的一条线是完成之后的房子。
// 高的一层有两扇窗，下面几层够高的时候有一扇门；hasRoof 是走完的一个星期，这时 Tobit 从窗户往外看
export function drawNewHouse(graphics, { layers, full, width, height, hasRoof }) {
  graphics.clear();
  const half = width / 2;
  graphics.lineStyle(3, PALETTE.wall).strokePoints(toPoints([[-half, 0], [-half, -height], [-half - 20, -height - 2], [-6, -height - 74], [half + 22, -height - 8], [half, -height - 3], [half, 0]]), true, true);
  const heightOf = (bricks) => (Math.min(bricks, full) / full) * height;
  let from = 0;
  layers.forEach((bricks, index) => {
    const to = heightOf(bricks);
    if (to <= from + 1) return;
    const lean = index % 2 === 0 ? 3 : -3;
    fillSlab(graphics, [[-width / 2 + lean, -from], [-width / 2 - lean, -to], [width / 2 - lean, -to - 3], [width / 2 + lean, -from - 3]], { width: 5 });
    const layerHeight = to - from;
    if (layerHeight >= 30) {
      const tall = Math.min(28, layerHeight - 14);
      const top = -(from + to) / 2 - tall / 2;
      for (const x of [-90, 64]) fillPlain(graphics, PALETTE.edge, [[x, top], [x + 26, top - 2], [x + 26, top + tall - 1], [x, top + tall]]);
    }
    from = to;
  });
  if (from >= 66) {
    fillPlain(graphics, PALETTE.edge, [[-17, 0], [-16, -58], [16, -60], [17, 0]]);
    fillPlain(graphics, PALETTE.wall, [[8, -30], [13, -30], [13, -25], [8, -25]]);
  }
  if (!hasRoof) return;
  fillSlab(graphics, [[-half - 20, -from - 2], [-6, -from - 74], [half + 22, -from - 8]], { width: 6 });
  if (from < LEAST_HOUSE_WITH_TOBIT) return;
  fillSlab(graphics, [[-40, -152], [40, -155], [40, -84], [-40, -84]], { fill: PALETTE.ground, width: 5 });
  drawTobit(graphics, { middle: 0, sill: -84, danger: 0, slide: 0, seconds: STILL_SECONDS });
}
// ---- 街上的东西 ----

// 走过的路灯，只在街很长的那一天
export function drawLamp(graphics) {
  graphics.clear();
  fillPlain(graphics, PALETTE.wall, [[-5, 0], [-2, -190], [4, -190], [6, 0]]);
  fillSlab(graphics, [[-20, -186], [-14, -228], [16, -231], [21, -188]], { fill: PALETTE.edge, edge: PALETTE.wall, width: 7 });
}

// 风：几条黑色的长条往风的方向伸出去，风越大越长。push 从 -1 到 1，seconds 让它们移动
export function drawWind(graphics, { push, seconds, isStill }) {
  graphics.clear();
  if (Math.abs(push) < 0.05) return;
  const side = Math.sign(push);
  const length = 60 + 230 * Math.abs(push);
  for (let index = 0; index < 7; index += 1) {
    const travel = isStill ? 0 : (seconds * (500 + index * 60)) % 1500;
    const x = side * (((index * 397 + travel) % 1500) - 750) + 640;
    const y = 180 + ((index * 151) % 330);
    const lift = -side * length * 0.09;
    fillPlain(graphics, PALETTE.wall, [[x, y], [x - side * length, y - lift - 2], [x - side * length, y - lift + 2], [x, y + 7]]);
    fillPlain(graphics, PALETTE.wall, [[x + side * 22, y + 2], [x - side * 6, y - 11], [x - side * 6, y + 17]]);
  }
}
