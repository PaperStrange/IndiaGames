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
//   laneKind 只在有这种车道的街上出现，没有写时每条街都出现
//   sign     画在文字上面的图标的 texture，没有写时只有玩家的标记
//
//   walk     玩家带着自己这一端走了 WALK_LESSON_SECONDS
//   turn     两个人把玻璃顺着街，并排走过了一条卡车道（见 turn-watch.js）
//   lift     两个人一起举着，一辆车从下面开过
export const LESSONS = [
  { id: 'walk', control: 'steer', textKey: 'lessonWalk' },
  { id: 'turn', control: 'steer', textKey: 'lessonTurn', laneKind: 'truck', sign: 'turn-sign' },
  { id: 'lift', control: 'lift', textKey: 'lessonLift' },
];

export const WALK_LESSON_SECONDS = 0.6;

const TEXT_SIZE = 28;
const BOTTOM_MARGIN = 12;
const SIDE_MARGIN = 10;
// 有图标的时候，玩家的标记与图标各在中线的一侧
const SIGN_OFFSET = 44;

// 一条街上出现的教学，laneKinds 是它的车道的种类
export const lessonsOn = (laneKinds) => LESSONS.filter(({ laneKind }) => laneKind === undefined || laneKinds.includes(laneKind));

// learned 是已经做到的 id 的 Set。返回 lessons 里还没有做到的第一项，全部做到时返回 undefined
export function nextLesson(learned, lessons = LESSONS) {
  return lessons.find(({ id }) => !learned.has(id));
}

// labelKeys[index] 是玩家 index 的控件名称：{ steer, lift }，值是 locales.js 里的 key。learned[index] 是他已经做到的 id 的数组。
// laneKinds 是这条街的车道的种类。
// 返回 { texts, learn, readLearned }：texts[index] 是玩家 index 的那一段；learn(index, id) 表示玩家 index 做到了 id；
// readLearned() 返回每个玩家做到的 id 的数组
export function addLessons(scene, labelKeys, learned, laneKinds, depth) {
  const offered = lessonsOn(laneKinds);
  const { width, height } = TUNING.view;
  const { bankWidth } = TUNING.street;
  const widestText = bankWidth - 2 * SIDE_MARGIN;
  const lessons = labelKeys.map((labels, index) => {
    const x = index === 0 ? bankWidth / 2 : width - bankWidth / 2;
    const text = addText(scene, x, height - BOTTOM_MARGIN, '', TEXT_SIZE).setOrigin(0.5, 1).setAlign('center').setDepth(depth);
    const mark = addPlayerMark(scene, x, 0, index).setDepth(depth);
    const sign = scene.add.image(x + SIGN_OFFSET, 0, mark.texture.key).setDepth(depth).setVisible(false);
    return { x, labels, text, mark, sign, learned: new Set(learned[index]) };
  });

  const show = ({ x, labels, text, mark, sign, learned: done }) => {
    const lesson = nextLesson(done, offered);
    text.setVisible(lesson !== undefined);
    mark.setVisible(lesson !== undefined);
    sign.setVisible(lesson?.sign !== undefined);
    if (lesson === undefined) return;
    text.setText(t(lesson.textKey, { control: t(labels[lesson.control]) }));
    fitWidth(text, TEXT_SIZE, widestText);
    const top = text.getTopCenter().y;
    mark.setPosition(sign.visible ? x - SIGN_OFFSET : x, top - SIZES.playerMark / 2);
    if (sign.visible) sign.setTexture(lesson.sign).setY(top - sign.height / 2);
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
