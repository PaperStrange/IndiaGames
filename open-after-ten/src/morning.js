import { addPlate, addText, fitWidth, followLook, PALETTE, SIZES, toolTexture, wantTexture } from './art.js';
import { makeTouchTarget } from './controls.js';
import { happen } from './feel.js';
import { t } from './i18n.js';
import { isSecondHalf, prefersReducedMotion } from './motion.js';
import { WAYS } from './neighbours.js';
import { nightById } from './nights.js';
import { TUNING } from './tuning.js';
import { canBuy, toolsForSale } from './week.js';

const SIGN_KEYS = { wild: 'signWild', sealed: 'signSealed' };
const TOOL_KEYS = { maker: 'toolMaker', 'second-blade': 'toolBlade', basket: 'toolBasket' };

const SIGN_X = { wild: 460, sealed: 820 };
// 从上到下的每一行。第几夜写在街道的窗户上面，其余的在窗台的下面
const TITLE_Y = 152;
const NEWS_Y = [252, 298];
const SIGN_LABEL_Y = 342;
// 消息与招牌的说明靠得近，每一行上下只留这么多空处
const LINE_PADDING_Y = 2;
// 墙角的竖线从这几行的后面经过，所以它们使用 gain 的底板，文字的左右各留 LINE_PADDING_X
const LINE_PADDING_X = 14;
const SIGN_Y = 418;
const SIGN_RISE = { height: 4, seconds: 1 };
const TOOL_Y = 520;
const TOOL_SPACING = 150;
const PRICE_OFFSET_X = 74;
const TOOL_TEXT_Y = 600;
const OPEN_Y = 662;
const WIDEST_LINE = 1000;

// 什么也没有选的时候工具下面的一行：怎样选工具，以及为什么有的工具买不了
function noToolKey(forSale, affordable) {
  if (forSale.length === 0) return 'toolsFull';
  if (affordable.length === 0) return 'toolsAllTooDear';
  return affordable.length === forSale.length ? 'toolsLabel' : 'toolsTooDear';
}

// 早上：两行消息，选门上的招牌，选一件工具，然后开门。时间走完的时候门自己打开，那时什么也不买。
// onOpen(sign, toolId) 在开门的时候执行一次，toolId 是 null 时什么也不买。
// 返回的对象里 state 是 { sign, toolIndex, secondsLeft }，toolChoices 是能选的工具，第 0 个是 null
export function openMorning(scene, week, labels, onOpen) {
  const { width } = TUNING.view;
  const centre = width / 2;
  const night = nightById(week.order[week.nightNumber - 1]);
  const objects = [];
  const addLine = (y, words, size, role) => {
    const text = addText(scene, centre, y, words, size, role).setOrigin(0.5);
    objects.push(fitWidth(text, size, WIDEST_LINE));
    return text;
  };

  addLine(TITLE_Y, t('morning', { number: week.nightNumber }), 36, 'gain');
  night.news.forEach((key, index) => addLine(NEWS_Y[index], t(key), 30, 'gain').setPadding(LINE_PADDING_X, LINE_PADDING_Y));
  addLine(SIGN_LABEL_Y, t('signOnDoor', { control: t(labels.sign) }), SIZES.smallestText, 'gain').setPadding(LINE_PADDING_X, LINE_PADDING_Y);

  const state = { sign: week.sign, toolIndex: 0, secondsLeft: TUNING.morningSeconds };
  let isOpen = false;

  const signs = Object.fromEntries(
    WAYS.map((way) => [way, makeTouchTarget(addPlate(scene, SIGN_X[way], SIGN_Y, { width: 320, height: 88, words: t(SIGN_KEYS[way]), size: 40, icon: wantTexture(way), hasPointer: true }))]),
  );
  objects.push(...Object.values(signs));

  // 买不起的工具也看得见，颜色变暗，不能选
  const forSale = toolsForSale(TUNING, week);
  const affordable = forSale.filter((toolId) => canBuy(TUNING, week, toolId));
  const toolChoices = [null, ...affordable];
  const shown = [null, ...forSale];
  const noToolWords = t(noToolKey(forSale, affordable), { control: t(labels.tool), number: TUNING.toolPlaces });
  const toolFrame = scene.add.rectangle(0, TOOL_Y, 92, 92).setStrokeStyle(6, PALETTE.spark);
  followLook(toolFrame, () => toolFrame.setStrokeStyle(6, PALETTE.spark));
  const icons = new Map(
    shown.map((toolId, index) => {
      const x = centre + (index - (shown.length - 1) / 2) * TOOL_SPACING;
      const icon = scene.add.image(x, TOOL_Y, toolTexture(toolId ?? 'none')).setAlpha(toolChoices.includes(toolId) ? 1 : 0.35);
      return [toolId, makeTouchTarget(icon)];
    }),
  );
  // 价格写在每个图标的右边，买不起的也写，所以看得见还差多少钱
  const prices = forSale.map((toolId) =>
    addText(scene, icons.get(toolId).x + PRICE_OFFSET_X, TOOL_Y, String(TUNING.tools[toolId].price), SIZES.smallestText).setOrigin(0.5),
  );
  objects.push(toolFrame, ...icons.values(), ...prices);
  const toolText = addLine(TOOL_TEXT_Y, '', SIZES.smallestText);
  const openText = addText(scene, centre, OPEN_Y, '', 34, 'gain').setOrigin(0.5);
  objects.push(openText);

  const refresh = () => {
    for (const way of WAYS) signs[way].setChosen(way === state.sign);
    const toolId = toolChoices[state.toolIndex];
    toolFrame.setX(icons.get(toolId).x);
    toolText.setText(toolId === null ? noToolWords : t(TOOL_KEYS[toolId], { coins: TUNING.tools[toolId].price }));
    fitWidth(toolText, SIZES.smallestText, WIDEST_LINE);
    openText.setText(t('openShop', { control: t(labels.open), seconds: Math.ceil(state.secondsLeft) }));
  };

  const open = (toolId) => {
    if (isOpen) return;
    isOpen = true;
    if (toolId === null) happen(scene, 'open', { target: scene.doorSign });
    else happen(scene, 'buy', { target: scene.coinsText });
    for (const object of objects) object.destroy();
    onOpen(state.sign, toolId);
  };

  const chooseSign = (way) => {
    state.sign = way;
    refresh();
    happen(scene, 'choose', { target: signs[way] });
  };
  const chooseTool = (index) => {
    state.toolIndex = Math.min(toolChoices.length - 1, Math.max(0, index));
    refresh();
    happen(scene, 'choose', { target: icons.get(toolChoices[state.toolIndex]) });
  };
  for (const way of WAYS) signs[way].on('pointerdown', () => chooseSign(way));
  toolChoices.forEach((toolId, index) => icons.get(toolId).on('pointerdown', () => chooseTool(index)));

  refresh();
  // hit area 按文字写好之后的宽度计算
  makeTouchTarget(openText).on('pointerup', () => open(toolChoices[state.toolIndex]));
  return {
    state,
    toolChoices,
    choose({ x, y }) {
      if (x !== 0) chooseSign(x < 0 ? 'wild' : 'sealed');
      else chooseTool(state.toolIndex + y);
    },
    open: () => open(toolChoices[state.toolIndex]),
    advance(seconds) {
      state.secondsLeft = Math.max(0, state.secondsLeft - seconds);
      if (state.secondsLeft === 0) {
        open(null);
        return;
      }
      refresh();
      // 选中的招牌升起再沉下；玩家要求减少动态效果时，它停着
      if (prefersReducedMotion()) return;
      for (const way of WAYS) signs[way].setY(way === state.sign && isSecondHalf(scene.clock.seconds, SIGN_RISE.seconds) ? SIGN_Y - SIGN_RISE.height : SIGN_Y);
    },
  };
}
