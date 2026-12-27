import { addPlayerMark, addText, fitWidth, SIZES } from './art.js';
import { t } from './i18n.js';
import { canRip, gainAt, toSteps } from './rules.js';
import { TUNING } from './tuning.js';

// 每个玩家自己的教学：一行文字，显示在这个玩家那一侧的下边缘，写着这个玩家自己的控件。
// 他的第一个洞闭合并且为他赢得格子之后，这一行消失。在那之前，它是下面的一项：
//   他的一个洞刚刚闭合，没有为他赢得格子：说明原因，持续 TUNING.lesson.reasonSeconds 秒
//   现在按下动作键能够赢得至少 TUNING.lesson.smallestGain 个格子：请他按下
//   其余的时候：请他停在自己的草坪上靠近对方草坪的地方，那里撕开的洞有用
//
//   id       这一项的名称。说明原因的两项的 id 是 rules.js 的 missReason 给出的原因
//   control  做到它要用的动作，src/controls.js 的 controlLabelKeys 给出这个动作的控件名称；说明原因的两项没有动作，是 null
//   textKey  locales.js 里的文字，{{control}} 是控件的名称
export const LESSONS = [
  { id: 'border', control: 'steer', textKey: 'lessonBorder' },
  { id: 'rip', control: 'rip', textKey: 'lessonRip' },
  { id: 'rim', control: null, textKey: 'lessonRim' },
  { id: 'own', control: null, textKey: 'lessonOwn' },
];

const TEXT_SIZE = 32;
const BOTTOM_MARGIN = 20;
// 标记的中心与文字左边缘之间的距离。文字向右移动 MARK_SHIFT，标记与文字一起处在这一侧的中央
const MARK_GAP = 28;
const MARK_SHIFT = (MARK_GAP + SIZES.playerMark / 2) / 2;
const SIDE_MARGIN = 12;
const LESSON_DEPTH = 10;

// 玩家 index 此刻应该读到的教学，一项 LESSONS；他已经学会时返回 null
export function lessonNow(round, index) {
  const { wonHoles, miss } = round.players[index];
  if (wonHoles > 0) return null;
  const { smallestGain, reasonSeconds } = TUNING.lesson;
  const lessonOf = (lessonId) => LESSONS.find(({ id }) => id === lessonId);
  if (miss !== null && round.stepCount - miss.atStep < toSteps(reasonSeconds)) return lessonOf(miss.reason);
  return lessonOf(canRip(round, index) && gainAt(round, index, TUNING) >= smallestGain ? 'rip' : 'border');
}

// labelKeys[index] 是玩家 index 的控件名称：{ steer, rip }，值是 locales.js 里的 key。
// 返回 { texts, show }：texts[index] 是玩家 index 的那一行；show(index, lesson) 换成另一项，null 让这一行消失
export function addLessons(scene, labelKeys) {
  const { width, height } = TUNING.view;
  const sideWidth = width / labelKeys.length;
  // 标记与文字一起留在这个玩家那一侧，字体比较宽的机器上也是这样
  const widestText = sideWidth - 2 * SIDE_MARGIN - 2 * MARK_SHIFT;
  const lines = labelKeys.map((labels, index) => {
    const x = sideWidth * (index + 0.5) + MARK_SHIFT;
    const text = addText(scene, x, height - BOTTOM_MARGIN, '', TEXT_SIZE).setOrigin(0.5, 1).setDepth(LESSON_DEPTH);
    const mark = addPlayerMark(scene, x, text.y, index).setDepth(LESSON_DEPTH);
    return { labels, text, mark, shown: undefined };
  });

  const show = (index, lesson) => {
    const line = lines[index];
    if (line.shown === lesson) return;
    line.shown = lesson;
    const { labels, text, mark } = line;
    text.setVisible(lesson !== null);
    mark.setVisible(lesson !== null);
    if (lesson === null) return;
    text.setText(t(lesson.textKey, lesson.control === null ? {} : { control: t(labels[lesson.control]) }));
    fitWidth(text, TEXT_SIZE, widestText);
    const { x, y } = text.getLeftCenter();
    mark.setPosition(x - MARK_GAP, y);
  };

  return { texts: lines.map(({ text }) => text), show };
}
