import { t } from './i18n.js';
import { chooseLook } from './look.js';
import { bySize } from './text-size.js';
import { TUNING } from './tuning.js';

// 画面的全部颜色、文字与图形。颜色、文字的样子、玩家的图形与背景来自一个 look（见 src/look.js），其余图形在这里绘制。
// 图形在启动时绘制成 texture，src/assets/ 里同名的图画代替它。
// 单元测试在 Node 里 import 这个文件，那里没有 location，使用的是 GAME_LOOK_ID 的 look
const look = chooseLook(globalThis.location?.search);

const toNumber = (color) => Number.parseInt(color.slice(1), 16);
const INK_NUMBERS = Object.fromEntries(Object.entries(look.inks).map(([name, color]) => [name, toNumber(color)]));

// 每个 role 的颜色，写成 Phaser 使用的数值 0xrrggbb
export const PALETTE = Object.fromEntries(Object.entries(look.roles).map(([role, ink]) => [role, INK_NUMBERS[ink]]));

// 游戏以外的页面使用的颜色：canvas 四周的底色，与竖着拿设备时的提示文字
export const PAGE_COLORS = { ground: look.inks[look.roles.ground], words: look.inks[look.texts.gain.ink] };

// 每个玩家的 texture，按玩家编号排列：可以 dash 时的样子、dash 还不能用时的样子，以及减少动态效果时 dash 的样子
export const PLAYER_LOOKS = [
  { normal: 'player', cooling: 'player-cooling', dash: 'player-dash' },
  { normal: 'player-two', cooling: 'player-two-cooling', dash: 'player-two-dash' },
];

// 玩家图形的尺寸，以及碰撞用的圆的圆心在图形里的位置
export const PLAYER_FIGURE = look.figure;

// 文字、触摸目标的尺寸下限，以及玩家标记的高度，单位是 world 像素。smallestText 用 bySize（见 src/text-size.js）选择。
// 在 844×390 的横屏手机上 canvas 缩放到 0.54 倍：usual 的 smallestText 显示为 15 CSS 像素，touchTarget 显示为 47 CSS 像素。
// 在 1024×768 的投影机上 canvas 缩放到 0.8 倍：large 的 smallestText 显示为 26 CSS 像素
export const SIZES = { smallestText: { usual: 28, large: 32 }, touchTarget: 88, playerMark: 36 };

// mote、shade、refused 与 burst 四周描边的宽度，单位是 world 像素，颜色是 role edge
const EDGE_WIDTH = 4;

const FONT_FAMILY = "system-ui, 'Hiragino Sans', 'Noto Sans JP', 'PingFang SC', 'Noto Sans SC', 'Microsoft YaHei', sans-serif";
const PLATE_PADDING = { x: 14, y: 8 };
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
    padding: plate === undefined ? { top: 8, bottom: 8 } : PLATE_PADDING,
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
// NAME_WIDTHS 让居中的名称停在右上角的静音控件与它下面那一行音量的左边，large 的那一行更宽
const NAME_WIDTHS = { usual: 780, large: 700 };
export function addGameName(scene, x, y, size, role) {
  return fitWidth(addText(scene, x, y, t('title'), size, role).setOrigin(0.5), size, bySize(NAME_WIDTHS));
}

// 可以选择的按钮，用 showChoice 显示它有没有被选中
export function addButton(scene, x, y, content, size) {
  return addText(scene, x, y, content, size, 'other').setPadding(BUTTON_PADDING);
}

export function showChoice(button, chosen) {
  const { ink, plate, fontStyle = '', angle = 0 } = look.texts[chosen ? 'chosen' : 'other'];
  button.setColor(look.inks[ink]).setBackgroundColor(look.inks[plate]).setFontStyle(fontStyle).setAngle(angle);
}

// 给没有底板的文字加上背景颜色的底板，用在会有图形从文字下面经过的画面。look 已经给了底板的文字保持不变
export function plateWithGround(text) {
  if (text.style.backgroundColor !== null) return text;
  return text.setBackgroundColor(look.inks[look.roles.ground]).setPadding(PLATE_PADDING);
}

// 玩家的标记：HUD 与结算画面上说明这一行属于哪个玩家
export function addPlayerMark(scene, x, y, index, height = SIZES.playerMark) {
  const mark = scene.add.image(x, y, PLAYER_LOOKS[index].normal);
  return mark.setScale(height / mark.height);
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
  });
}

export function createTextures(scene) {
  createPlayerTextures(scene);
  const graphics = scene.make.graphics({ x: 0, y: 0 }, false);

  // 菱形的边是斜的：边向外移动 EDGE_WIDTH 时，顶点向外移动它的 √2 倍
  const moteRadius = TUNING.mote.radius;
  const moteEdgeRadius = moteRadius + EDGE_WIDTH * Math.SQRT2;
  const moteCentre = Math.ceil(moteEdgeRadius);
  const fillDiamond = (color, radius) => {
    graphics.fillStyle(color);
    for (const tip of [-radius, radius]) {
      graphics.fillTriangle(moteCentre, moteCentre + tip, moteCentre + radius, moteCentre, moteCentre - radius, moteCentre);
    }
  };
  fillDiamond(PALETTE.edge, moteEdgeRadius);
  fillDiamond(PALETTE.mote, moteRadius);
  graphics.generateTexture('mote', moteCentre * 2, moteCentre * 2);
  graphics.clear();

  const shadeRadius = TUNING.shade.radius;
  const shadeCornerRadius = 6;
  const shadeSize = (shadeRadius + EDGE_WIDTH) * 2;
  graphics.fillStyle(PALETTE.edge).fillRoundedRect(0, 0, shadeSize, shadeSize, shadeCornerRadius + EDGE_WIDTH);
  graphics.fillStyle(PALETTE.shade).fillRoundedRect(EDGE_WIDTH, EDGE_WIDTH, shadeRadius * 2, shadeRadius * 2, shadeCornerRadius);
  graphics.fillStyle(PALETTE.shadeEye);
  for (const eyeX of [shadeRadius * 0.6, shadeRadius * 1.4]) graphics.fillCircle(EDGE_WIDTH + eyeX, EDGE_WIDTH + shadeRadius * 0.8, 3.5);
  graphics.generateTexture('shade', shadeSize, shadeSize);
  graphics.clear();

  graphics.fillStyle(PALETTE.spark).fillCircle(4, 4, 4);
  graphics.generateTexture('spark', 8, 8);
  graphics.clear();

  graphics.fillStyle(PALETTE.heart);
  graphics.fillCircle(8, 9, 8).fillCircle(22, 9, 8).fillTriangle(0, 12, 30, 12, 15, 30);
  graphics.generateTexture('heart', 30, 30);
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

  // 'refused' 显示在玩家身上，表示这次 dash 被拒绝：一个圆环，里面一条横线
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
  graphics.clear();

  // 'wave' 是最强的撞击散开的圆环。它从小变大，到最后是这里画出的大小，所以边缘始终清楚；
  // 减少动态效果时它缩小了显示，所以描边比别的图形宽
  const wave = { radius: 226, width: 28, edgeWidth: 10 };
  const waveCentre = wave.radius + wave.width / 2 + wave.edgeWidth;
  graphics.lineStyle(wave.width + wave.edgeWidth * 2, PALETTE.edge).strokeCircle(waveCentre, waveCentre, wave.radius);
  graphics.lineStyle(wave.width, PALETTE.spark).strokeCircle(waveCentre, waveCentre, wave.radius);
  graphics.generateTexture('wave', waveCentre * 2, waveCentre * 2);

  graphics.destroy();
}

// 在 createTextures 之后调用。pictures 是 { 名称: data URI }，见 src/assets.js。与一个 texture 同名的图画代替它，
// 其余的图画是新的 texture。图画的一个像素是一个 world 像素
export async function addPictures(scene, pictures) {
  const images = await Promise.all(
    Object.entries(pictures).map(async ([name, url]) => {
      const image = new Image();
      image.src = url;
      await image.decode();
      return [name, image];
    }),
  );
  const playerKeys = PLAYER_LOOKS.flatMap((textureKeys) => Object.values(textureKeys));
  for (const [name, image] of images) {
    const { width, height } = image;
    // 碰撞用的圆在玩家图形里的位置来自 PLAYER_FIGURE，所以玩家的图画与它一样大
    if (playerKeys.includes(name) && (width !== PLAYER_FIGURE.width || height !== PLAYER_FIGURE.height)) {
      throw new Error(`the picture "${name}" in src/assets/ is ${width} x ${height} px; a player is ${PLAYER_FIGURE.width} x ${PLAYER_FIGURE.height} px in this look`);
    }
    if (scene.textures.exists(name)) scene.textures.remove(name);
    scene.textures.createCanvas(name, width, height).draw(0, 0, image);
  }
}
