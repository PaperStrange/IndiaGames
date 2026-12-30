// 从打开页面开始的全部局的计数，纯函数。每个 mode 有自己的一份：{ wins: [玩家 1 赢的局数, 玩家 2 赢的局数] }。每一局都有人赢
export const createTally = () => ({ wins: [0, 0] });

// 记下一局，leader 是赢的玩家编号。返回新的计数，传入的保持不变
export const recordRound = ({ wins }, leader) => ({ wins: wins.map((count, index) => count + (index === leader ? 1 : 0)) });

// 已经玩完的局数
export const roundsOf = ({ wins }) => wins[0] + wins[1];

// 下一局的编号与做猫的玩家：玩家 1 先做猫，之后每一局两个玩家交换角色
export const nextRoundOf = (tally) => ({ roundNumber: roundsOf(tally) + 1, catIndex: roundsOf(tally) % 2 });

// 计数保存在 Phaser 的 registry 里，所以它在各个画面之间保留，页面关闭之后什么也不留下
const keyOf = (mode) => `tally-${mode}`;
export const readTally = (registry, mode) => registry.get(keyOf(mode)) ?? createTally();
export const writeTally = (registry, mode, tally) => registry.set(keyOf(mode), tally);
