import { addText, fitWidth, ROLE_TEXTS } from './art.js';
import { t } from './i18n.js';
import { TUNING } from './tuning.js';

// 每个人自己的教学：一行文字，显示在他那一侧的下边缘，写着他自己的按键与他的角色要做的事。
// 做到了这一项，这一行就换成下一项；全部做到之后，这一行消失。
//
//   id       这一项的名称
//   role     这一项属于 'cat' 还是 'butler'
//   control  做到它要用的动作，src/controls.js 的 KEY_LABEL_KEYS 给出这个动作的按键名称
//   textKey  locales.js 里的文字，{{control}} 是按键的名称
export const LESSONS = [
  { id: 'push', role: 'cat', control: 'dash', textKey: 'lessonPush' },
  { id: 'rock', role: 'cat', control: 'dash', textKey: 'lessonRock' },
  { id: 'putBack', role: 'butler', control: 'dash', textKey: 'lessonPutBack' },
  { id: 'catch', role: 'butler', control: 'steer', textKey: 'lessonCatch' },
];

const TEXT_SIZE = 30;
const BOTTOM_MARGIN = 4;
const SIDE_MARGIN = 12;
const LESSON_DEPTH = 10;

// 一整局只有一项教学的角色，ONLY_LESSONS[mode][role] 是它的 id。
// 电脑的猫一直推到瓷器掉下去，扶住的手救不回它，所以对电脑的一局里管家只读到怎样接住
const ONLY_LESSONS = { solo: { butler: 'catch' } };

// learned 是已经做到的 id 的 Set。返回 role 在 mode 里还没有做到的第一项，全部做到时返回 undefined。
// 只有一项教学的角色始终得到这一项
export function nextLesson(learned, role, mode) {
  const onlyId = ONLY_LESSONS[mode]?.[role];
  if (onlyId !== undefined) return LESSONS.find(({ id }) => id === onlyId);
  return LESSONS.find((lesson) => lesson.role === role && !learned.has(lesson.id));
}

// labelKeys[index] 是玩家 index 的按键名称：{ steer, dash }，值是 locales.js 里的 key。roles[index] 是他的角色。
// 返回 { texts, learn, learned, setHidden }：texts[index] 是玩家 index 的那一行；learn(index, id) 表示玩家 index 做到了 id；
// learned(index) 是玩家 index 已经做到的全部 id；setHidden(true) 把两行让给同一个位置上的通知，setHidden(false) 让它们回来
export function addLessons(scene, mode, labelKeys, roles) {
  const { width, height } = TUNING.view;
  const widestText = width / 2 - 2 * SIDE_MARGIN;
  const lessons = labelKeys.map((labels, index) => {
    const role = roles[index];
    const text = addText(scene, width * (0.25 + index * 0.5), height - BOTTOM_MARGIN, '', TEXT_SIZE, ROLE_TEXTS[role])
      .setOrigin(0.5, 1)
      .setAngle(0)
      .setDepth(LESSON_DEPTH);
    return { labels, role, text, learned: new Set() };
  });
  let isHidden = false;

  const show = ({ labels, role, text, learned }) => {
    const next = nextLesson(learned, role, mode);
    text.setVisible(next !== undefined && !isHidden);
    if (next === undefined) return;
    text.setText(t(next.textKey, { control: t(labels[next.control]) }));
    fitWidth(text, TEXT_SIZE, widestText);
  };
  lessons.forEach(show);

  const learn = (index, id) => {
    if (!LESSONS.some((lesson) => lesson.id === id)) throw new Error(`Unknown lesson "${id}"`);
    const lesson = lessons[index];
    if (lesson.learned.has(id)) return;
    lesson.learned.add(id);
    show(lesson);
  };

  const setHidden = (hidden) => {
    if (hidden === isHidden) return;
    isHidden = hidden;
    lessons.forEach(show);
  };

  return { texts: lessons.map(({ text }) => text), learn, learned: (index) => [...lessons[index].learned], setHidden };
}
