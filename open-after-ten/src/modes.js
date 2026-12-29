// 一局里的玩家人数。mode id 是稳定的标识，与翻译后的文字无关。这个游戏由一个人玩
export const MODE_PLAYER_COUNTS = { solo: 1 };

export const OFFERED_MODES = ['solo'];

// 怎样才算赢，值是 locales.js 里的 key。这一句在一局进行的时候写在时钟下面，在结算画面上写在成绩下面，每一个 build 都有它。
// session build 的标题画面不解释游戏，所以玩家在这里读到目标
export const MODE_GOAL_KEYS = { solo: 'goalSolo' };
