import { t } from './i18n.js';
import { chooseLook } from './look.js';
import { PARTS, WAYS } from './neighbours.js';
import { TUNING } from './tuning.js';

// 画面的全部颜色、文字与图形。颜色、文字的样子、刀的图形与背景来自一个 look（见 src/look.js），其余图形在这里绘制。
// 图形在启动时绘制成 texture，项目里没有图片文件。
// 单元测试在 Node 里 import 这个文件，那里没有 location，使用的是 GAME_LOOK_ID 的 look
const look = chooseLook(globalThis.location?.search);

const toNumber = (color) => Number.parseInt(color.slice(1), 16);
const INK_NUMBERS = Object.fromEntries(Object.entries({ ...look.inks, ...look.steps }).map(([name, color]) => [name, toNumber(color)]));

// 每个 role 的颜色，写成 Phaser 使用的数值 0xrrggbb
export const PALETTE = Object.fromEntries(Object.entries(look.roles).map(([role, ink]) => [role, INK_NUMBERS[ink]]));

// 游戏以外的页面使用的颜色：canvas 四周的底色，与竖着拿设备时的提示文字
export const PAGE_COLORS = { ground: look.inks[look.roles.ground], words: look.inks[look.texts.gain.ink] };

// 刀的 texture：能够落下时的样子、卡住与休息时的样子，以及减少动态效果时落下的样子
export const KNIFE_LOOKS = { normal: 'knife', cooling: 'knife-cooling', dash: 'knife-cutting' };

// 文字与触摸目标的尺寸下限，单位是 world 像素。
// 在 844×390 的横屏手机上 canvas 缩放到 0.54 倍：smallestText 显示为 15 CSS 像素，touchTarget 显示为 47 CSS 像素。
export const SIZES = { smallestText: 28, touchTarget: 88 };

// 图形四周描边的宽度，单位是 world 像素，颜色是 role edge
const EDGE_WIDTH = 4;

const FONT_FAMILY = "system-ui, 'Hiragino Sans', 'Noto Sans JP', 'PingFang SC', 'Noto Sans SC', 'Microsoft YaHei', sans-serif";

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

// 一块可以选择的牌子，width × height，中心在 x 与 y：上面是文字，左边可以有一个图标。
// 返回的 container 用 setChosen(true) 给选中的牌子一圈明亮的边；hasPointer 为 true 时，选中的牌子右边还有一个箭头指着文字
const POINTER_WIDTH = 20;
export function addPlate(scene, x, y, { width, height, words, size, icon = null, hasPointer = false }) {
  const frame = scene.add.rectangle(0, 0, width, height, PALETTE.spark);
  const plate = scene.add.rectangle(0, 0, width - 12, height - 12, INK_NUMBERS[look.texts.other.plate]);
  const iconSize = icon === null ? 0 : Math.min(64, height - 20);
  const pointerSpace = hasPointer ? POINTER_WIDTH : 0;
  const text = addText(scene, (iconSize - pointerSpace) / 2, 0, words, size).setOrigin(0.5);
  fitWidth(text, size, width - iconSize - pointerSpace - 48);
  const picture = icon === null ? [] : [scene.add.image(-width / 2 + 16 + iconSize / 2, 0, icon).setDisplaySize(iconSize, iconSize)];
  const pointer = scene.add.triangle(width / 2 - 26, 0, POINTER_WIDTH, 0, POINTER_WIDTH, 28, 0, 14, PALETTE.spark).setVisible(false);
  const container = scene.add.container(x, y, [frame, plate, ...picture, text, pointer]).setSize(width, height);
  container.setChosen = (isChosen) => {
    frame.setFillStyle(isChosen ? PALETTE.spark : PALETTE.body);
    pointer.setVisible(isChosen && hasPointer);
    return container;
  };
  return container;
}

// 游戏的名称，中心在 x 与 y，size 是最大的字号。
// NAME_WIDTH 让居中的名称停在右上角的静音控件与它下面那一行音量的左边
const NAME_WIDTH = 780;
export function addGameName(scene, x, y, size, role) {
  return fitWidth(addText(scene, x, y, t('title'), size, role).setOrigin(0.5), size, NAME_WIDTH);
}

// 画出一个画面的背景，sceneKey 是 'title'、'play'、'pause' 或 'over'。在这个 scene 的其他对象之前调用。
// title 与 play 的返回值是一个函数，说明见 src/look.js 的 grounds
export function addGround(scene, sceneKey) {
  return look.grounds[sceneKey](scene, INK_NUMBERS);
}

// ---- 邻居 ----

// 四种身体，由边长 BODY_PIXEL 的方块组成。只写左半边，右半边是它的镜像；'*' 是眼睛
const BODY_PIXEL = 8;
const BODY_HALVES = [
  // 头巾
  ['......####', '....######', '...#######', '...#######', '...###....', '...##.####', '...##.#*##', '...##.####', '....#.####', '....##.###', '.....#....', '....######', '..########', '.#########', '##########', '##########', '##########', '##########', '##########', '##########', '##########'],
  // 高帽子
  ['.....#####', '.....#####', '.....#####', '.....#####', '...#######', '..........', '....######', '....###*##', '....######', '....######', '.....#####', '......####', '...#######', '..########', '..########', '.#########', '.#########', '.#########', '.#########', '.#########', '.#########'],
  // 短发，肩膀窄
  ['..........', '..........', '......##..', '....######', '...#######', '...#######', '...###*###', '...#######', '....######', '.....#####', '.......###', '.....#####', '....######', '...#######', '...#######', '...#######', '...#######', '...#######', '...#######', '...#######', '...#######'],
  // 圆发髻，宽肩膀
  ['.......###', '......####', '.......###', '.....#####', '....######', '....######', '....###*##', '....######', '....######', '.....#####', '......####', '.#########', '##########', '##########', '##########', '###.######', '###.######', '###.######', '###.######', '###.######', '###.######'],
];
// Osric 的身体是高帽子的一种，帽子上有公司的表盘
const READER_BODY = BODY_HALVES.push(BODY_HALVES[1]) - 1;
const HAT_DIAL = { x: 80, y: 19, radius: 13 };
const BODY_OF_PERSON = { baker: 0, reader: READER_BODY, reseller: 2, poster: 3, 'stranger-0': 0, 'stranger-1': 1, 'stranger-2': 2, 'stranger-3': 3 };

// isWorried 是光快要熄灭时的脸
export const bodyTexture = (person, isWorried = false) => `body-${BODY_OF_PERSON[person]}${isWorried ? '-worried' : ''}`;
export const partTexture = (part, way, litCount) => `part-${part}-${way}-${litCount}`;
const alarmTexture = (part) => `alarm-${part}`;
export const wantTexture = (way) => `want-${way}`;
export const fruitTexture = (way) => `fruit-${way}`;

// 嘴在眼睛下面第二行的中间，宽两个方块。平常是一条短线；担心的时候嘴张开，眼睛也高一倍
const MOUTH = { width: 2 * BODY_PIXEL, calmHeight: 4, worriedHeight: 10 };

function createBodyTextures(graphics) {
  BODY_HALVES.forEach((rows, body) => {
    const columnCount = rows[0].length * 2;
    const mouthY = (rows.findIndex((half) => half.includes('*')) + 2) * BODY_PIXEL;
    for (const isWorried of [false, true]) {
      const eyeHeight = BODY_PIXEL * (isWorried ? 2 : 1);
      // 左、右与上面的一圈描边让身体与墙上的光分开，下面是柜台
      graphics.translateCanvas(EDGE_WIDTH, EDGE_WIDTH).fillStyle(PALETTE.edge);
      rows.forEach((half, row) => {
        [...half + [...half].reverse().join('')].forEach((square, column) => {
          if (square !== '.') graphics.fillRect(column * BODY_PIXEL - EDGE_WIDTH, row * BODY_PIXEL - EDGE_WIDTH, BODY_PIXEL + 2 * EDGE_WIDTH, BODY_PIXEL + 2 * EDGE_WIDTH);
        });
      });
      rows.forEach((half, row) => {
        const line = half + [...half].reverse().join('');
        [...line].forEach((square, column) => {
          if (square === '.') return;
          graphics.fillStyle(PALETTE.body).fillRect(column * BODY_PIXEL, row * BODY_PIXEL, BODY_PIXEL, BODY_PIXEL);
          // 眼睛从上一行开始，下一行的方块不会盖住它
          if (square === '*') graphics.fillStyle(PALETTE.spark).fillRect(column * BODY_PIXEL, (row + 1) * BODY_PIXEL - eyeHeight, BODY_PIXEL, eyeHeight);
        });
      });
      if (body === READER_BODY) {
        const { x, y, radius } = HAT_DIAL;
        graphics.fillStyle(PALETTE.edge).fillCircle(x, y, radius + 3);
        graphics.fillStyle(PALETTE.spark).fillCircle(x, y, radius);
        graphics.lineStyle(3, PALETTE.edge).lineBetween(x, y, x + 7, y - 8);
      }
      const mouthHeight = isWorried ? MOUTH.worriedHeight : MOUTH.calmHeight;
      graphics.fillStyle(PALETTE.edge).fillRect((columnCount * BODY_PIXEL - MOUTH.width) / 2, mouthY, MOUTH.width, mouthHeight);
      graphics.generateTexture(`body-${body}${isWorried ? '-worried' : ''}`, columnCount * BODY_PIXEL + 2 * EDGE_WIDTH, rows.length * BODY_PIXEL + EDGE_WIDTH);
      graphics.clear();
    }
  });
}

// 机器部分由八个方块组成，画在 PART_SIZE 大小的 texture 里。第 0 个最后熄灭。
// 每个方块是 { x, y, width, height, radius }；眼睛的八个方块是一个圆环的八段
const PART_SIZE = { width: 112, height: 136 };
const PART_BLOCKS = {
  hand: [
    { x: 34, y: 112, width: 44, height: 18, radius: 5 },
    { x: 26, y: 88, width: 60, height: 20, radius: 6 },
    { x: 26, y: 64, width: 60, height: 20, radius: 6 },
    { x: 4, y: 72, width: 17, height: 32, radius: 8 },
    { x: 74, y: 22, width: 13, height: 38, radius: 6 },
    { x: 58, y: 10, width: 13, height: 50, radius: 6 },
    { x: 42, y: 6, width: 13, height: 54, radius: 6 },
    { x: 26, y: 14, width: 13, height: 46, radius: 6 },
  ],
  leg: [
    { x: 34, y: 116, width: 70, height: 16, radius: 7 },
    { x: 34, y: 101, width: 34, height: 11, radius: 4 },
    { x: 33, y: 86, width: 36, height: 11, radius: 4 },
    { x: 31, y: 71, width: 40, height: 11, radius: 4 },
    { x: 30, y: 56, width: 42, height: 11, radius: 4 },
    { x: 27, y: 38, width: 48, height: 14, radius: 7 },
    { x: 28, y: 21, width: 46, height: 13, radius: 4 },
    { x: 26, y: 4, width: 50, height: 13, radius: 4 },
  ],
  // 提灯：越往上越窄
  lamp: [
    { x: 22, y: 118, width: 68, height: 13, radius: 5 },
    { x: 30, y: 102, width: 52, height: 12, radius: 4 },
    { x: 30, y: 86, width: 52, height: 12, radius: 4 },
    { x: 30, y: 70, width: 52, height: 12, radius: 4 },
    { x: 30, y: 54, width: 52, height: 12, radius: 4 },
    { x: 34, y: 38, width: 44, height: 12, radius: 5 },
    { x: 40, y: 22, width: 32, height: 12, radius: 5 },
    { x: 48, y: 6, width: 16, height: 12, radius: 6 },
  ],
  // 耳朵：外面一圈从耳垂向上绕到前面，里面一块是听筒
  ear: [
    { x: 34, y: 112, width: 34, height: 20, radius: 9 },
    { x: 56, y: 88, width: 32, height: 21, radius: 9 },
    { x: 80, y: 58, width: 22, height: 28, radius: 8 },
    { x: 80, y: 27, width: 22, height: 28, radius: 8 },
    { x: 48, y: 5, width: 42, height: 19, radius: 9 },
    { x: 18, y: 12, width: 27, height: 20, radius: 9 },
    { x: 10, y: 36, width: 20, height: 34, radius: 8 },
    { x: 42, y: 42, width: 26, height: 34, radius: 9 },
  ],
};
const EYE = { x: 56, y: 66, outer: 50, inner: 27, pupil: 15 };
const EYE_BLOCK_COUNT = 8;
// 眼睛的两段之间留下的角度
const EYE_GAP_RADIANS = 0.09;

function drawPartBlock(graphics, part, block, isLit, litColor) {
  if (part === 'eye') {
    const middle = (EYE.outer + EYE.inner) / 2;
    const thickness = EYE.outer - EYE.inner;
    const from = -Math.PI / 2 + (block * Math.PI * 2) / EYE_BLOCK_COUNT + EYE_GAP_RADIANS;
    const to = from + (Math.PI * 2) / EYE_BLOCK_COUNT - 2 * EYE_GAP_RADIANS;
    graphics.lineStyle(isLit ? thickness : 6, isLit ? litColor : PALETTE.body);
    graphics.beginPath().arc(EYE.x, EYE.y, isLit ? middle : EYE.outer - 4, from, to).strokePath();
    return;
  }
  const { x, y, width, height, radius } = PART_BLOCKS[part][block];
  if (isLit) graphics.fillStyle(litColor).fillRoundedRect(x, y, width, height, radius);
  else graphics.lineStyle(3, PALETTE.body).strokeRoundedRect(x + 1.5, y + 1.5, width - 3, height - 3, Math.max(1, radius - 2));
}

// 光快要熄灭时，机器部分四周的一圈亮边的宽度。它的 texture 在左、右与上面比机器部分大 ALARM_MARGIN，
// 在下面大 ALARM_BELOW：那里是柜台的亮线，亮边停在亮线里
const ALARM_WIDTH = 9;
const ALARM_MARGIN = EDGE_WIDTH + ALARM_WIDTH;
const ALARM_BELOW = 8;

// 整个机器部分的外形，向外扩大 growth 像素
function drawPartOutline(graphics, part, growth) {
  if (part === 'eye') {
    graphics.fillCircle(EYE.x, EYE.y, EYE.outer + growth);
    return;
  }
  for (const { x, y, width, height, radius } of PART_BLOCKS[part]) {
    graphics.fillRoundedRect(x - growth, y - growth, width + 2 * growth, height + 2 * growth, radius + growth);
  }
}

function createPartTextures(graphics) {
  for (const part of PARTS) {
    graphics.translateCanvas(ALARM_MARGIN, ALARM_MARGIN).fillStyle(PALETTE.spark);
    drawPartOutline(graphics, part, ALARM_MARGIN);
    graphics.generateTexture(alarmTexture(part), PART_SIZE.width + 2 * ALARM_MARGIN, PART_SIZE.height + ALARM_MARGIN + ALARM_BELOW);
    graphics.clear();

    for (const way of WAYS) {
      for (let litCount = 0; litCount <= TUNING.light.blocks; litCount += 1) {
        // 一层背景的颜色让方块与后面的身体分开
        graphics.fillStyle(PALETTE.edge);
        drawPartOutline(graphics, part, EDGE_WIDTH);
        for (let block = 0; block < TUNING.light.blocks; block += 1) drawPartBlock(graphics, part, block, block < litCount, PALETTE[way]);
        if (part === 'eye') graphics.fillStyle(litCount > 0 ? PALETTE.spark : PALETTE.body).fillCircle(EYE.x, EYE.y, EYE.pupil);
        graphics.generateTexture(partTexture(part, way, litCount), PART_SIZE.width, PART_SIZE.height);
        graphics.clear();
      }
    }
  }
}

// 一个站在柜台后面的邻居，脚的中心在 x 左边、y 下面 80 像素的地方：身体在左边，他的机器部分放在柜台上，一只手臂连着两者。
// way 是 null 时光是 sealed 的颜色。返回的 container 的 data 里有 part；
// setLight(way, litCount, isAlarmed, isBlinking) 换成此刻的光：isAlarmed 时脸是担心的样子，机器部分的四周有一圈亮边；
// isBlinking 是闪烁里变暗的半拍，那时亮边不显示
const BODY_X = -72;
const PART_X = 92;
const PART_Y = 10;
const FEET_Y = 80;
// 手臂的 texture 在左、右与上面多一圈描边，bottom 是它与柜台相接的下边缘
const ARM = { x: 10, bottom: 80, width: 150, height: 24 };
export function addNeighbourFigure(scene, x, y, { person, part, way }) {
  const arm = scene.add.image(ARM.x, ARM.bottom, 'arm').setOrigin(0.5, 1);
  const alarm = scene.add.image(PART_X, PART_Y - PART_SIZE.height / 2 - ALARM_MARGIN, alarmTexture(part)).setOrigin(0.5, 0).setVisible(false);
  const body = scene.add.image(BODY_X, FEET_Y, bodyTexture(person)).setOrigin(0.5, 1);
  const image = scene.add.image(PART_X, PART_Y, partTexture(part, way ?? 'sealed', TUNING.light.blocks));
  const figure = scene.add.container(x, y, [arm, alarm, body, image]).setData({ part: image });
  figure.setLight = (litWay, litCount, isAlarmed, isBlinking = false) => {
    image.setTexture(partTexture(part, litWay ?? 'sealed', litCount)).setAlpha(isBlinking ? 0.45 : 1);
    alarm.setVisible(isAlarmed && !isBlinking);
    body.setTexture(bodyTexture(person, isAlarmed));
    return figure;
  };
  return figure;
}

// 一片叶子的外形，从 (x, y) 向右上方伸出，length 是它的长度
function leafPoints(x, y, length) {
  const tip = { x: x + length * 0.85, y: y - length * 0.5 };
  const side = (bend) => ({ x: (x + tip.x) / 2 - bend * 0.5, y: (y + tip.y) / 2 - bend * 0.86 });
  const curve = (bend) =>
    Array.from({ length: 9 }, (unused, step) => {
      const share = step / 8;
      const middle = side(bend);
      const mix = (from, over, to) => (1 - share) ** 2 * from + 2 * share * (1 - share) * over + share ** 2 * to;
      return { x: mix(x, middle.x, tip.x), y: mix(y, middle.y, tip.y) };
    });
  return [...curve(length * 0.6), ...curve(-length * 0.6).reverse()];
}

// 邻居要买的果子：wild 是带着一片叶子的圆形，sealed 是贴着标签的方形。形状不同，所以不靠颜色也能分清
function createWantTextures(graphics) {
  const size = 64;
  const [x, y] = [30, 40];
  graphics.fillStyle(PALETTE.edge).fillCircle(x, y, 22).fillPoints(leafPoints(x - 5, y - 15, 32), true);
  graphics.fillStyle(PALETTE.wild).fillCircle(x, y, 18).fillPoints(leafPoints(x + 1, y - 20, 22), true);
  graphics.fillStyle(PALETTE.edge);
  for (const angle of [0.5, 2.6, 4.7]) graphics.fillEllipse(x + Math.cos(angle) * 8, y + Math.sin(angle) * 8, 5, 5);
  graphics.generateTexture(wantTexture('wild'), size, size);
  graphics.clear();

  graphics.fillStyle(PALETTE.edge).fillRect(4, 4, size - 8, size - 8);
  graphics.fillStyle(PALETTE.sealed).fillRect(8, 8, size - 16, size - 16);
  graphics.fillStyle(PALETTE.edge).fillRect(16, 20, 32, 24);
  graphics.fillStyle(PALETTE.sealed).fillRect(21, 26, 22, 4).fillRect(21, 34, 14, 4);
  graphics.generateTexture(wantTexture('sealed'), size, size);
  graphics.clear();
}

// ---- 果子 ----

// 果子的切面，两种果子的 texture 一样大。scene 把它分成几条，每切一刀，切下的一条离开
export const FRUIT_SIZE = { width: 224, height: 112 };
// 画在 texture 中间的果子自己的尺寸：wild 是一个椭圆，sealed 是一个长方形
const FRUIT_BODIES = { wild: { width: 136, height: 88 }, sealed: { width: 224, height: 104 } };

// 果子在离中心 offset 像素的位置上的高度，果子的外面是 0
export function fruitHeightAt(way, offset) {
  const { width, height } = FRUIT_BODIES[way];
  const share = Math.abs(offset) / (width / 2);
  if (share >= 1) return 0;
  return way === 'wild' ? height * Math.sqrt(1 - share * share) : height;
}

// 圆形的果子，上面有一片叶子，切面是十瓣，每一瓣有一颗籽
function drawWildFruit(graphics) {
  const [centreX, centreY] = [FRUIT_SIZE.width / 2, FRUIT_SIZE.height / 2];
  const { width, height } = FRUIT_BODIES.wild;
  const segmentCount = 10;
  graphics.fillStyle(PALETTE.edge).fillPoints(leafPoints(centreX + 14, centreY - height / 2 + 10, 40), true);
  graphics.fillStyle(PALETTE.wild).fillPoints(leafPoints(centreX + 20, centreY - height / 2 + 6, 28), true);
  graphics.fillStyle(PALETTE.edge).fillEllipse(centreX, centreY, width, height);
  graphics.fillStyle(PALETTE.wild).fillEllipse(centreX, centreY, width - 8, height - 8);
  graphics.fillStyle(PALETTE.edge).fillEllipse(centreX, centreY, width - 24, height - 22);
  const rim = (angle, share) => ({ x: centreX + Math.cos(angle) * ((width - 32) / 2) * share, y: centreY + Math.sin(angle) * ((height - 28) / 2) * share });
  for (let segment = 0; segment < segmentCount; segment += 1) {
    const [from, middle, to] = [0.1, 0.5, 0.9].map((share) => ((segment + share) / segmentCount) * Math.PI * 2);
    graphics.fillStyle(PALETTE.wild).fillPoints([rim(middle, 0.18), rim(from, 0.94), rim(middle, 1), rim(to, 0.94)], true);
    const seed = rim(middle, 0.7);
    graphics.fillStyle(PALETTE.edge).fillEllipse(seed.x, seed.y, 7, 6);
  }
}

// 长方形的果子，切成三刀时每一条里有一格，中间贴着一张写着两行字的标签
function drawSealedFruit(graphics) {
  const { width, height } = FRUIT_BODIES.sealed;
  const top = (FRUIT_SIZE.height - height) / 2;
  graphics.fillStyle(PALETTE.edge).fillRoundedRect(0, top, width, height, 14);
  graphics.fillStyle(PALETTE.sealed).fillRoundedRect(4, top + 4, width - 8, height - 8, 11);
  graphics.fillStyle(PALETTE.edge).fillRoundedRect(12, top + 12, width - 24, height - 24, 6);
  const cellCount = 4;
  const cellWidth = (width - 24) / cellCount;
  graphics.fillStyle(PALETTE.sealed);
  for (let cell = 0; cell < cellCount; cell += 1) graphics.fillRoundedRect(12 + cell * cellWidth + 4, top + 16, cellWidth - 8, height - 32, 4);
  graphics.fillStyle(PALETTE.edge).fillRect(66, 34, 92, 44);
  graphics.fillStyle(PALETTE.sealed).fillRect(70, 38, 84, 36);
  graphics.fillStyle(PALETTE.edge).fillRect(78, 45, 68, 7).fillRect(78, 60, 44, 7);
}

const FRUIT_DRAWINGS = { wild: drawWildFruit, sealed: drawSealedFruit };

// 光的一圈描边让它在两种果子的上面都看得清
const GLOW = { width: 10, height: 100, edge: 4 };
export const GLOW_EDGES = 2 * GLOW.edge;

function createFruitTextures(graphics) {
  for (const way of WAYS) {
    FRUIT_DRAWINGS[way](graphics);
    graphics.generateTexture(fruitTexture(way), FRUIT_SIZE.width, FRUIT_SIZE.height);
    graphics.clear();
  }

  // 果子里的光，scene 按果子在这个位置的高度把它拉长
  const { width, height, edge } = GLOW;
  graphics.fillStyle(PALETTE.edge).fillRoundedRect(0, 0, width + GLOW_EDGES, height + GLOW_EDGES, 9);
  graphics.fillStyle(PALETTE.spark).fillRoundedRect(edge, edge, width, height, 5);
  graphics.generateTexture('glow', width + GLOW_EDGES, height + GLOW_EDGES);
  graphics.clear();
}

// ---- 店里的东西 ----

export const toolTexture = (toolId) => `tool-${toolId}`;
const TOOL_SIZE = 72;
const SPOT = { width: 150, height: 96 };
const BEAM = { width: 240, height: 354 };
// 箱子的正面，盖住案板上果子的下半部分，与它的盖子
export const ROOF_BOX = { width: 236, height: 62 };
export const BOX_LID = { width: 248, height: 36 };

// 每件工具画在 TOOL_SIZE 见方的 texture 里；none 是一个空的方框
const TOOL_DRAWINGS = {
  none(graphics) {
    graphics.lineStyle(4, PALETTE.body).strokeRect(12, 12, 48, 48);
  },
  // 机器：一个箱子，前面一个出口，上面一盏灯
  maker(graphics) {
    graphics.fillStyle(PALETTE.body).fillRect(8, 20, 56, 44);
    graphics.fillStyle(PALETTE.spark).fillRect(30, 6, 12, 14).fillRect(18, 42, 36, 14);
    graphics.fillStyle(PALETTE.edge).fillCircle(36, 31, 7);
    graphics.fillStyle(PALETTE.spark).fillCircle(36, 31, 4);
  },
  // 两把并排的刀，外形与玩家的刀相同：窄的柄，宽的刃，刀尖一条中线
  'second-blade'(graphics) {
    for (const x of [4, 38]) {
      graphics.fillStyle(PALETTE.spark).fillRect(x + 11, 6, 8, 20).fillRoundedRect(x, 26, 30, 36, 4);
      graphics.fillStyle(PALETTE.edge).fillRect(x + 14, 48, 2, 14);
    }
  },
  // 篮子里两件 wild
  basket(graphics) {
    graphics.fillStyle(PALETTE.wild).fillCircle(25, 28, 13).fillCircle(47, 28, 13);
    graphics.fillStyle(PALETTE.spark).fillPoints([{ x: 6, y: 34 }, { x: 66, y: 34 }, { x: 56, y: 66 }, { x: 16, y: 66 }], true);
    graphics.lineStyle(3, PALETTE.edge);
    for (const y of [44, 54]) graphics.lineBetween(10, y, 62, y);
    for (const x of [24, 36, 48]) graphics.lineBetween(x, 36, x, 64);
  },
};

function createShopTextures(graphics) {
  for (const [toolId, draw] of Object.entries(TOOL_DRAWINGS)) {
    draw(graphics);
    graphics.generateTexture(toolTexture(toolId), TOOL_SIZE, TOOL_SIZE);
    graphics.clear();
  }

  // 公司的电表：一个箱子，上面一个圆表盘，指针指向右上方，下面是一条铭牌
  graphics.fillStyle(PALETTE.body).fillRoundedRect(2, 2, 44, 54, 6);
  graphics.fillStyle(PALETTE.edge).fillCircle(24, 23, 17);
  graphics.lineStyle(3, PALETTE.spark).strokeCircle(24, 23, 14).lineBetween(24, 23, 31, 14);
  graphics.fillStyle(PALETTE.spark).fillCircle(24, 23, 3).fillRect(12, 45, 24, 5);
  graphics.generateTexture('meter', 48, 58);
  graphics.clear();

  // 电表旁边的点数的是卖出的 wild，所以用 wild 的颜色：没有亮的是一个小圆环，亮了的是更大的、填满的圆
  graphics.lineStyle(3, PALETTE.wild).strokeCircle(12, 12, 6);
  graphics.generateTexture('dot', 24, 24);
  graphics.clear();
  graphics.fillStyle(PALETTE.wild).fillCircle(12, 12, 11);
  graphics.generateTexture('dot-lit', 24, 24);
  graphics.clear();

  // 探照灯在街上找的时候是一个光圈，扫过柜台的时候是一条从上面照下来的光柱
  graphics.lineStyle(12, PALETTE.edge).strokeEllipse(SPOT.width / 2, SPOT.height / 2, SPOT.width - 14, SPOT.height - 14);
  graphics.lineStyle(6, PALETTE.spark).strokeEllipse(SPOT.width / 2, SPOT.height / 2, SPOT.width - 14, SPOT.height - 14);
  graphics.generateTexture('spot', SPOT.width, SPOT.height);
  graphics.clear();
  graphics.fillStyle(PALETTE.spark).fillPoints([{ x: 90, y: 0 }, { x: 150, y: 0 }, { x: BEAM.width, y: BEAM.height }, { x: 0, y: BEAM.height }], true);
  graphics.generateTexture('beam', BEAM.width, BEAM.height);
  graphics.clear();

  // Wenna 的箱子：两块木板，前面开着一个口，所以看得见里面的果子
  graphics.fillStyle(PALETTE.edge).fillRect(0, 0, ROOF_BOX.width, ROOF_BOX.height);
  graphics.fillStyle(PALETTE.body).fillRect(4, 4, ROOF_BOX.width - 8, ROOF_BOX.height - 8);
  graphics.fillStyle(PALETTE.edge).fillRect(4, ROOF_BOX.height / 2 - 2, ROOF_BOX.width - 8, 4);
  for (const x of [16, ROOF_BOX.width - 22]) graphics.fillCircle(x + 3, 13, 3).fillCircle(x + 3, ROOF_BOX.height - 13, 3);
  graphics.generateTexture('roof-box', ROOF_BOX.width, ROOF_BOX.height);
  graphics.clear();
  // 探照灯被叫来的时候盖上的盖子，中间一个把手
  graphics.fillStyle(PALETTE.edge).fillRect(0, 10, BOX_LID.width, BOX_LID.height - 10).fillRect(BOX_LID.width / 2 - 26, 0, 52, 14);
  graphics.fillStyle(PALETTE.spark).fillRect(4, 14, BOX_LID.width - 8, BOX_LID.height - 18).fillRect(BOX_LID.width / 2 - 22, 4, 44, 6);
  graphics.generateTexture('box-lid', BOX_LID.width, BOX_LID.height);
  graphics.clear();

  // Osric 的铃
  graphics.fillStyle(PALETTE.edge).fillCircle(28, 22, 21).fillRect(3, 34, 50, 16).fillCircle(28, 50, 9);
  graphics.fillStyle(PALETTE.spark).fillCircle(28, 22, 17).fillRect(11, 22, 34, 16).fillRect(7, 38, 42, 7).fillCircle(28, 50, 5);
  graphics.generateTexture('warning-bell', 56, 60);
  graphics.clear();

  // Osric 的摊子：一块有条纹的顶棚，两根柱子，台面上两件 wild
  graphics.fillStyle(PALETTE.spark).fillRect(2, 4, 52, 16).fillRect(5, 20, 5, 36).fillRect(46, 20, 5, 36).fillRect(2, 44, 52, 7);
  graphics.fillStyle(PALETTE.edge).fillRect(12, 4, 8, 16).fillRect(28, 4, 8, 16).fillRect(44, 4, 6, 16);
  graphics.fillStyle(PALETTE.wild).fillCircle(20, 35, 8).fillCircle(37, 35, 8);
  graphics.generateTexture('rival-stall', 56, 60);
  graphics.clear();
}

function createKnifeTextures(scene) {
  const { width, height } = look.figure;
  for (const [state, key] of Object.entries(KNIFE_LOOKS)) {
    const texture = scene.textures.createCanvas(key, width, height);
    look.players[0][state](texture.getContext(), look.inks);
    texture.refresh();
  }
}

export function createTextures(scene) {
  createKnifeTextures(scene);
  const graphics = scene.make.graphics({ x: 0, y: 0 }, false);
  createBodyTextures(graphics);
  createPartTextures(graphics);
  const armSize = { width: ARM.width + 2 * EDGE_WIDTH, height: ARM.height + EDGE_WIDTH };
  graphics.fillStyle(PALETTE.edge).fillRect(0, 0, armSize.width, armSize.height);
  graphics.fillStyle(PALETTE.body).fillRect(EDGE_WIDTH, EDGE_WIDTH, ARM.width, ARM.height);
  graphics.generateTexture('arm', armSize.width, armSize.height).clear();
  createWantTextures(graphics);
  createFruitTextures(graphics);
  createShopTextures(graphics);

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

  // 'refused' 显示在刀的上面，表示这次按下没有作用：一个圆环，里面一条横线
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
