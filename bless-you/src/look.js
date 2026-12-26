import { GAME_LOOK_ID, LOOKS } from './looks/index.js';

// 一个 look 决定游戏的全部颜色、文字的样子、玩家的图形与每个画面的背景。src/art.js 从这里读取它，scene 通过 art.js 使用它。
// 一个 look 是 src/looks/ 里的一个文件，它 export 一个对象：
//
//   id       URL 开关 ?look=<id> 使用的名称，kebab-case
//   inks     { 名称: '#rrggbb' }，这个 look 的全部颜色。其他部分只写颜色的名称
//   roles    { role: ink 的名称 }，ROLES 里的每一项。身体、头、germ、喷嚏的云、控件等图形由 art.js 按 role 上色。
//            face 是平时的脸，purple 是吸满气的脸，两者之间的颜色由 art.js 混合；face 与 purple 的明暗要不同。
//            line 是脸上的线条、身体与 germ 的描边。edge 是 refused 与 burst 四周一圈描边的颜色
//   texts    { role: { ink, plate, fontStyle, angle } }，TEXT_ROLES 里的每一项。
//            plate 是文字底板的 ink，PLATED_TEXT_ROLES 以外的 role 可以省略它；
//            fontStyle 是 'bold'、'italic' 等，angle 是倾斜的角度，这两项都可以省略
//   figure   { width, height, centre: { x, y } }，帽子的尺寸，单位是 world 像素。
//            centre 是帽子戴在头顶的那一点。HUD 与结算画面上的玩家标记也是这顶帽子
//   players  两个玩家的帽子，每个是 { normal, cooling, full }：平时、动作键还不能用的时候（一局刚刚开始时与打过喷嚏之后）、吸满气的时候。
//            玩家 1 的名字是 Red，帽子是红色；玩家 2 的名字是 Yellow，帽子是黄色。两顶帽子的外形也不同，识别玩家不依赖颜色。
//            每一项是 (context, inks) => void，在 figure 大小的 canvas 2D context 里画出图形；inks 是上面的 inks
//   grounds  { title, play, pause, over }，每一项是 (scene, inks) => void，在画面的其他对象之前画出背景；
//            这里的 inks 是 { 名称: 0xrrggbb }，Phaser 的对象使用这种写法。
//            play 返回一个函数，一局进行的时候每一帧用这一刻的情况调用它：
//            { players: [{ x, y, isIn }], things: [{ x, y }], secondsLeft, reducedMotion }，
//            isIn 总是 true，things 总是 []：场地上只有两个玩家
export const ROLES = ['ground', 'edge', 'face', 'purple', 'line', 'body', 'germ', 'cloud', 'shield', 'spark', 'control', 'flash'];

// title 大标题；main 正文；quiet 次要的说明；gain 送出去的 germ、获胜的玩家与可以点按的文字；loss 得到的 germ；
// chosen 与 other 是可以选择的按钮：选中的一个与其余的。音量的那一行也使用 other。
// 后四项都要有 plate：germ 的数字从玩家与场地的图形上面经过，按钮与音量的那一行也不属于背景
export const TEXT_ROLES = ['title', 'main', 'quiet', 'gain', 'loss', 'chosen', 'other'];

const PLAYER_STATES = ['normal', 'cooling', 'full'];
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
