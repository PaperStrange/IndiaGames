import { t } from './i18n.js';
import { chooseLook } from './look.js';
import { DEFAULT_MODE } from './modes.js';
import { createRoundState } from './rules.js';
import { TUNING } from './tuning.js';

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

// 每个玩家的 texture，按玩家编号排列：可以 bump 时的样子、bump 还不能用时的样子，以及减少动态效果时 bump 的样子
export const PLAYER_LOOKS = [
  { normal: 'player', cooling: 'player-cooling', dash: 'player-dash' },
  { normal: 'player-two', cooling: 'player-two-cooling', dash: 'player-two-dash' },
];

// 玩家图形的尺寸，以及茶壶身体的中心在图形里的位置
export const PLAYER_FIGURE = look.figure;

// 文字、触摸目标的尺寸下限，以及玩家标记的高度，单位是 world 像素。
// 在 844×390 的横屏手机上 canvas 缩放到 0.54 倍：smallestText 显示为 15 CSS 像素，touchTarget 显示为 47 CSS 像素。
export const SIZES = { smallestText: 28, touchTarget: 88, playerMark: 36 };

// 飞行的碎片的 texture，按碎片原来的主人排列
export const PIECE_TEXTURES = ['piece', 'piece-two'];

// 蜜滴、碎片、尖刺、圆环、refused 与 burst 四周描边的宽度，单位是 world 像素，颜色是 role edge
const EDGE_WIDTH = 4;
// 茶壶四周的尖刺与圆环：到中心的距离，以及圆环的宽度
const SIGN_RADIUS = 72;
const SIGN_WIDTH = 12;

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

// 画出玩家 index 的三种图形，appearance 说明见 src/looks/pot.js。HUD 与结算画面上的标记使用同一个 texture，所以它们也显示这个样子
export function drawPlayer(scene, index, appearance) {
  for (const [state, key] of Object.entries(PLAYER_LOOKS[index])) {
    const texture = scene.textures.get(key);
    look.players[index][state](texture.getContext(), look.inks, appearance);
    texture.refresh();
  }
}

function createPlayerTextures(scene) {
  const { players } = createRoundState(DEFAULT_MODE, 0, TUNING);
  PLAYER_LOOKS.forEach((textureKeys, index) => {
    for (const key of Object.values(textureKeys)) scene.textures.createCanvas(key, PLAYER_FIGURE.width, PLAYER_FIGURE.height);
    const { slots, drops } = players[index];
    drawPlayer(scene, index, { slots, drops, lid: 'closed' });
  });
}

export function createTextures(scene) {
  createPlayerTextures(scene);
  const graphics = scene.make.graphics({ x: 0, y: 0 }, false);

  // 蜜滴：下面是圆形，上面有一个尖
  const honeyCentre = 24;
  const drawHoney = (color, growth) => {
    graphics.fillStyle(color).fillCircle(honeyCentre, honeyCentre + 5, 13 + growth);
    graphics.fillTriangle(honeyCentre, honeyCentre - 19 - growth, honeyCentre + 12 + growth, honeyCentre + 1, honeyCentre - 12 - growth, honeyCentre + 1);
  };
  drawHoney(PALETTE.edge, EDGE_WIDTH);
  drawHoney(PALETTE.honey, 0);
  graphics.generateTexture('honey', honeyCentre * 2, honeyCentre * 2);
  graphics.clear();

  // 飞行的碎片：一块弯曲的梯形，每个玩家的颜色各一种，玩家 2 的碎片上有一个圆点
  [PALETTE.pieceOne, PALETTE.pieceTwo].forEach((color, index) => {
    const corners = [[5, 8], [17, 4], [29, 8], [23, 28], [17, 26], [11, 28]].map(([x, y]) => ({ x, y }));
    graphics.lineStyle(EDGE_WIDTH * 2, PALETTE.edge).strokePoints(corners, true, true);
    graphics.fillStyle(color).fillPoints(corners, true);
    if (index === 1) graphics.fillStyle(PALETTE.hollow).fillCircle(17, 15, 3);
    graphics.generateTexture(PIECE_TEXTURES[index], 34, 34);
    graphics.clear();
  });

  // 盖子响着的时候，茶壶四周有一圈尖刺；发光的时候是一个完整的圆环
  const signCentre = SIGN_RADIUS + SIGN_WIDTH / 2 + EDGE_WIDTH;
  const spikeCount = 14;
  const drawSpikes = (color, growth) => {
    graphics.lineStyle(7 + growth * 2, color);
    for (let spike = 0; spike < spikeCount; spike += 1) {
      const angle = (spike * Math.PI * 2) / spikeCount;
      const [inner, outer] = [SIGN_RADIUS - SIGN_WIDTH - growth, SIGN_RADIUS + SIGN_WIDTH / 2 + growth];
      graphics.lineBetween(
        signCentre + Math.cos(angle) * inner,
        signCentre + Math.sin(angle) * inner,
        signCentre + Math.cos(angle) * outer,
        signCentre + Math.sin(angle) * outer,
      );
    }
  };
  drawSpikes(PALETTE.edge, EDGE_WIDTH);
  drawSpikes(PALETTE.rattle, 0);
  graphics.generateTexture('rattle', signCentre * 2, signCentre * 2);
  graphics.clear();
  graphics.lineStyle(SIGN_WIDTH + EDGE_WIDTH * 2, PALETTE.edge).strokeCircle(signCentre, signCentre, SIGN_RADIUS);
  graphics.lineStyle(SIGN_WIDTH, PALETTE.glow).strokeCircle(signCentre, signCentre, SIGN_RADIUS);
  graphics.generateTexture('glow', signCentre * 2, signCentre * 2);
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

  // 'refused' 显示在玩家身上，表示这次 bump 被拒绝：一个圆环，里面一条横线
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
