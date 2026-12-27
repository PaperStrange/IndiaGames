import { t } from './i18n.js';
import { chooseLook } from './look.js';
import { CELL_SIZE, GROWTH_STAGES } from './looks/lawn-cells.js';

// 画面的全部颜色、文字与图形。颜色、文字的样子、玩家的图形与背景来自一个 look（见 src/look.js），其余图形在这里绘制。
// 图形在启动时绘制成 texture，项目里没有图片文件。
// 单元测试在 Node 里 import 这个文件，那里没有 location，使用的是 GAME_LOOK_ID 的 look
const look = chooseLook(globalThis.location?.search);

const toNumber = (color) => Number.parseInt(color.slice(1), 16);
const INK_NUMBERS = Object.fromEntries(Object.entries(look.inks).map(([name, color]) => [name, toNumber(color)]));

// 每个 role 的颜色，写成 Phaser 使用的数值 0xrrggbb
export const PALETTE = Object.fromEntries(Object.entries(look.roles).map(([role, ink]) => [role, INK_NUMBERS[ink]]));

// 游戏以外的页面使用的颜色：canvas 四周的底色，与竖着拿设备时的提示文字
export const PAGE_COLORS = { ground: look.inks[look.roles.ground], words: look.inks[look.texts.gain.ink] };

// 每个玩家的 texture，按玩家编号排列：平时、动作键还不能用的时候、撕洞的那一刻、摔倒的时候
export const PLAYER_LOOKS = [
  { normal: 'player', cooling: 'player-cooling', acting: 'player-acting', tumbling: 'player-tumbling' },
  { normal: 'player-two', cooling: 'player-two-cooling', acting: 'player-two-acting', tumbling: 'player-two-tumbling' },
];

// 玩家图形的尺寸，以及园丁的位置在图形里的点
export const PLAYER_FIGURE = look.figure;

// 文字、触摸目标的尺寸下限，以及玩家标记的高度，单位是 world 像素。
// 在 844×390 的横屏手机上 canvas 缩放到 0.54 倍：smallestText 显示为 15 CSS 像素，touchTarget 显示为 47 CSS 像素。
export const SIZES = { smallestText: 28, touchTarget: 88, playerMark: 36 };

// 洞中央的标记的 texture，按撕开洞的玩家排列
export const SIGN_TEXTURES = ['sign', 'sign-two'];

// aim、calm、refused 与 burst 四周描边的宽度，单位是 world 像素，颜色是 role hole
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
  const { ink, plate, fontStyle = '', angle = 0 } = look.texts[chosen ? 'chosen' : 'other'];
  button.setColor(look.inks[ink]).setBackgroundColor(look.inks[plate]).setFontStyle(fontStyle).setAngle(angle);
}

// 玩家的标记：HUD 与结算画面上说明这一行属于哪个玩家，高度是 SIZES.playerMark
export function addPlayerMark(scene, x, y, index) {
  const mark = scene.add.image(x, y, PLAYER_LOOKS[index].normal);
  return mark.setScale(SIZES.playerMark / mark.height);
}

// 画出一个画面的背景，sceneKey 是 'title'、'play'、'pause' 或 'over'。在这个 scene 的其他对象之前调用。
// play 的返回值是每一帧调用的函数，说明见 src/look.js 的 grounds
export function addGround(scene, sceneKey) {
  return look.grounds[sceneKey](scene, INK_NUMBERS);
}

function createPlayerTextures(scene) {
  PLAYER_LOOKS.forEach((textureKeys, index) => {
    for (const [state, key] of Object.entries(textureKeys)) {
      const texture = scene.textures.createCanvas(key, PLAYER_FIGURE.width, PLAYER_FIGURE.height);
      look.players[index][state](texture.getContext(), look.inks);
      texture.refresh();
    }
  });
}

// 草坪的一个格子能够有的全部样子，说明见 src/looks/lawn-cells.js
const GROWTH = Array.from({ length: GROWTH_STAGES }, (unused, index) => index + 1);
const CELL_KINDS = [
  ...[0, 1].flatMap((owner) => [{ owner, isFresh: false }, { owner, isFresh: true }]),
  ...[null, 0, 1].flatMap((ahead) => GROWTH.map((stage) => ({ ahead, stage }))),
];

// 每一种样子在 LAWN_TEXTURE 里有一个 frame，这个函数返回它的名称
export const LAWN_TEXTURE = 'lawn';
export const cellFrame = ({ owner, isFresh = false, ahead, stage }) =>
  owner === undefined ? `hole-${ahead ?? 'same'}-${stage}` : `lawn-${owner}-${isFresh ? 'fresh' : 'usual'}`;

// 格子在同一个 texture 里排成一行，整块草坪因此只需要一次 draw call
function createLawnTexture(scene) {
  const texture = scene.textures.createCanvas(LAWN_TEXTURE, CELL_KINDS.length * CELL_SIZE, CELL_SIZE);
  const context = texture.getContext();
  CELL_KINDS.forEach((kind, position) => {
    const x = position * CELL_SIZE;
    context.save();
    context.translate(x, 0);
    look.drawCell(context, look.inks, kind);
    context.restore();
    texture.add(cellFrame(kind), 0, x, 0, CELL_SIZE, CELL_SIZE);
  });
  texture.refresh();
}

export function createTextures(scene) {
  createPlayerTextures(scene);
  createLawnTexture(scene);
  const graphics = scene.make.graphics({ x: 0, y: 0 }, false);

  // 洞中央的标记说明它是谁撕开的：玩家 1 是他的尖帽子，玩家 2 是他的宽边帽子
  const signCentre = 24;
  const drawPointedHat = (color, growth) => {
    graphics.fillStyle(color).fillTriangle(signCentre, 4 - growth, signCentre + 16 + growth * 1.6, 40 + growth, signCentre - 16 - growth * 1.6, 40 + growth);
  };
  const drawWideHat = (color, growth) => {
    graphics.fillStyle(color).fillEllipse(signCentre, 30, 36 + growth * 2, 11 + growth * 2);
    graphics.fillEllipse(signCentre, 23, 20 + growth * 2, 16 + growth * 2);
  };
  [drawPointedHat, drawWideHat].forEach((drawHat, index) => {
    drawHat(PALETTE.hole, 5);
    drawHat(PALETTE.figure, 1);
    graphics.generateTexture(SIGN_TEXTURES[index], signCentre * 2, signCentre * 2);
    graphics.clear();
  });

  // 'aim' 在玩家的前面，是他现在撕洞时洞的中心
  const aimCentre = 20;
  const drawAim = (color, growth) => {
    graphics.lineStyle(6 + growth * 2, color);
    const reach = 12 + growth;
    graphics.lineBetween(aimCentre - reach, aimCentre, aimCentre + reach, aimCentre);
    graphics.lineBetween(aimCentre, aimCentre - reach, aimCentre, aimCentre + reach);
  };
  drawAim(PALETTE.hole, EDGE_WIDTH);
  drawAim(PALETTE.figure, 0);
  graphics.generateTexture('aim', aimCentre * 2, aimCentre * 2);
  graphics.clear();

  // 'calm' 显示在一个闭合之后没有格子换主人的洞上：一个等号
  const calmCentre = 26;
  const drawCalm = (color, growth) => {
    graphics.lineStyle(8 + growth * 2, color);
    for (const y of [calmCentre - 9, calmCentre + 9]) graphics.lineBetween(calmCentre - 16 - growth, y, calmCentre + 16 + growth, y);
  };
  drawCalm(PALETTE.hole, EDGE_WIDTH);
  drawCalm(PALETTE.figure, 0);
  graphics.generateTexture('calm', calmCentre * 2, calmCentre * 2);
  graphics.clear();

  graphics.fillStyle(PALETTE.spark).fillCircle(4, 4, 4);
  graphics.generateTexture('spark', 8, 8);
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

  // 'refused' 显示在玩家身上，表示这次按下没有作用：一个圆环，里面一条横线
  // growth 是这一层向外扩大的宽度：描边一层是 EDGE_WIDTH，图形自己是 0
  const refusedCentre = 30 + EDGE_WIDTH;
  const drawRefused = (color, growth) => {
    graphics.lineStyle(5 + growth * 2, color).strokeCircle(refusedCentre, refusedCentre, 27.5);
    graphics.lineBetween(refusedCentre - 14 - growth, refusedCentre, refusedCentre + 14 + growth, refusedCentre);
  };
  drawRefused(PALETTE.hole, EDGE_WIDTH);
  drawRefused(PALETTE.figure, 0);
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
  drawRays(PALETTE.hole, EDGE_WIDTH);
  drawRays(PALETTE.spark, 0);
  graphics.generateTexture('burst', burstCentre * 2, burstCentre * 2);

  graphics.destroy();
}
