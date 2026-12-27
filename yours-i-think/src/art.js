import { t } from './i18n.js';
import { chooseLook } from './look.js';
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

// 每个玩家的 texture，按玩家编号排列：平时的样子、动作键还没有作用时的样子，以及尾巴摆动时的样子
export const PLAYER_LOOKS = [
  { normal: 'player', cooling: 'player-cooling', swing: 'player-swing' },
  { normal: 'player-two', cooling: 'player-two-cooling', swing: 'player-two-swing' },
];

// 被石头压扁的样子，按玩家编号排列
export const FLAT_TEXTURES = ['player-flat', 'player-two-flat'];
const FLAT_SCALE = { x: 1.15, y: 0.32 };

// 玩家图形的尺寸，以及玩家的位置在图形里的点
export const PLAYER_FIGURE = look.figure;

// 文字、触摸目标的尺寸下限，以及玩家标记的高度，单位是 world 像素。
// 在 844×390 的横屏手机上 canvas 缩放到 0.54 倍：smallestText 显示为 15 CSS 像素，touchTarget 显示为 47 CSS 像素。
export const SIZES = { smallestText: 28, touchTarget: 88, playerMark: 36 };

// 场地上的图形四周描边的宽度，单位是 world 像素，颜色是 role edge，白色的图形用 lightEdge
const EDGE_WIDTH = 4;

// 影子的圆的外缘就是石头砸到旁边的人的距离；尾巴扫过的外缘就是够得着的距离。时钟的圆从影子的外缘缩小到 CLOCK_END_SCALE 倍
const SHADOW_RADIUS = TUNING.rock.range;
export const CLOCK_END_SCALE = 0.36;
const SHADOW_RING_WIDTH = 12;
const CLOCK_RING_WIDTH = 18;
const SHADOW_FILL_ALPHA = 0.22;
// 最后一块石头与它的坑画得更大
export const LAST_ROCK_SCALE = 1.7;
const ROCK_RADIUS = 38;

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
  const { width, height } = PLAYER_FIGURE;
  PLAYER_LOOKS.forEach((textureKeys, index) => {
    for (const [state, key] of Object.entries(textureKeys)) {
      const texture = scene.textures.createCanvas(key, width, height);
      look.players[index][state](texture.getContext(), look.inks);
      texture.refresh();
    }
    const flat = scene.textures.createCanvas(FLAT_TEXTURES[index], Math.ceil(width * FLAT_SCALE.x), Math.ceil(height * FLAT_SCALE.y));
    const context = flat.getContext();
    context.scale(FLAT_SCALE.x, FLAT_SCALE.y);
    look.players[index].normal(context, look.inks);
    flat.refresh();
  });
}

// 影子：一个半透明的圆与它的边。时钟：一个同样大的圆环，scene 让它缩小。suffix 区分平时的样子与变白的样子
function createShadowTextures(graphics, suffix, color, edgeColor, edgeWidth) {
  const centre = SHADOW_RADIUS + edgeWidth;
  const strokeRing = (width) => {
    const radius = SHADOW_RADIUS - width / 2;
    graphics.lineStyle(width + edgeWidth * 2, edgeColor).strokeCircle(centre, centre, radius);
    graphics.lineStyle(width, color).strokeCircle(centre, centre, radius);
  };
  graphics.fillStyle(color, SHADOW_FILL_ALPHA).fillCircle(centre, centre, SHADOW_RADIUS);
  strokeRing(SHADOW_RING_WIDTH);
  graphics.generateTexture(`shadow${suffix}`, centre * 2, centre * 2);
  graphics.clear();
  strokeRing(CLOCK_RING_WIDTH);
  graphics.generateTexture(`shadow-clock${suffix}`, centre * 2, centre * 2);
  graphics.clear();
}

// 一个多边形，四周有描边。points 是 [x, y] 的列表
function fillWithEdge(graphics, color, edgeColor, points) {
  const corners = points.map(([x, y]) => ({ x, y }));
  graphics.lineStyle(EDGE_WIDTH * 2, edgeColor).strokePoints(corners, true, true);
  graphics.fillStyle(edgeColor);
  for (const { x, y } of corners) graphics.fillCircle(x, y, EDGE_WIDTH);
  graphics.fillStyle(color).fillPoints(corners, true);
}

// 石头的外形：离中心的距离与 ROCK_RADIUS 的比例，按角度排列
const ROCK_OUTLINE = [1, 0.86, 0.98, 0.82, 0.96, 0.9, 1, 0.84, 0.95, 0.88];
const ROCK_HOLES = [{ x: -13, y: -10, radius: 7 }, { x: 12, y: -3, radius: 5 }, { x: -3, y: 15, radius: 6 }];

function createRockTexture(graphics, texture, color, edgeColor) {
  const centre = ROCK_RADIUS + EDGE_WIDTH;
  const points = ROCK_OUTLINE.map((share, index) => {
    const angle = (index / ROCK_OUTLINE.length) * Math.PI * 2;
    return [centre + Math.cos(angle) * ROCK_RADIUS * share, centre + Math.sin(angle) * ROCK_RADIUS * share];
  });
  fillWithEdge(graphics, color, edgeColor, points);
  graphics.fillStyle(edgeColor);
  for (const { x, y, radius } of ROCK_HOLES) graphics.fillCircle(centre + x, centre + y, radius);
  graphics.generateTexture(texture, centre * 2, centre * 2);
  graphics.clear();
}

// 尾巴扫过的一块扇形，从 SWING_INNER_RADIUS 到够得着的距离，尾端更窄。scene 让它绕玩家转一圈
const SWING_INNER_RADIUS = 46;
const SWING_ANGLE = Math.PI * 0.42;
const SWING_CORNERS = 9;

function createFieldTextures(graphics) {
  createShadowTextures(graphics, '', PALETTE.shadow, PALETTE.edge, EDGE_WIDTH);
  createShadowTextures(graphics, '-warn', PALETTE.warn, PALETTE.lightEdge, EDGE_WIDTH * 2);

  createRockTexture(graphics, 'rock', PALETTE.rock, PALETTE.edge);
  createRockTexture(graphics, 'rock-warn', PALETTE.warn, PALETTE.lightEdge);

  // 坑：一圈隆起的边，里面是背景的颜色
  graphics.fillStyle(PALETTE.edge).fillEllipse(56, 28, 112, 56);
  graphics.fillStyle(PALETTE.crater).fillEllipse(56, 28, 104, 48);
  graphics.fillStyle(PALETTE.ground).fillEllipse(56, 31, 84, 32);
  graphics.generateTexture('crater', 112, 56);
  graphics.clear();

  // 戴在头上的半个蛋壳，下边缘是裂开的
  fillWithEdge(graphics, PALETTE.shell, PALETTE.lightEdge, [[5, 24], [8, 13], [16, 6], [26, 6], [34, 13], [37, 24], [31, 19], [26, 25], [21, 19], [16, 25], [11, 19]]);
  graphics.generateTexture('shell', 42, 30);
  graphics.clear();

  // 打空之后头上的三个小圆
  for (const [color, growth] of [[PALETTE.edge, EDGE_WIDTH], [PALETTE.control, 0]]) {
    graphics.fillStyle(color);
    for (const [x, y] of [[12, 18], [28, 11], [44, 18]]) graphics.fillCircle(x, y, 7 + growth);
  }
  graphics.generateTexture('slow', 56, 30);
  graphics.clear();

  const swingRadius = TUNING.slap.range;
  const swingCentre = swingRadius + EDGE_WIDTH;
  const arc = (radiusAt) =>
    Array.from({ length: SWING_CORNERS }, (unused, index) => {
      const share = index / (SWING_CORNERS - 1);
      const radius = radiusAt(share);
      return [swingCentre + Math.cos(share * SWING_ANGLE) * radius, swingCentre + Math.sin(share * SWING_ANGLE) * radius];
    });
  const outer = arc(() => swingRadius - 1);
  const inner = arc((share) => swingRadius - 12 - (swingRadius - 12 - SWING_INNER_RADIUS) * share);
  fillWithEdge(graphics, PALETTE.swing, PALETTE.edge, [...outer, ...inner.reverse()]);
  graphics.generateTexture('swing', swingCentre * 2, swingCentre * 2);
  graphics.clear();

  // 领先的玩家旁边的王冠
  fillWithEdge(graphics, PALETTE.lead, PALETTE.lightEdge, [[5, 31], [5, 9], [14, 18], [21, 5], [28, 18], [37, 9], [37, 31]]);
  graphics.generateTexture('lead', 42, 36);
  graphics.clear();
}

export function createTextures(scene) {
  createPlayerTextures(scene);
  const graphics = scene.make.graphics({ x: 0, y: 0 }, false);

  createFieldTextures(graphics);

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
