import { t } from './i18n.js';
import { chooseLook, FIGURE_POSES } from './look.js';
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
// 玩家 index 的一个姿势的 texture，pose 是 look.js 的 FIGURE_POSES 里的一项
export const poseTexture = (index, pose) => `${PLAYER_TEXTURE_NAMES[index]}-${pose}`;

export const vehicleTexture = (kind) => `vehicle-${kind}`;
export const signalTexture = (kind) => `signal-${kind}`;

// 文字、触摸目标的尺寸下限，以及玩家标记的高度，单位是 world 像素。
// 在 844×390 的横屏手机上 canvas 缩放到 0.54 倍：smallestText 显示为 15 CSS 像素，touchTarget 显示为 47 CSS 像素。
export const SIZES = { smallestText: 28, eventText: 40, touchTarget: 88, playerMark: 56 };

// 玻璃：两端离脚底的高度（放低与举到最高），以及玻璃自己的宽度。举到最高时玻璃在头顶的上面
export const PANE_LOOK = { lowHeight: 62, highHeight: 186, width: 40 };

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
    padding: plate === undefined ? { top: 8, bottom: 8 } : { x: 14, y: 8 },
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
  const mark = scene.add.image(x, y, poseTexture(index, 'stand'));
  return mark.setScale(SIZES.playerMark / mark.height);
}

// 画出一个画面的背景，sceneKey 是 'title'、'play'、'pause' 或 'over'。在这个 scene 的其他对象之前调用。
// play 的返回值是每一步调用的函数，说明见 src/look.js 的 grounds
export function addGround(scene, sceneKey) {
  return look.grounds[sceneKey](scene, INK_NUMBERS);
}

// 一端的玻璃中线所在的位置。height 是 rules.js 里 worker.height，从 0 到 1
export function paneEnd({ x, y, height }) {
  return { x, y: y - PANE_LOOK.lowHeight - (PANE_LOOK.highHeight - PANE_LOOK.lowHeight) * height };
}

// 画出玻璃。ends 是两端中线的位置，feet 是两端脚下的位置，stripeCount 是从下面开过的车留下的亮条的数量，最多两条
const STRIPE_PLACES = [0.36, 0.64];
export function drawPane(graphics, ends, feet, stripeCount) {
  const [first, second] = ends;
  const length = Math.hypot(second.x - first.x, second.y - first.y);
  const along = { x: (second.x - first.x) / length, y: (second.y - first.y) / length };
  // share 是沿着玻璃的位置，从 0 到 1；side 是离开中线的距离
  const at = (share, side) => ({ x: first.x + along.x * length * share - along.y * side, y: first.y + along.y * length * share + along.x * side });
  const half = PANE_LOOK.width / 2;
  const corners = [at(0, -half), at(1, -half), at(1, half), at(0, half)];
  graphics.clear();
  // 地上的影子：车碰到的是这条线
  graphics.lineStyle(6, PALETTE.glass, 0.35).lineBetween(feet[0].x, feet[0].y, feet[1].x, feet[1].y);
  graphics.fillStyle(PALETTE.glass, 0.4).fillPoints(corners, true);
  graphics.lineStyle(10, PALETTE.edge).strokePoints(corners, true, true);
  graphics.lineStyle(5, PALETTE.glass).strokePoints(corners, true, true);
  // 两道斜着的反光
  for (const share of [0.12, 0.17]) {
    const [low, high] = [at(share, half * 0.6), at(share + 0.06, -half * 0.6)];
    graphics.lineStyle(4, PALETTE.glass).lineBetween(low.x, low.y, high.x, high.y);
  }
  for (const share of STRIPE_PLACES.slice(0, stripeCount)) {
    graphics.fillStyle(PALETTE.glass).fillPoints([at(share - 0.04, -half), at(share + 0.04, -half), at(share + 0.04, half), at(share - 0.04, half)], true);
  }
}

// 每个人脚下的手臂力气：一条横杠，力气越少越短；用完之后是红色。力气满着的时候不画
const ARMS_BAR = { width: 60, height: 10, belowFeet: 8 };
export function drawArms(graphics, workers, armSeconds) {
  graphics.clear();
  for (const { x, y, armSecondsLeft, tiredSecondsLeft } of workers) {
    if (armSecondsLeft === armSeconds) continue;
    const left = x - ARMS_BAR.width / 2;
    const top = y + ARMS_BAR.belowFeet;
    graphics.fillStyle(PALETTE.edge).fillRect(left - 3, top - 3, ARMS_BAR.width + 6, ARMS_BAR.height + 6);
    if (tiredSecondsLeft > 0) graphics.fillStyle(PALETTE.danger).fillRect(left, top, ARMS_BAR.width, ARMS_BAR.height);
    else graphics.fillStyle(PALETTE.control).fillRect(left, top, (ARMS_BAR.width * armSecondsLeft) / armSeconds, ARMS_BAR.height);
  }
}

// 时钟：一条横杠，分成 partCount 段。用过的时间从左边开始变成边框里的底色
export function drawClock(graphics, { x, y, width, height }, usedShare, partCount) {
  graphics.clear();
  graphics.fillStyle(PALETTE.control).fillRect(x + width * usedShare, y, width * (1 - usedShare), height);
  graphics.lineStyle(3, PALETTE.control).strokeRect(x, y, width, height);
  for (let part = 1; part < partCount; part += 1) {
    const lineX = x + (width * part) / partCount;
    graphics.lineStyle(8, PALETTE.edge).lineBetween(lineX, y - 5, lineX, y + height + 5);
    graphics.lineStyle(3, PALETTE.control).lineBetween(lineX, y - 5, lineX, y + height + 5);
  }
}

function createPlayerTextures(scene) {
  const { width, height } = PLAYER_FIGURE;
  look.players.forEach((drawPose, index) => {
    for (const pose of FIGURE_POSES) {
      const texture = scene.textures.createCanvas(poseTexture(index, pose), width, height);
      drawPose(texture.getContext(), look.inks, pose);
      texture.refresh();
    }
  });
}

// 车正面朝着玩家，图形与规则里的车身一样大。卡车 240 高，是人的一倍半
function createVehicleTextures(graphics) {
  const { car, truck } = TUNING.vehicles;
  const drawBody = ({ width, length }, edgeColor, edgeWidth) => {
    graphics.fillStyle(edgeColor).fillRoundedRect(0, 0, width, length, 14);
    graphics.fillStyle(PALETTE.vehicle).fillRoundedRect(edgeWidth, edgeWidth, width - edgeWidth * 2, length - edgeWidth * 2, 10);
  };
  drawBody(car, PALETTE.edge, 3);
  graphics.fillStyle(PALETTE.vehicleMark);
  graphics.fillRoundedRect(14, 18, 60, 40, 8).fillCircle(20, 88, 9).fillCircle(68, 88, 9).fillRect(14, 112, 60, 12);
  graphics.generateTexture(vehicleTexture('car'), car.width, car.length);
  graphics.clear();

  drawBody(truck, PALETTE.danger, 8);
  graphics.fillStyle(PALETTE.vehicleMark);
  graphics.fillRect(18, 22, 64, 96).fillRoundedRect(18, 134, 64, 38, 6).fillCircle(26, 194, 9).fillCircle(74, 194, 9).fillRect(18, 212, 64, 10);
  graphics.generateTexture(vehicleTexture('truck'), truck.width, truck.length);
  graphics.clear();
}

// 街上的标记：箭头（没有车与有车要来）、裂纹、警告、车道口的卡车牌、商店与货车、电脑搭档的牌子、两种信号
function createStreetTextures(graphics) {
  const drawArrow = () => graphics.fillPoints([{ x: 14, y: 2 }, { x: 34, y: 2 }, { x: 34, y: 26 }, { x: 46, y: 26 }, { x: 24, y: 50 }, { x: 2, y: 26 }, { x: 14, y: 26 }], true);
  graphics.fillStyle(PALETTE.control, 0.25);
  drawArrow();
  graphics.generateTexture('arrow', 48, 52);
  graphics.clear();
  graphics.fillStyle(PALETTE.danger).fillRoundedRect(0, 0, 72, 60, 8);
  graphics.fillStyle(PALETTE.control).fillPoints([{ x: 26, y: 6 }, { x: 46, y: 6 }, { x: 46, y: 28 }, { x: 60, y: 28 }, { x: 36, y: 54 }, { x: 12, y: 28 }, { x: 26, y: 28 }], true);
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

  graphics.fillStyle(PALETTE.edge).fillTriangle(28, 0, 56, 52, 0, 52);
  graphics.fillStyle(PALETTE.danger).fillTriangle(28, 9, 49, 48, 7, 48);
  graphics.fillStyle(PALETTE.control).fillRect(25, 20, 6, 15).fillRect(25, 39, 6, 6);
  graphics.generateTexture('warning', 56, 52);
  graphics.clear();

  graphics.fillStyle(PALETTE.danger).fillRoundedRect(0, 0, 76, 76, 10);
  graphics.fillStyle(PALETTE.vehicle).fillRect(8, 8, 60, 60);
  graphics.fillStyle(PALETTE.vehicleMark).fillRect(24, 14, 28, 34).fillRect(20, 50, 36, 8).fillCircle(28, 61, 5).fillCircle(48, 61, 5);
  graphics.generateTexture('truck-sign', 76, 76);
  graphics.clear();

  graphics.fillStyle(PALETTE.control).fillRect(0, 26, 180, 84);
  graphics.fillStyle(PALETTE.edge).fillRect(6, 32, 168, 72);
  for (let stripe = 0; stripe < 6; stripe += 1) graphics.fillStyle(stripe % 2 === 0 ? PALETTE.control : PALETTE.safe).fillRect(stripe * 30, 0, 30, 30);
  graphics.lineStyle(4, PALETTE.glass).strokeRect(20, 44, 60, 40).strokeRect(98, 44, 60, 60);
  graphics.generateTexture('shop', 180, 110);
  graphics.clear();

  graphics.fillStyle(PALETTE.control).fillRoundedRect(0, 8, 126, 78, 8).fillRoundedRect(120, 32, 56, 54, 8);
  graphics.fillStyle(PALETTE.edge).fillRect(134, 40, 32, 20).fillCircle(36, 90, 16).fillCircle(140, 90, 16);
  graphics.lineStyle(4, PALETTE.edge).strokeRect(24, 24, 70, 36);
  graphics.generateTexture('van', 180, 110);
  graphics.clear();

  graphics.fillStyle(PALETTE.edge).fillRoundedRect(0, 0, 76, 60, 8);
  graphics.lineStyle(4, PALETTE.control).strokeRoundedRect(6, 6, 64, 38, 6).lineBetween(26, 53, 50, 53);
  graphics.fillStyle(PALETTE.control).fillCircle(26, 24, 5).fillCircle(50, 24, 5);
  graphics.generateTexture('partner-sign', 76, 60);
  graphics.clear();

  const drawPlate = (color) => {
    graphics.fillStyle(PALETTE.control).fillCircle(60, 60, 60);
    graphics.fillStyle(color).fillCircle(60, 60, 52);
    graphics.lineStyle(14, PALETTE.control);
  };
  drawPlate(PALETTE.danger);
  graphics.lineBetween(36, 36, 84, 84).lineBetween(84, 36, 36, 84);
  graphics.generateTexture(signalTexture('smash'), 120, 120);
  graphics.clear();
  drawPlate(PALETTE.safe);
  graphics.strokePoints([{ x: 30, y: 62 }, { x: 52, y: 84 }, { x: 90, y: 38 }]);
  graphics.generateTexture(signalTexture('delivered'), 120, 120);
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
  createHudTextures(graphics);
  createSparkTextures(graphics);
  graphics.destroy();
}
