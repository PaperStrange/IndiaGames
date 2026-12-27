import { t } from './i18n.js';
import { chooseLook } from './look.js';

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

// 每个玩家的 texture，按玩家编号排列：平时的样子、还不能吹哨时的样子，以及吹哨时的样子
export const PLAYER_LOOKS = [
  { normal: 'player', cooling: 'player-cooling', whistle: 'player-whistle' },
  { normal: 'player-two', cooling: 'player-two-cooling', whistle: 'player-two-whistle' },
];

// 玩家图形的尺寸
export const PLAYER_FIGURE = look.figure;

// 场地上其余图形的尺寸，单位是 world 像素：帽子的宽与高，一块面包与一个 belief 标记的宽
export const FIELD_SIZES = { hat: { width: 116, height: 32 }, bread: 44, belief: 18 };

// 文字、触摸目标的尺寸下限，以及玩家标记的高度，单位是 world 像素。
// 在 844×390 的横屏手机上 canvas 缩放到 0.54 倍：smallestText 显示为 15 CSS 像素，touchTarget 显示为 47 CSS 像素。
export const SIZES = { smallestText: 28, touchTarget: 88, playerMark: 36 };

// 场地上每个图形四周描边的宽度，单位是 world 像素，颜色是 role edge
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
  const { width, height } = PLAYER_FIGURE;
  PLAYER_LOOKS.forEach((textureKeys, index) => {
    for (const [state, key] of Object.entries(textureKeys)) {
      const texture = scene.textures.createCanvas(key, width, height);
      look.players[index][state](texture.getContext(), look.inks);
      texture.refresh();
    }
  });
}

// 画两层：先是描边，每个形状向外扩大 EDGE_WIDTH，颜色是 role edge；再是图形自己。
// drawLayer(growth) 画出全部形状，growth 是这一层扩大的宽度
function fillWithEdge(graphics, color, drawLayer) {
  graphics.fillStyle(PALETTE.edge);
  drawLayer(EDGE_WIDTH);
  graphics.fillStyle(color);
  drawLayer(0);
}

// 鸟的四种样子，都面向右边，画面中央是鸟的身体：
//   bird           站着，听得见哨声
//   bird-flying    张开翅膀
//   bird-pecking   低头吃，听不见哨声
//   bird-refusing  站着，头上有一个叉号
const BIRD_SIZE = 48;
function createBirdTextures(graphics) {
  const centre = BIRD_SIZE / 2;
  const drawBody = (growth) => {
    graphics.fillEllipse(centre - 2, centre + 4, 22 + growth * 2, 15 + growth * 2);
    graphics.fillTriangle(centre - 8, centre + 6 + growth, centre - 8, centre - growth, centre - 17 - growth, centre - 3 - growth);
  };
  const drawHead = (x, y) => (growth) => graphics.fillCircle(centre + x, centre + y, 6.5 + growth);
  // 嘴的颜色与描边相同的地方看不出来，所以它与身体同色，从描边的外面伸出来
  const drawRaisedBeak = (growth) => graphics.fillTriangle(centre + 11, centre - 9 - growth, centre + 11, centre - 1 + growth, centre + 20 + growth, centre - 4);
  const drawLoweredBeak = (growth) => graphics.fillTriangle(centre + 7 - growth, centre + 10, centre + 15 + growth, centre + 10, centre + 13, centre + 20 + growth);
  const drawWing = (growth) => graphics.fillTriangle(centre - 9 - growth, centre + 1, centre + 6 + growth, centre + 1, centre - 7, centre - 19 - growth);

  const drawBird = (parts, eye) => {
    fillWithEdge(graphics, PALETTE.bird, (growth) => parts.forEach((draw) => draw(growth)));
    graphics.fillStyle(PALETTE.birdEye).fillCircle(centre + eye.x, centre + eye.y, 2);
  };
  const finish = (key) => {
    graphics.generateTexture(key, BIRD_SIZE, BIRD_SIZE);
    graphics.clear();
  };
  const raisedParts = [drawBody, drawHead(8, -4), drawRaisedBeak];
  const raisedEye = { x: 9, y: -5 };
  drawBird(raisedParts, raisedEye);
  finish('bird');
  drawBird([...raisedParts, drawWing], raisedEye);
  finish('bird-flying');
  drawBird([drawBody, drawHead(10, 6), drawLoweredBeak], { x: 11, y: 5 });
  finish('bird-pecking');

  drawBird(raisedParts, raisedEye);
  const drawCross = (color, growth) => {
    graphics.lineStyle(4 + growth * 2, color);
    const reach = 5 + growth / 2;
    const [x, y] = [centre - 10, 11];
    graphics.lineBetween(x - reach, y - reach, x + reach, y + reach).lineBetween(x + reach, y - reach, x - reach, y + reach);
  };
  drawCross(PALETTE.edge, 3);
  drawCross(PALETTE.control, 0);
  finish('bird-refusing');
}

// 帽子是一条宽的帽檐与它上面的帽身，鸟站在帽身的上面
function createHatTexture(graphics) {
  const { width, height } = FIELD_SIZES.hat;
  fillWithEdge(graphics, PALETTE.hat, (growth) => {
    graphics.fillRoundedRect(24 - growth, EDGE_WIDTH - growth, width - 48 + growth * 2, height - 12 + growth, 6);
    graphics.fillRoundedRect(EDGE_WIDTH - growth, height - 14 - growth, width - EDGE_WIDTH * 2 + growth * 2, 10 + growth * 2, 5);
  });
  graphics.generateTexture('hat', width, height);
  graphics.clear();
}

// 一条面包，上面有三道切口
function createBreadTexture(graphics) {
  const width = FIELD_SIZES.bread;
  const height = 30;
  fillWithEdge(graphics, PALETTE.bread, (growth) => {
    graphics.fillRoundedRect(EDGE_WIDTH - growth, EDGE_WIDTH - growth, width - EDGE_WIDTH * 2 + growth * 2, height - EDGE_WIDTH * 2 + growth * 2, 10);
  });
  graphics.lineStyle(3, PALETTE.edge);
  for (const x of [13, 21, 29]) graphics.lineBetween(x + 2, 8, x - 2, 16);
  graphics.generateTexture('bread', width, height);
  graphics.clear();
}

// belief 标记：亮着的是一个填满的圆，熄灭的是一个圆环
function createBeliefTextures(graphics) {
  const centre = FIELD_SIZES.belief / 2;
  const edgeWidth = 2;
  graphics.fillStyle(PALETTE.edge).fillCircle(centre, centre, centre);
  graphics.fillStyle(PALETTE.belief).fillCircle(centre, centre, centre - edgeWidth);
  graphics.generateTexture('belief', centre * 2, centre * 2);
  graphics.fillStyle(PALETTE.edge).fillCircle(centre, centre, centre - edgeWidth - 2);
  graphics.generateTexture('belief-out', centre * 2, centre * 2);
  graphics.clear();
}

// 相机，它的灯在右上角：熄灭的灯是一个圆环，亮着的灯填满，四周有光线。
// photo-frame 是围住得到照片的玩家的四个角
function createCameraTextures(graphics) {
  const drawCamera = () => {
    graphics.fillStyle(PALETTE.control).fillRoundedRect(2, 18, 48, 34, 6).fillRect(10, 11, 16, 8);
    graphics.fillStyle(PALETTE.ground).fillCircle(26, 35, 12);
    graphics.fillStyle(PALETTE.control).fillCircle(26, 35, 6);
  };
  const lamp = { x: 58, y: 14 };
  drawCamera();
  graphics.lineStyle(3, PALETTE.control).strokeCircle(lamp.x, lamp.y, 7);
  graphics.generateTexture('camera', 72, 56);
  graphics.clear();

  drawCamera();
  graphics.fillStyle(PALETTE.lamp).fillCircle(lamp.x, lamp.y, 9);
  graphics.lineStyle(3, PALETTE.lamp);
  graphics.lineBetween(lamp.x + 9, lamp.y - 9, lamp.x + 13, lamp.y - 13).lineBetween(lamp.x + 9, lamp.y + 9, lamp.x + 13, lamp.y + 13);
  graphics.lineBetween(lamp.x - 9, lamp.y - 9, lamp.x - 13, lamp.y - 13);
  graphics.generateTexture('camera-lit', 72, 56);
  graphics.clear();

  const size = 150;
  const drawCorners = (color, growth) => {
    graphics.fillStyle(color);
    const length = 34 + growth * 2;
    const thickness = 6 + growth * 2;
    const far = size - EDGE_WIDTH + growth;
    const near = EDGE_WIDTH - growth;
    for (const x of [near, far - length]) for (const y of [near, far - thickness]) graphics.fillRect(x, y, length, thickness);
    for (const x of [near, far - thickness]) for (const y of [near, far - length]) graphics.fillRect(x, y, thickness, length);
  };
  drawCorners(PALETTE.edge, EDGE_WIDTH);
  drawCorners(PALETTE.lamp, 0);
  graphics.generateTexture('photo-frame', size, size);
  graphics.clear();

  // photo-nobody 盖住相机：一个叉号，表示没有人得到照片
  const drawCross = (color, growth) => {
    const near = 10 - growth / 2;
    const far = 46 + growth / 2;
    graphics.lineStyle(8 + growth * 2, color).lineBetween(near, near, far, far).lineBetween(far, near, near, far);
  };
  drawCross(PALETTE.edge, EDGE_WIDTH);
  drawCross(PALETTE.lamp, 0);
  graphics.generateTexture('photo-nobody', 56, 56);
  graphics.clear();
}

export function createTextures(scene) {
  createPlayerTextures(scene);
  const graphics = scene.make.graphics({ x: 0, y: 0 }, false);
  createBirdTextures(graphics);
  createHatTexture(graphics);
  createBreadTexture(graphics);
  createBeliefTextures(graphics);
  createCameraTextures(graphics);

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
