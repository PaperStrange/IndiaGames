import { drawAnimal } from './animals.js';
import { t } from './i18n.js';
import { chooseLook } from './look.js';
import { ANIMALS, PREY } from './rules.js';
import { DROP_DISTANCE } from './runner-drops.js';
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

// 每个玩家的 texture，PLAYER_LOOKS[玩家编号][动物] 是 { normal, cooling, dash }：
// 可以 pounce 时的样子、pounce 还不能用时的样子，以及减少动态效果时 pounce 的样子
export const PLAYER_LOOKS = ['player', 'player-two'].map((name) =>
  Object.fromEntries(
    ANIMALS.map((animal) => [
      animal,
      { normal: `${name}-${animal}`, cooling: `${name}-${animal}-cooling`, dash: `${name}-${animal}-dash` },
    ]),
  ),
);

// 每种动物的 pad 的 texture
export const PAD_TEXTURES = Object.fromEntries(ANIMALS.map((animal) => [animal, `pad-${animal}`]));

// 玩家图形的尺寸，以及动物的中心在图形里的位置
export const PLAYER_FIGURE = look.figure;

// 文字、触摸目标的尺寸下限，以及玩家标记的高度，单位是 world 像素。
// 在 844×390 的横屏手机上 canvas 缩放到 0.54 倍：smallestText 显示为 15 CSS 像素，touchTarget 显示为 47 CSS 像素。
export const SIZES = { smallestText: 28, touchTarget: 88, playerMark: 36 };

// cheese、refused 与 burst 四周描边的宽度，单位是 world 像素，颜色是 role edge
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
  setTextRole(button, chosen ? 'chosen' : 'other');
}

// 让已经创建的 text 换成另一个有底板的 role 的样子
export function setTextRole(text, role) {
  const { ink, plate, fontStyle = '', angle = 0 } = look.texts[role];
  text.setColor(look.inks[ink]).setBackgroundColor(look.inks[plate]).setFontStyle(fontStyle).setAngle(angle);
}

// 玩家的标记：HUD、教学与结算画面上说明这一行属于哪个玩家，高度是 SIZES.playerMark。
// 玩家在一局里会换动物，所以标记使用 MARK_ANIMAL，玩家靠颜色认出自己；分数旁边的标记由 play scene 换成现在的动物
const MARK_ANIMAL = 'mouse';
export function addPlayerMark(scene, x, y, index) {
  const mark = scene.add.image(x, y, PLAYER_LOOKS[index][MARK_ANIMAL].normal);
  return mark.setScale(SIZES.playerMark / mark.height);
}

// 画出一个画面的背景，sceneKey 是 'title'、'play'、'pause' 或 'over'。在这个 scene 的其他对象之前调用。
// play 的返回值是每一帧调用的函数，说明见 src/look.js 的 grounds。背景里需要动物的 look 从 PLAYER_LOOKS 得到它们的 texture
// leader 只有结算画面使用：赢的玩家编号，平局时是 null
export function addGround(scene, sceneKey, leader = null) {
  return look.grounds[sceneKey](scene, INK_NUMBERS, PLAYER_LOOKS, leader);
}

// 新建一个 canvas texture，draw(context) 在里面画出图形
function createCanvasTexture(scene, key, width, height, draw) {
  const texture = scene.textures.createCanvas(key, width, height);
  draw(texture.getContext());
  texture.refresh();
}

function createPlayerTextures(scene) {
  const { width, height } = PLAYER_FIGURE;
  PLAYER_LOOKS.forEach((looksOfAnimals, index) => {
    for (const [animal, textureKeys] of Object.entries(looksOfAnimals)) {
      for (const [state, key] of Object.entries(textureKeys)) {
        createCanvasTexture(scene, key, width, height, (context) => look.players[index][state](context, look.inks, animal));
      }
    }
  });
}

const inkOf = (role) => look.inks[look.roles[role]];

function fillCircle(context, ink, x, y, radius) {
  context.fillStyle = ink;
  context.beginPath();
  context.arc(x, y, radius, 0, Math.PI * 2);
  context.fill();
}

// PAD_MARGIN 是 pad 的 texture 在圆的半径以外留出的宽度
const PAD_MARGIN = 5;
const PAD_EDGE_WIDTH = 3;
const EMPTY_PAD_EDGE_WIDTH = 6;
const PAD_ANIMAL_SCALE = 0.66;
const PAD_ANIMAL_OUTLINE = 4;

// 追的星形有十二个齿，边缘从外到内是 5 的黑边、4 的白边、ink hunt，两圈边都在齿的半径以内。
// depth 是这一圈从轮廓向里到达的深度
const STAR_TEETH = 12;
const STAR_RIMS = [{ role: 'playerTwo', depth: 9 }, { role: 'playerOne', depth: 5 }];

// longTooth 是朝 +x 的长齿：reach 是齿尖到中心的距离，footWidth 是齿根的宽度
function drawStar(context, centre, { inner, outer, longTooth }) {
  // corners 的每一项是 [到中心的距离, 角度]，齿尖与齿根交替
  const corners = Array.from({ length: STAR_TEETH * 2 }, (unused, index) => [index % 2 === 0 ? outer : inner, (index * Math.PI) / STAR_TEETH]);
  if (longTooth !== undefined) {
    const footAngle = Math.asin(longTooth.footWidth / 2 / inner);
    corners[0] = [longTooth.reach, 0];
    corners[1] = [inner, footAngle];
    corners[corners.length - 1] = [inner, -footAngle];
  }
  context.save();
  context.beginPath();
  for (const [radius, angle] of corners) context.lineTo(centre + radius * Math.cos(angle), centre + radius * Math.sin(angle));
  context.closePath();
  context.fillStyle = inkOf('hunt');
  context.fill();
  // clip 之后描边只有向里的一半画出来
  context.clip();
  for (const { role, depth } of STAR_RIMS) {
    context.strokeStyle = inkOf(role);
    context.lineWidth = depth * 2;
    context.stroke();
  }
  context.restore();
}

// 一滴汗珠：尖端朝着中心，圆的一端朝外。尺寸是到中心的距离，连黑边在内在 66 与 100 之间
const DROP = { tip: 70, centre: DROP_DISTANCE, radius: 10, edge: 4, angles: [-32, 0, 32] };

function drawDrops(context, centre) {
  // 从圆心看，尖端到圆的两条切线的切点与尖端方向的夹角
  const tangent = Math.acos(DROP.radius / (DROP.centre - DROP.tip));
  context.lineJoin = 'round';
  context.lineWidth = DROP.edge * 2;
  context.strokeStyle = inkOf('playerOne');
  context.fillStyle = inkOf('playerTwo');
  for (const angle of DROP.angles) {
    context.save();
    context.translate(centre, centre);
    context.rotate((angle * Math.PI) / 180);
    context.beginPath();
    context.moveTo(DROP.tip, 0);
    context.arc(DROP.centre, 0, DROP.radius, Math.PI + tangent, Math.PI - tangent);
    context.closePath();
    context.stroke();
    context.fill();
    context.restore();
  }
}

// 追与跑的标记，都以动物或者 pad 的中心为中心。'star-hunter' 的长齿与 'runner-drops' 都指向 +x
const HUNTER_STAR = { inner: 72, outer: 100, longTooth: { reach: 148, footWidth: 52 } };
function createHuntTextures(scene) {
  createCanvasTexture(scene, 'star-hunter', 300, 300, (context) => drawStar(context, 150, HUNTER_STAR));
  createCanvasTexture(scene, 'star-pad', 164, 164, (context) => drawStar(context, 82, { inner: 58, outer: 80 }));
  createCanvasTexture(scene, 'runner-drops', 220, 220, (context) => drawDrops(context, 110));
  const { plateWidth, plateGap, height } = CIRCLE_ROW;
  createCanvasTexture(scene, 'circle-row', ANIMALS.length * (plateWidth + plateGap) - plateGap, height, drawCircleRow);
  createCanvasTexture(scene, 'crown', 72, 56, drawCrown);
}

// 先描边再填色，outline 因此在图形的外面，宽度是 width
function fillOutlined(context, corners, fill, outline, width) {
  context.beginPath();
  for (const [x, y] of corners) context.lineTo(x, y);
  context.closePath();
  context.lineJoin = 'round';
  context.lineWidth = width * 2;
  context.strokeStyle = outline;
  context.stroke();
  context.fillStyle = fill;
  context.fill();
}

// 谁追谁的一行图：每种动物一块带白边的黑板，左边是星形里追的动物，它的长齿指着右边白色的圆里被追的动物，汗珠从那里飞开。
// 星形与汗珠是场地上的图形缩小到 signScale。这里的动物不属于任何玩家，所以它们是 pad 上的颜色。
// hunterX 与 preyX 是两个动物的中心到黑板左边缘的距离
const CIRCLE_ROW = { plateWidth: 208, plateGap: 8, height: 116, edge: 4, hunterX: 56, preyX: 152, disc: 30, signScale: 0.46, animalScale: 0.5 };

function drawCircleRow(context) {
  const { plateWidth, plateGap, height, edge, hunterX, preyX, disc, signScale, animalScale } = CIRCLE_ROW;
  const middle = height / 2;
  const drawSign = (x, draw) => {
    context.save();
    context.translate(x, middle);
    context.scale(signScale, signScale);
    draw();
    context.restore();
  };
  const drawKind = (animal, x) =>
    drawAnimal(context, animal, {
      x,
      y: middle,
      scale: animalScale,
      layers: [
        { ink: inkOf('padSign'), growth: PAD_ANIMAL_OUTLINE / animalScale },
        { ink: inkOf('pad'), growth: 0 },
      ],
      eyeInk: inkOf('padSign'),
    });
  Object.entries(PREY).forEach(([hunter, prey], index) => {
    const left = index * (plateWidth + plateGap);
    context.fillStyle = inkOf('playerTwo');
    context.fillRect(left, 0, plateWidth, height);
    context.fillStyle = inkOf('playerOne');
    context.fillRect(left + edge, edge, plateWidth - edge * 2, height - edge * 2);
    drawSign(left + preyX, () => drawDrops(context, 0));
    fillCircle(context, inkOf('playerTwo'), left + preyX, middle, disc);
    drawSign(left + hunterX, () => drawStar(context, 0, HUNTER_STAR));
    drawKind(prey, left + preyX);
    drawKind(hunter, left + hunterX);
  });
}

// 结算画面上赢的动物头上的王冠
function drawCrown(context) {
  const corners = [[5, 51], [5, 12], [21, 28], [36, 5], [51, 28], [67, 12], [67, 51]];
  fillOutlined(context, corners, inkOf('playerTwo'), inkOf('playerOne'), 5);
}

// pad 是一个圆，里面是踩上去就会成为的动物：与底色相同的动物，带黑色的轮廓与黑色的眼睛。
// 'pad-empty' 是没有动物的圆，有人在追的时候被追的玩家的动物画在它的上面
function createPadTextures(scene) {
  const centre = TUNING.pad.radius + PAD_MARGIN;
  const outer = TUNING.pad.radius + PAD_EDGE_WIDTH;
  const drawDisc = (context, edge) => {
    fillCircle(context, inkOf('padSign'), centre, centre, outer);
    fillCircle(context, inkOf('pad'), centre, centre, outer - edge);
  };
  createCanvasTexture(scene, 'pad-empty', centre * 2, centre * 2, (context) => drawDisc(context, EMPTY_PAD_EDGE_WIDTH));
  for (const [animal, key] of Object.entries(PAD_TEXTURES)) {
    createCanvasTexture(scene, key, centre * 2, centre * 2, (context) => {
      drawDisc(context, PAD_EDGE_WIDTH);
      drawAnimal(context, animal, {
        x: centre,
        y: centre,
        scale: PAD_ANIMAL_SCALE,
        layers: [
          { ink: inkOf('padSign'), growth: PAD_ANIMAL_OUTLINE / PAD_ANIMAL_SCALE },
          { ink: inkOf('pad'), growth: 0 },
        ],
        eyeInk: inkOf('padSign'),
      });
    });
  }
}

// 一块三角形的 cheese，上面有三个洞。它的颜色属于能吃它的玩家：黑色的 'cheese-one'，白色的 'cheese-two'，
// 两个玩家都能吃的时候是 'cheese-both'，左半边与右半边各是一种
const CHEESE_SIZE = 52;
const CHEESE_INKS = {
  one: { fill: 'playerOne', edge: 'playerTwo', hole: 'cheeseHole' },
  two: { fill: 'playerTwo', edge: 'playerOne', hole: 'playerOne' },
};
function drawCheese(context, { fill, edge, hole }) {
  context.lineJoin = 'round';
  context.beginPath();
  for (const [x, y] of [[6, 30], [44, 10], [46, 42], [8, 44]]) context.lineTo(x, y);
  context.closePath();
  context.strokeStyle = inkOf(edge);
  context.lineWidth = EDGE_WIDTH * 2;
  context.stroke();
  context.fillStyle = inkOf(fill);
  context.fill();
  for (const [x, y, radius] of [[19, 36, 4], [34, 23, 4.5], [36, 37, 3]]) fillCircle(context, inkOf(hole), x, y, radius);
}

function createCheeseTextures(scene) {
  const create = (key, draw) => createCanvasTexture(scene, key, CHEESE_SIZE, CHEESE_SIZE, draw);
  create('cheese-one', (context) => drawCheese(context, CHEESE_INKS.one));
  create('cheese-two', (context) => drawCheese(context, CHEESE_INKS.two));
  create('cheese-both', (context) => {
    [CHEESE_INKS.one, CHEESE_INKS.two].forEach((inks, half) => {
      context.save();
      context.beginPath();
      context.rect((half * CHEESE_SIZE) / 2, 0, CHEESE_SIZE / 2, CHEESE_SIZE);
      context.clip();
      drawCheese(context, inks);
      context.restore();
    });
  });
}

export function createTextures(scene) {
  createPlayerTextures(scene);
  createHuntTextures(scene);
  createPadTextures(scene);
  createCheeseTextures(scene);
  const graphics = scene.make.graphics({ x: 0, y: 0 }, false);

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

  // 'refused' 显示在玩家身上，表示这次 pounce 被拒绝：一个圆环，里面一条横线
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
