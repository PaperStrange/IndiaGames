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

// 每个玩家的 texture，按玩家编号排列：可以 dash 时的样子、dash 冷却中的样子，以及减少动态效果时 dash 的样子
export const PLAYER_LOOKS = [
  { normal: 'player', cooling: 'player-cooling', dash: 'player-dash' },
  { normal: 'player-two', cooling: 'player-two-cooling', dash: 'player-two-dash' },
];

// 玩家图形的尺寸，以及碰撞用的圆的圆心在图形里的位置
export const PLAYER_FIGURE = look.figure;

// 文字、触摸目标的尺寸下限，以及玩家标记的高度，单位是 world 像素。
// 在 844×390 的横屏手机上 canvas 缩放到 0.54 倍：smallestText 显示为 15 CSS 像素，touchTarget 显示为 47 CSS 像素。
export const SIZES = { smallestText: 28, touchTarget: 88, playerMark: 36 };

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
  });
}

export function createTextures(scene) {
  createPlayerTextures(scene);
  const graphics = scene.make.graphics({ x: 0, y: 0 }, false);

  const moteRadius = TUNING.mote.radius;
  graphics.fillStyle(PALETTE.mote);
  graphics.fillTriangle(moteRadius, 0, moteRadius * 2, moteRadius, 0, moteRadius);
  graphics.fillTriangle(moteRadius, moteRadius * 2, moteRadius * 2, moteRadius, 0, moteRadius);
  graphics.generateTexture('mote', moteRadius * 2, moteRadius * 2);
  graphics.clear();

  const shadeRadius = TUNING.shade.radius;
  graphics.fillStyle(PALETTE.shade).fillRoundedRect(0, 0, shadeRadius * 2, shadeRadius * 2, 6);
  graphics.fillStyle(PALETTE.shadeEye);
  graphics.fillCircle(shadeRadius * 0.6, shadeRadius * 0.8, 3.5);
  graphics.fillCircle(shadeRadius * 1.4, shadeRadius * 0.8, 3.5);
  graphics.generateTexture('shade', shadeRadius * 2, shadeRadius * 2);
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
  const refusedRadius = 30;
  graphics.lineStyle(5, PALETTE.control).strokeCircle(refusedRadius, refusedRadius, refusedRadius - 2.5);
  graphics.lineBetween(refusedRadius - 14, refusedRadius, refusedRadius + 14, refusedRadius);
  graphics.generateTexture('refused', refusedRadius * 2, refusedRadius * 2);
  graphics.clear();

  // 'burst' 在玩家要求减少动态效果时代替粒子：八条从中心向外的短线
  const burstRadius = 24;
  graphics.lineStyle(4, PALETTE.spark);
  for (let ray = 0; ray < 8; ray += 1) {
    const angle = (ray * Math.PI) / 4;
    graphics.lineBetween(
      burstRadius + Math.cos(angle) * 8,
      burstRadius + Math.sin(angle) * 8,
      burstRadius + Math.cos(angle) * 22,
      burstRadius + Math.sin(angle) * 22,
    );
  }
  graphics.generateTexture('burst', burstRadius * 2, burstRadius * 2);

  graphics.destroy();
}
