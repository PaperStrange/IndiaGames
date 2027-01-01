import { GAME_LOOK_ID, LOOKS } from './looks/index.js';

// 一个 look 决定游戏的全部颜色、文字的样子与每个画面的背景。src/art.js 从这里读取它，scene 通过 art.js 使用它。
// 一个 look 是 src/looks/ 里的一个文件，它 export 一个对象：
//
//   id       URL 开关 ?look=<id> 使用的名称，kebab-case
//   inks     { 名称: '#rrggbb' }，这个 look 的全部颜色。其他部分只写颜色的名称
//   roles    { role: ink 的名称 }，ROLES 里的每一项。edge 是 refused 与 burst 四周一圈描边的颜色
//   texts    { role: { ink, plate, shadow, fontStyle, angle } }，TEXT_ROLES 里的每一项。
//            plate 是文字底板的 ink，PLATED_TEXT_ROLES 以外的 role 可以省略它；shadow 是右下方的影子的 ink；
//            fontStyle 是 'bold'、'italic' 等，angle 是倾斜的角度，这三项都可以省略
//   figures  FIGURE_PARTS 里每个图形的颜色，外形来自 src/figures.js
//   grounds  { title, play, pause, over }，每一项是 (scene, inks) => void，在画面的其他对象之前画出背景；
//            这里的 inks 是 { 名称: 0xrrggbb }，Phaser 的对象使用这种写法。
//            play 返回一个函数，一局进行的时候每一帧用这一刻的情况调用它：{ brokenShare }，
//            brokenShare 是碎掉的份额，到 1 的时候猫赢
export const ROLES = ['ground', 'edge', 'spark', 'control'];

// name 标题画面上游戏的名称；label 标题画面上的说明；title 大标题；main 正文；quiet 次要的说明；gain 猫的字与胜负；loss 管家的字；
// chosen 与 other 是可以选择的按钮与键帽：选中的一个与其余的。音量的那一行也使用 other。
// 后四项都要有 plate：它们从场地的图形上面经过
export const TEXT_ROLES = ['name', 'label', 'title', 'main', 'quiet', 'gain', 'loss', 'chosen', 'other'];

const FIGURE_PARTS = {
  // mark 是嘴、胡须与脚趾，ear 是耳朵里面。两项都比 eye 暗，眼睛因此是脸上最亮的
  cat: ['body', 'outline', 'eye', 'mark', 'ear'],
  butler: ['coat', 'outline', 'skin', 'accent', 'tray', 'hair'],
  shelf: ['board', 'edge'],
  cushion: ['fill', 'outline', 'decor'],
};
const FIGURE_STATES = {
  china: { states: ['steady', 'loose', 'shards'], parts: ['fill', 'outline', 'decor'] },
  marks: { states: ['whole', 'broken'], parts: ['fill', 'outline'] },
};
const GROUND_SCENES = ['title', 'play', 'pause', 'over'];
const PLATED_TEXT_ROLES = ['gain', 'loss', 'chosen', 'other'];
const PARTS = ['inks', 'roles', 'texts', 'figures', 'grounds'];

// look 缺少任何一项，或者用到 inks 里没有的颜色时，在启动的那一刻抛出错误
export function checkLook(look) {
  const stop = (problem) => {
    throw new Error(`look "${look.id}": ${problem}`);
  };
  const checkInk = (name, place) => {
    if (!Object.hasOwn(look.inks, name)) stop(`${place} names the ink "${name}", which is missing in inks`);
  };
  if (!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(look.id ?? '')) stop('id is missing or not in kebab-case');
  for (const part of PARTS) if (look[part] === undefined) stop(`${part} is missing`);
  for (const [name, color] of Object.entries(look.inks)) {
    if (!/^#[0-9a-f]{6}$/.test(color)) stop(`inks.${name} is "${color}", expected #rrggbb in lower case`);
  }
  for (const role of ROLES) checkInk(look.roles[role], `roles.${role}`);
  for (const role of TEXT_ROLES) {
    const text = look.texts[role];
    if (text === undefined) stop(`texts.${role} is missing`);
    checkInk(text.ink, `texts.${role}.ink`);
    if (text.plate !== undefined || PLATED_TEXT_ROLES.includes(role)) checkInk(text.plate, `texts.${role}.plate`);
    if (text.shadow !== undefined) checkInk(text.shadow, `texts.${role}.shadow`);
  }
  for (const [figure, parts] of Object.entries(FIGURE_PARTS)) {
    for (const part of parts) checkInk(look.figures[figure]?.[part], `figures.${figure}.${part}`);
  }
  for (const [figure, { states, parts }] of Object.entries(FIGURE_STATES)) {
    for (const state of states) for (const part of parts) checkInk(look.figures[figure]?.[state]?.[part], `figures.${figure}.${state}.${part}`);
  }
  for (const key of GROUND_SCENES) if (typeof look.grounds[key] !== 'function') stop(`grounds.${key} is missing`);
  return look;
}

// search 是 URL 的查询部分。?look=<id> 选择一个 look，没有写的时候使用 GAME_LOOK_ID
export function chooseLook(search) {
  const id = new URLSearchParams(search).get('look') ?? GAME_LOOK_ID;
  const look = LOOKS.find((candidate) => candidate.id === id);
  if (look === undefined) throw new Error(`Unknown look "${id}", expected one of ${LOOKS.map((candidate) => candidate.id).join(', ')}`);
  return checkLook(look);
}
