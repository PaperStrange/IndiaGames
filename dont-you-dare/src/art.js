import {
  ARM_SHOULDER_X,
  ARM_SIZE,
  BUTLER_SIZE,
  CAT_SIZE,
  CHINA_KINDS,
  CHINA_SIZE,
  drawArm,
  drawBrokenMark,
  drawButler,
  drawCat,
  drawChina,
  drawPaw,
  drawShards,
  drawTray,
  drawWholeMark,
  GAZES,
  MARK_SIZE,
  PAW_SIZE,
  SHARDS_SIZE,
  TRAY_SIZE,
  trayWidth,
} from './figures.js';
import { t } from './i18n.js';
import { chooseLook } from './look.js';
import { TUNING } from './tuning.js';

// 画面的全部颜色、文字与图形。颜色与背景来自一个 look（见 src/look.js），外形来自 src/figures.js。
// 图形在启动时绘制成 texture，项目里没有图片文件。
// 单元测试在 Node 里 import 这个文件，那里没有 location，使用的是 GAME_LOOK_ID 的 look
const look = chooseLook(globalThis.location?.search);

const toNumber = (color) => Number.parseInt(color.slice(1), 16);
const INK_NUMBERS = Object.fromEntries(Object.entries(look.inks).map(([name, color]) => [name, toNumber(color)]));

// 每个 role 的颜色，写成 Phaser 使用的数值 0xrrggbb
export const PALETTE = Object.fromEntries(Object.entries(look.roles).map(([role, ink]) => [role, INK_NUMBERS[ink]]));

// 游戏以外的页面使用的颜色：canvas 四周的底色，与竖着拿设备时的提示文字
export const PAGE_COLORS = { ground: look.inks[look.roles.ground], words: look.inks.white };

// 文字、触摸目标的尺寸下限，单位是 world 像素。
// 在 844×390 的横屏手机上 canvas 缩放到 0.54 倍：smallestText 显示为 15 CSS 像素，touchTarget 显示为 47 CSS 像素。
export const SIZES = { smallestText: 28, touchTarget: 88 };

// refused 与 burst 四周描边的宽度，单位是 world 像素，颜色是 role edge
const EDGE_WIDTH = 4;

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
  setTextRole(button, chosen ? 'chosen' : 'other');
}

// 让已经创建的 text 换成另一个有底板的 role 的样子
export function setTextRole(text, role) {
  const { ink, plate, fontStyle = '', angle = 0 } = look.texts[role];
  text.setColor(look.inks[ink]).setBackgroundColor(look.inks[plate]).setFontStyle(fontStyle).setAngle(angle);
}

// 每个角色自己的文字的 role：猫是青柠色的底板，管家是白色的底板
export const ROLE_TEXTS = { cat: 'gain', butler: 'loss' };

// 画出一个画面的背景，sceneKey 是 'title'、'play'、'pause' 或 'over'。在这个 scene 的其他对象之前调用。
// play 的返回值是每一帧调用的函数，说明见 src/look.js 的 grounds
export function addGround(scene, sceneKey) {
  return look.grounds[sceneKey](scene, INK_NUMBERS);
}

// 瓷器的 texture。steady 是站着、被推动与接住的，loose 是摇晃与掉落的，shards 是地上的碎片
const CHINA_STATES = ['steady', 'loose', 'shards'];
export const CHINA_TEXTURES = Object.fromEntries(
  CHINA_KINDS.map((kind) => [kind, Object.fromEntries(CHINA_STATES.map((state) => [state, `china-${kind}-${state}`]))]),
);
export const CAT_TEXTURES = Object.fromEntries(Object.keys(GAZES).map((gaze) => [gaze, `cat-${gaze}`]));
export const MARK_TEXTURES = { whole: 'mark-whole', broken: 'mark-broken' };
export const CUSHION_SIZE = { width: 156, height: 64 };

// 从手套到肩膀的长度，瓷器被扶到最高的位置时手臂也够得着外衣
const ARM_LENGTH = 200;

// 让手臂从 glove 指向 shoulder，两项都是 { x, y }。side 是手臂绕过头的那一侧：1 是右边，-1 是左边
export function poseArm(arm, glove, shoulder, side) {
  const ownAngle = Math.atan2(side * ARM_SHOULDER_X, ARM_LENGTH);
  const wantedAngle = Math.atan2(shoulder.x - glove.x, shoulder.y - glove.y);
  arm.setPosition(glove.x, glove.y).setFlipX(side < 0).setRotation(ownAngle - wantedAngle);
}

// 让前爪的末端在 tip，前腿指向猫的 shoulder，两项都是 { x, y }
export function posePaw(paw, tip, shoulder) {
  paw.setPosition(tip.x, tip.y).setRotation(Math.atan2(shoulder.x - tip.x, tip.y - shoulder.y));
}

// 每个图形的 texture 与它的原点（占宽度与高度的份额），原点说明见 src/figures.js
const originOf = ({ width, height, foot }) => [foot.x / width, foot.y / height];
const ORIGINS = {
  cat: originOf(CAT_SIZE),
  paw: originOf(PAW_SIZE),
  butler: originOf(BUTLER_SIZE),
  tray: [0.5, TRAY_SIZE.top / TRAY_SIZE.height],
  arm: [0.5, ARM_SIZE.top / (ARM_SIZE.top + ARM_LENGTH)],
  china: originOf(CHINA_SIZE),
  shards: originOf(SHARDS_SIZE),
  mark: originOf(MARK_SIZE),
  cushion: [0.5, 0.35],
};

// figure 是 ORIGINS 的一项，(x, y) 是图形的原点在画面里的位置
export const addFigure = (scene, figure, texture, x, y) => scene.add.image(x, y, texture).setOrigin(...ORIGINS[figure]);

// 说明一个角色的小图形，高度是 height，用在标题、HUD 与结算画面。(x, y) 是它的中心
const ROLE_PORTRAITS = { cat: CAT_TEXTURES.ahead, butler: 'butler' };
export function addPortrait(scene, x, y, role, height) {
  const portrait = scene.add.image(x, y, ROLE_PORTRAITS[role]);
  return portrait.setScale(height / portrait.height);
}

// 架子：一块两端斜着切的厚板，下面有几个尖的支架。返回的 graphics 可以上下移动
export function addShelf(scene, { left, right, top, bottom }) {
  const { board, edge } = look.figures.shelf;
  const graphics = scene.add.graphics();
  const fill = (ink, corners) => graphics.fillStyle(INK_NUMBERS[ink]).fillPoints(corners.map(([x, y]) => ({ x, y })), true);
  for (const x of [left + 90, (left + right) / 2, right - 90]) {
    fill(board, [[x - 34, bottom - 4], [x + 34, bottom - 4], [x, bottom + 46]]);
  }
  fill(board, [[left + 18, top], [right - 18, top], [right + 8, bottom], [left - 8, bottom]]);
  fill(edge, [[left - 6, bottom - 8], [right + 6, bottom - 8], [right + 8, bottom], [left - 8, bottom]]);
  return graphics;
}

// 地上的影子，中心在 (x, y)
export const addShadow = (scene, x, y) => scene.add.ellipse(x, y, 110, 20, INK_NUMBERS[look.figures.shelf.board]);

// 新建一个 canvas texture，(0, 0) 移到 foot 之后由 draw(context) 画出图形
function createCanvasTexture(scene, key, { width, height, foot }, draw) {
  const texture = scene.textures.createCanvas(key, width, height);
  const context = texture.getContext();
  context.translate(foot.x, foot.y);
  draw(context);
  texture.refresh();
}

// { 部分: ink 的名称 } 换成 { 部分: '#rrggbb' }
const colorsOf = (parts) => Object.fromEntries(Object.entries(parts).map(([part, ink]) => [part, look.inks[ink]]));

function createFigureTextures(scene) {
  const cat = colorsOf(look.figures.cat);
  const butler = colorsOf(look.figures.butler);
  for (const [gaze, side] of Object.entries(GAZES)) createCanvasTexture(scene, CAT_TEXTURES[gaze], CAT_SIZE, (context) => drawCat(context, cat, side));
  createCanvasTexture(scene, 'paw', PAW_SIZE, (context) => drawPaw(context, cat));
  createCanvasTexture(scene, 'butler', BUTLER_SIZE, (context) => drawButler(context, butler));

  const { trayReach } = TUNING.butler;
  const trayTextureWidth = trayWidth(trayReach) + 12;
  createCanvasTexture(scene, 'tray', { width: trayTextureWidth, height: TRAY_SIZE.height, foot: { x: trayTextureWidth / 2, y: TRAY_SIZE.top } }, (context) =>
    drawTray(context, butler, trayReach),
  );
  const armSize = { width: ARM_SIZE.width, height: ARM_SIZE.top + ARM_LENGTH, foot: { x: ARM_SIZE.width / 2, y: ARM_SIZE.top } };
  createCanvasTexture(scene, 'arm', armSize, (context) => drawArm(context, butler, ARM_LENGTH));

  const china = Object.fromEntries(CHINA_STATES.map((state) => [state, colorsOf(look.figures.china[state])]));
  for (const kind of CHINA_KINDS) {
    createCanvasTexture(scene, CHINA_TEXTURES[kind].steady, CHINA_SIZE, (context) => drawChina(context, china.steady, kind));
    createCanvasTexture(scene, CHINA_TEXTURES[kind].loose, CHINA_SIZE, (context) => drawChina(context, china.loose, kind));
    createCanvasTexture(scene, CHINA_TEXTURES[kind].shards, SHARDS_SIZE, (context) => drawShards(context, china.shards, kind));
  }
  createCanvasTexture(scene, MARK_TEXTURES.whole, MARK_SIZE, (context) => drawWholeMark(context, colorsOf(look.figures.marks.whole)));
  createCanvasTexture(scene, MARK_TEXTURES.broken, MARK_SIZE, (context) => drawBrokenMark(context, colorsOf(look.figures.marks.broken)));

  const { width, height } = CUSHION_SIZE;
  const cushion = colorsOf(look.figures.cushion);
  createCanvasTexture(scene, 'cushion', { width, height, foot: { x: width / 2, y: height / 2 } }, (context) => {
    context.lineJoin = 'round';
    context.lineCap = 'round';
    context.lineWidth = 6;
    context.strokeStyle = cushion.outline;
    context.beginPath();
    context.moveTo(-74, -16);
    context.quadraticCurveTo(0, -34, 74, -16);
    context.quadraticCurveTo(64, 2, 74, 18);
    context.quadraticCurveTo(0, 34, -74, 18);
    context.quadraticCurveTo(-64, 2, -74, -16);
    context.closePath();
    context.fillStyle = cushion.fill;
    context.fill();
    context.stroke();
    // 中间的一颗扣子，与从四个角向它收拢的褶皱
    context.lineWidth = 5;
    context.strokeStyle = cushion.decor;
    context.beginPath();
    for (const [side, edge] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) {
      context.moveTo(side * 54, 1 + edge * 12);
      context.lineTo(side * 24, 1 + edge * 5);
    }
    context.stroke();
    context.fillStyle = cushion.decor;
    context.beginPath();
    context.ellipse(0, 1, 11, 7, 0, 0, Math.PI * 2);
    context.fill();
  });
}

export function createTextures(scene) {
  createFigureTextures(scene);
  const graphics = scene.make.graphics({ x: 0, y: 0 }, false);

  // 粒子是一块小碎片
  graphics.fillStyle(PALETTE.spark).fillTriangle(0, 12, 5, 0, 12, 10);
  graphics.generateTexture('spark', 12, 12);
  graphics.clear();

  // 结算画面停留时间里的圆点：还没有亮的是一个圆环，亮起的是一个填满的圆
  const waitDotRadius = 9;
  graphics.lineStyle(3, PALETTE.control).strokeCircle(waitDotRadius, waitDotRadius, waitDotRadius - 1.5);
  graphics.generateTexture('wait-dot', waitDotRadius * 2, waitDotRadius * 2);
  graphics.fillStyle(PALETTE.control).fillCircle(waitDotRadius, waitDotRadius, waitDotRadius);
  graphics.generateTexture('wait-dot-lit', waitDotRadius * 2, waitDotRadius * 2);
  graphics.clear();

  // 静音控件的两个状态，画在一块有白边的黑色底板上：喇叭加上两道声波表示有声音，喇叭加上叉号表示静音
  const plateFrameWidth = 3;
  const drawSpeaker = () => {
    graphics.fillStyle(PALETTE.spark).fillRect(0, 0, 64, 64);
    graphics.fillStyle(PALETTE.edge).fillRect(plateFrameWidth, plateFrameWidth, 64 - 2 * plateFrameWidth, 64 - 2 * plateFrameWidth);
    graphics.fillStyle(PALETTE.control).fillRect(12, 25, 10, 14);
    graphics.fillPoints([{ x: 22, y: 25 }, { x: 34, y: 14 }, { x: 34, y: 50 }, { x: 22, y: 39 }], true);
    graphics.lineStyle(4, PALETTE.control);
  };
  drawSpeaker();
  for (const waveRadius of [9, 17]) {
    graphics.beginPath().arc(34, 32, waveRadius, -Math.PI / 4, Math.PI / 4).strokePath();
  }
  graphics.generateTexture('sound-on', 64, 64);
  graphics.clear();

  drawSpeaker();
  graphics.lineBetween(39, 25, 53, 39).lineBetween(53, 25, 39, 39);
  graphics.generateTexture('sound-off', 64, 64);
  graphics.clear();

  // 'refused' 显示在玩家身上，表示这次按下没有作用：一个圆环，里面一条横线
  // growth 是这一层向外扩大的宽度：描边一层是 EDGE_WIDTH，图形自己是 0
  const refusedCentre = 30 + EDGE_WIDTH;
  const drawRefused = (color, growth) => {
    graphics.lineStyle(5 + growth * 2, color).strokeCircle(refusedCentre, refusedCentre, 27.5);
    graphics.lineBetween(refusedCentre - 14 - growth, refusedCentre, refusedCentre + 14 + growth, refusedCentre);
  };
  drawRefused(PALETTE.edge, EDGE_WIDTH);
  drawRefused(PALETTE.control, 0);
  graphics.generateTexture('refused', refusedCentre * 2, refusedCentre * 2);
  graphics.clear();

  // 'burst' 在玩家要求减少动态效果时代替粒子：八条从中心向外的短线
  const burstCentre = 24 + EDGE_WIDTH;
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
  drawRays(PALETTE.edge, EDGE_WIDTH);
  drawRays(PALETTE.spark, 0);
  graphics.generateTexture('burst', burstCentre * 2, burstCentre * 2);

  graphics.destroy();
}
