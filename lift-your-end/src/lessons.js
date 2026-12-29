import { addPlayerMark, addText, fitWidth, SIZES } from './art.js';
import { t } from './i18n.js';
import { TUNING } from './tuning.js';

// 每个玩家自己的教学：一段文字，在他开局时那一侧路边的下部，写着他自己的控件。
// 他做到了这一项，文字就换成他还没有做到的下一项；全部做到之后消失。做到了的项目在这次坐下来的以后各局里不再显示。
//
//   id       这一项的名称
//   control  做到它要用的动作，CONTROL_LABEL_KEYS 给出这个动作的控件名称
//   textKey  locales.js 里的文字，{{control}} 是控件的名称
//
//   walk     玩家带着自己这一端走了 WALK_LESSON_SECONDS
//   lift     两个人一起举着，一辆车从下面开过
export const LESSONS = [
  { id: 'walk', control: 'steer', textKey: 'lessonWalk' },
  { id: 'lift', control: 'lift', textKey: 'lessonLift' },
];

export const WALK_LESSON_SECONDS = 0.6;

const TEXT_SIZE = 28;
const BOTTOM_MARGIN = 12;
const SIDE_MARGIN = 10;
const MARK_GAP = 8;

// learned 是已经做到的 id 的 Set。返回还没有做到的第一项，全部做到时返回 undefined
export function nextLesson(learned) {
  return LESSONS.find(({ id }) => !learned.has(id));
}

// labelKeys[index] 是玩家 index 的控件名称：{ steer, lift }，值是 locales.js 里的 key。learned[index] 是他已经做到的 id 的数组。
// 返回 { texts, learn, readLearned }：texts[index] 是玩家 index 的那一段；learn(index, id) 表示玩家 index 做到了 id；
// readLearned() 返回每个玩家做到的 id 的数组
export function addLessons(scene, labelKeys, learned, depth) {
  const { width, height } = TUNING.view;
  const { bankWidth } = TUNING.street;
  const widestText = bankWidth - 2 * SIDE_MARGIN - SIZES.playerMark - MARK_GAP;
  const lessons = labelKeys.map((labels, index) => {
    const left = index === 0 ? SIDE_MARGIN : width - bankWidth + SIDE_MARGIN;
    const text = addText(scene, left + SIZES.playerMark + MARK_GAP, height - BOTTOM_MARGIN, '', TEXT_SIZE).setOrigin(0, 1).setDepth(depth);
    const mark = addPlayerMark(scene, left + SIZES.playerMark / 2, 0, index).setDepth(depth);
    return { labels, text, mark, learned: new Set(learned[index]) };
  });

  const show = ({ labels, text, mark, learned: done }) => {
    const lesson = nextLesson(done);
    text.setVisible(lesson !== undefined);
    mark.setVisible(lesson !== undefined);
    if (lesson === undefined) return;
    text.setText(t(lesson.textKey, { control: t(labels[lesson.control]) }));
    fitWidth(text, TEXT_SIZE, widestText);
    mark.setY(text.getLeftCenter().y);
  };

  const learn = (index, id) => {
    if (!LESSONS.some((lesson) => lesson.id === id)) throw new Error(`Unknown lesson "${id}"`);
    if (lessons[index].learned.has(id)) return;
    lessons[index].learned.add(id);
    show(lessons[index]);
  };

  lessons.forEach(show);
  return { texts: lessons.map(({ text }) => text), learn, readLearned: () => lessons.map((lesson) => [...lesson.learned]) };
}
