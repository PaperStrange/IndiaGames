// 一局里有几个人。在场地上跑的总是两个动物，人不够的时候 seat 2 由电脑操作。mode id 是稳定的标识，与翻译后的文字无关
export const MODE_PLAYER_COUNTS = { solo: 1, duo: 2 };

// 标题画面让玩家选择的 mode，按显示顺序排列。
// 只写一个 mode 时，标题画面不显示选择，每一局都用这个 mode
export const OFFERED_MODES = ['solo', 'duo'];

// 标题画面打开的时候已经选中的 mode：提供的 mode 里人最多的一个
export const DEFAULT_MODE = OFFERED_MODES.reduce((most, mode) => (MODE_PLAYER_COUNTS[mode] > MODE_PLAYER_COUNTS[most] ? mode : most));

// 每个 mode 显示给玩家的文字在 locales.js 里的 key
export const MODE_LABEL_KEYS = { solo: 'modeSolo', duo: 'modeDuo' };

// 每个 mode 里每个人的操作说明，按玩家编号排列，值是 locales.js 里的 key
export const MODE_CONTROLS_KEYS = { solo: ['controlsSolo'], duo: ['controlsPlayerOne', 'controlsPlayerTwo'] };

// 每个 mode 里怎样才算赢，值是 locales.js 里的 key。这一句在一局进行的时候写在时钟下面，在结算画面上写在成绩下面，每一个 build 都有它。
// session build 的标题画面不解释游戏，所以玩家在这里读到目标
export const MODE_GOAL_KEYS = { solo: 'goal', duo: 'goal' };

// 这个 seat 由电脑操作
export const isComputer = (mode, index) => index >= MODE_PLAYER_COUNTS[mode];

// 玩家 index 的名称，text 是 i18n.js 的 t。short 用在一局进行的时候，full 用在结算画面
export const shortNameOf = (text, mode, index) => (isComputer(mode, index) ? text('computerShort') : text('playerShort', { number: index + 1 }));
export const fullNameOf = (text, mode, index) => (isComputer(mode, index) ? text('computerName') : text('playerName', { number: index + 1 }));
