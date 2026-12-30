// 玩家在系统设置里要求减少动态效果时返回 true。全部 scene 都通过这个函数读取这项设置。
export function prefersReducedMotion() {
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

// 提示文字慢慢变暗再变亮的 tween，标题画面与账本使用同一个。最暗的时候它在亮的木头上仍然有 4.5 比 1
export const PULSE = { alpha: 0.75, duration: 700, yoyo: true, repeat: -1 };
