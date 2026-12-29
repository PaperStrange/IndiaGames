// 自动操作的玩家，纯函数：看到一局的状态（形状见 rules.js），返回这一刻的操作，不依赖 Phaser。
// 返回的操作是 { x, y, act }：x 与 y 是 -1、0 或 1，表示按一次方向键；act 为 true 时按一次刀。
import { canCut, isGlowUnderKnife } from './rules.js';
import { TUNING } from './tuning.js';

const REST = { x: 0, y: 0, act: false };

// 光在刀下面的时候切
export const cutOnGlow = (round) => ({ ...REST, act: canCut(round) && isGlowUnderKnife(round, TUNING) });

// 什么也不做
export const waitOnly = () => REST;
