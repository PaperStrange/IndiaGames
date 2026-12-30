import { addText, fitWidth } from './art.js';
import { t } from './i18n.js';
import { TUNING } from './tuning.js';

// 教学：一行文字，显示在画面的下边缘，写着玩家自己的控件。
// 玩家做到了这一项，这一行就换成还没有做到的下一项；全部做到之后，这一行消失。
// scene 在玩家做到一项的时候调用 learn(id)。
//
//   id       这一项的名称
//   control  做到它要用的动作，src/controls.js 的 CONTROL_LABELS 给出这个动作的控件名称
//   textKey  locales.js 里的文字，{{control}} 是控件的名称
export const LESSONS = [
  { id: 'cut', control: 'cut', textKey: 'lessonCut' },
  { id: 'turn', control: 'turn', textKey: 'lessonTurn' },
];

// 只在案板上出现某一种果子的时候才有用的教学：第一件 sealed，第一件现成的果子。玩家做到一次之后不再出现
export const BOARD_LESSONS = [
  { id: 'sealed', control: 'cut', textKey: 'lessonSealed' },
  { id: 'ready', control: 'cut', textKey: 'lessonReady' },
];

const TEXT_SIZE = 32;
const BOTTOM_MARGIN = 3;
// 左边留给柜台上的工具，右边留给 look 的名称
const SIDE_MARGIN = 240;
const LESSON_DEPTH = 10;

// learned 是已经做到的 id 的 Set。返回还没有做到的第一项，全部做到时返回 undefined
export function nextLesson(learned) {
  return LESSONS.find(({ id }) => !learned.has(id));
}

// labels 是玩家的控件名称，值是 locales.js 里的 key。learned 由调用的一方保存，所以做到的一项在下一夜不再出现
export function addLessons(scene, labels, learned) {
  const { width, height } = TUNING.view;
  const text = addText(scene, width / 2, height - BOTTOM_MARGIN, '', TEXT_SIZE).setOrigin(0.5, 1).setDepth(LESSON_DEPTH);

  // 有客人在等回答的时候是 { textKey, control, name }，其他时候是 null
  let question = null;
  // 案板上的果子：{ id, cuts }，id 是 BOARD_LESSONS 的一项，没有的时候是 null
  let board = null;

  const boardLesson = () => (board === null || learned.has(board.id) ? null : BOARD_LESSONS.find(({ id }) => id === board.id));

  const show = () => {
    const line = question ?? boardLesson() ?? nextLesson(learned);
    text.setVisible(line !== undefined);
    if (line === undefined) return;
    text.setText(t(line.textKey, { control: t(labels[line.control]), name: line.name, cuts: board?.cuts }));
    fitWidth(text, TEXT_SIZE, width - 2 * SIDE_MARGIN);
  };

  // 案板上的果子改变的时候调用
  const showBoard = (id, cuts) => {
    if (id === (board?.id ?? null)) return;
    board = id === null ? null : { id, cuts };
    show();
  };

  const learn = (id) => {
    if (![...LESSONS, ...BOARD_LESSONS].some((lesson) => lesson.id === id)) throw new Error(`Unknown lesson "${id}"`);
    if (learned.has(id)) return;
    learned.add(id);
    show();
  };

  // asker 是正在问的人：{ name, isFaced }，没有的时候是 null。
  // 这一行先说明转向这个人，转过去之后说明怎样选牌子；回答之后回到还没有做到的那一项
  const showQuestion = (asker) => {
    if (asker === null) question = null;
    else if (asker.isFaced) question = { textKey: 'lessonAnswer', control: 'answer', name: asker.name };
    else question = { textKey: 'lessonTurnToAnswer', control: 'turn', name: asker.name };
    show();
  };

  show();
  return { text, learn, show, showQuestion, showBoard };
}
