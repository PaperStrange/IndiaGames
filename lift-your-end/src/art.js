import { t } from './i18n.js';
import { chooseLook, FIGURE_POSES } from './look.js';
import { graphicsPainter, layOutCarrying, paintParts, TIRED_NAMES } from './sign-figures.js';
import { TUNING } from './tuning.js';

// 画面的全部颜色、文字与图形。颜色、文字的样子、人的图形与背景来自一个 look（见 src/look.js），其余图形在这里绘制。
// 图形在启动时绘制成 texture，会变形的图形（玻璃、手臂的力气、时钟）每一步画在一个 Graphics 上。项目里没有图片文件。
// 单元测试在 Node 里 import 这个文件，那里没有 location，使用的是 GAME_LOOK_ID 的 look
const look = chooseLook(globalThis.location?.search);

const toNumber = (color) => Number.parseInt(color.slice(1), 16);
const INK_NUMBERS = Object.fromEntries(Object.entries(look.inks).map(([name, color]) => [name, toNumber(color)]));

// 每个 role 的颜色，写成 Phaser 使用的数值 0xrrggbb
export const PALETTE = Object.fromEntries(Object.entries(look.roles).map(([role, ink]) => [role, INK_NUMBERS[ink]]));

// 游戏以外的页面使用的颜色：canvas 四周的底色，与竖着拿设备时的提示文字
export const PAGE_COLORS = { ground: look.inks[look.roles.ground], words: look.inks[look.texts.gain.ink] };

// 人的图形的尺寸，以及两脚之间的位置在图形里的坐标
export const PLAYER_FIGURE = look.figure;

const PLAYER_TEXTURE_NAMES = ['player-one', 'player-two'];
// 除了 FIGURE_POSES，每个玩家还有这些图形：pull 是被同伴拖着的人，tow 是往前拖的人，mark 是文字前面的小人
// TIRED_NAMES 的值是同样的身体低着头的图形
const ART_POSES = ['pull', 'tow', 'mark', ...Object.values(TIRED_NAMES)];
// 玩家 index 的一个姿势的 texture，pose 是 look.js 的 FIGURE_POSES 或者 ART_POSES 里的一项
export const poseTexture = (index, pose) => `${PLAYER_TEXTURE_NAMES[index]}-${pose}`;

// 手臂的力气还剩 tiringSeconds 的时候，人低下头（手臂举高的时候头向后仰），头的后面有汗水；力气用完之后也是这样。手与玻璃留在规则给出的高度
const hasTiredArms = ({ armSecondsLeft, tiredSecondsLeft }) => tiredSecondsLeft > 0 || armSecondsLeft <= TUNING.lift.tiringSeconds;
// 抬着玻璃的人 worker 的 texture，pose 是他平时的姿势：'stand'、'liftWalkOne'、'pull' 等
export const carryTexture = (index, pose, worker) => poseTexture(index, hasTiredArms(worker) ? TIRED_NAMES[pose] : pose);

// heading 是 1（向下开，露出正面）或 -1（向上开，露出背面）
export const vehicleTexture = (kind, heading) => `vehicle-${kind}${heading < 0 ? '-back' : ''}`;

// 文字、触摸目标的尺寸下限，以及玩家标记的高度，单位是 world 像素。
// 在 844×390 的横屏手机上 canvas 缩放到 0.54 倍：smallestText 显示为 15 CSS 像素，touchTarget 显示为 47 CSS 像素。
export const SIZES = { smallestText: 28, eventText: 40, touchTarget: 88, playerMark: 56 };

// 玻璃从上到下的宽度。它的两端在两个人的手里，见 paneEnd
const PANE_LOOK = { width: 52 };

const FONT_FAMILY = "system-ui, 'Hiragino Sans', 'Noto Sans JP', 'PingFang SC', 'Noto Sans SC', 'Microsoft YaHei', sans-serif";
const BUTTON_PADDING = { x: 28, y: 18 };

// role 是 src/look.js 里 TEXT_ROLES 的一项。上下的 padding 给日文与中文字形留出余量，有底板的文字左右也留出余量
export function addText(scene, x, y, content, size, role = 'main') {
  const { ink, plate, fontStyle = '', angle = 0 } = look.texts[role];
  const style = {
    fontFamily: FONT_FAMILY,
    fontSize: `${size}px`,
    fontStyle,
    color: look.inks[ink],
    backgroundColor: plate === undefined ? null : look.inks[plate],
    padding: plate === undefined ? { top: 8, bottom: 8 } : { x: 10, y: 8 },
  };
  return scene.add.text(x, y, content, style).setAngle(angle);
}

// 让 text 的宽度不超过 widestWidth。size 是最大的字号，文字更宽的时候字号按比例变小
export function fitWidth(text, size, widestWidth) {
  text.setFontSize(size);
  const paddingWidth = text.padding.left + text.padding.right;
  const widthRatio = (widestWidth - paddingWidth) / (text.width - paddingWidth);
  return widthRatio < 1 ? text.setFontSize(Math.floor(size * widthRatio)) : text;
}

// 游戏的名称，中心在 x 与 y，size 是最大的字号。
// NAME_WIDTH 让居中的名称停在右上角的静音控件与它下面那一行音量的左边
const NAME_WIDTH = 780;
export function addGameName(scene, x, y, size, role) {
  return fitWidth(addText(scene, x, y, t('title'), size, role).setOrigin(0.5), size, NAME_WIDTH);
}

// 可以选择的按钮，用 showChoice 显示它有没有被选中
export function addButton(scene, x, y, content, size) {
  return addText(scene, x, y, content, size, 'other').setPadding(BUTTON_PADDING);
}

export function showChoice(button, chosen) {
  const { ink, plate, fontStyle = '', angle = 0 } = look.texts[chosen ? 'chosen' : 'other'];
  button.setColor(look.inks[ink]).setBackgroundColor(look.inks[plate]).setFontStyle(fontStyle).setAngle(angle);
}

// 玩家的标记：说明一行文字属于哪个玩家，高度是 SIZES.playerMark
export function addPlayerMark(scene, x, y, index) {
  const mark = scene.add.image(x, y, poseTexture(index, 'mark'));
  return mark.setScale(SIZES.playerMark / mark.height);
}

// 结算画面上的一块计数的路牌，中心在 x 与 y：白边的黑牌，左边是这一方的图形，右边是它赢的局数。side 是 'street'（一辆车）或 'pair'（两个人）
const COUNT_PLATE = { width: 290, height: 130, corner: 16, border: 7 };
const COUNT_NUMBER = { x: 98, size: 96, widest: 90 };
export function addCountPlate(scene, x, y, side, count) {
  const { width, height, corner, border } = COUNT_PLATE;
  const [left, top] = [x - width / 2, y - height / 2];
  const plate = scene.add.graphics();
  plate.fillStyle(PALETTE.control).fillRoundedRect(left, top, width, height, corner);
  plate.fillStyle(PALETTE.edge).fillRoundedRect(left + border, top + border, width - border * 2, height - border * 2, corner - border);
  if (side === 'street') scene.add.image(x - 48, y, vehicleTexture('car', 1)).setScale(0.72);
  else for (const index of [0, 1]) addPlayerMark(scene, x - 90 + index * 92, y, index).setScale(0.42).setFlipX(index === 1);
  fitWidth(addText(scene, x + COUNT_NUMBER.x, y, `${count}`, COUNT_NUMBER.size, 'title').setOrigin(0.5), COUNT_NUMBER.size, COUNT_NUMBER.widest);
}

// 画出一个画面的背景，sceneKey 是 'title'、'play'、'pause' 或 'over'。在这个 scene 的其他对象之前调用。
// play 的返回值是每一步调用的函数，说明见 src/look.js 的 grounds
// over 的 situation 是结算画面收到的 result
export function addGround(scene, sceneKey, situation) {
  return look.grounds[sceneKey](scene, INK_NUMBERS, situation);
}

// 同伴在哪个方向，说明见 src/sign-figures.js 的 turn
function turnOf(workers, player) {
  const [worker, partner] = [workers[player], workers[1 - player]];
  return (partner.x - worker.x) / Math.hypot(partner.x - worker.x, partner.y - worker.y);
}

// 玩家 player 的手所在的位置，玻璃这一端的中线从那里开始。
// 参数的顺序与 Array.map 相同：workers.map(paneEnd) 给出两端。worker.height 从 0 到 1
export function paneEnd({ x, y, height }, player, workers) {
  const { hands } = layOutCarrying(player, height, turnOf(workers, player));
  return { x: x + hands.x, y: y + hands.y };
}

// 沿着玻璃与离开玻璃中线的坐标：share 从 0 到 1，side 的单位是 world 像素
function paneCoordinates([first, second]) {
  const length = Math.hypot(second.x - first.x, second.y - first.y);
  const along = { x: (second.x - first.x) / length, y: (second.y - first.y) / length };
  return (share, side) => ({ x: first.x + along.x * length * share - along.y * side, y: first.y + along.y * length * share + along.x * side });
}

// 画出玻璃：透明的面、细的白色边框、斜着的浅色反光。ends 是两端中线的位置，feet 是两端脚下的位置，
// stripeCount 是从下面开过的车留下的亮条的数量，最多两条。
// 反光随着两端高度的差向低的一端移动，玻璃一歪就看得出来。glares 的 share 是反光在玻璃的下边缘的位置，width 是它的宽度，单位相同
const GLARES = [{ share: 0.2, width: 0.12 }, { share: 0.36, width: 0.035 }];
const GLARE_SLANT = 0.09;
const GLARE_TRAVEL = 0.16;
const STRIPE_PLACES = [0.66, 0.78];
export function drawPane(graphics, ends, feet, stripeCount) {
  const at = paneCoordinates(ends);
  const half = PANE_LOOK.width / 2;
  const corners = [at(0, -half), at(1, -half), at(1, half), at(0, half)];
  const [firstHeight, secondHeight] = ends.map((end, player) => feet[player].y - end.y);
  const shift = (GLARE_TRAVEL * (firstHeight - secondHeight)) / PANE_LOOK.width / 2;
  graphics.clear();
  // 地上的影子：车碰到的是这条线
  graphics.lineStyle(5, PALETTE.glass, 0.4).lineBetween(feet[0].x, feet[0].y, feet[1].x, feet[1].y);
  graphics.fillStyle(PALETTE.glass, 0.2).fillPoints(corners, true);
  for (const { share, width } of GLARES) {
    const from = share + shift;
    const glare = [at(from, half), at(from + width, half), at(from + width + GLARE_SLANT, -half), at(from + GLARE_SLANT, -half)];
    graphics.fillStyle(PALETTE.glass, 0.6).fillPoints(glare, true);
  }
  for (const share of STRIPE_PLACES.slice(0, stripeCount)) {
    graphics.fillStyle(PALETTE.glass).fillPoints([at(share - 0.025, -half), at(share + 0.025, -half), at(share + 0.025, half), at(share - 0.025, half)], true);
  }
  graphics.lineStyle(9, PALETTE.edge).strokePoints(corners, true, true);
  graphics.lineStyle(4, PALETTE.glass).strokePoints(corners, true, true);
}

// 碎了的玻璃躺在地上：三角形的碎片沿着两端 ends 之间的线排列，离 place（打碎它的地方）越近，散得越开。
// 碎片的大小与角度由编号算出，每一次都相同
const SHARD_COUNT = 11;
export function drawShards(graphics, ends, place) {
  const at = paneCoordinates(ends);
  graphics.clear();
  for (let index = 0; index < SHARD_COUNT; index += 1) {
    const share = (index + 0.5) / SHARD_COUNT;
    const { x, y } = at(share, 0);
    const nearness = Math.max(0, 1 - Math.hypot(x - place.x, y - place.y) / 180);
    const centre = at(share, (index % 2 === 0 ? 1 : -1) * (8 + nearness * 34));
    const turn = index * 2.4;
    const radius = 13 + ((index * 7) % 5) * 3;
    const corners = [0, 1.9, 3.7].map((angle) => ({ x: centre.x + Math.cos(turn + angle) * radius, y: centre.y + Math.sin(turn + angle) * radius * 0.7 }));
    graphics.lineStyle(8, PALETTE.edge).strokePoints(corners, true, true);
    graphics.fillStyle(PALETTE.glass, 0.35).fillPoints(corners, true);
    graphics.lineStyle(3, PALETTE.glass).strokePoints(corners, true, true);
  }
}

// 两个人的手臂，从肩膀到玻璃，以及每个人脚下的手臂力气：一条横杠，力气越少越短；用完之后整条是红色。力气还剩 shownBelow 或更多的时候不画。
// 力气快要用完与用完之后，头的后面有汗水，见 hasTiredArms。workers 是空的数组时，什么也不画。
// bodyPoses[player] 是这个人的身体的姿势，POSES 里的一项
const ARMS_BAR = { width: 60, height: 8, belowFeet: 6, frame: 3, shownBelow: 0.75 };
const SWEAT_PLACES = [{ x: -30, y: -160 }, { x: -46, y: -144 }, { x: -34, y: -124 }];
// 手臂举高的时候头向后仰，汗水往外让开这么多
const SWEAT_BESIDE_HEAD = 10;
export function drawArms(graphics, workers, armSeconds, bodyPoses = ['stand', 'stand']) {
  graphics.clear();
  const painter = graphicsPainter(graphics, INK_NUMBERS);
  workers.forEach((worker, player) => {
    const { x, y, height, armSecondsLeft, tiredSecondsLeft } = worker;
    const turn = turnOf(workers, player);
    paintParts(painter, player, layOutCarrying(player, height, turn, bodyPoses[player]).arms, x, y);
    if (tiredSecondsLeft === 0 && armSecondsLeft >= armSeconds * ARMS_BAR.shownBelow) return;
    const { width, height: barHeight, belowFeet, frame } = ARMS_BAR;
    const [left, top] = [x - width / 2, y + belowFeet];
    graphics.fillStyle(PALETTE.control).fillRect(left - frame, top - frame, width + frame * 2, barHeight + frame * 2);
    graphics.fillStyle(PALETTE.edge).fillRect(left, top, width, barHeight);
    if (tiredSecondsLeft > 0) graphics.fillStyle(PALETTE.danger).fillRect(left, top, width, barHeight);
    else graphics.fillStyle(PALETTE.control).fillRect(left, top, (width * armSecondsLeft) / armSeconds, barHeight);
    if (!hasTiredArms(worker)) return;
    const side = turn < 0 ? -1 : 1;
    const aside = height >= 0.5 ? SWEAT_BESIDE_HEAD : 0;
    for (const place of SWEAT_PLACES) {
      const [dropX, dropY] = [x + (place.x - aside) * side, y + place.y];
      for (const [color, growth] of [[PALETTE.edge, 3], [PALETTE.control, 0]]) {
        graphics.fillStyle(color).fillCircle(dropX, dropY, 6 + growth);
        graphics.fillTriangle(dropX - 5 - growth, dropY - 3, dropX + 5 + growth, dropY - 3, dropX, dropY - 15 - growth);
      }
    }
  });
}

// 时钟：一条横杠，分成 partCount 段。用过的时间从左边开始变成边框里的底色
export function drawClock(graphics, { x, y, width, height }, usedShare, partCount) {
  graphics.clear();
  graphics.fillStyle(PALETTE.control).fillRect(x + width * usedShare, y, width * (1 - usedShare), height);
  graphics.lineStyle(3, PALETTE.control).strokeRect(x, y, width, height);
  for (let part = 1; part < partCount; part += 1) {
    const lineX = x + (width * part) / partCount;
    graphics.lineStyle(8, PALETTE.edge).lineBetween(lineX, y - 3, lineX, y + height + 3);
    graphics.lineStyle(3, PALETTE.control).lineBetween(lineX, y - 3, lineX, y + height + 3);
  }
}

function createPlayerTextures(scene) {
  const { width, height } = PLAYER_FIGURE;
  look.players.forEach((drawPose, index) => {
    for (const pose of [...FIGURE_POSES, ...ART_POSES]) {
      const texture = scene.textures.createCanvas(poseTexture(index, pose), width, height);
      drawPose(texture.getContext(), look.inks, pose);
      texture.refresh();
    }
  });
}

// 图形与规则里的车身一样大。卡车 240 高，是人的一倍半
function createVehicleTextures(graphics) {
  const { car, truck } = TUNING.vehicles;
  const drawBody = ({ width, length }, edgeColor, edgeWidth) => {
    graphics.fillStyle(edgeColor).fillRoundedRect(0, 0, width, length, 14);
    graphics.fillStyle(PALETTE.vehicle).fillRoundedRect(edgeWidth, edgeWidth, width - edgeWidth * 2, length - edgeWidth * 2, 10);
  };
  // 小汽车：窄的车顶与车窗，宽的车身，两个轮子。向下开的车露出正面：两只圆灯与一条横线；向上开的露出背面：两只红色的方灯与一块车牌
  const { width: carWidth, length: carLength } = car;
  const cabin = [{ x: 20, y: 4 }, { x: carWidth - 20, y: 4 }, { x: carWidth - 6, y: 62 }, { x: 6, y: 62 }];
  const drawCar = () => {
    graphics.fillStyle(PALETTE.edge).fillPoints(cabin, true).fillRoundedRect(0, 52, carWidth, 72, 14);
    graphics.lineStyle(8, PALETTE.edge).strokePoints(cabin, true, true);
    graphics.fillStyle(PALETTE.edge).fillRoundedRect(4, 108, 26, 32, 6).fillRoundedRect(carWidth - 30, 108, 26, 32, 6);
    graphics.fillStyle(PALETTE.vehicle).fillPoints(cabin, true).fillRoundedRect(4, 56, carWidth - 8, 64, 11);
    graphics.fillRoundedRect(8, 118, 18, 18, 4).fillRoundedRect(carWidth - 26, 118, 18, 18, 4);
    graphics.fillStyle(PALETTE.vehicleMark).fillPoints([{ x: 26, y: 14 }, { x: carWidth - 26, y: 14 }, { x: carWidth - 17, y: 50 }, { x: 17, y: 50 }], true);
  };
  drawCar();
  graphics.fillCircle(21, 80, 9).fillCircle(carWidth - 21, 80, 9).fillRect(14, 102, carWidth - 28, 8);
  graphics.generateTexture(vehicleTexture('car', 1), carWidth, carLength);
  graphics.clear();
  drawCar();
  graphics.fillRect((carWidth - 28) / 2, 96, 28, 12);
  graphics.fillStyle(PALETTE.danger).fillRect(10, 76, 18, 12).fillRect(carWidth - 28, 76, 18, 12);
  graphics.generateTexture(vehicleTexture('car', -1), carWidth, carLength);
  graphics.clear();

  // 卡车：红边的高箱子，下面是车头。箱子上是量高度的标记：两条横线，中间是一条两端都有箭头的竖线
  drawBody(truck, PALETTE.danger, 9);
  const middleX = truck.width / 2;
  graphics.fillStyle(PALETTE.vehicleMark);
  graphics.fillRect(middleX - 30, 18, 60, 7).fillRect(middleX - 30, 119, 60, 7).fillRect(middleX - 6, 47, 12, 50);
  graphics.fillTriangle(middleX, 29, middleX + 20, 49, middleX - 20, 49).fillTriangle(middleX, 115, middleX + 20, 95, middleX - 20, 95);
  graphics.fillRect(9, 134, truck.width - 18, 6).fillRoundedRect(20, 150, 60, 34, 5);
  graphics.fillCircle(27, 204, 8).fillCircle(truck.width - 27, 204, 8).fillRect(42, 200, 16, 8).fillRect(20, 220, 60, 6);
  graphics.generateTexture(vehicleTexture('truck', 1),truck.width, truck.length);
  graphics.clear();
}

// 街上的标记：箭头（没有车与有车要来）、裂纹、警告、车道口的牌子、下一块玻璃的方向、商店与货车、电脑搭档的牌子
function createStreetTextures(graphics) {
  // 没有车时箭头只有轮廓；有车要来时，它是白边红牌上填满的箭头
  const arrow = [{ x: 14, y: 4 }, { x: 34, y: 4 }, { x: 34, y: 26 }, { x: 44, y: 26 }, { x: 24, y: 48 }, { x: 4, y: 26 }, { x: 14, y: 26 }];
  graphics.lineStyle(4, PALETTE.control).strokePoints(arrow, true, true);
  graphics.generateTexture('arrow', 48, 52);
  graphics.clear();
  graphics.fillStyle(PALETTE.control).fillRoundedRect(0, 0, 72, 60, 10);
  graphics.fillStyle(PALETTE.danger).fillRoundedRect(5, 5, 62, 50, 6);
  graphics.fillStyle(PALETTE.control).fillPoints(arrow.map(({ x, y }) => ({ x: x + 12, y: y + 4 })), true);
  graphics.generateTexture('arrow-lit', 72, 60);
  graphics.clear();

  // 裂纹：从中心向外的折线
  const crackCentre = 60;
  for (const [color, lineWidth] of [[PALETTE.edge, 9], [PALETTE.glass, 4]]) {
    graphics.lineStyle(lineWidth, color);
    for (let ray = 0; ray < 7; ray += 1) {
      const angle = (ray * Math.PI * 2) / 7;
      const point = (distance, bend) => ({ x: crackCentre + Math.cos(angle + bend) * distance, y: crackCentre + Math.sin(angle + bend) * distance });
      graphics.strokePoints([point(4, 0), point(26, 0.25), point(38, -0.1), point(54, 0.12)]);
    }
  }
  graphics.generateTexture('crack', crackCentre * 2, crackCentre * 2);
  graphics.clear();

  // 警告：三角形的路牌，从外到内是白边、红边与白底，里面是感叹号
  for (const [color, inset] of [[PALETTE.control, 0], [PALETTE.danger, 4], [PALETTE.control, 11]]) {
    graphics.fillStyle(color).fillTriangle(32, inset * 2, 64 - inset * 1.75, 59 - inset, inset * 1.75, 59 - inset);
  }
  graphics.fillStyle(PALETTE.edge).fillRect(29, 24, 6, 13).fillRect(29, 40, 6, 6);
  graphics.generateTexture('warning', 64, 59);
  graphics.clear();

  // 卡车道的牌子：红色的三角形，里面是顺着车道的玻璃与旁边的卡车
  for (const [color, side, top, bottom] of [[PALETTE.control, 0, 0, 104], [PALETTE.danger, 7, 8, 100], [PALETTE.control, 16, 26, 93]]) {
    graphics.fillStyle(color).fillTriangle(44, top, 88 - side, bottom, side, bottom);
  }
  graphics.lineStyle(3, PALETTE.edge).strokeRect(31, 62, 6, 28);
  graphics.fillStyle(PALETTE.edge).fillRect(42, 66, 17, 21).fillRect(43, 86, 5, 6).fillRect(53, 86, 5, 6);
  graphics.fillStyle(PALETTE.control).fillRect(45, 79, 11, 4);
  graphics.generateTexture('lane-sign-truck', 88, 104);
  graphics.clear();

  // 小汽车道的牌子：白圈的蓝色圆盘，里面是横着的玻璃与从它下面开过的车
  graphics.fillStyle(PALETTE.control).fillCircle(44, 44, 44);
  graphics.fillStyle(PALETTE.ground).fillCircle(44, 44, 38);
  graphics.fillStyle(PALETTE.control).fillRect(17, 22, 54, 9);
  graphics.fillPoints([{ x: 34, y: 38 }, { x: 54, y: 38 }, { x: 59, y: 51 }, { x: 29, y: 51 }], true);
  graphics.fillRoundedRect(25, 50, 38, 15, 4).fillRect(28, 64, 9, 6).fillRect(51, 64, 9, 6);
  graphics.fillStyle(PALETTE.ground).fillPoints([{ x: 37, y: 41 }, { x: 51, y: 41 }, { x: 54, y: 49 }, { x: 34, y: 49 }], true);
  graphics.fillCircle(32, 57, 3).fillCircle(56, 57, 3);
  graphics.generateTexture('lane-sign-car', 88, 88);
  graphics.clear();

  // 下一块玻璃去哪一边：躺在地上的白色箭头，指向右边，向左的时候由 scene 翻转
  const wayArrow = [{ x: 6, y: 25 }, { x: 68, y: 25 }, { x: 68, y: 7 }, { x: 121, y: 40 }, { x: 68, y: 73 }, { x: 68, y: 55 }, { x: 6, y: 55 }];
  const wayPainter = graphicsPainter(graphics, { edge: PALETTE.edge, fill: PALETTE.control });
  wayPainter.line('edge', [...wayArrow, wayArrow[0]], 8);
  wayPainter.shape('fill', wayArrow);
  graphics.generateTexture('way-arrow', 128, 80);
  graphics.clear();

  // 商店与停着的货车是白边的黑色图形，白色的车因此只有开着的车。商店有黑白条纹的遮阳棚
  graphics.fillStyle(PALETTE.control).fillRect(0, 0, 180, 110);
  graphics.fillStyle(PALETTE.edge).fillRect(6, 32, 168, 72);
  for (let stripe = 0; stripe < 3; stripe += 1) graphics.fillRect(stripe * 60 + 26, 5, 28, 21);
  graphics.lineStyle(4, PALETTE.glass).strokeRect(20, 44, 60, 40).strokeRect(98, 44, 60, 60);
  graphics.generateTexture('shop', 180, 110);
  graphics.clear();

  graphics.fillStyle(PALETTE.control).fillRoundedRect(0, 8, 126, 78, 8).fillRoundedRect(114, 32, 62, 54, 8).fillCircle(36, 88, 19).fillCircle(140, 88, 19);
  graphics.fillStyle(PALETTE.edge).fillRoundedRect(6, 14, 114, 66, 5).fillRoundedRect(110, 38, 60, 42, 5).fillCircle(36, 88, 13).fillCircle(140, 88, 13);
  graphics.fillStyle(PALETTE.control).fillRect(132, 45, 30, 15).fillCircle(36, 88, 4).fillCircle(140, 88, 4);
  graphics.lineStyle(4, PALETTE.glass).strokeRect(24, 26, 70, 36);
  graphics.generateTexture('van', 180, 110);
  graphics.clear();

  graphics.fillStyle(PALETTE.edge).fillRoundedRect(0, 0, 76, 60, 8);
  graphics.lineStyle(4, PALETTE.control).strokeRoundedRect(6, 6, 64, 38, 6).lineBetween(26, 53, 50, 53);
  graphics.fillStyle(PALETTE.control).fillCircle(26, 24, 5).fillCircle(50, 24, 5);
  graphics.generateTexture('partner-sign', 76, 60);
  graphics.clear();
}

// 路面与路障上的图形，超出 texture 的部分不画：
//   lane-barrier       关着的车道两端的路障，一块斜条纹的木板与两只脚
//   lane-fence         第一座岛右边的围栏
//   pull-arrow-one, pull-arrow-two   从被拉的人指向拉的人，颜色与拉的人的图形相同，指向右边
//   lane-edge-tight    卡车道的左边缘：两条之间只比卡车宽 2
//   glass-too-wide     平着的玻璃比卡车道宽，两端各有一个叉
//   glass-fits         顺着卡车道的玻璃放得下，右边有一个对号
const ROAD_LENGTH = 656;
const STRIPE = { width: 20, slant: 14 };
function createRoadTextures(graphics) {
  const barrier = { width: 146, height: 46, boardHeight: 34, footWidth: 18, footInset: 18, edge: 4 };
  for (const x of [barrier.footInset, barrier.width - barrier.footInset - barrier.footWidth]) {
    graphics.fillStyle(PALETTE.edge).fillRect(x, 0, barrier.footWidth, barrier.height);
    graphics.fillStyle(PALETTE.control).fillRect(x + barrier.edge, 0, barrier.footWidth - barrier.edge * 2, barrier.height - barrier.edge);
  }
  graphics.fillStyle(PALETTE.danger).fillRect(0, 0, barrier.width, barrier.boardHeight);
  graphics.fillStyle(PALETTE.control);
  for (let x = 0; x < barrier.width + barrier.boardHeight; x += STRIPE.width * 2) {
    const foot = x - barrier.boardHeight;
    graphics.fillPoints([{ x, y: 0 }, { x: x + STRIPE.width, y: 0 }, { x: foot + STRIPE.width, y: barrier.boardHeight }, { x: foot, y: barrier.boardHeight }], true);
  }
  graphics.lineStyle(barrier.edge, PALETTE.edge).strokeRect(barrier.edge / 2, barrier.edge / 2, barrier.width - barrier.edge, barrier.boardHeight - barrier.edge);
  graphics.generateTexture('lane-barrier', barrier.width, barrier.height);
  graphics.clear();

  const [roadWidth, blockLength, fenceEdge] = [14, 28, 3];
  for (let block = 0; block * blockLength < ROAD_LENGTH; block += 1) {
    graphics.fillStyle(block % 2 === 0 ? PALETTE.danger : PALETTE.control).fillRect(0, block * blockLength, roadWidth, blockLength);
  }
  graphics.lineStyle(fenceEdge, PALETTE.edge).strokeRect(fenceEdge / 2, fenceEdge / 2, roadWidth - fenceEdge, ROAD_LENGTH - fenceEdge);
  graphics.generateTexture('lane-fence', roadWidth, ROAD_LENGTH);
  graphics.clear();

  graphics.fillStyle(PALETTE.danger).fillRect(0, 0, roadWidth, ROAD_LENGTH).fillStyle(PALETTE.control);
  for (let y = -STRIPE.slant; y < ROAD_LENGTH; y += STRIPE.width * 2) {
    graphics.fillPoints([{ x: 0, y: y + STRIPE.slant }, { x: roadWidth, y }, { x: roadWidth, y: y + STRIPE.width }, { x: 0, y: y + STRIPE.slant + STRIPE.width }], true);
  }
  graphics.generateTexture('lane-edge-tight', roadWidth, ROAD_LENGTH);
  graphics.clear();

  const pullArrow = [{ x: 7, y: 15 }, { x: 52, y: 15 }, { x: 52, y: 7 }, { x: 88, y: 22 }, { x: 52, y: 37 }, { x: 52, y: 29 }, { x: 7, y: 29 }];
  for (const [name, fill, edge] of [['pull-arrow-one', PALETTE.control, PALETTE.edge], ['pull-arrow-two', PALETTE.edge, PALETTE.control]]) {
    const painter = graphicsPainter(graphics, { fill, edge });
    // 线的里面一半由 fill 盖住，看得见的边是 6
    painter.line('edge', [...pullArrow, pullArrow[0]], 12);
    painter.shape('fill', pullArrow);
    graphics.generateTexture(name, 96, 44);
    graphics.clear();
  }

  const paneLength = TUNING.pane.length;
  const { laneWidth } = TUNING.street;
  // 两块玻璃画得一样，只有方向与记号不同
  const paintedPane = { bar: 26, line: 4, fillAlpha: 0.35 };
  const wide = { height: 44 };
  const middleY = wide.height / 2;
  graphics.fillStyle(PALETTE.control, paintedPane.fillAlpha).fillRect(0, middleY - paintedPane.bar / 2, paneLength, paintedPane.bar);
  graphics
    .lineStyle(paintedPane.line, PALETTE.control)
    .strokeRect(paintedPane.line / 2, middleY - paintedPane.bar / 2 + paintedPane.line / 2, paneLength - paintedPane.line, paintedPane.bar - paintedPane.line);
  // 叉在玻璃伸到车道外面的那一段的中间
  const sidePart = (paneLength - laneWidth) / 2;
  for (const x of [sidePart / 2, paneLength - sidePart / 2]) {
    for (const [color, lineWidth, reach] of [[PALETTE.control, 16, 14], [PALETTE.danger, 10, 12]]) {
      graphics.lineStyle(lineWidth, color).lineBetween(x - reach, middleY - reach, x + reach, middleY + reach).lineBetween(x + reach, middleY - reach, x - reach, middleY + reach);
    }
  }
  graphics.generateTexture('glass-too-wide', paneLength, wide.height);
  graphics.clear();

  const fits = { width: 86, tickX: 60 };
  const barLeft = (fits.width - paintedPane.bar) / 2;
  graphics.fillStyle(PALETTE.control, paintedPane.fillAlpha).fillRect(barLeft, 0, paintedPane.bar, paneLength);
  graphics
    .lineStyle(paintedPane.line, PALETTE.control)
    .strokeRect(barLeft + paintedPane.line / 2, paintedPane.line / 2, paintedPane.bar - paintedPane.line, paneLength - paintedPane.line);
  const tickTop = paneLength / 2 - 12;
  graphics.lineStyle(7, PALETTE.control).lineBetween(fits.tickX + 2, tickTop + 12, fits.tickX + 11, tickTop + 22).lineBetween(fits.tickX + 8, tickTop + 22, fits.tickX + 22, tickTop + 2);
  graphics.generateTexture('glass-fits', fits.width, paneLength);
  graphics.clear();
}

// HUD 与控件：玻璃的轮廓（还没有送到与送到了）、结算画面的圆点、静音控件
function createHudTextures(graphics) {
  graphics.lineStyle(4, PALETTE.control).strokeRect(2, 2, 42, 32);
  graphics.generateTexture('outline', 46, 36);
  graphics.fillStyle(PALETTE.control).fillRect(2, 2, 42, 32);
  graphics.lineStyle(4, PALETTE.edge).lineBetween(12, 27, 24, 9).lineBetween(22, 27, 34, 9);
  graphics.generateTexture('outline-full', 46, 36);
  graphics.clear();

  // 结算画面停留时间里的圆点：还没有亮的是一个圆环，亮起的是一个填满的圆
  const waitDotRadius = 9;
  graphics.lineStyle(3, PALETTE.control).strokeCircle(waitDotRadius, waitDotRadius, waitDotRadius - 1.5);
  graphics.generateTexture('wait-dot', waitDotRadius * 2, waitDotRadius * 2);
  graphics.fillStyle(PALETTE.control).fillCircle(waitDotRadius, waitDotRadius, waitDotRadius);
  graphics.generateTexture('wait-dot-lit', waitDotRadius * 2, waitDotRadius * 2);
  graphics.clear();

  // 静音控件的两个状态：喇叭加上两道声波表示有声音，喇叭加上叉号表示静音
  const drawSpeaker = () => {
    graphics.fillStyle(PALETTE.control).fillRect(4, 17, 10, 14);
    graphics.fillPoints([{ x: 14, y: 17 }, { x: 26, y: 6 }, { x: 26, y: 42 }, { x: 14, y: 31 }], true);
    graphics.lineStyle(4, PALETTE.control);
  };
  drawSpeaker();
  for (const waveRadius of [9, 17]) {
    graphics.beginPath().arc(26, 24, waveRadius, -Math.PI / 4, Math.PI / 4).strokePath();
  }
  graphics.generateTexture('sound-on', 48, 48);
  graphics.clear();

  drawSpeaker();
  graphics.lineBetween(31, 17, 45, 31).lineBetween(45, 17, 31, 31);
  graphics.generateTexture('sound-off', 48, 48);
  graphics.clear();
}

function createSparkTextures(graphics) {
  graphics.fillStyle(PALETTE.edge).fillCircle(6, 6, 6);
  graphics.fillStyle(PALETTE.spark).fillCircle(6, 6, 4);
  graphics.generateTexture('spark', 12, 12);
  graphics.clear();

  // 'burst' 在玩家要求减少动态效果时代替粒子：八条从中心向外的短线
  const edgeWidth = 4;
  const burstCentre = 24 + edgeWidth;
  const drawRays = (color, growth) => {
    graphics.lineStyle(4 + growth * 2, color);
    for (let ray = 0; ray < 8; ray += 1) {
      const angle = (ray * Math.PI) / 4;
      const [inner, outer] = [8 - growth, 22 + growth].map((distance) => ({
        x: burstCentre + Math.cos(angle) * distance,
        y: burstCentre + Math.sin(angle) * distance,
      }));
      graphics.lineBetween(inner.x, inner.y, outer.x, outer.y);
    }
  };
  drawRays(PALETTE.edge, edgeWidth);
  drawRays(PALETTE.spark, 0);
  graphics.generateTexture('burst', burstCentre * 2, burstCentre * 2);
  graphics.clear();
}

export function createTextures(scene) {
  createPlayerTextures(scene);
  const graphics = scene.make.graphics({ x: 0, y: 0 }, false);
  createVehicleTextures(graphics);
  createStreetTextures(graphics);
  createRoadTextures(graphics);
  createHudTextures(graphics);
  createSparkTextures(graphics);
  graphics.destroy();
}
