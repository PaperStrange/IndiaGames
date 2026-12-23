// 一局里的玩家人数。mode id 是稳定的标识，与翻译后的文字无关
export const MODE_PLAYER_COUNTS = { solo: 1, duo: 2 };

// 标题画面让玩家选择的 mode，按显示顺序排列，第一个是默认值。
// 只写一个 mode 时（例如 ['duo']），标题画面不显示选择，每一局都用这个 mode
export const OFFERED_MODES = ['solo', 'duo'];

// 标题画面后面的演示使用提供的 mode 里玩家最多的一个
export const DEMO_MODE = OFFERED_MODES.reduce((most, mode) => (MODE_PLAYER_COUNTS[mode] > MODE_PLAYER_COUNTS[most] ? mode : most));

// 每个 mode 显示给玩家的文字在 locales.js 里的 key
export const MODE_LABEL_KEYS = { solo: 'modeSolo', duo: 'modeDuo' };
