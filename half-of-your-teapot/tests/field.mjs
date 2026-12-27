// 一局的状态换成 bot 看到的场地，形状见 src/bots.js。单元测试与 measure-rounds.mjs 使用它；浏览器检查用 game.mjs 的 describeRound
import { isBumping, pieceCount } from '../src/rules.js';

export const describeField = ({ stepCount, players, honey }) => ({
  stepCount,
  players: players.map((player) => ({ ...player, isBumping: isBumping(player), score: pieceCount(player) })),
  honey,
});
