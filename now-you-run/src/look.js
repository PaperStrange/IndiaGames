import { GAME_LOOK_ID, LOOKS } from './looks/index.js';

// 一个 look 决定游戏的全部颜色、文字的样子、玩家的图形与每个画面的背景。src/art.js 从这里读取它，scene 通过 art.js 使用它。
// 一个 look 是 src/looks/ 里的一个文件，它 export 一个对象：
//
//   id       URL 开关 ?look=<id> 使用的名称，kebab-case
//   inks     { 名称: '#rrggbb' }，这个 look 的全部颜色。其他部分只写颜色的名称
//   roles    { role: ink 的名称 }，ROLES 里的每一项。cheese、pad、控件等图形由 art.js 按 role 上色。
//            hunt 只用在「追」的意思上：追的玩家身后的星形、能让追赶反过来的 pad 后面的星形、三种动物那一行图里的箭头；
//            playerOne 与 playerTwo 是两个玩家的颜色，cheese 与比分条用它们说明属于谁，图形的黑边与白边也是它们；
//            edge 是 refused 与 burst 四周一圈描边的颜色，让它们在明暗不同的背景上都看得出边缘；
//            pad 是 pad 的底色，padSign 是 pad 的边与上面的动物；cheeseHole 是黑色的 cheese 上的洞
//   texts    { role: { ink, plate, fontStyle, angle } }，TEXT_ROLES 里的每一项。
//            plate 是文字底板的 ink，PLATED_TEXT_ROLES 以外的 role 可以省略它；
//            fontStyle 是 'bold'、'italic' 等，angle 是倾斜的角度，这两项都可以省略
//   figure   { width, height, centre: { x, y } }，玩家图形的尺寸，单位是 world 像素。
//            centre 是动物的中心，规则里玩家的位置就是它
//   players  两个玩家，每个是 { normal, cooling, dash }：平时、pounce 还不能用的时候（名字的时间里与冷却中）、减少动态效果时的 pounce。
//            每一项是 (context, inks, animal) => void，在 figure 大小的 canvas 2D context 里画出这个玩家的 animal，
//            外形来自 src/animals.js；inks 是上面的 inks
//   grounds  { title, play, pause, over }，每一项是 (scene, inks) => void，在画面的其他对象之前画出背景；
//            这里的 inks 是 { 名称: 0xrrggbb }，Phaser 的对象使用这种写法。
//            over 的第四个参数是赢的玩家编号，平局时是 null。
//            play 返回一个函数，一局进行的时候每一帧用这一刻的情况调用它：
//            { players: [{ x, y }], hunter, isDecided, secondsLeft, reducedMotion }，
//            hunter 是正在追的玩家编号，谁也不追谁的时候是 null；isDecided 表示刚刚有人被抓到，两个玩家还在原地静止
export const ROLES = ['ground', 'edge', 'hunt', 'playerOne', 'playerTwo', 'cheeseHole', 'pad', 'padSign', 'spark', 'control'];

// title 大标题；main 正文；quiet 次要的说明；gain 得到的分数、领先的玩家、追的动物上面的字与可以点按的文字；loss 跑的动物上面的字；
// chosen 与 other 是可以选择的按钮：选中的一个与其余的。音量的那一行，以及谁也不追谁的时候动物上面的字也使用 other。
// 后四项都要有 plate：它们从玩家与场地的图形上面经过，按钮与音量的那一行也不属于背景
export const TEXT_ROLES = ['title', 'main', 'quiet', 'gain', 'loss', 'chosen', 'other'];

const PLAYER_STATES = ['normal', 'cooling', 'dash'];
const GROUND_SCENES = ['title', 'play', 'pause', 'over'];
const PLATED_TEXT_ROLES = ['gain', 'loss', 'chosen', 'other'];
const PARTS = ['inks', 'roles', 'texts', 'figure', 'players', 'grounds'];

// look 缺少任何一项，或者用到 inks 里没有的颜色时，在启动的那一刻抛出错误
export function checkLook(look) {
  const stop = (problem) => {
    throw new Error(`look "${look.id}": ${problem}`);
  };
  const checkInk = (name, place) => {
    if (!Object.hasOwn(look.inks, name)) stop(`${place} names the ink "${name}", which is missing in inks`);
  };
  const checkFunction = (value, place) => {
    if (typeof value !== 'function') stop(`${place} is missing`);
  };
  const checkSize = (value, place) => {
    if (!(value > 0)) stop(`${place} is ${value}, expected a number of world px above 0`);
  };

  if (!/^[a-z][a-z0-9]*(-[a-z0-9]+)*$/.test(look.id ?? '')) stop('id is missing or not in kebab-case');
  for (const part of PARTS) if (look[part] === undefined) stop(`${part} is missing`);
  checkSize(look.figure.width, 'figure.width');
  checkSize(look.figure.height, 'figure.height');
  checkSize(look.figure.centre?.x, 'figure.centre.x');
  checkSize(look.figure.centre?.y, 'figure.centre.y');
  for (const [name, color] of Object.entries(look.inks)) {
    if (!/^#[0-9a-f]{6}$/.test(color)) stop(`inks.${name} is "${color}", expected #rrggbb in lower case`);
  }
  for (const role of ROLES) checkInk(look.roles[role], `roles.${role}`);
  for (const role of TEXT_ROLES) {
    const text = look.texts[role];
    if (text === undefined) stop(`texts.${role} is missing`);
    checkInk(text.ink, `texts.${role}.ink`);
    if (text.plate !== undefined || PLATED_TEXT_ROLES.includes(role)) checkInk(text.plate, `texts.${role}.plate`);
  }
  for (const index of [0, 1]) {
    for (const state of PLAYER_STATES) checkFunction(look.players[index]?.[state], `players[${index}].${state}`);
  }
  for (const key of GROUND_SCENES) checkFunction(look.grounds[key], `grounds.${key}`);
  return look;
}

// search 是 URL 的查询部分。?look=<id> 选择一个 look，没有写的时候使用 GAME_LOOK_ID
export function chooseLook(search) {
  const id = new URLSearchParams(search).get('look') ?? GAME_LOOK_ID;
  const look = LOOKS.find((candidate) => candidate.id === id);
  if (look === undefined) throw new Error(`Unknown look "${id}", expected one of ${LOOKS.map((candidate) => candidate.id).join(', ')}`);
  return checkLook(look);
}
