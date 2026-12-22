import { GAME_LOOK_ID, LOOKS } from './looks/index.js';

// 一个 look 决定游戏的全部颜色、文字的样子、玩家的图形与每个画面的背景。src/art.js 从这里读取它，scene 通过 art.js 使用它。
// 一个 look 是 src/looks/ 里的一个文件，它 export 一个对象：
//
//   id       URL 开关 ?look=<id> 使用的名称，kebab-case
//   inks     { 名称: '#rrggbb' }，这个 look 的全部颜色。其他部分只写颜色的名称
//   roles    { role: ink 的名称 }，ROLES 里的每一项。potato、coin、画出的按键、控件等图形由 art.js 按 role 上色。
//            playControl 是一局进行时画面上的控件，它在 play 的背景上面；control 是其余画面上的控件
//   texts    { role: { ink, plate, fontStyle, angle } }，TEXT_ROLES 里的每一项。
//            plate 是文字底板的 ink，fontStyle 是 'bold'、'italic' 等，angle 是倾斜的角度，后三项可以省略
//   figure   { width, height }，玩家图形的尺寸，单位是 world 像素
//   players  两个玩家的手，每个是 { open, holding, pressing }：空着的手、拿着 potato 的手、刚按下键的手。
//            每一项是 (context, inks) => void，在 figure 大小的 canvas 2D context 里画出图形；inks 是上面的 inks
//   grounds  { title, play, pause, over }，每一项是 (scene, inks) => void，在画面的其他对象之前画出背景；
//            这里的 inks 是 { 名称: 0xrrggbb }，Phaser 的对象使用这种写法。
//            play 返回一个函数，一局进行的时候每一帧用这一刻的情况调用它：{ heat, secondsLeft, reducedMotion }，
//            heat 是价格的范围：'cheap'、'dear' 或 'absurd'
export const ROLES = ['ground', 'potato', 'coin', 'key', 'control', 'playControl', 'flash'];

// title 大标题；main 正文；quiet 次要的说明；gain 获胜的玩家与可以点按的文字；loss 没有 coin 的结局；
// price 写在 potato 上的价格；hud 一局里的钱包与时钟；
// chosen 与 other 是可以选择的按钮：选中的一个与其余的，这两项都要有 plate
export const TEXT_ROLES = ['title', 'main', 'quiet', 'gain', 'loss', 'price', 'hud', 'chosen', 'other'];

const PLAYER_STATES = ['open', 'holding', 'pressing'];
const GROUND_SCENES = ['title', 'play', 'pause', 'over'];
const PLATED_TEXT_ROLES = ['chosen', 'other'];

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
