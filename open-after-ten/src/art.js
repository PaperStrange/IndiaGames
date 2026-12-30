import { drawEffectTextures } from './effects-art.js';
import { t } from './i18n.js';
import { chooseLook, nextLook } from './look.js';
import { LOOKS } from './looks/index.js';
import { PARTS, WAYS } from './neighbours.js';
import { actPose, ACTS, bitRects, bitShapesOf, BODY_BLOCK, bodyRects, EDGE_WIDTH, facesIn, habitRects, habitShapesOf, handRects, HANDS, headRects, LIGHTS, MOODS, PEOPLE, peopleIn, personRects, restPose, VIEWS } from './people.js';
import { TUNING } from './tuning.js';

// 画面的全部颜色、文字与图形。颜色、文字的样子、刀的图形与背景来自一个 look（见 src/look.js），其余图形在这里绘制。
// 图形在启动时绘制成 texture，项目里没有图片文件。
// 单元测试在 Node 里 import 这个文件，那里没有 location，使用的是 GAME_LOOK_ID 的 look。
// 玩家在游戏途中换 look（见这个文件的 switchLook），下面的三个表在那时换成新的颜色，所以每次使用的时候从表里读取
let look;

const toNumber = (color) => Number.parseInt(color.slice(1), 16);
// 每种 ink 与 step 的颜色，写成 Phaser 使用的数值 0xrrggbb
const INK_NUMBERS = {};
// 每个 role 的颜色，写法相同
export const PALETTE = {};
// 游戏以外的页面使用的颜色：canvas 四周的底色，与竖着拿设备时的提示文字
export const PAGE_COLORS = {};

function takeLook(taken) {
  look = taken;
  for (const [name, color] of Object.entries({ ...look.inks, ...look.steps })) INK_NUMBERS[name] = toNumber(color);
  for (const [role, ink] of Object.entries(look.roles)) PALETTE[role] = INK_NUMBERS[ink];
  PAGE_COLORS.ground = look.inks[look.roles.ground];
  PAGE_COLORS.words = look.inks[look.texts.gain.ink];
}
takeLook(chooseLook(globalThis.location?.search));

// 此刻的 look 的名称在 locales.js 里的 key
export const lookNameKey = () => look.nameKey;

// ---- 换 look ----

// look 换过之后在 game.events 上发送的事件
export const LOOK_CHANGED_EVENT = 'lookchanged';

// texture 以外的颜色跟着 look 改变：每次换 look 之后执行 paint，直到 object 离开画面
export function followLook(object, paint) {
  const { events } = object.scene.game;
  events.on(LOOK_CHANGED_EVENT, paint);
  object.once('destroy', () => events.off(LOOK_CHANGED_EVENT, paint));
}

// 每个 look 的全部图形在启动时画好。画面上的图形使用不带 look 的名称，例如 'knife'；
// DRAWN_TEXTURES 是 look 的 id → (这个名称 → 画着它的 { source, image, glTexture })，换 look 就是把这三项放进这个名称的 texture
const DRAWN_TEXTURES = new Map();

// 换成 LOOKS 里的下一个 look，游戏的状态不变
export function switchLook(game) {
  takeLook(nextLook(look));
  for (const [key, drawn] of DRAWN_TEXTURES.get(look.id)) Object.assign(game.textures.get(key).source[0], drawn);
  game.events.emit(LOOK_CHANGED_EVENT);
}

// 刀的 texture：能够落下时的样子、卡住与休息时的样子，以及减少动态效果时落下的样子
export const KNIFE_LOOKS = { normal: 'knife', cooling: 'knife-cooling', dash: 'knife-cutting' };

// 文字与触摸目标的尺寸下限，单位是 world 像素。
// 在 844×390 的横屏手机上 canvas 缩放到 0.54 倍：smallestText 显示为 15 CSS 像素，touchTarget 显示为 47 CSS 像素。
export const SIZES = { smallestText: 28, touchTarget: 88 };

const FONT_FAMILY = "system-ui, 'Hiragino Sans', 'Noto Sans JP', 'PingFang SC', 'Noto Sans SC', 'Microsoft YaHei', sans-serif";

// role 是 src/look.js 里 TEXT_ROLES 的一项。上下的 padding 给日文与中文字形留出余量，有底板的文字左右也留出余量
export function addText(scene, x, y, content, size, role = 'main') {
  // look 决定的部分。没有底板的时候 backgroundColor 是空的字符串，它也能去掉前一个 look 的底板
  const lookStyle = () => {
    const { ink, plate, fontStyle = '' } = look.texts[role];
    return { fontStyle, color: look.inks[ink], backgroundColor: plate === undefined ? '' : look.inks[plate] };
  };
  const angle = () => look.texts[role].angle ?? 0;
  const padding = look.texts[role].plate === undefined ? { top: 8, bottom: 8 } : { x: 14, y: 8 };
  const text = scene.add.text(x, y, content, { fontFamily: FONT_FAMILY, fontSize: `${size}px`, padding, ...lookStyle() }).setAngle(angle());
  followLook(text, () => {
    text.setStyle(lookStyle()).setAngle(angle());
    const fitted = text.getData('fitted');
    if (fitted) fitWidth(text, fitted.size, fitted.widestWidth);
  });
  return text;
}

// 让 text 的宽度不超过 widestWidth。size 是最大的字号，文字更宽的时候字号按比例变小。换 look 之后宽度重新计算
export function fitWidth(text, size, widestWidth) {
  text.setData('fitted', { size, widestWidth });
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
  let isBright = true;
  const paint = () => {
    frame.setFillStyle(isBright ? PALETTE.spark : PALETTE.body);
    plate.setFillStyle(INK_NUMBERS[look.texts.other.plate]);
    pointer.setFillStyle(PALETTE.spark);
  };
  followLook(container, paint);
  container.setChosen = (isChosen) => {
    isBright = isChosen;
    paint();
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
// 返回一个函数，用这一刻的情况调用它，情况的形状见 src/look.js 的 grounds。换 look 的时候，新的背景显示最后一次的情况
export function addGround(scene, sceneKey) {
  const create = () => look.grounds[sceneKey](scene, { ...look.inks, ...look.steps });
  let ground = create();
  let shown = null;
  const change = () => {
    ground.layer.destroy();
    ground = create();
    scene.children.sendToBack(ground.layer);
    if (shown !== null) ground.show(shown);
  };
  const { events } = scene.game;
  events.on(LOOK_CHANGED_EVENT, change);
  scene.events.once('shutdown', () => events.off(LOOK_CHANGED_EVENT, change));
  return (state) => {
    shown = state;
    ground.show(state);
  };
}

// ---- 邻居 ----

// 八个人的图形来自 people.js。mood 是 MOODS 的一项，light 是 LIGHTS 的一项：照在身上的光的颜色
export const personTexture = (person, mood = 'waiting', light = 'none') => `person-${person}-${mood}-${light}`;
const armTexture = (light) => `arm-${light}`;
const LIGHT_OF_WAY = { wild: 'coral', sealed: 'mint' };
// 照在身上的光。isDark 时街上没有光
export const personLight = (way, litCount, isDark) => (litCount === 0 || isDark ? 'none' : LIGHT_OF_WAY[way]);

// castShadow 的影子在图形右边最多这么远，人的 texture 总给它留出位置，所以每个 look 的 texture 一样大
const SHADOW_X = 8;
// 包围全部 rects 与影子的矩形。原点与 rects 的相同：座位的 x 与柜台的上边缘
function boxOfRects(rects) {
  const [left, top] = [Math.min(...rects.map(({ x }) => x)), Math.min(...rects.map(({ y }) => y))];
  const right = Math.max(...rects.map(({ x, width }) => x + width)) + SHADOW_X;
  return { left, top, width: right - left, height: Math.max(...rects.map(({ y, height }) => y + height)) - top };
}
// 每个人站着不动的整个样子的 texture，全部 mood 一样大
const PERSON_BOXES = Object.fromEntries(PEOPLE.map((person) => [person, boxOfRects(MOODS.flatMap((mood) => personRects(person, mood)))]));
const NEAR_PEOPLE = peopleIn('near');
// 身体与它右边的影子合在一起，中间在座位左边这么远的地方
const BODY_LEFT_OF_SEAT = 60;
// 让一个图形的 x 是身体的中间、y 是柜台的上边缘的 origin
export const personOrigin = (person) => ({ x: (-PERSON_BOXES[person].left - BODY_LEFT_OF_SEAT) / PERSON_BOXES[person].width, y: 1 });

// 一个人能够各自移动的几块放在同一张 texture 里：far 是 'person-<id>'，near 是 'near-<id>'。每一块的每一种样子是一个 frame，
// 名称是 'body-<light>'、'head-<face>-<light>'、'hand-<pose>-<light>'、'habit-<shape>-<light>' 与 'bit-<shape>-<light>'。
// 一张 sheet 是 { key, width, height, boxes: { body, head, hand, habit, bit }, frames }，frames 的一项是 { name, box, x, y, listRects }：
// box 是这一块相对座位与柜台的位置，(x, y) 是它在 texture 里的位置。frame 之间有空隙，所以缩小的画面里它们互不影响
const SHEET_KEYS = { far: (person) => `person-${person}`, near: (person) => `near-${person}` };
const SHEET_WIDTH = 1600;
const SHEET_GAP = 2;
function layOutSheet(person, view) {
  const hasHabit = view === 'far';
  const kinds = {
    body: [{ name: 'body', listRects: (light) => bodyRects(person, light, view, look.personStyle.rows) }],
    head: facesIn(view).map((face) => ({ name: `head-${face}`, listRects: (light) => headRects(person, face, light, view) })),
    hand: HANDS.map((pose) => ({ name: `hand-${pose}`, listRects: (light) => handRects(person, pose, light) })),
    habit: hasHabit ? habitShapesOf(person).map((shape) => ({ name: `habit-${shape}`, listRects: (light) => habitRects(person, shape, light) })) : [],
    bit: hasHabit ? bitShapesOf(person).map((shape) => ({ name: `bit-${shape}`, listRects: (light) => bitRects(person, shape, light) })) : [],
  };
  const boxes = {};
  const frames = [];
  let [x, y, rowHeight] = [0, 0, 0];
  for (const [kind, pieces] of Object.entries(kinds).filter(([, { length }]) => length > 0)) {
    const box = boxOfRects(pieces.flatMap(({ listRects }) => listRects('none')));
    boxes[kind] = box;
    for (const { name, listRects } of pieces) {
      for (const light of LIGHTS) {
        if (x + box.width > SHEET_WIDTH) [x, y, rowHeight] = [0, y + rowHeight + SHEET_GAP, 0];
        frames.push({ name: `${name}-${light}`, box, x, y, listRects: () => listRects(light) });
        x += box.width + SHEET_GAP;
        rowHeight = Math.max(rowHeight, box.height);
      }
    }
  }
  return { key: SHEET_KEYS[view](person), width: SHEET_WIDTH, height: y + rowHeight, boxes, frames };
}

export const partTexture = (part, way, litCount) => `part-${part}-${way}-${litCount}`;
const alarmTexture = (part) => `alarm-${part}`;
export const wantTexture = (way) => `want-${way}`;
export const fruitTexture = (way) => `fruit-${way}`;

// 手臂连着身体与机器部分，离机器部分越近的一段越亮。每一段是 [左边缘, step]，step 是第几级光
const ARM = { x: 10, width: 150, height: 24, segments: [[0, 1], [72, 2], [96, 3]] };
const ARM_SIZE = { width: ARM.width + 2 * EDGE_WIDTH, height: ARM.height + EDGE_WIDTH };
const LIGHT_NAMES = { coral: 'personCoral', mint: 'personMint' };

// 在 context 里画出 rects，(x, y) 是座位的 x 与柜台的上边缘的位置
function paintRects(context, rects, x, y) {
  const colors = { ...look.inks, ...look.steps };
  for (const rect of rects) {
    context.fillStyle = colors[rect.ink];
    context.fillRect(x + rect.x, y + rect.y, rect.width, rect.height);
  }
}

function paintTexture(scene, key, { width, height }, paint) {
  const texture = scene.textures.createCanvas(key, width, height);
  paint(texture.getContext());
  texture.refresh();
  return texture;
}

// 每个人的几块，与静止的整个样子。整个样子属于告别的人，与 look 的检查
const SHEETS = { far: {}, near: {} };
function createPersonTextures(scene, graphics) {
  for (const [view, people] of Object.entries({ far: PEOPLE, near: NEAR_PEOPLE })) {
    for (const person of people) {
      const sheet = (SHEETS[view][person] ??= layOutSheet(person, view));
      const texture = paintTexture(scene, sheet.key, sheet, (context) => {
        for (const { box, x, y, listRects } of sheet.frames) paintRects(context, listRects(), x - box.left, y - box.top);
      });
      for (const { name, box, x, y } of sheet.frames) texture.add(name, 0, x, y, box.width, box.height);
      const box = view === 'far' ? PERSON_BOXES[person] : boxOfRects(personRects(person, 'waiting', 'none', view));
      for (const mood of VIEWS[view].moods) {
        for (const light of LIGHTS) paintTexture(scene, `${sheet.key}-${mood}-${light}`, box, (context) => paintRects(context, personRects(person, mood, light, view), -box.left, -box.top));
      }
    }
  }
  for (const light of LIGHTS) {
    graphics.fillStyle(PALETTE.edge).fillRect(0, 0, ARM_SIZE.width, ARM_SIZE.height);
    for (const [left, step] of ARM.segments) {
      const color = light === 'none' ? PALETTE.body : INK_NUMBERS[`${LIGHT_NAMES[light]}${step}`];
      graphics.fillStyle(color).fillRect(EDGE_WIDTH + left, EDGE_WIDTH, ARM.width - left, ARM.height);
    }
    graphics.generateTexture(armTexture(light), ARM_SIZE.width, ARM_SIZE.height);
    graphics.clear();
  }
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

// 一个站在柜台后面的邻居，座位在 x，柜台的上边缘在 y 下面 COUNTER_BELOW 像素：身体在左边，他的机器部分放在柜台上，一只手臂连着两者。
// 身体、头与放在柜台上的手各是一个 image。机器部分的光照在他们与手臂上。返回的 container 的 data 里有 person 与 part。
// setLight(light) 换成此刻的光，light 是 { way, litCount, mood, isBlinking }：way 是 null 时光是 sealed 的颜色；
// mood 是 'worried' 时机器部分的四周有一圈亮边；isBlinking 是闪烁里变暗的半拍，那时亮边不显示。
// setDark(isDark) 让身体与手臂上的光熄灭，再回来，机器部分的方块不变。
// setNear(isNear) 让身体换成靠近的样子，再换回来，返回此刻看得见的靠近的头，没有时是 null。只有故事里的人能靠近。
// setRest({ seconds, gaze, isStill }) 是等着的人这一刻的样子，每一帧调用一次，参数的说明在 people.js 的 restPose；没有调用过的时候他静止。
// setAct(name, share) 让他做一个动作，name 是 people.js 的 ACTS 的一项或者 'none'，share 是已经过去的部分，从 0 到 1；动作进行的时候呼吸停下。
// setSunk(pixels) 让他沉到柜台后面，柜台的上边缘下面什么也不画。动作是 'lost' 的时候机器部分留在柜台上，scene 自己移动它
const PART_X = 92;
const PART_Y = 10;
const COUNTER_BELOW = 80;
export function addNeighbourFigure(scene, x, y, { person, part }) {
  const arm = scene.add.image(ARM.x, COUNTER_BELOW, armTexture('none')).setOrigin(0.5, 1);
  const alarm = scene.add.image(PART_X, PART_Y - PART_SIZE.height / 2 - ALARM_MARGIN, alarmTexture(part)).setOrigin(0.5, 0).setVisible(false);
  const image = scene.add.image(PART_X, PART_Y, partTexture(part, 'sealed', TUNING.light.blocks));
  const [body, head, hand] = ['body-none', 'head-down-none', 'hand-rest-none'].map((frame) => scene.add.image(0, 0, SHEET_KEYS.far(person), frame).setOrigin(0));
  // 习惯的一块总看得见，bit 只短暂出现，见 people.js 的 HABITS
  const [habit, bit] = [0, 1].map(() => scene.add.image(0, 0, SHEET_KEYS.far(person), `habit-${habitShapesOf(person)[0]}-none`).setOrigin(0).setVisible(false));
  // 手在头的后面，只有挡光的时候移到前面
  const figure = scene.add.container(x, y, [arm, alarm, body, hand, head, habit, bit, image]).setData({ person, part: image });
  let isHandInFront = false;
  let isNearby = false;
  let current = { way: null, litCount: TUNING.light.blocks, mood: 'waiting', isBlinking: false };
  let isInDark = false;
  let rest = { seconds: 0, gaze: 'down', isStill: true };
  let act = { name: 'none', share: 0 };
  let sunk = 0;

  // 一块 piece 的一种样子，离静止的位置 (shiftX, shiftY)。柜台的上边缘下面的部分不画
  const place = (piece, { key, boxes }, kind, frame, shiftX, shiftY) => {
    const { left, top, width, height } = boxes[kind];
    if (piece.texture.key !== key || piece.frame.name !== frame) piece.setTexture(key, frame);
    const topNow = top + shiftY + sunk;
    piece.setPosition(left + shiftX, COUNTER_BELOW + topNow).setVisible(topNow < 0).setCrop(0, 0, width, Math.min(height, -topNow));
  };
  const showPerson = (light) => {
    const view = isNearby ? 'near' : 'far';
    const still = restPose(person, { ...rest, isStill: rest.isStill || act.name !== 'none' }, current.mood, current.litCount);
    const pose = act.name === 'none' ? still : actPose(person, act.name, act.share, still, view);
    const sheet = SHEETS[view][person];
    place(body, sheet, 'body', `body-${light}`, 0, pose.bodyY);
    place(head, sheet, 'head', `head-${pose.face}-${light}`, pose.headX, pose.headY);
    place(hand, sheet, 'hand', `hand-${pose.hand}-${light}`, pose.handX, pose.handY);
    for (const [kind, piece] of [['habit', habit], ['bit', bit]]) {
      const now = isNearby ? null : pose[kind];
      if (now === null) piece.setVisible(false);
      else place(piece, sheet, kind, `${kind}-${now.shape}-${light}`, now.x, now.y);
    }
    if ((act.name === 'squint') !== isHandInFront) {
      isHandInFront = !isHandInFront;
      figure[isHandInFront ? 'moveAbove' : 'moveBelow'](hand, head);
    }
  };
  const show = () => {
    const { litCount, mood, isBlinking } = current;
    const way = current.way ?? 'sealed';
    const light = personLight(way, litCount, isInDark);
    image.setTexture(partTexture(part, way, litCount)).setAlpha(isBlinking ? 0.45 : 1);
    // 光熄灭的人的机器部分倒向一边，亮边不跟着它，所以那时没有亮边
    alarm.setVisible(mood === 'worried' && !isBlinking && act.name !== 'lost');
    arm.setTexture(armTexture(light));
    showPerson(light);
    return figure;
  };
  figure.setRest = (now) => {
    rest = now;
    return show();
  };
  figure.setAct = (name, share = 0) => {
    if (name !== 'none' && !(name in ACTS)) throw new Error(`unknown act "${name}"`);
    act = { name, share };
    return show();
  };
  // object 降低 sunk 像素，top 是它静止的时候的上边缘，离柜台的上边缘多少像素
  const sink = (object, homeY, top) => {
    object.setY(homeY + sunk);
    if (sunk === 0) object.setCrop();
    else object.setCrop(0, 0, object.width, Math.min(object.height, Math.max(0, -top - sunk)));
  };
  figure.setSunk = (pixels) => {
    sunk = pixels;
    sink(arm, COUNTER_BELOW, -ARM_SIZE.height);
    const want = figure.getData('want');
    if (want !== undefined) {
      if (want.getData('homeY') === undefined) want.setData('homeY', want.y);
      sink(want, want.getData('homeY'), want.getData('homeY') - want.height / 2 - COUNTER_BELOW);
    }
    if (act.name !== 'lost') {
      sink(image, PART_Y, PART_Y - PART_SIZE.height / 2 - COUNTER_BELOW);
      const alarmTop = PART_Y - PART_SIZE.height / 2 - ALARM_MARGIN;
      sink(alarm, alarmTop, alarmTop - COUNTER_BELOW);
    }
    return show();
  };
  figure.setLight = (light) => {
    current = { isBlinking: false, ...light };
    return show();
  };
  figure.setDark = (isDark) => {
    isInDark = isDark;
    return show();
  };
  figure.setNear = (isNear) => {
    if (isNear !== isNearby && NEAR_PEOPLE.includes(person)) {
      isNearby = isNear;
      show();
    }
    return isNearby ? head : null;
  };
  return show();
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
export const FRUIT_SIZE = { width: 224, height: 128 };
// 画在 texture 中间的果子自己的尺寸：wild 是一个椭圆，sealed 是一个长方形
const FRUIT_BODIES = { wild: { width: 176, height: 96 }, sealed: { width: 224, height: 104 } };
// 果子的最外面是 navy 的描边，然后是一圈最亮的皮，从 flesh 开始是更深的果肉，cream 的光在果肉上看得清
const FRUIT_INSETS = { rim: 3, flesh: 12 };

// 果子在离中心 offset 像素的位置上的高度，果子的外面是 0
export function fruitHeightAt(way, offset) {
  const { width, height } = FRUIT_BODIES[way];
  const share = Math.abs(offset) / (width / 2);
  if (share >= 1) return 0;
  return way === 'wild' ? height * Math.sqrt(1 - share * share) : height;
}

// 圆形的果子，上面有一片叶子，果肉分两级变深，中间是果心，四周有十颗籽
function drawWildFruit(graphics) {
  const [centreX, centreY] = [FRUIT_SIZE.width / 2, FRUIT_SIZE.height / 2];
  const { width, height } = FRUIT_BODIES.wild;
  const seedCount = 10;
  graphics.fillStyle(PALETTE.edge).fillPoints(leafPoints(centreX + 14, centreY - height / 2 + 10, 40), true);
  graphics.fillStyle(PALETTE.wild).fillPoints(leafPoints(centreX + 20, centreY - height / 2 + 6, 28), true);
  graphics.fillStyle(PALETTE.edge).fillEllipse(centreX, centreY, width, height);
  const { rim, flesh } = FRUIT_INSETS;
  graphics.fillStyle(PALETTE.wild).fillEllipse(centreX, centreY, width - 2 * rim, height - 2 * rim);
  graphics.fillStyle(INK_NUMBERS.wildFlesh1).fillEllipse(centreX, centreY, width - 2 * flesh, height - 2 * flesh);
  graphics.fillStyle(INK_NUMBERS.wildFlesh2).fillEllipse(centreX, centreY, 92, 42);
  graphics.fillStyle(PALETTE.edge).fillEllipse(centreX, centreY, 24, 12);
  for (let seed = 0; seed < seedCount; seed += 1) {
    const angle = ((seed + 0.5) / seedCount) * Math.PI * 2;
    graphics.fillEllipse(centreX + Math.cos(angle) * 60, centreY + Math.sin(angle) * 28, 7, 6);
  }
}

// 长方形的果子，中间贴着一张写着两行字的标签
function drawSealedFruit(graphics) {
  const { width, height } = FRUIT_BODIES.sealed;
  const top = (FRUIT_SIZE.height - height) / 2;
  const fillInset = (color, inset, radius) => graphics.fillStyle(color).fillRoundedRect(inset, top + inset, width - 2 * inset, height - 2 * inset, radius);
  fillInset(PALETTE.edge, 0, 14);
  fillInset(PALETTE.sealed, FRUIT_INSETS.rim, 11);
  fillInset(INK_NUMBERS.quietMint, FRUIT_INSETS.flesh, 4);
  graphics.fillStyle(PALETTE.edge).fillRect(66, top + 30, 92, 44);
  graphics.fillStyle(INK_NUMBERS.quietMint).fillRect(78, top + 41, 68, 7).fillRect(78, top + 56, 44, 7);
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
// 光柱照在柜台上的一段，上边缘是柜台的上边缘。墙上的一段由 look 画在人的后面
const BEAM = { width: 240, height: 148, halfTopWidth: 82 };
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
  graphics.lineStyle(3, PALETTE.meter).strokeCircle(24, 23, 14).lineBetween(24, 23, 31, 14);
  graphics.fillStyle(PALETTE.meter).fillCircle(24, 23, 3).fillRect(12, 45, 24, 5);
  graphics.generateTexture('meter', 48, 58);
  graphics.clear();

  // 电表旁边的点数的是卖出的 wild，所以亮了的点用 wild 的颜色，是一个填满的圆；没有亮的是一个小圆环
  graphics.lineStyle(3, PALETTE.meter).strokeCircle(12, 12, 6);
  graphics.generateTexture('dot', 24, 24);
  graphics.clear();
  graphics.fillStyle(PALETTE.wild).fillCircle(12, 12, 11);
  graphics.generateTexture('dot-lit', 24, 24);
  graphics.clear();

  // 探照灯在街上找的时候是一个光圈，扫过柜台的时候是一条从上面照下来的光柱，越往下越宽
  graphics.lineStyle(12, PALETTE.edge).strokeEllipse(SPOT.width / 2, SPOT.height / 2, SPOT.width - 14, SPOT.height - 14);
  graphics.lineStyle(6, PALETTE.spark).strokeEllipse(SPOT.width / 2, SPOT.height / 2, SPOT.width - 14, SPOT.height - 14);
  graphics.generateTexture('spot', SPOT.width, SPOT.height);
  graphics.clear();
  graphics.fillStyle(PALETTE.spark);
  for (let y = 0; y < BEAM.height; y += BODY_BLOCK) {
    const share = (y + BODY_BLOCK / 2) / BEAM.height;
    const half = Math.round((BEAM.halfTopWidth + (BEAM.width / 2 - BEAM.halfTopWidth) * share) / BODY_BLOCK) * BODY_BLOCK;
    graphics.fillRect(BEAM.width / 2 - half, y, 2 * half, Math.min(BODY_BLOCK, BEAM.height - y));
  }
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

  // Osric 的铃：横梁与两根柱子站在屋顶上，铃挂在中间，只有铃舌是亮的
  graphics.fillStyle(PALETTE.body).fillRect(0, 0, 56, 6).fillRect(0, 6, 5, 54).fillRect(51, 6, 5, 54).fillRect(26, 6, 4, 6);
  graphics.fillCircle(28, 24, 13).fillRect(15, 24, 26, 14).fillRect(11, 38, 34, 6);
  graphics.fillStyle(PALETTE.spark).fillCircle(28, 48, 5);
  graphics.generateTexture('warning-bell', 56, 60);
  graphics.clear();

  // Osric 的摊子：一块下边缘有缺口的顶棚，两根柱子站在屋顶上，台面上两件 wild
  graphics.fillStyle(PALETTE.body).fillRect(0, 2, 56, 12).fillRect(0, 14, 12, 6).fillRect(22, 14, 12, 6).fillRect(44, 14, 12, 6);
  graphics.fillRect(4, 20, 5, 40).fillRect(47, 20, 5, 40).fillRect(0, 44, 56, 7);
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

// 人、机器部分与果子的影子：图形的后面是它自己的外形，向右移动 distance 像素，颜色是 role edge。texture 的边缘以外的影子会被切掉
const SHADOWED_TEXTURES = /^(person|near|arm|part|fruit)-/;
function castShadow(texture, distance) {
  const { canvas, width, height } = texture;
  const outline = document.createElement('canvas');
  Object.assign(outline, { width, height });
  const context = outline.getContext('2d');
  context.drawImage(canvas, 0, 0);
  context.globalCompositeOperation = 'source-in';
  context.fillStyle = look.inks.navy;
  context.fillRect(0, 0, width, height);
  const drawing = texture.getContext();
  drawing.globalCompositeOperation = 'destination-over';
  drawing.drawImage(outline, distance, 0);
  drawing.globalCompositeOperation = 'source-over';
  texture.refresh();
}

// 每个 look 画一遍。最后画此刻的 look，它的 texture 保留不带 look 的名称，其余的改名为 '<look 的 id>/<名称>'
export function createTextures(scene) {
  const { textures } = scene;
  const usedLook = look;
  const sizes = new Map();
  for (const drawnLook of [...LOOKS.filter((other) => other !== usedLook), usedLook]) {
    const keysBefore = new Set(textures.getTextureKeys());
    takeLook(drawnLook);
    drawTextures(scene);
    const drawn = new Map();
    for (const key of textures.getTextureKeys().filter((name) => !keysBefore.has(name))) {
      if (look.personStyle.shadow > 0 && SHADOWED_TEXTURES.test(key)) castShadow(textures.get(key), look.personStyle.shadow);
      const { source, image, glTexture, width, height } = textures.get(key).source[0];
      const size = `${width} x ${height}`;
      if ((sizes.get(key) ?? size) !== size) throw new Error(`look "${look.id}": the texture "${key}" is ${size}, expected ${sizes.get(key)} as in the other looks`);
      sizes.set(key, size);
      drawn.set(key, { source, image, glTexture });
      if (drawnLook !== usedLook) textures.renameTexture(key, `${look.id}/${key}`);
    }
    DRAWN_TEXTURES.set(look.id, drawn);
  }
}

function drawTextures(scene) {
  createKnifeTextures(scene);
  const graphics = scene.make.graphics({ x: 0, y: 0 }, false);
  createPersonTextures(scene, graphics);
  createPartTextures(graphics);
  createWantTextures(graphics);
  createFruitTextures(graphics);
  createShopTextures(graphics);
  drawEffectTextures(graphics, PALETTE);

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
