import { addPlayerMark, addText, fitWidth, plateWithGround, SIZES } from './art.js';
import { t } from './i18n.js';
import { bySize } from './text-size.js';
import { TUNING } from './tuning.js';

// 每个玩家自己的教学：一行文字，显示在这个玩家那一侧，写着这个玩家自己的控件。
// 玩家自己做到了这一项，这一行就换成他还没有做到的下一项；全部做到之后，这一行消失。
// 一个玩家的动作只改变他自己的那一行。
// 换成新游戏时改写 LESSONS 与 locales.js 里的文字；scene 在玩家做到一项的时候调用 learn(index, id)。
// 一局分成几个阶段的游戏里，一项教学只在它的动作起作用的那个阶段显示。
//
//   id       这一项的名称
//   control  做到它要用的动作，src/controls.js 的 controlLabelKeys 给出这个动作的控件名称
//   textKey  locales.js 里的文字，{{control}} 是控件的名称
export const LESSONS = [
  { id: 'gather', control: 'steer', textKey: 'lessonGather' },
  { id: 'smash', control: 'dash', textKey: 'lessonSmash' },
];

// 两种版面（见 src/text-size.js），单位是 world 像素。y 是这一行的下边缘（originY 是 1）或者上边缘（originY 是 0）。
// large 里它在 HUD 与写着怎样才算赢的那一行的下面、画面的上半部分：前面的人的头会挡住画面的下半部分。
// 玩家、mote 与 shade 常常经过那里，所以它在 large 里有底板，它们从底板的下面经过
const LAYOUTS = {
  usual: { y: TUNING.view.height - 20, originY: 1, size: 32, hasPlate: false },
  large: { y: 264, originY: 0, size: 36, hasPlate: true },
};
// 标记的中心与文字左边缘之间的距离。文字向右移动 MARK_SHIFT，标记与文字一起处在这一侧的中央
const MARK_GAP = 28;
const MARK_SHIFT = (MARK_GAP + SIZES.playerMark / 2) / 2;
const SIDE_MARGIN = 12;
const LESSON_DEPTH = 10;

// learned 是已经做到的 id 的 Set。返回还没有做到的第一项，全部做到时返回 undefined
export function nextLesson(learned) {
  return LESSONS.find(({ id }) => !learned.has(id));
}

// labelKeys[index] 是玩家 index 的控件名称：{ steer, dash }，值是 locales.js 里的 key。
// 返回 { texts, learn, end }：texts[index] 是玩家 index 的那一行；learn(index, id) 表示玩家 index 做到了 id；
// end(index) 收起玩家 index 的那一行，用在他离开场地的时候
export function addLessons(scene, labelKeys) {
  const { y, originY, size, hasPlate } = bySize(LAYOUTS);
  const playerCount = labelKeys.length;
  // 只有一个玩家时不需要标记说明这一行属于谁
  const hasMark = playerCount > 1;
  // 标记与文字一起留在这个玩家那一侧，字体比较宽的机器上也是这样
  const widestText = TUNING.view.width / playerCount - 2 * SIDE_MARGIN - (hasMark ? 2 * MARK_SHIFT : 0);
  const lessons = labelKeys.map((labels, index) => {
    const x = (TUNING.view.width * (index + 0.5)) / playerCount + (hasMark ? MARK_SHIFT : 0);
    const text = addText(scene, x, y, '', size).setOrigin(0.5, originY).setDepth(LESSON_DEPTH);
    if (hasPlate) plateWithGround(text);
    const mark = hasMark ? addPlayerMark(scene, x, y, index).setDepth(LESSON_DEPTH) : null;
    return { labels, text, mark, learned: new Set() };
  });

  const end = (index) => {
    const { text, mark } = lessons[index];
    text.setVisible(false);
    mark?.setVisible(false);
  };

  const show = (index) => {
    const { labels, text, mark, learned } = lessons[index];
    const lesson = nextLesson(learned);
    if (lesson === undefined) {
      end(index);
      return;
    }
    text.setText(t(lesson.textKey, { control: t(labels[lesson.control]) }));
    fitWidth(text, size, widestText);
    const leftCenter = text.getLeftCenter();
    mark?.setPosition(leftCenter.x - MARK_GAP, leftCenter.y);
  };

  const learn = (index, id) => {
    const { text, learned } = lessons[index];
    if (!LESSONS.some((lesson) => lesson.id === id)) throw new Error(`Unknown lesson "${id}"`);
    if (learned.has(id)) return;
    learned.add(id);
    if (text.visible) show(index);
  };

  lessons.forEach((lesson, index) => show(index));
  return { texts: lessons.map(({ text }) => text), learn, end };
}
