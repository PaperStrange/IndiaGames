import { GAME_LOOK_ID, LOOKS } from './looks/index.js';

// 一个 look 决定游戏的全部颜色、文字的样子、玩家的图形与每个画面的背景。src/art.js 从这里读取它，scene 通过 art.js 使用它。
// 一个 look 是 src/looks/ 里的一个文件，它 export 一个对象：
//
//   id       URL 开关 ?look=<id> 使用的名称，kebab-case
//   inks     { 名称: '#rrggbb' }，这个 look 的全部颜色。其他部分只写颜色的名称
//   roles    { role: ink 的名称 }，ROLES 里的每一项。草坪上的标记、控件等图形由 art.js 按 role 上色。
//            hole 是洞里面的颜色，也是标记与园丁四周一圈描边的颜色；figure 是园丁与标记的浅色，在草坪上与洞里都看得清。
//            playerOne 与 playerTwo 是两个玩家明亮的颜色，用于帽子、洞四周的线与洞里长出来的草；
//            lawnOne 与 lawnTwo 是他们的草坪，bladeOne 与 bladeTwo 是草坪上的草。
//            spark 是粒子，control 是右上角的控件，这两项画在 ground 上与草坪上
//   texts    { role: { ink, plate, fontStyle, angle } }，TEXT_ROLES 里的每一项。
//            plate 是文字底板的 ink，PLATED_TEXT_ROLES 以外的 role 可以省略它；
//            fontStyle 是 'bold'、'italic' 等，angle 是倾斜的角度，这两项都可以省略
//   figure   { width, height, centre: { x, y } }，玩家图形的尺寸，单位是 world 像素。
//            centre 是园丁的位置在图形里的点
//   players  两个玩家，每个是 { normal, cooling, acting, tumbling }：平时、动作键还不能用的时候、撕洞的那一刻、被扔出去之后摔倒的时候。
//            每一项是 (context, inks) => void，在 figure 大小的 canvas 2D context 里画出图形；inks 是上面的 inks
//   drawCell (context, inks, kind) => void，画出草坪的一个格子，左上角在 (0, 0)，kind 的说明见 src/looks/lawn-cells.js
//   grounds  { title, play, pause, over }，每一项是 (scene, inks) => void，在画面的其他对象之前画出背景；
//            这里的 inks 是 { 名称: 0xrrggbb }，Phaser 的对象使用这种写法。
//            play 返回一个函数，一局进行的时候每一帧用这一刻的情况调用它：
//            { secondsLeft, reducedMotion }
export const ROLES = ['ground', 'figure', 'playerOne', 'playerTwo', 'lawnOne', 'lawnTwo', 'bladeOne', 'bladeTwo', 'hole', 'spark', 'control'];

// title 大标题；main 正文；quiet 次要的说明；gain 得到的格子、领先的玩家与可以点按的文字；loss 被扔出去的玩家头上的字；
// chosen 与 other 是可以选择的按钮：选中的一个与其余的。每个玩家的草坪的比例也使用这两项，领先的玩家是 chosen；音量的那一行使用 other。
// 后四项都要有 plate：草坪上的字从两种颜色与洞的上面经过，按钮与音量的那一行也不属于背景
export const TEXT_ROLES = ['title', 'main', 'quiet', 'gain', 'loss', 'chosen', 'other'];

const PLAYER_STATES = ['normal', 'cooling', 'acting', 'tumbling'];
const GROUND_SCENES = ['title', 'play', 'pause', 'over'];
const PLATED_TEXT_ROLES = ['gain', 'loss', 'chosen', 'other'];
const PARTS = ['inks', 'roles', 'texts', 'figure', 'players', 'drawCell', 'grounds'];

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
  checkFunction(look.drawCell, 'drawCell');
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
