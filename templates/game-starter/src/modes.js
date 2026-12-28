// 一局里的玩家人数。mode id 是稳定的标识，与翻译后的文字无关
export const MODE_PLAYER_COUNTS = { solo: 1, duo: 2 };

// 标题画面让玩家选择的 mode，按显示顺序排列。
// 只写一个 mode 时（例如 ['duo']），标题画面不显示选择，每一局都用这个 mode
export const OFFERED_MODES = ['solo', 'duo'];

// 标题画面打开的时候已经选中的 mode，它后面的演示也用这个 mode：提供的 mode 里玩家最多的一个
export const DEFAULT_MODE = OFFERED_MODES.reduce((most, mode) => (MODE_PLAYER_COUNTS[mode] > MODE_PLAYER_COUNTS[most] ? mode : most));

// 每个 mode 显示给玩家的文字在 locales.js 里的 key
export const MODE_LABEL_KEYS = { solo: 'modeSolo', duo: 'modeDuo' };

// 每个 mode 里每个玩家的操作说明，按玩家编号排列，值是 locales.js 里的 key
export const MODE_CONTROLS_KEYS = { solo: ['controls'], duo: ['controlsPlayerOne', 'controlsPlayerTwo'] };

// 每个 mode 里怎样才算赢，值是 locales.js 里的 key。这一句在一局进行的时候写在时钟下面，在结算画面上写在成绩下面，每一个 build 都有它。
// session build 的标题画面不解释游戏，所以玩家在这里读到目标
export const MODE_GOAL_KEYS = { solo: 'goalSolo', duo: 'goalDuo' };
