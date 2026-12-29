import { t } from './i18n.js';
import { chooseLook, PLAYER_STATES } from './look.js';
import { drawBodyShape, FACE_PLACES, FACE_RADII, PERSON_FIGURE } from './looks/people.js';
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
  walk: `${key}-walk`,
  runUp: `${key}-run-up`,
  dashDiagonal: `${key}-dash-diagonal`,
  snowKick: `${key}-snow-kick`,
  flat: `${key}-flat`,
  runUpStep: `${key}-run-up-step`,
}));
// look 画出 PLAYER_STATES 的五种姿势，这里的姿势在 look 的 textures 没有画出时使用其中的一种
const POSE_SOURCES = { walk: 'normal', runUp: 'normal', runUpStep: 'normal', dashDiagonal: 'dash', snowKick: 'snow', flat: 'fly' };

// 身体与脸一格一格画成的 look 给出格子的边长，见 src/look.js
export const STITCH_SIZE = look.stitchSize;
// 每个玩家每种姿势里脸的中心，没有写出的姿势看不到脸
export const FACE_CENTRES = look.facePlaces ?? FACE_PLACES.map((places) => ({ ...places, walk: places.normal, runUp: places.normal, runUpStep: places.normal, dashDiagonal: places.dash }));

// 每个玩家的脸：calm 由 setTint 上色；red 是蓄满的脸，redder[n] 的两边各有 n + 1 团蒸汽；warm 变红了一半，cold 喘不过气
export const FACE_TEXTURES = ['face', 'face-two'].map((key) => ({
  calm: key,
  warm: `${key}-warm`,
  red: `${key}-red`,
  redder: [1, 2, 3].map((puffCount) => `${key}-redder-${puffCount}`),
  cold: `${key}-cold`,
}));
export const HOLE_TEXTURES = ['hole', 'hole-two'];
// 站住的时间里逐步合上的圆环，每一步多出四分之一
export const RING_CLOSE_TEXTURES = [1, 2, 3, 4].map((quarters) => `ring-close-${quarters}`);

// 文字、触摸目标的尺寸下限，以及玩家标记的高度，单位是 world 像素。
// 在 844×390 的横屏手机上 canvas 缩放到 0.54 倍：smallestText 显示为 15 CSS 像素，touchTarget 显示为 47 CSS 像素。
export const SIZES = { smallestText: 28, touchTarget: 88, playerMark: 36 };

// 两个人隔着墙叠在一起时，屋里人头旁的小房子，按玩家编号排列
export const INSIDE_SIGN_TEXTURES = ['inside-one', 'inside-two'];

// 火、标记与 burst 四周描边的宽度，单位是 world 像素，颜色是 role edge
const EDGE_WIDTH = 4;

const BUTTON_PADDING = { x: 28, y: 18 };

// role 是 src/look.js 里 TEXT_ROLES 的一项。上下的 padding 给日文与中文字形留出余量，有底板的文字左右也留出余量
export function addText(scene, x, y, content, size, role = 'main') {
  const { ink, plate, fontStyle = '', angle = 0 } = look.texts[role];
  const style = {
    fontFamily: look.fontFamily,
    fontSize: `${size}px`,
    fontStyle,
    color: look.inks[ink],
    backgroundColor: plate === undefined ? null : look.inks[plate],
    padding: plate === undefined ? { top: 8, bottom: 8 } : { x: 14, y: 8 },
  };
  return scene.add.text(x, y, content, style).setAngle(angle);
}

// 让 text 里的几段字各用一个 role 的颜色。parts 的每一项是 { words, role }，按它们在文字里出现的顺序排列。
// 一个 role 的颜色取它的 plate 与 ink 里和这段文字的 plate 不同的一个。整段文字仍是一个 text，颜色由一个硬边的 gradient 给出
export function colorParts(text, parts) {
  const { context, padding, style, width } = text;
  const content = text.text;
  const plate = style.backgroundColor;
  const baseColor = style.color;
  style.syncFont(text.canvas, context);
  const gradient = context.createLinearGradient(0, 0, width, 0);
  const paint = (from, to, color) => {
    gradient.addColorStop(from / width, color);
    gradient.addColorStop(to / width, color);
  };
  let cursor = 0;
  let paintedTo = 0;
  for (const { words, role } of parts) {
    const start = content.indexOf(words, cursor);
    cursor = start + words.length;
    const [from, to] = [start, cursor].map((end) => padding.left + context.measureText(content.slice(0, end)).width);
    const { ink, plate: ownPlate } = look.texts[role];
    paint(paintedTo, from, baseColor);
    paint(from, to, look.inks[ownPlate] === plate ? look.inks[ink] : look.inks[ownPlate]);
    paintedTo = to;
  }
  paint(paintedTo, width, baseColor);
  // style.color 从此是 gradient，需要单一颜色的地方读 baseColor
  return text.setColor(gradient).setData('baseColor', baseColor);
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

// ---- 名牌的针脚与边框 ----

const SEAM = { width: 3, inset: 5, dash: 10, gap: 8 };
// 针脚的颜色只用在浅色的底板上，深色底板上的针脚用文字自己的颜色
const LIGHT_PLATE = 'snow';

// 一圈针脚是一张与底板同样大小的图，同样大小与颜色的图只画一次
function seamTexture(scene, width, height, color) {
  const key = `seam-${width}x${height}-${color}`;
  createCanvasTexture(scene, key, width, height, (context) => {
    context.strokeStyle = color;
    context.lineWidth = SEAM.width;
    context.setLineDash([SEAM.dash, SEAM.gap]);
    context.strokeRect(SEAM.inset, SEAM.inset, width - 2 * SEAM.inset, height - 2 * SEAM.inset);
  });
  return key;
}

// 给这个 scene 里停着的文字缝上针脚，在文字全部创建之后调用。players 的每一项是 [文字, 玩家编号]，name 是游戏名称，
// skip 里的文字会移动，只有底板。针脚跟随文字的内容、位置、透明度与是否显示
export function addSeams(scene, { players = [], name, skip = [] } = {}) {
  if (look.labels === undefined) return;
  const playerOf = new Map(players);
  const seams = scene.children.list
    .filter((object) => object.type === 'Text' && !skip.includes(object))
    .map((text) => ({ text, image: scene.add.image(0, 0, '__DEFAULT').setOrigin(0).setDepth(text.depth), drawn: '' }));
  for (const { text, image } of seams) scene.children.moveAbove(image, text);
  const follow = () => {
    for (const seam of seams) {
      const { text, image } = seam;
      image.setVisible(text.visible && text.text !== '').setAlpha(text.alpha);
      if (!image.visible) continue;
      const bounds = text.getBounds();
      const [width, height] = [Math.floor(bounds.width), Math.floor(bounds.height)];
      const plate = text.style.backgroundColor;
      image.setPosition(bounds.x, bounds.y);
      const state = [width, height, plate].join();
      if (state === seam.drawn) continue;
      seam.drawn = state;
      const ownInk = text === name ? look.labels.name : (look.labels.players[playerOf.get(text)] ?? look.labels.other);
      image.setTexture(seamTexture(scene, width, height, plate === look.inks[LIGHT_PLATE] ? look.inks[ownInk] : text.style.color));
    }
  };
  follow();
  scene.events.on('postupdate', follow);
  scene.events.once('shutdown', () => scene.events.off('postupdate', follow));
}

const BORDER_CLEARANCE = 6;
const touches = (first, second) =>
  first.x < second.x + second.width + BORDER_CLEARANCE &&
  second.x < first.x + first.width + BORDER_CLEARANCE &&
  first.y < second.y + second.height + BORDER_CLEARANCE &&
  second.y < first.y + first.height + BORDER_CLEARANCE;

// 画出四边的图案，在这个 scene 的文字与图标全部创建之后调用。reserved 是之后才会出现文字的长方形
export function addBorder(scene, reserved) {
  if (look.border === undefined) return;
  const taken = [...reserved, ...scene.children.list.filter(({ type }) => type === 'Text' || type === 'Image').map((object) => object.getBounds())]
    // 背景是一张铺满画面的图
    .filter(({ width }) => width < scene.scale.width);
  for (const { x, y, key } of look.border.places) {
    const { width, height } = scene.textures.getFrame(key);
    if (!taken.some((box) => touches({ x, y, width, height }, box))) scene.add.image(x, y, key).setOrigin(0);
  }
}

export const HAS_BORDER = look.border !== undefined;
export const HAS_ROOM_PICTURE = look.roomPicture !== undefined;

// ---- 场地：地板、四面墙、墙上的开口与火 ----

const WALL_THICKNESS = 16;
// 开口的中心到两边的墙的距离，比规则里能走过去的一半宽度再多出身体的一半
const OPENING_HALF_WIDTH = TUNING.opening.halfWidth + TUNING.player.radius / 2;
const FIELD_DEPTH = 1;

// 四面墙的每一段 { x, y, width, height }，墙在 TUNING.doorways 的位置留出空隙
function listWallPieces(thickness) {
  const { walls, doorways } = TUNING;
  const half = thickness / 2;
  const pieces = [walls.top, walls.bottom].map((y) => ({ x: walls.left - half, y: y - half, width: walls.right - walls.left + thickness, height: thickness }));
  for (const side of ['left', 'right']) {
    // 每一段墙从上一个空隙的下边缘到下一个空隙的上边缘
    let from = walls.top;
    const addPiece = (to) => pieces.push({ x: walls[side] - half, y: from, width: thickness, height: Math.max(0, to - from) });
    for (const { y } of doorways.filter((doorway) => doorway.side === side).toSorted((first, second) => first.y - second.y)) {
      addPiece(y - OPENING_HALF_WIDTH);
      from = y + OPENING_HALF_WIDTH;
    }
    addPiece(walls.bottom);
  }
  return pieces;
}

// 架子上的两个杯子，按玩家编号排列。MUG_PLACES 是中心
export const MUG_TEXTURES = ['mug', 'mug-two'];
export const MUG_PLACES = [{ x: 712, y: 301 }, { x: 748, y: 301 }];
export const addMugs = (scene) => MUG_PLACES.map(({ x, y }, index) => scene.add.image(x, y, MUG_TEXTURES[index]).setDepth(FIELD_DEPTH));

// 画出地板与四面墙。自己画墙的 look 在背景里已经画好了它们
export function addRoom(scene) {
  if (look.wallThickness !== undefined) return;
  const { walls } = TUNING;
  const graphics = scene.add.graphics().setDepth(FIELD_DEPTH);
  graphics.fillStyle(PALETTE.floor).fillRect(walls.left, walls.top, walls.right - walls.left, walls.bottom - walls.top);
  graphics.fillStyle(PALETTE.wall);
  for (const { x, y, width, height } of listWallPieces(WALL_THICKNESS)) graphics.fillRect(x, y, width, height);
}

// 火旁边的地毯，花纹属于独自在屋里的玩家。返回的函数收到这个玩家的编号，屋里不是正好一个人时收到 -1
const RUG_TEXTURES = ['rug-one', 'rug-two'];
const RUG_CENTRE = { x: 640, y: 394 };
export function addRug(scene) {
  if (look.textures?.[RUG_TEXTURES[0]] === undefined) return () => {};
  const rug = scene.add.image(RUG_CENTRE.x, RUG_CENTRE.y, RUG_TEXTURES[0]).setDepth(FIELD_DEPTH).setVisible(false);
  return (alone) => {
    rug.setVisible(alone !== -1);
    if (alone !== -1) rug.setTexture(RUG_TEXTURES[alone]);
  };
}

export const addFire = (scene) => scene.add.image(TUNING.fire.x, TUNING.fire.y, 'fire').setDepth(FIELD_DEPTH);

// 玩家 index 的身体在墙上留下的洞，中心在 x 与 y
export const addHole = (scene, x, y, index) => scene.add.image(x, y, HOLE_TEXTURES[index]).setDepth(FIELD_DEPTH);

// 有 holeRims 的 look：每个洞上挂一束松开的线，屋外的人身上拴着一条长线
const LOOSE_END_ORIGIN = { x: 6 / 72, y: 8 / 96 };
const LOOSE_END_SWING = { degrees: 4, milliseconds: 900 };
export const LONG_THREAD = { depth: FIELD_DEPTH + 0.5, width: 4 };

// 玩家 index 在 (x, y) 撞出的洞边上线头的位置
export const holeRimOf = (x, y, index) => (look.holeRims === undefined ? undefined : { x: x + look.holeRims[index].x, y: y + look.holeRims[index].y });

// 洞边松开的线，count 决定用三束里的哪一束。减少动态效果时不摆动
export function addLooseEnd(scene, { x, y }, count, reducedMotion) {
  const { degrees, milliseconds } = LOOSE_END_SWING;
  const end = scene.add.image(x, y, `threads-${(count % 3) + 1}`).setOrigin(LOOSE_END_ORIGIN.x, LOOSE_END_ORIGIN.y).setDepth(FIELD_DEPTH);
  if (!reducedMotion) scene.tweens.add({ targets: end.setAngle(-degrees), angle: degrees, duration: milliseconds, yoyo: true, repeat: -1, ease: 'Sine.easeInOut' });
  return end;
}

export const addLongThread = (scene) => scene.add.graphics().setDepth(LONG_THREAD.depth);

// 一个开口四周的边框，平时看不见，feel.js 的 blink 让它显示片刻
const OPENING_FRAME = { thickness: 5, width: 44 };
export function addOpeningFrame(scene, { x, y, side }) {
  const length = OPENING_HALF_WIDTH * 2;
  const isSideWall = side === 'left' || side === 'right';
  const [width, height] = isSideWall ? [OPENING_FRAME.width, length] : [length, OPENING_FRAME.width];
  return scene.add.rectangle(x, y, width, height).setStrokeStyle(OPENING_FRAME.thickness, PALETTE.control).setDepth(FIELD_DEPTH).setVisible(false);
}

// ---- 结算画面里缩小一半的屋子 ----

export const ROOM_CENTRE = { x: (TUNING.walls.left + TUNING.walls.right) / 2, y: (TUNING.walls.top + TUNING.walls.bottom) / 2 };
// 赢的人站在地毯上火的左边，输的人的两条腿在各自那一侧的墙外
const ROOM_WINNER_PLACE = { x: 556, y: 380 };
const ROOM_SNOW_PLACES = [{ x: TUNING.walls.left - 90, y: 440 }, { x: TUNING.walls.right + 90, y: 440 }];
const ROOM_PICTURE_SCALE = 0.5;

// 中心在 x 与 y 的屋子。holes 的每一项是 { x, y, texture }，leader 是赢的玩家，平局时是 null。
// 返回 { room, place, ties }：room 是缩放过的 container；place(point) 把场地上的坐标换成 container 里的坐标；
// ties 的每一项是 { from, body }，从输的玩家最新的洞边到他的腿，坐标在 container 里
export function addRoomPicture(scene, x, y, { holes, leader }) {
  const { walls, fire } = TUNING;
  const room = scene.add.container(x, y).setScale(ROOM_PICTURE_SCALE);
  const place = (point) => ({ x: point.x - ROOM_CENTRE.x, y: point.y - ROOM_CENTRE.y });
  const add = (point, texture) => {
    const image = scene.make.image({ ...place(point), key: texture }, false);
    room.add(image);
    return image;
  };
  const margin = look.wallThickness / 2;
  add({ x: 0, y: 0 }, look.roomPicture)
    .setOrigin(0)
    .setCrop(walls.left - margin, walls.top - margin, walls.right - walls.left + 2 * margin, walls.bottom - walls.top + 2 * margin);
  if (leader !== null) add(RUG_CENTRE, RUG_TEXTURES[leader]);
  add(fire, 'fire');
  MUG_PLACES.forEach((mug, index) => add(mug, MUG_TEXTURES[index]));
  const rims = holes.map(({ x: holeX, y: holeY, texture }, count) => {
    const player = HOLE_TEXTURES.indexOf(texture);
    add({ x: holeX, y: holeY }, texture);
    const rim = holeRimOf(holeX, holeY, player);
    add(rim, `threads-${(count % 3) + 1}`).setOrigin(LOOSE_END_ORIGIN.x, LOOSE_END_ORIGIN.y);
    return { player, rim };
  });
  const ties = [];
  ROOM_SNOW_PLACES.forEach((snow, player) => {
    if (player === leader) {
      add(ROOM_WINNER_PLACE, PLAYER_LOOKS[player].normal);
      return;
    }
    add(snow, PLAYER_LOOKS[player].snow);
    const latest = rims.findLast((hole) => hole.player === player);
    if (latest !== undefined) ties.push({ from: place(latest.rim), body: place(snow) });
  });
  return { room, place, ties };
}

// 画出一个画面的背景，sceneKey 是 'title'、'play'、'pause' 或 'over'。在这个 scene 的其他对象之前调用。
// play 的返回值是每一帧调用的函数，说明见 src/look.js 的 grounds
export function addGround(scene, sceneKey) {
  const wallPieces = look.wallThickness === undefined ? undefined : listWallPieces(look.wallThickness);
  return look.grounds[sceneKey](scene, INK_NUMBERS, wallPieces);
}

// 用 2D canvas 画出一个 texture，draw 收到它的 context
function createCanvasTexture(scene, key, width, height, draw) {
  // look 的 textures 里已经画好的图形保留
  if (scene.textures.exists(key)) return;
  const texture = scene.textures.createCanvas(key, width, height);
  draw(texture.getContext());
  texture.refresh();
}

const colorOf = (role) => look.inks[look.roles[role]];
const FACE_OUTLINE_WIDTH = 3;
const PLANK_MARGIN = 4;

const PUFF_RADIUS = 5;
const PUFF_SPACING = 11;
// 脸的两边留给蒸汽的宽度
const PUFF_MARGIN = 14;

// 一个圆的脸，两边各有 puffCount 团蒸汽。skin 是脸的颜色；白色的脸由 setTint 上色，眼睛、嘴与轮廓留着 faceInk 的颜色
function createFaceTexture(scene, key, radius, skin, puffCount = 0) {
  const margin = puffCount === 0 ? 0 : PUFF_MARGIN;
  const middle = radius + FACE_OUTLINE_WIDTH + margin;
  createCanvasTexture(scene, key, middle * 2, middle * 2, (context) => {
    const fillDisc = (color, x, y, discRadius) => {
      context.fillStyle = color;
      context.beginPath();
      context.arc(x, y, discRadius, 0, Math.PI * 2);
      context.fill();
    };
    for (let puff = 0; puff < puffCount; puff += 1) {
      const y = middle + (puff - (puffCount - 1) / 2) * PUFF_SPACING;
      for (const side of [-1, 1]) {
        const x = middle + side * (middle - PUFF_RADIUS - 2);
        fillDisc(colorOf('faceInk'), x, y, PUFF_RADIUS + 2);
        fillDisc(colorOf('chip'), x, y, PUFF_RADIUS);
      }
    }
    fillDisc(colorOf('faceInk'), middle, middle, radius + FACE_OUTLINE_WIDTH);
    fillDisc(skin, middle, middle, radius);
    for (const side of [-1, 1]) fillDisc(colorOf('faceInk'), middle + side * radius * 0.4, middle - radius * 0.1, radius * 0.14);
    context.fillRect(middle - radius * 0.3, middle + radius * 0.42, radius * 0.6, 2.5);
  });
}

function createPlayerTextures(scene) {
  const { width, height } = PERSON_FIGURE;
  PLAYER_LOOKS.forEach((textureKeys, index) => {
    for (const state of PLAYER_STATES) {
      createCanvasTexture(scene, textureKeys[state], width, height, (context) => look.players[index][state](context, look.inks));
    }
    for (const [pose, source] of Object.entries(POSE_SOURCES)) {
      createCanvasTexture(scene, textureKeys[pose], width, height, (context) => look.players[index][source](context, look.inks));
    }
    const { calm, warm, red, redder, cold } = FACE_TEXTURES[index];
    const radius = FACE_RADII[index];
    createFaceTexture(scene, calm, radius, '#ffffff');
    createFaceTexture(scene, warm, radius, colorOf('face'));
    createFaceTexture(scene, red, radius, colorOf('faceHot'));
    redder.forEach((key, step) => createFaceTexture(scene, key, radius, colorOf('faceHot'), step + 1));
    createFaceTexture(scene, cold, radius, colorOf('chip'));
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

// 说明一次按下为什么没有结果的标记，以及场地上的小图形。每一项的形状都很简单，尺寸就是它在画面上占据的大小
function createSignTextures(scene, graphics) {
  const generate = (key, width, height, draw) => {
    // look 的 textures 里已经画好的图形保留
    if (scene.textures.exists(key)) return;
    draw();
    graphics.generateTexture(key, width, height);
    graphics.clear();
  };
  // 先画一层向外扩大的描边，再画图形自己。draw 收到颜色与向外扩大的宽度
  const drawOutlined = (color, draw) => {
    draw(PALETTE.edge, EDGE_WIDTH);
    draw(color, 0);
  };

  // 合上的圆环，从上面开始，按顺时针方向
  RING_CLOSE_TEXTURES.forEach((key, step) =>
    generate(key, 96, 96, () =>
      drawOutlined(PALETTE.control, (color, growth) => {
        const from = -Math.PI / 2;
        graphics.lineStyle(5 + growth * 2, color).beginPath().arc(48, 48, 41, from, from + ((step + 1) * Math.PI) / 2).strokePath();
      }),
    ),
  );
  // 围住蓄力更久的那张脸
  generate('ring', 108, 108, () => {
    graphics.lineStyle(14, INK_NUMBERS[look.texts.gain.ink]).strokeCircle(54, 54, 46);
    graphics.lineStyle(7, PALETTE.faceHot).strokeCircle(54, 54, 46);
  });
  // 两份蓄力一样长
  generate('star', 90, 90, () => {
    const drawStar = (color, outer, inner) => {
      const corners = Array.from({ length: 16 }, (unused, corner) => {
        const angle = (corner * Math.PI) / 8;
        const distance = corner % 2 === 0 ? outer : inner;
        return { x: 45 + Math.cos(angle) * distance, y: 45 + Math.sin(angle) * distance };
      });
      graphics.fillStyle(color).fillPoints(corners, true);
    };
    drawStar(PALETTE.edge, 45, 26);
    drawStar(PALETTE.fire, 37, 20);
  });
  const generateCloud = (key, width, height, radius) =>
    generate(key, width, height, () =>
      drawOutlined(PALETTE.chip, (color, growth) => {
        graphics.fillStyle(color);
        for (const [x, y, scale] of [[0.3, 0.6, 0.85], [0.7, 0.6, 0.85], [0.5, 0.42, 1]]) graphics.fillCircle(width * x, height * y, radius * scale + growth);
      }),
    );
  // 带烟囱的小房子
  INSIDE_SIGN_TEXTURES.forEach((key) =>
    generate(key, 54, 54, () =>
      drawOutlined(PALETTE.control, (color, growth) => {
        graphics
          .fillStyle(color)
          .fillTriangle(27, 6 - growth, 4 - growth, 28 + growth, 50 + growth, 28 + growth)
          .fillRect(11 - growth, 26, 32 + 2 * growth, 22 + growth)
          .fillRect(35 - growth, 8 - growth, 8 + 2 * growth, 16);
      }),
    ),
  );
  // 杯子，把手朝外
  MUG_TEXTURES.forEach((key, index) =>
    generate(key, 24, 24, () => {
      const [bodyLeft, handleLeft] = index === 0 ? [0, 16] : [6, 0];
      graphics.fillStyle(PALETTE.control).fillRect(bodyLeft, 0, 18, 24).fillRect(handleLeft, 6, 8, 12);
    }),
  );
  generateCloud('puff', 72, 54, 17);
  generateCloud('breath', 48, 36, 11);
  generate('print', 18, 12, () => graphics.fillStyle(PALETTE.chip).fillEllipse(5, 6, 8, 10).fillEllipse(14, 6, 8, 10));

  // 画出来的键：松开的与按下的
  for (const [key, capTop] of [['key-up', 4], ['key-down', 12]]) {
    generate(key, 60, 48, () => {
      graphics.fillStyle(PALETTE.edge).fillRect(0, capTop - 4, 60, 48 - capTop + 4);
      graphics.fillStyle(PALETTE.control).fillRect(4, capTop, 52, 28);
    });
  }
  generate('label', 48, 48, () => graphics.fillStyle(PALETTE.edge).fillRect(0, 0, 48, 48).lineStyle(3, PALETTE.control).strokeRect(5, 5, 38, 38));

  // 火旁边的地毯，每个玩家一块
  for (const [key, stripeWidth] of [['rug-one', 12], ['rug-two', 24]]) {
    generate(key, 276, 126, () => {
      graphics.fillStyle(PALETTE.wall).fillRect(0, 0, 276, 126).fillStyle(PALETTE.floor);
      for (let x = stripeWidth; x < 276; x += stripeWidth * 2) graphics.fillRect(x, 6, stripeWidth, 114);
    });
  }
  // 洞四周松开的线，长度有三种
  [1, 2, 3].forEach((length) =>
    generate(`threads-${length}`, 72, 96, () => {
      graphics.lineStyle(4, PALETTE.wall);
      for (const x of [16, 36, 56]) graphics.lineBetween(x, 4, x + 6, 4 + length * 28);
    }),
  );
}

export function createTextures(scene) {
  for (const [key, { width, height, draw }] of Object.entries(look.textures ?? {})) {
    createCanvasTexture(scene, key, width, height, (context) => draw(context, look.inks));
  }
  createPlayerTextures(scene);
  const graphics = scene.make.graphics({ x: 0, y: 0 }, false);
  createSignTextures(scene, graphics);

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
  // 向左与向右弯的火、最后十秒里高的火，与 fire 是同样的图形
  for (const key of ['fire', 'fire-left', 'fire-right', 'fire-high'].filter((name) => !scene.textures.exists(name))) graphics.generateTexture(key, 68, 80);
  graphics.clear();

  graphics.fillStyle(PALETTE.chip).fillCircle(4, 4, 4);
  graphics.generateTexture('chip', 8, 8);
  graphics.clear();

  // 'shield' 显示在刚刚站起来的玩家四周，这段时间里他不会被撞到
  const shieldCentre = 58;
  graphics.lineStyle(5 + EDGE_WIDTH * 2, PALETTE.edge).strokeCircle(shieldCentre, shieldCentre, 50);
  graphics.lineStyle(5, PALETTE.control).strokeCircle(shieldCentre, shieldCentre, 50);
  for (const key of ['shield', 'shield-turned']) graphics.generateTexture(key, shieldCentre * 2, shieldCentre * 2);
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
