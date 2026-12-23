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

// 每个玩家的 texture，按玩家编号排列：白天穿着围裙，夜晚戴着面罩
export const PLAYER_LOOKS = [
  { day: 'player-one-day', night: 'player-one-night' },
  { day: 'player-two-day', night: 'player-two-night' },
];

// 动作键现在的作用（见 src/rules.js 的 keyEffect）的小图画，显示在玩家的头上
export const KEY_PICTURES = { hang: 'key-hang', snatch: 'key-snatch', catch: 'key-catch', lunge: 'key-lunge' };

// 玩家图形的尺寸，以及玩家的位置在图形里的那一点
export const PLAYER_FIGURE = look.figure;

// 文字、触摸目标的尺寸下限，以及玩家标记的高度，单位是 world 像素。
// 在 844×390 的横屏手机上 canvas 缩放到 0.54 倍：smallestText 显示为 15 CSS 像素，touchTarget 显示为 47 CSS 像素。
export const SIZES = { smallestText: 28, touchTarget: 88, playerMark: 36 };

// 袜子、推车与 burst 四周描边的宽度，单位是 world 像素，颜色是 role edge
const EDGE_WIDTH = 4;

// 画面上方的天空的高度，以及草地上 1、2、3 的 y
const SKY_HEIGHT = 100;
const STRIP_NUMBER_Y = 190;
const PICKET_SPACING = 34;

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
  const mark = scene.add.image(x, y, PLAYER_LOOKS[index].day);
  return mark.setScale(SIZES.playerMark / mark.height);
}

// 两个院子：天空、栅栏、每个院子里三条草地的分界线与它们的分数。在 addGround 之后调用。
// 返回的函数用这一刻的情况更新它们：白天栅栏关着，夜晚打开；isWarning 为 true 时天空换成预告的颜色
export function addYards(scene) {
  const { view, fence, strips } = TUNING;
  const sky = scene.add.rectangle(view.width / 2, SKY_HEIGHT / 2, view.width, SKY_HEIGHT);
  const lines = scene.add.graphics().lineStyle(2, PALETTE.stripLine);
  for (const side of [-1, 1]) {
    for (let points = 1; points <= strips.highestPoints; points += 1) {
      const outerX = points === strips.highestPoints ? (side < 0 ? 0 : view.width) : fence.x + side * points * strips.width;
      const innerX = fence.x + side * (points - 1) * strips.width;
      if (points < strips.highestPoints) lines.lineBetween(outerX, SKY_HEIGHT, outerX, view.height);
      addText(scene, (outerX + innerX) / 2, STRIP_NUMBER_Y, String(points), 34, 'quiet').setOrigin(0.5);
    }
  }
  const closedFence = scene.add.graphics().fillStyle(PALETTE.fence);
  const openFence = scene.add.graphics().fillStyle(PALETTE.fence);
  closedFence.fillRect(fence.x - 2, SKY_HEIGHT, 4, view.height - SKY_HEIGHT);
  for (let y = SKY_HEIGHT; y < view.height; y += PICKET_SPACING) {
    closedFence.fillRect(fence.x - 9, y + 6, 18, PICKET_SPACING - 12);
    openFence.fillRect(fence.x - 3, y + 6, 6, 8);
  }
  return ({ isDay, isWarning }) => {
    const role = isDay ? (isWarning ? 'skyDusk' : 'skyDay') : isWarning ? 'skyDawn' : 'skyNight';
    sky.setFillStyle(PALETTE[role]);
    closedFence.setVisible(isDay);
    openFence.setVisible(!isDay);
  };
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

// 一只袜子：竖着的袜筒与向右的脚，(x, y) 是袜筒的左上角，scale 为 1 时宽 20 高 26。growth 是四周向外扩大的宽度
function fillSock(graphics, color, x, y, scale, growth) {
  graphics.fillStyle(color);
  graphics.fillRect(x - growth, y - growth, 11 * scale + growth * 2, 26 * scale + growth * 2);
  graphics.fillRect(x - growth, y + 15 * scale - growth, 20 * scale + growth * 2, 11 * scale + growth * 2);
}

// 四个小图画：圆形的底板上，挂着的袜子、被向上拿走的袜子、捕网、向前的两个箭头
const KEY_PICTURE_SIZE = 48;
const KEY_PICTURE_DRAWINGS = {
  hang(graphics) {
    graphics.lineBetween(9, 13, 39, 13);
    fillSock(graphics, PALETTE.keyInk, 17, 13, 0.95, 0);
  },
  snatch(graphics) {
    fillSock(graphics, PALETTE.keyInk, 10, 15, 0.8, 0);
    graphics.lineBetween(34, 36, 34, 14).lineBetween(34, 14, 27, 22).lineBetween(34, 14, 41, 22);
  },
  catch(graphics) {
    graphics.strokeCircle(21, 20, 11).lineBetween(29, 28, 39, 38);
    graphics.lineBetween(21, 9, 21, 31).lineBetween(10, 20, 32, 20);
  },
  lunge(graphics) {
    for (const x of [13, 24]) graphics.lineBetween(x, 14, x + 11, 24).lineBetween(x + 11, 24, x, 34);
  },
};

export function createTextures(scene) {
  createPlayerTextures(scene);
  const graphics = scene.make.graphics({ x: 0, y: 0 }, false);

  fillSock(graphics, PALETTE.edge, EDGE_WIDTH, EDGE_WIDTH, 1, EDGE_WIDTH);
  fillSock(graphics, PALETTE.sock, EDGE_WIDTH, EDGE_WIDTH, 1, 0);
  graphics.generateTexture('sock', 20 + EDGE_WIDTH * 2, 26 + EDGE_WIDTH * 2);
  graphics.clear();

  // 推车：一个车斗与两个轮子
  const drawCart = (color, growth) => {
    graphics.fillStyle(color).fillRect(EDGE_WIDTH - growth, EDGE_WIDTH - growth, 60 + growth * 2, 30 + growth * 2);
    for (const wheelX of [14, 46]) graphics.fillCircle(EDGE_WIDTH + wheelX, EDGE_WIDTH + 36, 8 + growth);
  };
  drawCart(PALETTE.edge, EDGE_WIDTH);
  drawCart(PALETTE.cart, 0);
  graphics.generateTexture('cart', 60 + EDGE_WIDTH * 2, 44 + EDGE_WIDTH * 2);
  graphics.clear();

  for (const [effect, draw] of Object.entries(KEY_PICTURE_DRAWINGS)) {
    const centre = KEY_PICTURE_SIZE / 2;
    graphics.fillStyle(PALETTE.keyInk).fillCircle(centre, centre, centre);
    graphics.fillStyle(PALETTE.keyPlate).fillCircle(centre, centre, centre - 2);
    graphics.lineStyle(4, PALETTE.keyInk);
    draw(graphics);
    graphics.generateTexture(KEY_PICTURES[effect], KEY_PICTURE_SIZE, KEY_PICTURE_SIZE);
    graphics.clear();
  }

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

  // 'burst' 在玩家要求减少动态效果时代替粒子：八条从中心向外的短线。
  // growth 是这一层向外扩大的宽度：描边一层是 EDGE_WIDTH，图形自己是 0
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
