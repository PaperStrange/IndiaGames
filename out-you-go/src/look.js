import { GAME_LOOK_ID, LOOKS } from './looks/index.js';

// 一个 look 决定游戏的全部颜色、文字的样子、玩家的图形与每个画面的背景。src/art.js 从这里读取它，scene 通过 art.js 使用它。
// 一个 look 是 src/looks/ 里的一个文件，它 export 一个对象：
//
//   id       URL 开关 ?look=<id> 使用的名称，kebab-case
//   inks     { 名称: '#rrggbb' }，这个 look 的全部颜色。其他部分只写颜色的名称
//   roles    { role: ink 的名称 }，ROLES 里的每一项。场地、火、墙上的洞、脸、控件等图形由 art.js 按 role 上色：
//            ground 雪地与画面的底色；floor 四面墙里的地板；wall 墙与洞四周的木板；light 从洞里透出来的光；
//            fire 与 fireHeart 火焰的外面与里面；face、faceHot、faceInk 平常的脸、蓄满时的脸、脸上的线条；
//            chip 粒子；control 控件与身上的标记；edge 标记与 burst 四周一圈描边，让它们在明暗不同的背景上都看得出边缘
//   texts    { role: { ink, plate, fontStyle, angle } }，TEXT_ROLES 里的每一项。
//            plate 是文字底板的 ink，PLATED_TEXT_ROLES 以外的 role 可以省略它；
//            fontStyle 是 'bold'、'italic' 等，angle 是倾斜的角度，这两项都可以省略
//   fontFamily  CSS 的 font-family，全部文字使用它
//   figure   { width, height, centre: { x, y } }，玩家图形的尺寸，单位是 world 像素。
//            centre 是规则里玩家的位置在图形里的坐标。src/looks/people.js 给出两个人的 figure 与图形
//   players  两个玩家，每个是 { normal, tired, dash, fly, snow }，姿势的说明在 src/looks/people.js。
//            每一项是 (context, inks) => void，在 figure 大小的 canvas 2D context 里画出图形；inks 是上面的 inks
//   grounds  { title, play, pause, over }，每一项是 (scene, inks) => void，在画面的其他对象之前画出背景；
//            这里的 inks 是 { 名称: 0xrrggbb }，Phaser 的对象使用这种写法。
//            play 返回一个函数，一局进行的时候每一帧用这一刻的情况调用它：
//            { players: [{ x, y }], secondsLeft, reducedMotion }。墙与地板画在它的上面
//   wallThickness  可以省略。写了它的 look 在 play 里自己画墙：grounds.play 的第三个参数是这个厚度的每一段墙
//            { x, y, width, height }，地板与墙不再由 art.js 画
//   stitchSize  可以省略。图形按格子画成的 look 写出格子的边长：src/person.js 把身体放在整格上，只按 90 度转动身体，
//            用换 texture 代替脸的 tint 与缩放；textures 要画出 art.js 的 PLAYER_LOOKS 与 FACE_TEXTURES 里的新姿势与脸
//   facePlaces  可以省略。按玩家编号排列，每一项是 { 姿势: { x, y } }，脸的中心在玩家图形里的坐标
//   holeRims  可以省略。按玩家编号排列的 { x, y }：洞边线头的位置，从洞的中心算起。写了它的 look 在洞上挂松开的线，
//            屋外的玩家身上有一条连到他最新的洞的长线
//   labels   可以省略。{ name, players: [ink, ink], other }：停着的文字底板里缝一圈虚线针脚，分别是游戏名称、
//            两个玩家的文字与其余文字的针脚颜色
//   border   可以省略。{ places: [{ x, y, key }] }：标题与结算画面四边的图案，x 与 y 是左上角，key 是 textures 里的一项。
//            碰到文字或图标的图案不画。写了它的 look 在标题画面上让两个人站在按钮两边
//   roomPicture 可以省略。play 背景的 texture key：结算画面从它上面剪下屋子，缩小一半画出这一局留下的样子
//   textures 可以省略。{ texture 的 key: { width, height, draw(context, inks) } }，代替 art.js 里同名的图形。
//            有 'rug-one' 与 'rug-two' 的 look，独自在屋里的玩家有地毯
export const ROLES = ['ground', 'edge', 'floor', 'wall', 'light', 'fire', 'fireHeart', 'face', 'faceHot', 'faceInk', 'chip', 'control'];

// title 大标题；main 正文；quiet 次要的说明；gain 玩家身上的时钟、扔出对手、领先的玩家与可以点按的文字；loss 没有结果的冲撞的原因；
// chosen 与 other 是可以选择的按钮：选中的一个与其余的。音量的那一行也使用 other。
// gainOne 与 gainTwo 是玩家 1 与玩家 2 正在走动的时钟与 "+1"。
// gain 之后的各项都要有 plate：时钟与原因从玩家与场地的图形上面经过，按钮与音量的那一行也不属于背景
export const TEXT_ROLES = ['title', 'main', 'quiet', 'gain', 'loss', 'chosen', 'other', 'gainOne', 'gainTwo'];

export const PLAYER_STATES = ['normal', 'tired', 'dash', 'fly', 'snow'];
const GROUND_SCENES = ['title', 'play', 'pause', 'over'];
const PLATED_TEXT_ROLES = ['gain', 'loss', 'chosen', 'other', 'gainOne', 'gainTwo'];
const PARTS = ['inks', 'roles', 'texts', 'fontFamily', 'figure', 'players', 'grounds'];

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
  if (look.labels !== undefined) {
    const { name, players, other } = look.labels;
    for (const ink of [name, ...players, other]) checkInk(ink, 'labels');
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
