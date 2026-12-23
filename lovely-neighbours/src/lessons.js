import { addPlayerMark, addText } from './art.js';
import { t } from './i18n.js';
import { TUNING } from './tuning.js';

// 每个玩家自己的教学：一行文字，显示在这个玩家那一侧的下边缘，写着这个玩家自己的控件。
// 玩家自己做到了这一项，这一行就换成他还没有做到的下一项；全部做到之后，这一行消失。
// 一个玩家的动作只改变他自己的那一行。
//
//   id       教会这一项的 event 的 type（见 src/rules.js）；这个玩家自己的 event 发生时，scene 调用 learn(index, id)
//   control  做到它要用的动作，src/controls.js 的 controlLabelKeys 给出这个动作的控件名称
//   textKey  locales.js 里的文字，{{control}} 是控件的名称
export const LESSONS = [
  { id: 'receive', control: 'steer', textKey: 'lessonTake' },
  { id: 'hang', control: 'act', textKey: 'lessonHang' },
  { id: 'snatch', control: 'act', textKey: 'lessonSnatch' },
  { id: 'catch', control: 'act', textKey: 'lessonCatch' },
];

const TEXT_SIZE = 32;
const BOTTOM_MARGIN = 20;
const MARK_GAP = 28;
const LESSON_DEPTH = 10;

// learned 是已经做到的 id 的 Set。返回还没有做到的第一项，全部做到时返回 undefined
export function nextLesson(learned) {
  return LESSONS.find(({ id }) => !learned.has(id));
}

// labelKeys[index] 是玩家 index 的控件名称：{ steer, act }，值是 locales.js 里的 key。
// 返回 { texts, learn }：texts[index] 是玩家 index 的那一行；learn(index, id) 表示玩家 index 做到了 id
export function addLessons(scene, labelKeys) {
  const { width, height } = TUNING.view;
  const playerCount = labelKeys.length;
  const lessons = labelKeys.map((labels, index) => {
    const x = (width * (index + 0.5)) / playerCount;
    const text = addText(scene, x, height - BOTTOM_MARGIN, '', TEXT_SIZE).setOrigin(0.5, 1).setDepth(LESSON_DEPTH);
    const mark = addPlayerMark(scene, x, text.y, index).setDepth(LESSON_DEPTH);
    return { labels, text, mark, learned: new Set() };
  });

  const show = (index) => {
    const { labels, text, mark, learned } = lessons[index];
    const lesson = nextLesson(learned);
    if (lesson === undefined) {
      text.setVisible(false);
      mark.setVisible(false);
      return;
    }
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

  lessons.forEach((lesson, index) => show(index));
  return { texts: lessons.map(({ text }) => text), learn };
}
