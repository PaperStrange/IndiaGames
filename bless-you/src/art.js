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

// 每个玩家的帽子的 texture，按玩家编号排列：平时、动作键还不能用时，以及吸满气时的样子
export const HAT_LOOKS = [
  { normal: 'player', cooling: 'player-cooling', full: 'player-full' },
  { normal: 'player-two', cooling: 'player-two-cooling', full: 'player-two-full' },
];

// 帽子的尺寸，以及它戴在头顶的那一点
export const PLAYER_FIGURE = look.figure;

// 头的 texture，从粉色（0）到紫色（HEAD_STAGE_COUNT - 1）。吸满气的头是 'head-full'
export const HEAD_STAGE_COUNT = 6;
export const headTexture = (stage) => `head-${stage}`;

// 喷嚏的云画在背景的上面、玩家的图形的下面
const CLOUD_DEPTH = 1;

// 文字、触摸目标的尺寸下限，以及玩家标记的高度，单位是 world 像素。
// 在 844×390 的横屏手机上 canvas 缩放到 0.54 倍：smallestText 显示为 15 CSS 像素，touchTarget 显示为 47 CSS 像素。
export const SIZES = { smallestText: 28, touchTarget: 88, playerMark: 36 };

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
  const { ink, plate, fontStyle = '', angle = 0 } = look.texts[chosen ? 'chosen' : 'other'];
  button.setColor(look.inks[ink]).setBackgroundColor(look.inks[plate]).setFontStyle(fontStyle).setAngle(angle);
}

// 玩家的标记：HUD 与结算画面上说明这一行属于哪个玩家，高度是 SIZES.playerMark
export function addPlayerMark(scene, x, y, index) {
  const mark = scene.add.image(x, y, HAT_LOOKS[index].normal);
  return mark.setScale(SIZES.playerMark / mark.height);
}

// 喷嚏的云，从 (x, y) 朝 facing（弧度）散开，长度是 reach
export function addCloud(scene, x, y, facing, reach) {
  const drawnReach = CLOUD_REACHES.reduce((nearest, value) => (Math.abs(value - reach) < Math.abs(nearest - reach) ? value : nearest));
  const cloud = scene.add.image(x, y, 'cloud', drawnReach).setOrigin(0, 0.5).setRotation(facing).setDepth(CLOUD_DEPTH);
  return cloud.setScale(reach / drawnReach);
}

// 场地的墙：图形的中心停在 TUNING.field 的边上，线离它 WALL_GAP。下面的线离它近一点，教学的文字在线的下面
const WALL_GAP = 34;
const LOWER_WALL_GAP = 10;
export function addWalls(scene) {
  const { left, top, width, height } = TUNING.field;
  const graphics = scene.add.graphics().lineStyle(4, PALETTE.control, 0.3);
  graphics.strokeRect(left - WALL_GAP, top - WALL_GAP, width + 2 * WALL_GAP, height + WALL_GAP + LOWER_WALL_GAP);
}

// 画出一个画面的背景，sceneKey 是 'title'、'play'、'pause' 或 'over'。在这个 scene 的其他对象之前调用。
// play 的返回值是每一帧调用的函数，说明见 src/look.js 的 grounds
export function addGround(scene, sceneKey) {
  return look.grounds[sceneKey](scene, INK_NUMBERS);
}

function createPlayerTextures(scene) {
  const { width, height } = PLAYER_FIGURE;
  HAT_LOOKS.forEach((textureKeys, index) => {
    for (const [state, key] of Object.entries(textureKeys)) {
      const texture = scene.textures.createCanvas(key, width, height);
      look.players[index][state](texture.getContext(), look.inks);
      texture.refresh();
    }
  });
}

// 两种颜色混合，share 从 0（全部是 from）到 1（全部是 to）
function mixColors(from, to, share) {
  const channel = (shift) => Math.round(((from >> shift) & 0xff) * (1 - share) + ((to >> shift) & 0xff) * share);
  return (channel(16) << 16) | (channel(8) << 8) | channel(0);
}

// 喷嚏的云是规则里的扇形：尖端在左边缘的中央，向右到 reach，上下各 halfAngle。
// texture 'cloud' 的每个 frame 画着一种 reach，线因此在短的喷嚏上也保持原来的宽度
const CLOUD_REACH_STEP = 10;
const CLOUD_REACHES = (() => {
  const { shortestReach, longestReach } = TUNING.sneeze;
  const count = Math.round((longestReach - shortestReach) / CLOUD_REACH_STEP) + 1;
  return Array.from({ length: count }, (unused, index) => shortestReach + index * CLOUD_REACH_STEP);
})();

function createCloudTexture(graphics) {
  const { halfAngle } = TUNING.sneeze;
  // 扇形向里缩进 inset 之后的轮廓，apexY 是尖端的 y
  const sector = (reach, apexY, inset) => {
    const radius = reach - inset;
    const edgeAngle = halfAngle - Math.asin(inset / radius);
    const arc = Array.from({ length: 17 }, (unused, index) => {
      const angle = edgeAngle * (index / 8 - 1);
      return { x: Math.cos(angle) * radius, y: apexY + Math.sin(angle) * radius };
    });
    return [{ x: inset / Math.sin(halfAngle), y: apexY }, ...arc];
  };

  let top = 0;
  const frames = CLOUD_REACHES.map((reach) => {
    const height = 2 * Math.ceil(reach * Math.sin(halfAngle));
    const apexY = top + height / 2;
    graphics.fillStyle(PALETTE.cloud, 0.4).fillPoints(sector(reach, apexY, 9), true);
    graphics.lineStyle(6, PALETTE.cloud).strokePoints(sector(reach, apexY, 6), true, true);
    graphics.lineStyle(3, PALETTE.line).strokePoints(sector(reach, apexY, 1.5), true, true);
    const frame = { reach, top, height };
    // 两个 frame 之间留出空处，缩放的时候不会取到相邻的像素
    top += height + 2;
    return frame;
  });
  graphics.generateTexture('cloud', TUNING.sneeze.longestReach, top);
  graphics.clear();
  const texture = graphics.scene.textures.get('cloud');
  for (const { reach, top: frameTop, height } of frames) texture.add(reach, 0, 0, frameTop, reach, height);
}

// 头、鼻子、身体、germ、喷嚏的云与保护的圆环
function createFigureTextures(graphics) {
  const generate = (key, width, height) => {
    graphics.generateTexture(key, width, height);
    graphics.clear();
  };

  // 头的半径是 24，四周的空处留给 'head-full' 的星形
  const headCentre = 40;
  const drawHead = (color) => {
    graphics.fillStyle(PALETTE.line).fillCircle(headCentre, headCentre, 26);
    graphics.fillStyle(color).fillCircle(headCentre, headCentre, 23);
  };
  // 第 n 步混入 n/HEAD_STAGE_COUNT 的紫色；完全的紫色只属于 'head-full'
  for (let stage = 0; stage < HEAD_STAGE_COUNT; stage += 1) {
    drawHead(mixColors(PALETTE.face, PALETTE.purple, stage / HEAD_STAGE_COUNT));
    graphics.fillStyle(PALETTE.line).fillCircle(headCentre - 8, headCentre - 4, 3).fillCircle(headCentre + 8, headCentre - 4, 3);
    graphics.fillRect(headCentre - 6, headCentre + 9, 12, 3);
    generate(headTexture(stage), headCentre * 2, headCentre * 2);
  }
  // 吸满气的头：身后一颗星，两只睁大的眼睛与张开的嘴。
  // 星的尖角避开头顶（帽子在那里）与正下方（身上的 germ 在那里）。角度是度数，90 朝下
  const tipDegrees = [30, 150, 192, 234, 306, 348];
  const halfGapDegrees = 21;
  const drawStar = (color, tipRadius, valleyRadius) => {
    const corners = new Map();
    for (const tip of tipDegrees) {
      for (const [degrees, radius] of [[tip - halfGapDegrees, valleyRadius], [tip, tipRadius], [tip + halfGapDegrees, valleyRadius]]) {
        corners.set((degrees + 360) % 360, radius);
      }
    }
    const points = [...corners]
      .toSorted(([first], [second]) => first - second)
      .map(([degrees, radius]) => {
        const angle = (degrees * Math.PI) / 180;
        return { x: headCentre + Math.cos(angle) * radius, y: headCentre + Math.sin(angle) * radius };
      });
    graphics.fillStyle(color).fillPoints(points, true);
  };
  drawStar(PALETTE.shield, 39, 28);
  drawStar(PALETTE.edge, 34.5, 25);
  drawHead(PALETTE.purple);
  for (const eyeX of [-9, 9]) {
    graphics.fillStyle(PALETTE.body).fillCircle(headCentre + eyeX, headCentre - 5, 7);
    graphics.fillStyle(PALETTE.line).fillCircle(headCentre + eyeX, headCentre - 5, 3);
  }
  graphics.fillStyle(PALETTE.body).fillEllipse(headCentre, headCentre + 11, 14, 10);
  generate('head-full', headCentre * 2, headCentre * 2);

  graphics.fillStyle(PALETTE.line).fillTriangle(0, 0, 0, 24, 24, 12);
  graphics.fillStyle(PALETTE.face).fillTriangle(3, 5, 3, 19, 17, 12);
  generate('nose', 24, 24);

  graphics.fillStyle(PALETTE.line).fillRoundedRect(0, 0, 60, 60, 26);
  graphics.fillStyle(PALETTE.body).fillRoundedRect(3, 3, 54, 54, 23);
  generate('body', 60, 60);

  graphics.fillStyle(PALETTE.line).fillCircle(6, 6, 6);
  graphics.fillStyle(PALETTE.germ).fillCircle(6, 6, 4.5);
  generate('germ', 12, 12);

  createCloudTexture(graphics);

  const shieldCentre = 74;
  graphics.lineStyle(12, PALETTE.edge).strokeCircle(shieldCentre, shieldCentre, 66);
  graphics.lineStyle(6, PALETTE.shield).strokeCircle(shieldCentre, shieldCentre, 66);
  generate('shield', shieldCentre * 2, shieldCentre * 2);
}

export function createTextures(scene) {
  createPlayerTextures(scene);
  const graphics = scene.make.graphics({ x: 0, y: 0 }, false);
  createFigureTextures(graphics);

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

  // 'refused' 显示在玩家身上，表示动作键还没有作用：一个圆环，里面一条横线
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
