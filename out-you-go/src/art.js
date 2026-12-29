import { t } from './i18n.js';
import { chooseLook, PLAYER_STATES } from './look.js';
import { drawBodyShape, FACE_RADII, PERSON_FIGURE } from './looks/people.js';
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

// 每个玩家的 texture，按玩家编号排列，每一项是一种姿势，说明在 src/looks/people.js。face 是他的脸，hole 是他的身体在墙上留下的洞
export const PLAYER_LOOKS = ['player', 'player-two'].map((key) => ({
  normal: key,
  tired: `${key}-tired`,
  dash: `${key}-dash`,
  fly: `${key}-fly`,
  snow: `${key}-snow`,
}));
export const FACE_TEXTURES = ['face', 'face-two'];
export const HOLE_TEXTURES = ['hole', 'hole-two'];

// 文字、触摸目标的尺寸下限，以及玩家标记的高度，单位是 world 像素。
// 在 844×390 的横屏手机上 canvas 缩放到 0.54 倍：smallestText 显示为 15 CSS 像素，touchTarget 显示为 47 CSS 像素。
export const SIZES = { smallestText: 28, touchTarget: 88, playerMark: 36 };

// 火、标记与 burst 四周描边的宽度，单位是 world 像素，颜色是 role edge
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

// ---- 场地：地板、四面墙、墙上的开口与火 ----

const WALL_THICKNESS = 16;
// 开口的中心到两边的墙的距离，比规则里能走过去的一半宽度再多出身体的一半
const OPENING_HALF_WIDTH = TUNING.opening.halfWidth + TUNING.player.radius / 2;
const FIELD_DEPTH = 1;

// 画出地板与四面墙，墙在 TUNING.doorways 的位置留出空隙
export function addRoom(scene) {
  const { walls, doorways } = TUNING;
  const graphics = scene.add.graphics().setDepth(FIELD_DEPTH);
  graphics.fillStyle(PALETTE.floor).fillRect(walls.left, walls.top, walls.right - walls.left, walls.bottom - walls.top);
  graphics.fillStyle(PALETTE.wall);
  const half = WALL_THICKNESS / 2;
  for (const y of [walls.top, walls.bottom]) graphics.fillRect(walls.left - half, y - half, walls.right - walls.left + WALL_THICKNESS, WALL_THICKNESS);
  for (const side of ['left', 'right']) {
    // 每一段墙从上一个空隙的下边缘画到下一个空隙的上边缘
    let from = walls.top;
    for (const { y } of doorways.filter((doorway) => doorway.side === side).toSorted((first, second) => first.y - second.y)) {
      graphics.fillRect(walls[side] - half, from, WALL_THICKNESS, Math.max(0, y - OPENING_HALF_WIDTH - from));
      from = y + OPENING_HALF_WIDTH;
    }
    graphics.fillRect(walls[side] - half, from, WALL_THICKNESS, walls.bottom - from);
  }
}

export const addFire = (scene) => scene.add.image(TUNING.fire.x, TUNING.fire.y, 'fire').setDepth(FIELD_DEPTH);

// 玩家 index 的身体在墙上留下的洞，中心在 x 与 y
export const addHole = (scene, x, y, index) => scene.add.image(x, y, HOLE_TEXTURES[index]).setDepth(FIELD_DEPTH);

// 画出一个画面的背景，sceneKey 是 'title'、'play'、'pause' 或 'over'。在这个 scene 的其他对象之前调用。
// play 的返回值是每一帧调用的函数，说明见 src/look.js 的 grounds
export function addGround(scene, sceneKey) {
  return look.grounds[sceneKey](scene, INK_NUMBERS);
}

// 用 2D canvas 画出一个 texture，draw 收到它的 context
function createCanvasTexture(scene, key, width, height, draw) {
  const texture = scene.textures.createCanvas(key, width, height);
  draw(texture.getContext());
  texture.refresh();
}

const colorOf = (role) => look.inks[look.roles[role]];
const FACE_OUTLINE_WIDTH = 3;
const PLANK_MARGIN = 4;

// 一个圆的脸：白色的部分由 setTint 上色，眼睛、眉毛与轮廓留着 faceInk 的颜色
function drawFace(context, radius) {
  const middle = radius + FACE_OUTLINE_WIDTH;
  const fillDisc = (color, x, y, discRadius) => {
    context.fillStyle = color;
    context.beginPath();
    context.arc(x, y, discRadius, 0, Math.PI * 2);
    context.fill();
  };
  fillDisc(colorOf('faceInk'), middle, middle, middle);
  fillDisc('#ffffff', middle, middle, radius);
  for (const side of [-1, 1]) fillDisc(colorOf('faceInk'), middle + side * radius * 0.4, middle - radius * 0.1, radius * 0.14);
  context.fillRect(middle - radius * 0.3, middle + radius * 0.42, radius * 0.6, 2.5);
}

function createPlayerTextures(scene) {
  const { width, height } = PERSON_FIGURE;
  PLAYER_LOOKS.forEach((textureKeys, index) => {
    for (const state of PLAYER_STATES) {
      createCanvasTexture(scene, textureKeys[state], width, height, (context) => look.players[index][state](context, look.inks));
    }
    const faceSize = 2 * (FACE_RADII[index] + FACE_OUTLINE_WIDTH);
    createCanvasTexture(scene, FACE_TEXTURES[index], faceSize, faceSize, (context) => drawFace(context, FACE_RADII[index]));
    // 墙上的洞：一块木板，光从身体的形状里透出来
    createCanvasTexture(scene, HOLE_TEXTURES[index], width, height, (context) => {
      context.fillStyle = colorOf('edge');
      context.fillRect(0, 0, width, height);
      context.fillStyle = colorOf('wall');
      context.fillRect(PLANK_MARGIN, PLANK_MARGIN, width - 2 * PLANK_MARGIN, height - 2 * PLANK_MARGIN);
      drawBodyShape(context, index, colorOf('light'));
    });
  });
}

export function createTextures(scene) {
  createPlayerTextures(scene);
  const graphics = scene.make.graphics({ x: 0, y: 0 }, false);

  // 火：两根木头，上面是外面与里面两层火焰。每层火焰是一个圆与它上面的一个尖端
  const drawFlame = (color, x, y, radius, tipHeight) => {
    graphics.fillStyle(color).fillCircle(x, y, radius);
    graphics.fillTriangle(x - radius * 0.94, y - radius * 0.34, x + radius * 0.94, y - radius * 0.34, x, y - tipHeight);
  };
  const drawLogs = (color, width) => graphics.lineStyle(width, color).lineBetween(10, 58, 58, 72).lineBetween(58, 58, 10, 72);
  drawLogs(PALETTE.faceInk, 12 + EDGE_WIDTH);
  drawFlame(PALETTE.fire, 34, 44, 22, 42);
  drawFlame(PALETTE.fireHeart, 34, 50, 11, 24);
  drawLogs(PALETTE.wall, 7);
  graphics.generateTexture('fire', 68, 80);
  graphics.clear();

  graphics.fillStyle(PALETTE.chip).fillCircle(4, 4, 4);
  graphics.generateTexture('chip', 8, 8);
  graphics.clear();

  // 'shield' 显示在刚刚站起来的玩家四周，这段时间里他不会被撞到
  const shieldCentre = 58;
  graphics.lineStyle(5 + EDGE_WIDTH * 2, PALETTE.edge).strokeCircle(shieldCentre, shieldCentre, 50);
  graphics.lineStyle(5, PALETTE.control).strokeCircle(shieldCentre, shieldCentre, 50);
  graphics.generateTexture('shield', shieldCentre * 2, shieldCentre * 2);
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
  drawRays(PALETTE.chip, 0);
  graphics.generateTexture('burst', burstCentre * 2, burstCentre * 2);

  graphics.destroy();
}
