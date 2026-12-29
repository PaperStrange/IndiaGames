import { addPlayerMark, addText, fitWidth, SIZES } from './art.js';
import { t } from './i18n.js';
import { TUNING } from './tuning.js';

// 每个玩家自己的教学：两行文字，显示在这个玩家那一侧的下边缘，写着这个玩家自己的控件。
// 玩家自己做到了这一项，文字就换成他还没有做到的下一项；全部做到之后，文字消失。
// 一个玩家的动作只改变他自己的文字。
//
//   id       这一项的名称
//   control  做到它要用的动作，src/controls.js 的 controlLabelKeys 给出这个动作的控件名称
//   textKey  locales.js 里的文字，{{control}} 是控件的名称
//   state    只在玩家处于这个状态的时候显示，那时它先于其他的教学；省略时在其余的状态里显示
//   isDone   (player, tuning) => boolean，player 是 rules.js 的玩家状态
export const LESSONS = [
  { id: 'hold', control: 'hold', textKey: 'lessonHold', isDone: ({ fullDashes }) => fullDashes > 0 },
  { id: 'warm', control: 'steer', textKey: 'lessonWarm', isDone: ({ warmSeconds }) => warmSeconds >= 3 },
  // 蓄力的一方比刚刚变红的时候又多按了一会儿
  { id: 'longer', control: 'hold', textKey: 'lessonLonger', isDone: ({ dash }, { runUp }) => dash !== null && dash.runUpSeconds >= runUp.fullSeconds + runUp.staysFullSeconds / 3 },
  { id: 'dig', control: 'tap', textKey: 'lessonDig', state: 'snow', isDone: ({ digs }) => digs >= 3 },
];

const TEXT_SIZE = 28;
const BOTTOM_MARGIN = 16;
// 标记的中心与文字左边缘之间的距离。文字向右移动 MARK_SHIFT，标记与文字一起处在这一侧的中央
const MARK_GAP = 28;
const MARK_SHIFT = (MARK_GAP + SIZES.playerMark / 2) / 2;
const SIDE_MARGIN = 12;
const LESSON_DEPTH = 10;

// learned 是已经做到的 id 的 Set，state 是玩家现在的状态。返回这一刻显示的一项，没有要显示的内容时返回 undefined
export function nextLesson(learned, state) {
  const isOpen = (lesson) => !learned.has(lesson.id);
  return LESSONS.find((lesson) => lesson.state === state && isOpen(lesson)) ?? LESSONS.find((lesson) => lesson.state === undefined && isOpen(lesson));
}

// labelKeys[index] 是玩家 index 的控件名称：{ steer, hold, tap }，值是 locales.js 里的 key。
// 返回 { texts, follow, learn, learnedBy }：texts[index] 是玩家 index 的文字；follow(index, player) 在每一步之后按照玩家的状态选择教学；
// learn(index, id) 表示玩家 index 做到了 id；learnedBy(index) 是他做到了的全部 id
export function addLessons(scene, labelKeys) {
  const { width, height } = TUNING.view;
  const playerCount = labelKeys.length;
  // 标记与文字一起留在这个玩家那一侧，字体比较宽的机器上也是这样
  const widestText = width / playerCount - 2 * SIDE_MARGIN - 2 * MARK_SHIFT;
  const lessons = labelKeys.map((labels, index) => {
    const x = (width * (index + 0.5)) / playerCount + MARK_SHIFT;
    const text = addText(scene, x, height - BOTTOM_MARGIN, '', TEXT_SIZE).setOrigin(0.5, 1).setAlign('center').setDepth(LESSON_DEPTH);
    const mark = addPlayerMark(scene, x, text.y, index).setDepth(LESSON_DEPTH);
    return { labels, text, mark, learned: new Set(), state: 'foot', shown: null };
  });

  const show = (lesson) => {
    const { labels, text, mark, learned, state } = lesson;
    const next = nextLesson(learned, state);
    if (next === lesson.shown) return;
    lesson.shown = next;
    text.setVisible(next !== undefined);
    mark.setVisible(next !== undefined);
    if (next === undefined) return;
    text.setText(t(next.textKey, { control: t(labels[next.control]) }));
    fitWidth(text, TEXT_SIZE, widestText);
    const { x, y } = text.getLeftCenter();
    mark.setPosition(x - MARK_GAP, y);
  };

  const learn = (index, id) => {
    if (!LESSONS.some((lesson) => lesson.id === id)) throw new Error(`Unknown lesson "${id}"`);
    lessons[index].learned.add(id);
    show(lessons[index]);
  };

  const follow = (index, player) => {
    const lesson = lessons[index];
    for (const { id, isDone } of LESSONS) if (isDone(player, TUNING)) lesson.learned.add(id);
    lesson.state = player.state;
    show(lesson);
  };

  lessons.forEach(show);
  return { texts: lessons.map(({ text }) => text), follow, learn, learnedBy: (index) => [...lessons[index].learned] };
}
