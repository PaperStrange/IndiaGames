// 一局里的玩家人数。mode id 是稳定的标识，与翻译后的文字无关。这个游戏只有两个玩家的 mode
export const MODE_PLAYER_COUNTS = { duo: 2 };

// 标题画面提供的 mode。检查与 scripts/capture-play.mjs 读取这个列表
export const OFFERED_MODES = ['duo'];

// 每一局使用的 mode
export const DEFAULT_MODE = OFFERED_MODES[0];

// 每个 mode 显示给玩家的文字在 locales.js 里的 key
export const MODE_LABEL_KEYS = { duo: 'modeDuo' };

// 每个 mode 里每个玩家的操作说明，按玩家编号排列，值是 locales.js 里的 key
export const MODE_CONTROLS_KEYS = { duo: ['controlsPlayerOne', 'controlsPlayerTwo'] };

// 每个 mode 里怎样才算赢，值是 locales.js 里的 key。这一句在一局进行的时候写在时钟下面，在结算画面上写在成绩下面，每一个 build 都有它。
// session build 的标题画面不解释游戏，所以玩家在这里读到目标
export const MODE_GOAL_KEYS = { duo: 'goalDuo' };
