// 一局里的玩家人数。mode id 是稳定的标识，与翻译后的文字无关。
// 每次成交都需要一个邻居，所以这个游戏只有两个玩家的 mode
export const MODE_PLAYER_COUNTS = { duo: 2 };

// 标题画面提供的 mode，第一个是默认值
export const OFFERED_MODES = ['duo'];

// 每个 mode 显示给玩家的文字在 locales.js 里的 key
export const MODE_LABEL_KEYS = { duo: 'modeDuo' };
