import { addPlayerMark, addText, SIZES } from './art.js';
import { t } from './i18n.js';
import { TUNING } from './tuning.js';

// 每个玩家自己的教学：一行文字，显示在这个玩家那一侧的下边缘，写着这个玩家自己的控件。
// 白天只教白天的事，夜晚只教夜晚的事。玩家自己做到了这一项，这一行就换成这段时间里他还没有做到的下一项；
// 这段时间的事全部做到之后，这一行消失。一个玩家的动作只改变他自己的那一行。
//
//   id       教会这一项的 event 的 type（见 src/rules.js）；这个玩家自己的 event 发生时，scene 调用 learn(index, id)
//   isDay    true 是白天教的，false 是夜晚教的
//   control  做到它要用的动作，src/controls.js 的 controlLabelKeys 给出这个动作的控件名称
//   textKey  locales.js 里的文字，{{control}} 是控件的名称
export const LESSONS = [
  { id: 'receive', isDay: true, control: 'steer', textKey: 'lessonTake' },
  { id: 'hang', isDay: true, control: 'act', textKey: 'lessonHang' },
  { id: 'snatch', isDay: false, control: 'act', textKey: 'lessonSnatch' },
  { id: 'catch', isDay: false, control: 'act', textKey: 'lessonCatch' },
];

const BOTTOM_MARGIN = 20;
const MARK_GAP = 28;
const LESSON_DEPTH = 10;

// learned 是已经做到的 id 的 Set。返回这段时间里还没有做到的第一项，全部做到时返回 undefined
export function nextLesson(learned, isDay) {
  return LESSONS.find((lesson) => lesson.isDay === isDay && !learned.has(lesson.id));
}

// labelKeys[index] 是玩家 index 的控件名称：{ steer, act }，值是 locales.js 里的 key。一局从白天开始。
// 返回 { texts, learn, changePhase }：texts[index] 是玩家 index 的那一行；learn(index, id) 表示玩家 index 做到了 id；
// changePhase(isDay) 在白天与夜晚交替时调用
export function addLessons(scene, labelKeys) {
  let isDayNow;
  const { width, height } = TUNING.view;
  const playerCount = labelKeys.length;
  const lessons = labelKeys.map((labels, index) => {
    const x = (width * (index + 0.5)) / playerCount;
    const text = addText(scene, x, height - BOTTOM_MARGIN, '', SIZES.smallestText).setOrigin(0.5, 1).setDepth(LESSON_DEPTH);
    const mark = addPlayerMark(scene, x, text.y, index).setDepth(LESSON_DEPTH);
    return { labels, text, mark, learned: new Set() };
  });

  const show = (index) => {
    const { labels, text, mark, learned } = lessons[index];
    const lesson = nextLesson(learned, isDayNow);
    text.setVisible(lesson !== undefined);
    mark.setVisible(lesson !== undefined);
    if (lesson === undefined) return;
    text.setText(t(lesson.textKey, { control: t(labels[lesson.control]) }));
    const { x, y } = text.getLeftCenter();
    mark.setPosition(x - MARK_GAP, y);
  };

  const learn = (index, id) => {
    const { learned } = lessons[index];
    if (!LESSONS.some((lesson) => lesson.id === id)) throw new Error(`Unknown lesson "${id}"`);
    if (learned.has(id)) return;
    learned.add(id);
    show(index);
  };

  const changePhase = (isDay) => {
    isDayNow = isDay;
    lessons.forEach((lesson, index) => show(index));
  };

  changePhase(true);
  return { texts: lessons.map(({ text }) => text), learn, changePhase };
}
