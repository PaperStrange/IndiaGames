// 从打开页面开始的全部局的计数，纯函数。每个 mode 有自己的一份：{ wins: [玩家 1 赢的局数, 玩家 2 赢的局数], draws, lastLeader }。
// lastLeader 是最近一局赢的玩家编号，平局或者还没有玩过时是 null
export const createTally = () => ({ wins: [0, 0], draws: 0, lastLeader: null });

// 记下一局，leader 见 rules.js 的 roundResult。返回新的计数，传入的保持不变
export function recordRound({ wins, draws }, leader) {
  return {
    wins: wins.map((count, index) => count + (index === leader ? 1 : 0)),
    draws: draws + (leader === null ? 1 : 0),
    lastLeader: leader,
  };
}

// 已经玩完的局数，平局也算
export const roundsOf = ({ wins, draws }) => wins[0] + wins[1] + draws;

// 下一局的编号与先追的玩家：输的玩家先追，平局之后与第一局由随机决定
export const nextRoundOf = (tally) => ({
  roundNumber: roundsOf(tally) + 1,
  firstHunter: tally.lastLeader === null ? null : 1 - tally.lastLeader,
});

// 计数保存在 Phaser 的 registry 里，所以它在各个画面之间保留，页面关闭之后什么也不留下
const keyOf = (mode) => `tally-${mode}`;
export const readTally = (registry, mode) => registry.get(keyOf(mode)) ?? createTally();
export const writeTally = (registry, mode, tally) => registry.set(keyOf(mode), tally);
