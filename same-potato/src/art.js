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

// 每个玩家的手的 texture，按玩家编号排列：空着的手、拿着 potato 的手、刚按下键的手
export const PLAYER_LOOKS = [
  { open: 'hand', holding: 'hand-holding', pressing: 'hand-pressing' },
  { open: 'hand-two', holding: 'hand-two-holding', pressing: 'hand-two-pressing' },
];

// 画在手下面的按键：KEY_TEXTURES.keys 按玩家编号排列，touch 与 pad 由两个玩家共用
export const KEY_TEXTURES = { keys: ['key-space', 'key-enter'], touch: ['key-touch', 'key-touch'], pad: ['key-pad', 'key-pad'] };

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

// 玩家的标记：钱包与结算画面上说明这一行属于哪个玩家，高度是 SIZES.playerMark
export function addPlayerMark(scene, x, y, index) {
  const mark = scene.add.image(x, y, PLAYER_LOOKS[index].open);
  return mark.setScale(SIZES.playerMark / mark.height);
}

// 画出一个画面的背景，sceneKey 是 'title'、'play'、'pause' 或 'over'。在这个 scene 的其他对象之前调用。
// play 的返回值是每一帧调用的函数，说明见 src/look.js 的 grounds
export function addGround(scene, sceneKey) {
  return look.grounds[sceneKey](scene, INK_NUMBERS);
}

function createPlayerTextures(scene) {
  const { width, height } = look.figure;
  PLAYER_LOOKS.forEach((textureKeys, index) => {
    for (const [state, key] of Object.entries(textureKeys)) {
      const texture = scene.textures.createCanvas(key, width, height);
      look.players[index][state](texture.getContext(), look.inks);
      texture.refresh();
    }
  });
}

// potato 的 texture 画成最大的半径，scene 按照价格缩小它。
// 轮廓是一个椭圆加上几个凸起与凹陷。凸起在正左与正右都是 0，所以手始终碰得到它的边缘。
const POTATO_HEIGHT_SHARE = 0.82;
const POTATO_POINT_COUNT = 120;
// 每一项是 { waves: 绕一圈的起伏次数, depth: 起伏占半径的比例 }
const POTATO_LUMPS = [{ waves: 2, depth: 0.05 }, { waves: 3, depth: 0.05 }, { waves: 5, depth: 0.02 }];
// 爆开的样子是一个长短不一的星形，中间仍然能写下价格。每个数是一个尖角占半径的比例，绕一圈排列
const BURST_SPIKES = [1, 0.9, 1, 0.94, 0.88, 1, 0.92, 1, 0.9, 0.98, 0.87, 1, 0.95, 0.9];
const BURST_INNER_SHARE = 0.76;

// 以原点为中心、半宽为 1 的轮廓
function potatoOutline() {
  const points = Array.from({ length: POTATO_POINT_COUNT }, (unused, index) => {
    const angle = (index * 2 * Math.PI) / POTATO_POINT_COUNT;
    const reach = 1 + POTATO_LUMPS.reduce((sum, { waves, depth }) => sum + depth * Math.sin(waves * angle), 0);
    return { x: Math.cos(angle) * reach, y: Math.sin(angle) * reach * POTATO_HEIGHT_SHARE };
  });
  const halfWidth = Math.max(...points.map(({ x }) => Math.abs(x)));
  return points.map(({ x, y }) => ({ x: x / halfWidth, y: y / halfWidth }));
}

function createPotatoTextures(graphics) {
  const radius = TUNING.size.largestRadius;
  const outline = potatoOutline().map(({ x, y }) => ({ x: radius + x * radius, y: radius + y * radius }));
  graphics.fillStyle(PALETTE.potato).fillPoints(outline, true);
  graphics.generateTexture('potato', radius * 2, radius * 2);
  graphics.clear();

  const corners = BURST_SPIKES.flatMap((share, index) =>
    [{ turn: index, reach: radius * share }, { turn: index + 0.5, reach: radius * BURST_INNER_SHARE }].map(({ turn, reach }) => {
      const angle = (turn * 2 * Math.PI) / BURST_SPIKES.length;
      return { x: radius + Math.cos(angle) * reach, y: radius + Math.sin(angle) * reach };
    }),
  );
  graphics.fillStyle(PALETTE.potato).fillPoints(corners, true);
  graphics.generateTexture('potato-burst', radius * 2, radius * 2);
  graphics.clear();

  graphics.fillStyle(PALETTE.potato).fillTriangle(0, 4, 18, 0, 11, 18);
  graphics.generateTexture('shred', 18, 18);
  graphics.clear();
}

// 画出的按键：键的外形，上面是键上的符号，没有文字
const KEY_HEIGHT = 72;
const KEY_EDGE = 6;

function createKeyTextures(graphics) {
  const drawKey = (width) => {
    graphics.fillStyle(PALETTE.potato).fillRoundedRect(0, 0, width, KEY_HEIGHT, 14);
    graphics.fillStyle(PALETTE.key).fillRoundedRect(KEY_EDGE, KEY_EDGE, width - KEY_EDGE * 2, KEY_HEIGHT - KEY_EDGE * 2 - 6, 9);
    graphics.lineStyle(6, PALETTE.potato).fillStyle(PALETTE.potato);
  };
  const finish = (key, width) => {
    graphics.generateTexture(key, width, KEY_HEIGHT);
    graphics.clear();
  };

  const spaceWidth = 168;
  drawKey(spaceWidth);
  graphics.strokePoints([{ x: 50, y: 28 }, { x: 50, y: 42 }, { x: 118, y: 42 }, { x: 118, y: 28 }]);
  finish('key-space', spaceWidth);

  const enterWidth = 116;
  drawKey(enterWidth);
  graphics.strokePoints([{ x: 82, y: 18 }, { x: 82, y: 38 }, { x: 46, y: 38 }]);
  graphics.fillTriangle(30, 38, 48, 26, 48, 50);
  finish('key-enter', enterWidth);

  // 触屏：一个指尖按在一个圆环里
  graphics.lineStyle(6, PALETTE.potato).strokeCircle(36, 36, 32);
  graphics.fillStyle(PALETTE.potato).fillCircle(36, 36, 22);
  graphics.fillStyle(PALETTE.key).fillCircle(36, 36, 15);
  finish('key-touch', KEY_HEIGHT);

  // gamepad：四个按钮，下面的一个是要按的
  for (const { x, y } of [{ x: 36, y: 12 }, { x: 12, y: 36 }, { x: 60, y: 36 }]) graphics.lineStyle(4, PALETTE.potato).strokeCircle(x, y, 9);
  graphics.fillStyle(PALETTE.potato).fillCircle(36, 57, 14);
  graphics.fillStyle(PALETTE.key).fillCircle(36, 57, 8);
  finish('key-pad', KEY_HEIGHT);
}

export function createTextures(scene) {
  createPlayerTextures(scene);
  const graphics = scene.make.graphics({ x: 0, y: 0 }, false);
  createPotatoTextures(graphics);
  createKeyTextures(graphics);

  const coinRadius = 14;
  graphics.fillStyle(PALETTE.potato).fillCircle(coinRadius, coinRadius, coinRadius);
  graphics.fillStyle(PALETTE.coin).fillCircle(coinRadius, coinRadius, coinRadius - 4);
  graphics.generateTexture('coin', coinRadius * 2, coinRadius * 2);
  graphics.clear();

  // 'coin-lost' 显示在爆开的 potato 旁边，表示失去的 coin：一个大的 coin，上面有一条斜线
  const lostCoinRadius = 32;
  graphics.fillStyle(PALETTE.potato).fillCircle(lostCoinRadius, lostCoinRadius, lostCoinRadius);
  graphics.fillStyle(PALETTE.coin).fillCircle(lostCoinRadius, lostCoinRadius, lostCoinRadius - 7);
  graphics.lineStyle(9, PALETTE.potato).lineBetween(12, lostCoinRadius * 2 - 12, lostCoinRadius * 2 - 12, 12);
  graphics.generateTexture('coin-lost', lostCoinRadius * 2, lostCoinRadius * 2);
  graphics.clear();

  // 结算画面停留时间里的圆点：还没有亮的是一个圆环，亮起的是一个填满的圆
  const waitDotRadius = 9;
  graphics.lineStyle(3, PALETTE.control).strokeCircle(waitDotRadius, waitDotRadius, waitDotRadius - 1.5);
  graphics.generateTexture('wait-dot', waitDotRadius * 2, waitDotRadius * 2);
  graphics.fillStyle(PALETTE.control).fillCircle(waitDotRadius, waitDotRadius, waitDotRadius);
  graphics.generateTexture('wait-dot-lit', waitDotRadius * 2, waitDotRadius * 2);
  graphics.clear();

  // 静音控件的两个状态：喇叭加上两道声波表示有声音，喇叭加上叉号表示静音。play scene 用 playControl 的颜色给它染色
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

  // 暂停控件：两条竖线
  graphics.fillStyle(PALETTE.playControl).fillRect(10, 6, 9, 36).fillRect(29, 6, 9, 36);
  graphics.generateTexture('pause', 48, 48);
  graphics.clear();

  // 'refused' 显示在玩家的手上，表示这次按键没有作用：一个圆环，里面一条横线
  const refusedRadius = 34;
  graphics.fillStyle(PALETTE.key).fillCircle(refusedRadius, refusedRadius, refusedRadius);
  graphics.lineStyle(7, PALETTE.potato).strokeCircle(refusedRadius, refusedRadius, refusedRadius - 3.5);
  graphics.lineBetween(refusedRadius - 16, refusedRadius, refusedRadius + 16, refusedRadius);
  graphics.generateTexture('refused', refusedRadius * 2, refusedRadius * 2);

  graphics.destroy();
}
