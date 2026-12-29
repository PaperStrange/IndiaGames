// 一局里的玩家人数。mode id 是稳定的标识，与翻译后的文字无关
export const MODE_PLAYER_COUNTS = { duo: 2 };

// 标题画面提供的 mode，按显示顺序排列
export const OFFERED_MODES = ['duo'];
export const DEFAULT_MODE = 'duo';

// 每个 mode 显示给玩家的文字在 locales.js 里的 key
export const MODE_LABEL_KEYS = { duo: 'modeDuo' };

// 每个 mode 里每个玩家的操作说明，按玩家编号排列，值是 locales.js 里的 key
export const MODE_CONTROLS_KEYS = { duo: ['controlsPlayerOne', 'controlsPlayerTwo'] };
