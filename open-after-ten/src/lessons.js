import { addText, fitWidth } from './art.js';
import { t } from './i18n.js';
import { TUNING } from './tuning.js';

// 教学：一行文字，显示在画面的下边缘，写着玩家自己的控件。
// 玩家做到了这一项，这一行就换成还没有做到的下一项；全部做到之后，这一行消失。
// scene 在玩家做到一项的时候调用 learn(id)。
//
//   id       这一项的名称
//   control  做到它要用的动作，src/controls.js 的 controlLabelKeys 给出这个动作的控件名称
//   textKey  locales.js 里的文字，{{control}} 是控件的名称
export const LESSONS = [{ id: 'cut', control: 'cut', textKey: 'lessonCut' }];

const TEXT_SIZE = 32;
const BOTTOM_MARGIN = 20;
const SIDE_MARGIN = 12;
const LESSON_DEPTH = 10;

// learned 是已经做到的 id 的 Set。返回还没有做到的第一项，全部做到时返回 undefined
export function nextLesson(learned) {
  return LESSONS.find(({ id }) => !learned.has(id));
}

// labels 是玩家的控件名称，值是 locales.js 里的 key
export function addLessons(scene, labels) {
  const { width, height } = TUNING.view;
  const text = addText(scene, width / 2, height - BOTTOM_MARGIN, '', TEXT_SIZE).setOrigin(0.5, 1).setDepth(LESSON_DEPTH);
  const learned = new Set();

  const show = () => {
    const lesson = nextLesson(learned);
    text.setVisible(lesson !== undefined);
    if (lesson === undefined) return;
    text.setText(t(lesson.textKey, { control: t(labels[lesson.control]) }));
    fitWidth(text, TEXT_SIZE, width - 2 * SIDE_MARGIN);
  };

  const learn = (id) => {
    if (!LESSONS.some((lesson) => lesson.id === id)) throw new Error(`Unknown lesson "${id}"`);
    if (learned.has(id)) return;
    learned.add(id);
    show();
  };

  show();
  return { text, learn };
}
