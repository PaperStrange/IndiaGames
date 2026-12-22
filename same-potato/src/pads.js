// gamepad 的按键属于哪个玩家。纯函数，不依赖 Phaser，标题、一局、暂停与结算画面都通过它读懂 gamepad。
// 编号都从 0 开始，与 Gamepad API 相同：pad.index 是 0 的 gamepad 显示给玩家时是 gamepad 1。
import { MODE_PLAYER_COUNTS } from './modes.js';

// 0 号按钮是 A（Xbox）或 ×（PlayStation）
export const PAD_ACT_BUTTON = 0;

// 返回玩家编号；别的按钮以及多出来的 gamepad 不属于任何玩家，返回 null
export function playerOfPadButton(padIndex, buttonIndex) {
  return buttonIndex === PAD_ACT_BUTTON && padIndex < MODE_PLAYER_COUNTS.duo ? padIndex : null;
}
