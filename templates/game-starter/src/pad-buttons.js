// gamepad 的每个按钮在每个画面上做什么。README 的表格与 tests/pad-buttons.test.mjs 使用同样的内容。
//
// 按钮在浏览器的 standard mapping 里的编号：act 是 A（Xbox）或 ×（PlayStation），back 是 B 或 ○，start 是 Menu 或 Options。
// 其余的按钮都叫 other
const PAD_BUTTON_NAMES = { 0: 'act', 1: 'back', 9: 'start' };

export const padButtonName = (button) => PAD_BUTTON_NAMES[button] ?? 'other';

// 外层的 key 是 scene，里层的 key 是按钮的名称，值是这个 scene 交给 controls.js 的 listenToPads 的一个动作，
// null 是没有作用的按钮。第一次拿起 gamepad 的人会按任何一个按钮，所以标题画面上只有 back 不是开始
const SCREENS = {
  title: { act: 'ready', back: null, start: 'ready', other: 'ready' },
  play: { act: 'act', back: null, start: 'pause', other: null },
  pause: { act: 'resume', back: 'leave', start: 'resume', other: null },
  over: { act: 'again', back: 'leave', start: 'again', other: 'again' },
};

// 按文字的尺寸（见 src/text-size.js）选择。large 的结算画面一直停留到介绍游戏的人按 T 键，所以 gamepad 在那里没有作用
export const PAD_ACTIONS = {
  usual: SCREENS,
  large: { ...SCREENS, over: { act: null, back: null, start: null, other: null } },
};
