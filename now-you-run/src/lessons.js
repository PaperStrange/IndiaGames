import { addPlayerMark, addText, fitWidth, PLAYER_LOOKS, SIZES } from './art.js';
import { t } from './i18n.js';
import { TUNING } from './tuning.js';

// 每个玩家自己的教学：一行文字，显示在这个玩家那一侧的下边缘，写着这个玩家自己的控件。
// 这一行符合玩家此刻的角色：追的玩家读到怎样抓住对手，别的时候读到怎样反过来追。
// 玩家自己做到了这一项，这一行就换成他还没有做到的下一项；这个角色的全部做到之后，这一行消失。
// 一个玩家的动作与角色只改变他自己的那一行。
//
//   id       这一项的名称
//   role     'hunter' 只在玩家追的时候显示，'free' 只在他没有追的时候显示，'any' 一直可以显示
//   control  做到它要用的动作，src/controls.js 的 KEY_LABEL_KEYS 给出这个动作的按键名称
//   textKey  locales.js 里的文字，{{control}} 是按键的名称
export const LESSONS = [
  { id: 'turn', role: 'free', control: 'steer', textKey: 'lessonTurn' },
  { id: 'catch', role: 'hunter', control: 'steer', textKey: 'lessonCatch' },
  { id: 'pounce', role: 'any', control: 'dash', textKey: 'lessonPounce' },
];

const TEXT_SIZE = 32;
const BOTTOM_MARGIN = 20;
// 标记的中心与文字左边缘之间的距离。文字向右移动 MARK_SHIFT，标记与文字一起处在这一侧的中央
const MARK_GAP = 28;
const MARK_SHIFT = (MARK_GAP + SIZES.playerMark / 2) / 2;
const SIDE_MARGIN = 12;
const LESSON_DEPTH = 10;

// learned 是已经做到的 id 的 Set，isHunter 表示玩家此刻在追。返回这个角色还没有做到的第一项，全部做到时返回 undefined
export function nextLesson(learned, isHunter) {
  const role = isHunter ? 'hunter' : 'free';
  return LESSONS.find((lesson) => (lesson.role === 'any' || lesson.role === role) && !learned.has(lesson.id));
}

// labelKeys[index] 是玩家 index 的按键名称：{ steer, dash }，值是 locales.js 里的 key。
// 返回 { texts, follow, learn, learned }：texts[index] 是玩家 index 的那一行；follow(hunter, animals) 让每一行符合此刻的角色，
// 标记换成玩家此刻的动物。hunter 是正在追的玩家编号，没有人追时是 null；animals[index] 是玩家 index 的动物；learn(index, id) 表示玩家 index 做到了 id；
// learned(index) 是玩家 index 已经做到的全部 id
export function addLessons(scene, labelKeys) {
  const { width, height } = TUNING.view;
  const playerCount = labelKeys.length;
  // 只有一个玩家时不需要标记说明这一行属于谁
  const hasMark = playerCount > 1;
  // 标记与文字一起留在这个玩家那一侧，字体比较宽的机器上也是这样
  const widestText = width / playerCount - 2 * SIDE_MARGIN - (hasMark ? 2 * MARK_SHIFT : 0);
  const lessons = labelKeys.map((labels, index) => {
    const x = (width * (index + 0.5)) / playerCount + (hasMark ? MARK_SHIFT : 0);
    const text = addText(scene, x, height - BOTTOM_MARGIN, '', TEXT_SIZE).setOrigin(0.5, 1).setDepth(LESSON_DEPTH);
    const mark = hasMark ? addPlayerMark(scene, x, text.y, index).setDepth(LESSON_DEPTH) : null;
    return { labels, text, mark, learned: new Set(), isHunter: false, shownId: null };
  });

  const show = (index) => {
    const lesson = lessons[index];
    const { labels, text, mark, learned, isHunter } = lesson;
    const next = nextLesson(learned, isHunter);
    text.setVisible(next !== undefined);
    mark?.setVisible(next !== undefined);
    // 每一步都会来到这里，文字相同的时候不重新画
    if (next === undefined || next.id === lesson.shownId) return;
    lesson.shownId = next.id;
    text.setText(t(next.textKey, { control: t(labels[next.control]) }));
    fitWidth(text, TEXT_SIZE, widestText);
    const { x, y } = text.getLeftCenter();
    mark?.setPosition(x - MARK_GAP, y);
  };

  const follow = (hunter, animals) => {
    lessons.forEach((lesson, index) => {
      lesson.isHunter = hunter === index;
      show(index);
      const look = PLAYER_LOOKS[index][animals[index]].normal;
      if (lesson.mark !== null && lesson.mark.texture.key !== look) lesson.mark.setTexture(look);
    });
  };

  const learn = (index, id) => {
    if (!LESSONS.some((lesson) => lesson.id === id)) throw new Error(`Unknown lesson "${id}"`);
    lessons[index].learned.add(id);
    show(index);
  };

  return { texts: lessons.map(({ text }) => text), follow, learn, learned: (index) => [...lessons[index].learned] };
}
