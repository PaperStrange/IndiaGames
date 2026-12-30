// 中间那滴汗珠的中心与被追的动物的中心之间的距离，art.js 用它画 'runner-drops'
export const DROP_DISTANCE = 86;
// 中间那滴汗珠的中心留在这个范围里（world 像素）：左右是画面，上面是 HUD，下面是教学
const DROP_RANGE = { left: 24, right: 1256, top: 130, bottom: 690 };

const clamp = (value, lowest, highest) => Math.min(highest, Math.max(lowest, value));

// 汗珠的 texture 应有的中心。direction 是从追的动物到被追的动物的方向，单位是弧度。
// 动物靠近画面的边缘时，汗珠向里移动，画在动物的上面
export function placeDrops({ x, y }, direction) {
  const middleX = x + DROP_DISTANCE * Math.cos(direction);
  const middleY = y + DROP_DISTANCE * Math.sin(direction);
  return {
    x: x + (clamp(middleX, DROP_RANGE.left, DROP_RANGE.right) - middleX),
    y: y + (clamp(middleY, DROP_RANGE.top, DROP_RANGE.bottom) - middleY),
  };
}
