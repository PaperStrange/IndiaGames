// 玩家在系统设置里要求减少动态效果时返回 true。全部 scene 都通过这个函数读取这项设置。
export function prefersReducedMotion() {
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}
