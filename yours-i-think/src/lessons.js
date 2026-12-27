import { addPlayerMark, addText, fitWidth, SIZES } from './art.js';
import { t } from './i18n.js';
import { TUNING } from './tuning.js';

// 每个玩家自己的教学：一行文字，显示在这个玩家那一侧的下边缘，写着这个玩家自己的控件。
// 玩家自己做到了这一项，这一行就换成他还没有做到的下一项；全部做到之后，这一行消失。
// 一个玩家的动作只改变他自己的那一行。run 在几秒之后也算做到，所以站着不动的玩家也会读到 slap。
// scene 在玩家做到一项的时候调用 learn(index, id)。
//
//   id       这一项的名称：run 自己走了一段路；slap 自己把影子传了出去；away 走开了，石头没有砸到自己
//   control  做到它要用的动作，src/controls.js 的 controlLabelKeys 给出这个动作的控件名称
//   textKey  locales.js 里的文字，{{control}} 是控件的名称
export const LESSONS = [
  { id: 'run', control: 'steer', textKey: 'lessonRun' },
  { id: 'slap', control: 'slap', textKey: 'lessonSlap' },
  { id: 'away', control: 'steer', textKey: 'lessonAway' },
];

const TEXT_SIZE = 32;
const BOTTOM_MARGIN = 20;
// 标记的中心与文字左边缘之间的距离。文字向右移动 MARK_SHIFT，标记与文字一起处在这一侧的中央
const MARK_GAP = 28;
const MARK_SHIFT = (MARK_GAP + SIZES.playerMark / 2) / 2;
const SIDE_MARGIN = 12;

// learned 是已经做到的 id 的 Set。返回还没有做到的第一项，全部做到时返回 undefined
export function nextLesson(learned) {
  return LESSONS.find(({ id }) => !learned.has(id));
}

// player 是 round.players 的一项，elapsedSeconds 是一局开始之后的时间。返回这个玩家此刻做到了的 id
export function learnedLessons({ walkedDistance, passes, escapes }, elapsedSeconds, { lesson }) {
  const isLearned = {
    run: walkedDistance >= lesson.walkDistance || elapsedSeconds >= lesson.runSeconds,
    slap: passes > 0,
    away: escapes > 0,
  };
  return LESSONS.map(({ id }) => id).filter((id) => isLearned[id]);
}

// labelKeys[index] 是玩家 index 的控件名称：{ steer, slap }，值是 locales.js 里的 key。
// 返回 { texts, learn }：texts[index] 是玩家 index 的那一行；learn(index, id) 表示玩家 index 做到了 id
export function addLessons(scene, labelKeys) {
  const { width, height } = TUNING.view;
  const playerCount = labelKeys.length;
  // 标记与文字一起留在这个玩家那一侧，字体比较宽的机器上也是这样
  const widestText = width / playerCount - 2 * SIDE_MARGIN - 2 * MARK_SHIFT;
  const lessons = labelKeys.map((labels, index) => {
    const x = (width * (index + 0.5)) / playerCount + MARK_SHIFT;
    const text = addText(scene, x, height - BOTTOM_MARGIN, '', TEXT_SIZE, 'other').setOrigin(0.5, 1);
    const mark = addPlayerMark(scene, x, text.y, index);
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
    fitWidth(text, TEXT_SIZE, widestText);
    const { x, y } = text.getLeftCenter();
    mark.setPosition(x - MARK_GAP, y);
  };

  const learn = (index, id) => {
    const { text, learned } = lessons[index];
    if (!LESSONS.some((lesson) => lesson.id === id)) throw new Error(`Unknown lesson "${id}"`);
    if (learned.has(id)) return;
    learned.add(id);
    if (text.visible) show(index);
  };

  lessons.forEach((lesson, index) => show(index));
  return { texts: lessons.map(({ text }) => text), learn };
}
