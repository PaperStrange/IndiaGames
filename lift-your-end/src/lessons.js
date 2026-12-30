import { addPlayerMark, addText, fitWidth, PALETTE, SIZES } from './art.js';
import { t } from './i18n.js';
import { prefersReducedMotion } from './motion.js';
import { HINTS, TUNING } from './tuning.js';

// 每个玩家自己的教学：一段文字，在他开局时那一侧路边的下部，写着他自己的控件。
// 他做到了这一项，文字就换成他还没有做到的下一项；全部做到之后消失。做到了的项目在这次坐下来的以后各局里不再显示，
// 直到同一种错误在一局里第二次打碎玻璃：那时它再次出现，直到再做到一次。
//
//   id       这一项的名称
//   control  做到它要用的动作，CONTROL_LABEL_KEYS 给出这个动作的控件名称
//   textKey  locales.js 里的文字，{{control}} 是控件的名称
//
//   laneKind 只在有这种车道的街上出现，没有写时每条街都出现
//   sign     画在文字上面的图标的 texture，没有写时只有玩家的标记
//   second   这一项的后一半：{ textKey, sign }，前一半做到之后代替它
//
//   walk     玩家带着自己这一端走了 WALK_LESSON_SECONDS
//   turn     两个人把玻璃顺着街，并排走过了一条卡车道，然后转回去过小汽车道（见 turn-watch.js）
//   lift     两个人一起举着，一辆车从下面开过
export const LESSONS = [
  { id: 'walk', control: 'steer', textKey: 'lessonWalk' },
  { id: 'turn', control: 'steer', textKey: 'lessonTurn', laneKind: 'truck', sign: 'lane-sign-truck',second: { textKey: 'lessonTurnBack', sign: 'lane-sign-car' } },
  { id: 'lift', control: 'lift', textKey: 'lessonLift' },
];

// 只在被车碰到两次之后出现，送到一块玻璃之后消失
export const GAP_LESSON = { id: 'gap', control: 'steer', textKey: 'lessonGap' };
const ALL_LESSONS = [...LESSONS, GAP_LESSON];

export const WALK_LESSON_SECONDS = 0.6;

// 每种打碎的原因由哪一项教学解决
const LESSON_FOR_CAUSE = { low: 'lift', slide: 'lift', worker: 'gap', tall: 'turn' };

// counts 是 { 教学的 id: 从上一次再次出现之后打碎的次数 }，纯函数。返回新的 counts，以及此刻要再次出现的教学，没有时是 null
export function countSmash(counts, cause) {
  const id = LESSON_FOR_CAUSE[cause];
  const count = (counts[id] ?? 0) + 1;
  const isRecalled = count === HINTS.smashesToRecall;
  return { counts: { ...counts, [id]: isRecalled ? 0 : count }, recalledId: isRecalled ? id : null };
}

const TEXT_SIZE = 28;
const BOTTOM_MARGIN = 12;
const SIDE_MARGIN = 10;
// 有图标的时候，玩家的标记与图标各在中线的一侧
const SIGN_OFFSET = 44;
// 两个人站着不动的时候，教学四周的边框
const FRAME = { margin: 4, lineWidth: 5, blinkMilliseconds: 400 };

// 一条街上出现的教学，laneKinds 是它的车道的种类
export const lessonsOn = (laneKinds) => LESSONS.filter(({ laneKind }) => laneKind === undefined || laneKinds.includes(laneKind));

// learned 是已经做到的 id 的 Set。返回 lessons 里还没有做到的第一项，全部做到时返回 undefined
export function nextLesson(learned, lessons = LESSONS) {
  return lessons.find(({ id }) => !learned.has(id));
}

// labelKeys[index] 是玩家 index 的控件名称：{ steer, lift }，值是 locales.js 里的 key。learned[index] 是他已经做到的 id 的数组。
// laneKinds 是这条街的车道的种类。返回：
//   texts               texts[index] 是玩家 index 的那一段
//   learn(index, id)    玩家 index 做到了 id
//   recall(id)          做到过 id 的玩家再次看到它；gap 每个玩家都看到，正在看转玻璃的教学的人除外
//   showSecond(isSecond) turn 显示它的后一半，还是前一半
//   showWaiting(isWaiting) 当前的教学开始或停止闪动；减少动态效果时，闪动换成静止的边框
//   showOnlyWalk(player) 只有这个玩家看到教学，而且是走路的那一项；null 换回每个玩家自己的下一项
//   readLearned()       每个玩家做到的 id 的数组
export function addLessons(scene, labelKeys, learned, laneKinds, depth) {
  const offered = lessonsOn(laneKinds);
  const { width, height } = TUNING.view;
  const { bankWidth } = TUNING.street;
  const widestText = bankWidth - 2 * SIDE_MARGIN;
  let isSecondHalf = false;
  let waits = false;
  let onlyWalker = null;
  const frame = scene.add.graphics().setDepth(depth).setVisible(false);
  let blinking = null;

  const lessons = labelKeys.map((labels, index) => {
    const x = index === 0 ? bankWidth / 2 : width - bankWidth / 2;
    const text = addText(scene, x, height - BOTTOM_MARGIN, '', TEXT_SIZE).setOrigin(0.5, 1).setAlign('center').setDepth(depth);
    const mark = addPlayerMark(scene, x, 0, index).setDepth(depth);
    const sign = scene.add.image(x + SIGN_OFFSET, 0, mark.texture.key).setDepth(depth).setVisible(false);
    return { index, x, labels, text, mark, sign, learned: new Set(learned[index]), recalled: null };
  });

  const drawFrame = () => {
    frame.clear();
    frame.lineStyle(FRAME.lineWidth, PALETTE.control);
    for (const { text, mark, sign } of lessons.filter((lesson) => lesson.text.visible)) {
      const { left, right, bottom } = text.getBounds();
      const top = (sign.visible ? sign : mark).getBounds().top;
      const { margin } = FRAME;
      frame.strokeRect(left - margin, top - margin, right - left + margin * 2, bottom - top + margin * 2);
    }
  };

  const lessonFor = ({ index, learned: done, recalled }) => {
    if (onlyWalker !== null) return index === onlyWalker ? LESSONS[0] : undefined;
    return recalled ?? nextLesson(done, offered);
  };

  const show = (shown) => {
    const { x, labels, text, mark, sign } = shown;
    const lesson = lessonFor(shown);
    const half = isSecondHalf ? (lesson?.second ?? lesson) : lesson;
    text.setVisible(lesson !== undefined);
    mark.setVisible(lesson !== undefined);
    sign.setVisible(half?.sign !== undefined);
    if (lesson !== undefined) {
      text.setText(t(half.textKey, { control: t(labels[lesson.control]) }));
      fitWidth(text, TEXT_SIZE, widestText);
      const top = text.getTopCenter().y;
      mark.setPosition(sign.visible ? x - SIGN_OFFSET : x, top - SIZES.playerMark / 2);
      if (sign.visible) sign.setTexture(half.sign).setY(top - sign.height / 2);
    }
    if (waits) drawFrame();
  };

  const learn = (index, id) => {
    if (!ALL_LESSONS.some((lesson) => lesson.id === id)) throw new Error(`Unknown lesson "${id}"`);
    const lesson = lessons[index];
    const isRecalled = lesson.recalled?.id === id;
    if (id !== GAP_LESSON.id && lesson.learned.has(id) && !isRecalled) return;
    if (id !== GAP_LESSON.id) lesson.learned.add(id);
    if (isRecalled) lesson.recalled = null;
    show(lesson);
  };

  const recall = (id) => {
    const recalled = ALL_LESSONS.find((lesson) => lesson.id === id);
    for (const lesson of lessons) {
      if (id !== GAP_LESSON.id && !lesson.learned.has(id)) continue;
      // 卡车之间没有放得下整块玻璃的空当，所以等空当的那一句不代替转玻璃的教学
      if (id === GAP_LESSON.id && lessonFor(lesson)?.id === 'turn') continue;
      lesson.recalled = recalled;
      show(lesson);
    }
  };

  const showSecond = (isSecond) => {
    if (isSecond === isSecondHalf) return;
    isSecondHalf = isSecond;
    lessons.forEach(show);
  };

  const showOnlyWalk = (player) => {
    if (player === onlyWalker) return;
    onlyWalker = player;
    lessons.forEach(show);
  };

  const showWaiting = (isWaiting) => {
    if (isWaiting === waits) return;
    waits = isWaiting;
    blinking?.remove();
    blinking = null;
    frame.setVisible(waits).setAlpha(1);
    if (!waits) return;
    drawFrame();
    if (!prefersReducedMotion()) blinking = scene.tweens.add({ targets: frame, alpha: 0, duration: FRAME.blinkMilliseconds, yoyo: true, repeat: -1 });
  };

  lessons.forEach(show);
  return { texts: lessons.map(({ text }) => text), frame, learn, recall, showSecond, showOnlyWalk, showWaiting, readLearned: () => lessons.map((lesson) => [...lesson.learned]) };
}
