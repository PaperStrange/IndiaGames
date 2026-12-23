import { GAME_LOOK_ID, LOOKS } from './looks/index.js';

// 一个 look 决定游戏的全部颜色、文字的样子、玩家的图形与每个画面的背景。src/art.js 从这里读取它，scene 通过 art.js 使用它。
// 一个 look 是 src/looks/ 里的一个文件，它 export 一个对象：
//
//   id       URL 开关 ?look=<id> 使用的名称，kebab-case
//   inks     { 名称: '#rrggbb' }，这个 look 的全部颜色。其他部分只写颜色的名称
//   roles    { role: ink 的名称 }，ROLES 里的每一项。袜子、推车、栅栏、天空、控件等图形由 art.js 按 role 上色。
//            edge 是袜子、推车与 burst 四周一圈描边的颜色，让它们在明暗不同的背景上都看得出边缘。
//            keyPlate 与 keyInk 是玩家头上的小图画（动作键现在的作用）的底板与笔画。
//            skyDay、skyDusk、skyNight、skyDawn 是画面上方的天空：白天、白天的最后 2 秒、夜晚、夜晚的最后 2 秒
//   texts    { role: { ink, plate, fontStyle, angle } }，TEXT_ROLES 里的每一项。
//            plate 是文字底板的 ink，fontStyle 是 'bold'、'italic' 等，angle 是倾斜的角度，后三项可以省略
//   figure   { width, height, centre: { x, y } }，玩家图形的尺寸，单位是 world 像素。
//            centre 是图形里的一点，规则里玩家的位置就是这一点的位置
//   players  两个玩家，每个是 { day, night }：白天穿着围裙，夜晚戴着面罩，两种样子的轮廓不同。
//            每一项是 (context, inks) => void，在 figure 大小的 canvas 2D context 里画出图形；inks 是上面的 inks
//   grounds  { title, play, pause, over }，每一项是 (scene, inks) => void，在画面的其他对象之前画出背景；
//            这里的 inks 是 { 名称: 0xrrggbb }，Phaser 的对象使用这种写法。
//            play 返回一个函数，一局进行的时候每一帧用这一刻的情况调用它：
//            { players: [{ x, y }], things: [{ x, y }], isDay, secondsLeft, reducedMotion }，
//            things 是每只挂着的袜子与推车的中心。天空、栅栏、三条草地与它们的数字由 art.js 的 addYards 画在这个背景的上面
export const ROLES = [
  'ground', 'edge', 'sock', 'cart', 'fence', 'stripLine', 'keyPlate', 'keyInk', 'spark', 'control', 'flash',
  'skyDay', 'skyDusk', 'skyNight', 'skyDawn',
];

// title 大标题；main 正文；quiet 次要的说明与草地上的 1、2、3；gain 得到的分数、获胜的玩家与可以点按的文字；
// chosen 与 other 是标题画面上的按钮：已经准备好的与还没有的，这两项都要有 plate。音量的那一行也使用 other
export const TEXT_ROLES = ['title', 'main', 'quiet', 'gain', 'chosen', 'other'];

export const PLAYER_STATES = ['day', 'night'];
const GROUND_SCENES = ['title', 'play', 'pause', 'over'];
const PLATED_TEXT_ROLES = ['chosen', 'other'];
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
