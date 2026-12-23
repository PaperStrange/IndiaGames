// 文字的尺寸是 large 时，哪些文字由坐在房间里的观众来读。layout-browser.mjs 用它检查字号，look-browser.mjs 用它检查对比度。
// 换成新游戏时改写这里的 key。
import { resources } from '../src/locales.js';

// 只有坐在屏幕前面的人才需要的文字：选择与控件，值是 locales.js 里的 key；再加上版本号与暂停控件的图形。
// 其余的每一段文字都是给观众读的
const NEAR_TEXT_KEYS = ['modeSolo', 'modeDuo', 'language', 'textSize', 'fullScreen', 'toTitle', 'volume'];
const NEAR_WORDS = /^(v\d.*|II)$/;
// 解释一局怎么玩的文字，观众也要读到它，它写着控件的名称，所以比别的文字长
const LESSON_TEXT_KEYS = ['lessonGather', 'lessonSmash'];

// 字号的下限，单位是 world 像素，画面的高度是 720。any 适用于 large 里的每一段文字，room 适用于教学以外观众要读的文字。
// 它们是团队自己的约定，来自关于标志与幻灯片的资料，没有一个来源谈到游戏，也没有一个来源给出日文与中文的数值；
// 真正的答案由人站在房间后面给出
export const SMALLEST_LARGE_TEXTS = { any: 32, room: 56 };

// words 是不是 locales.js 里 key 的文字，{{placeholder}} 的位置可以是任何内容
function isTextOf(words, lang, key) {
  const parts = resources[lang].translation[key].split(/\{\{\w+\}\}/);
  return words.startsWith(parts[0]) && words.endsWith(parts.at(-1));
}

const isOneOf = (words, lang, keys) => keys.some((key) => isTextOf(words, lang, key));

export const isLesson = (words, lang) => isOneOf(words, lang, LESSON_TEXT_KEYS);

export const isForRoom = (words, lang) => !NEAR_WORDS.test(words) && !isOneOf(words, lang, NEAR_TEXT_KEYS);

// 这一段文字在 large 里的字号的下限
export const smallestSizeOf = (words, lang) => SMALLEST_LARGE_TEXTS[isForRoom(words, lang) && !isLesson(words, lang) ? 'room' : 'any'];
