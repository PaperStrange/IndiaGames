import { addPlayerMark, addText, fitWidth, SIZES } from './art.js';
import { t } from './i18n.js';
import { TUNING } from './tuning.js';

// 每个玩家自己的教学：两行文字，显示在这个玩家那一侧的下边缘，写着这个玩家自己的控件。
// 显示的是写在最前面、时机已到、玩家还没有做到的那一项；没有这样的一项时文字消失。
// 一个玩家的教学只跟随他自己的状态。
//
//   id         这一项的名称
//   control    做到它要用的动作，src/controls.js 的 controlLabelKeys 给出这个动作的控件名称；文字里没有控件时省略
//   textKey    locales.js 里的文字，{{control}} 是控件的名称
//   hasMoment  (player) => boolean，时机到了没有，player 是 rules.js 的玩家状态
//   isDone     (player) => boolean，做到之后这一局不再显示。省略时，时机每次到来都再次显示
export const LESSONS = [
  { id: 'dig', control: 'tap', textKey: 'lessonDig', hasMoment: ({ state }) => state === 'snow', isDone: ({ digs }) => digs >= 3 },
  { id: 'aside', textKey: 'lessonAside', hasMoment: ({ clashesLostInARow }) => clashesLostInARow >= 2 },
  {
    id: 'longer',
    textKey: 'lessonLonger',
    hasMoment: ({ clashesLostInARow, redFacesLessonSecondsLeft }) => clashesLostInARow >= 1 || redFacesLessonSecondsLeft > 0,
  },
  { id: 'hold', control: 'hold', textKey: 'lessonHold', hasMoment: () => true, isDone: ({ allThrows }) => allThrows > 0 },
  { id: 'warm', control: 'steer', textKey: 'lessonWarm', hasMoment: () => true, isDone: ({ warmSeconds }) => warmSeconds >= 3 },
];

const TEXT_SIZE = 28;
const BOTTOM_MARGIN = 16;
// 标记的中心与文字左边缘之间的距离。文字向右移动 MARK_SHIFT，标记与文字一起处在这一侧的中央
const MARK_GAP = 28;
const MARK_SHIFT = (MARK_GAP + SIZES.playerMark / 2) / 2;
const SIDE_MARGIN = 12;
const LESSON_DEPTH = 10;

// learned 是已经做到的 id 的 Set，player 是 rules.js 的玩家状态。返回这一刻显示的一项，没有要显示的内容时返回 undefined
export function nextLesson(learned, player) {
  return LESSONS.find(({ id, hasMoment }) => !learned.has(id) && hasMoment(player));
}

// labelKeys[index] 是玩家 index 的控件名称：{ steer, hold, tap }，值是 locales.js 里的 key。
// 返回 { texts, follow, show, learnedBy }：texts[index] 是玩家 index 的文字；follow(index, player) 在每一步之后按照玩家的状态选择教学；
// show(index, id) 显示玩家 index 的教学 id，直到下一次 follow；learnedBy(index) 是他做到了的全部 id
export function addLessons(scene, labelKeys) {
  const { width, height } = TUNING.view;
  const playerCount = labelKeys.length;
  // 标记与文字一起留在这个玩家那一侧，字体比较宽的机器上也是这样
  const widestText = width / playerCount - 2 * SIDE_MARGIN - 2 * MARK_SHIFT;
  const lessons = labelKeys.map((labels, index) => {
    const x = (width * (index + 0.5)) / playerCount + MARK_SHIFT;
    const text = addText(scene, x, height - BOTTOM_MARGIN, '', TEXT_SIZE).setOrigin(0.5, 1).setAlign('center').setDepth(LESSON_DEPTH);
    const mark = addPlayerMark(scene, x, text.y, index).setDepth(LESSON_DEPTH);
    return { labels, text, mark, learned: new Set(), shown: null };
  });

  const display = (lesson, next) => {
    if (next === lesson.shown) return;
    const { labels, text, mark } = lesson;
    lesson.shown = next;
    text.setVisible(next !== undefined);
    mark.setVisible(next !== undefined);
    if (next === undefined) return;
    text.setText(t(next.textKey, next.control === undefined ? {} : { control: t(labels[next.control]) }));
    fitWidth(text, TEXT_SIZE, widestText);
    const { x, y } = text.getLeftCenter();
    mark.setPosition(x - MARK_GAP, y);
  };

  const show = (index, id) => {
    const next = LESSONS.find((lesson) => lesson.id === id);
    if (next === undefined) throw new Error(`Unknown lesson "${id}"`);
    display(lessons[index], next);
  };

  const follow = (index, player) => {
    const lesson = lessons[index];
    for (const { id, isDone } of LESSONS) if (isDone?.(player)) lesson.learned.add(id);
    display(lesson, nextLesson(lesson.learned, player));
  };

  return { texts: lessons.map(({ text }) => text), follow, show, learnedBy: (index) => [...lessons[index].learned] };
}
