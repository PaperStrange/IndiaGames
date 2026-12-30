import { GAME_LOOK_ID, LOOKS } from './looks/index.js';
import { PERSON_INKS } from './people.js';

// 一个 look 决定游戏的全部颜色、文字的样子、刀的图形与每个画面的背景。src/art.js 从这里读取它，scene 通过 art.js 使用它。
// 一个 look 是 src/looks/ 里的一个文件，由 src/looks/street.js 的 createStreetLook 建立，它 export 一个对象：
//
//   id       URL 开关 ?look=<id> 使用的名称，kebab-case
//   nameKey  玩家在标题画面与一夜里读到的名称在 locales.js 里的 key
//   inks     { 名称: '#rrggbb' }，这个 look 的全部颜色。其他部分只写颜色的名称
//   steps    { 名称: '#rrggbb' }，光照在一个表面上的每一级颜色，由 inks 混合得到。名称与 inks 的不同，REQUIRED_STEPS 里的每一项都要有
//   roles    { role: ink 的名称 }，ROLES 里的每一项。邻居、果子、控件等图形由 art.js 按 role 上色。
//            ground 以外的 role 也能写 steps 里的名称；ground 还是游戏以外的页面的颜色，只能写 ink。
//            wild 与 sealed 是两种果子的颜色，body 是邻居的身体与熄灭的方块，edge 是图形四周一圈描边的颜色，
//            meter 是电表的表盘与没有亮的点
//   texts    { role: { ink, plate, fontStyle, angle } }，TEXT_ROLES 里的每一项，ink 与 plate 都是 inks 里的名称。
//            plate 是文字底板的 ink，PLATED_TEXT_ROLES 以外的 role 可以省略它；
//            fontStyle 是 'bold'、'italic' 等，angle 是倾斜的角度，这两项都可以省略
//   figure   { width, height }，刀的图形的尺寸，单位是 world 像素
//   players  一个玩家的刀：{ normal, cooling, dash }：能够落下时、卡住与休息时、减少动态效果时落下的样子。
//            每一项是 (context, inks) => void，在 figure 大小的 canvas 2D context 里画出图形；inks 是上面的 inks
//   personStyle  { shadow, rows }，人的画法，art.js 在绘制 texture 的时候读取。shadow 是人、机器部分与果子向右的影子的宽度，
//            单位是 world 像素，0 是没有影子；rows 为 true 时，衣服背光的一面每隔一行方块使用 personDeep
//   grounds  { title, play, pause, over }，每一项是 (scene, colors) => { layer, show }，在画面的其他对象之前画出背景。
//            colors 是 inks 与 steps 合起来的 { 名称: '#rrggbb' }。背景的全部对象都在 layer 里，这是 Phaser 的一个 Layer。
//            show(state) 画出这一刻的情况。pause 没有会改变的部分；over 读取 scene.result，那是账本刚写下的一行。
//            title、play 与 over 的 state 在每一帧给出一次，scene 从自己的时间算出里面会动的数，减少动态效果时它们停着：
//              title  { seconds, windowInks, lights, footlightPhase }
//              play   { seconds, windowInks, lights, lossColumns, poolX, poolGrowth, isPoolWeak, beamX, isDoorLit, isMorning,
//                       doorGrowth, isSearched, searchedFromX, footlightPhase }
//              over   { windowInks, poolGrowth, footlightPhase }
//            seconds 是 scene 自己的时间。windowInks 是每扇窗的 ink 的名称，null 与没有写的是熄灭的窗。
//            footlightPhase 是前沿的灯走过的格数，'all' 是全部亮着，'none' 是全部熄灭。
//            lights 是照在墙上的光，每一项是 { x, way, litShare, isFaced, outerShare, innerGrowth, isFullInk }：x 是座位的位置，
//            litShare 是亮着的方块的比例，isFaced 表示光有完整的大小，outerShare 是光从中间打开了多少（1 是全部打开），
//            innerGrowth 是里面的一级向每一边变大的像素数，isFullInk 表示外面的一级使用完整的 coral 或 mint；后三项可以省略。
//            lossColumns 是光刚刚熄灭的人的座位的位置。poolX 是刀照亮的木头的位置，没有的时候是 null，poolGrowth 是它里面的
//            一级变大的像素数，isPoolWeak 表示里面的一级不见了。beamX 是探照灯的光柱的位置，没有的时候是 null。
//            isDoorLit 表示店门的窗户亮着，isMorning 表示店还没有开门，doorGrowth 是那时门四周的光变大的像素数。
//            isSearched 从探照灯被叫来的时候开始，到光柱离开为止；那时左边缘在 searchedFromX 或更右边的窗户拉下一半
export const ROLES = ['ground', 'edge', 'wild', 'sealed', 'body', 'spark', 'control', 'meter'];

// title 大标题；main 正文；quiet 次要的说明；gain 得到的钱与可以点按的文字；loss 失去的钱与失败；
// other 是音量的那一行使用的样子。
// 后三项都要有 plate：它们从场地的图形上面经过，或者不属于背景
export const TEXT_ROLES = ['title', 'main', 'quiet', 'gain', 'loss', 'other'];

const KNIFE_STATES = ['normal', 'cooling', 'dash'];
const GROUND_SCENES = ['title', 'play', 'pause', 'over'];
const PLATED_TEXT_ROLES = ['gain', 'loss', 'other'];
const PARTS = ['nameKey', 'inks', 'steps', 'roles', 'texts', 'figure', 'players', 'personStyle', 'grounds'];
// art.js 画人与果子时使用的 step
const PERSON_STEPS = Object.keys(PERSON_INKS).filter((ink) => PERSON_INKS[ink] !== null);
export const REQUIRED_STEPS = [...PERSON_STEPS, 'wildFlesh1', 'wildFlesh2', 'quietMint'];

// look 缺少任何一项，或者用到它没有的颜色时，在启动的那一刻抛出错误
export function checkLook(look) {
  const stop = (problem) => {
    throw new Error(`look "${look.id}": ${problem}`);
  };
  const checkInk = (name, place) => {
    if (!Object.hasOwn(look.inks, name)) stop(`${place} names the ink "${name}", which is missing in inks`);
  };
  const checkInkOrStep = (name, place) => {
    if (!Object.hasOwn(look.inks, name) && !Object.hasOwn(look.steps, name)) stop(`${place} names the ink "${name}", which is missing in inks and steps`);
  };
  const checkColors = (part) => {
    for (const [name, color] of Object.entries(look[part])) {
      if (!/^#[0-9a-f]{6}$/.test(color)) stop(`${part}.${name} is "${color}", expected #rrggbb in lower case`);
    }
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
  checkColors('inks');
  checkColors('steps');
  for (const name of Object.keys(look.steps)) if (Object.hasOwn(look.inks, name)) stop(`steps.${name} has the name of an ink`);
  for (const name of REQUIRED_STEPS) if (!Object.hasOwn(look.steps, name)) stop(`steps.${name} is missing`);
  for (const role of ROLES) (role === 'ground' ? checkInk : checkInkOrStep)(look.roles[role], `roles.${role}`);
  for (const role of TEXT_ROLES) {
    const text = look.texts[role];
    if (text === undefined) stop(`texts.${role} is missing`);
    checkInk(text.ink, `texts.${role}.ink`);
    if (text.plate !== undefined || PLATED_TEXT_ROLES.includes(role)) checkInk(text.plate, `texts.${role}.plate`);
  }
  for (const state of KNIFE_STATES) checkFunction(look.players[0]?.[state], `players[0].${state}`);
  if (!(look.personStyle.shadow >= 0)) stop(`personStyle.shadow is ${look.personStyle.shadow}, expected a number of world px from 0`);
  if (typeof look.personStyle.rows !== 'boolean') stop(`personStyle.rows is ${look.personStyle.rows}, expected true or false`);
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

// LOOKS 里 look 后面的一个，最后一个的后面是第一个
export const nextLook = (look) => checkLook(LOOKS[(LOOKS.indexOf(look) + 1) % LOOKS.length]);
