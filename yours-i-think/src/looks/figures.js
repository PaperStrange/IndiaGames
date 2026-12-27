// 两个玩家的外形，slant 与 plain 共用，每个 look 用自己的 ink 画出它们。
// 玩家 1 用两条腿直立，玩家 2 又长又低、背上有一排骨板，两个外形不靠颜色也分得清。
// 图形面向右边，画在边长 FIGURE_SIZE 的正方形里，四周留出描边的位置
export const FIGURE_SIZE = 100;

const FIGURES = [
  {
    outline: [
      [44, 8], [80, 8], [88, 15], [88, 27], [66, 31], [66, 41], [80, 45], [78, 52], [67, 52], [67, 66], [62, 76], [66, 92], [50, 92],
      [48, 80], [44, 80], [44, 92], [28, 92], [31, 75], [20, 70], [7, 54], [26, 57], [37, 45], [41, 32], [39, 14],
    ],
    eye: { x: 67, y: 18 },
  },
  {
    outline: [
      [7, 62], [18, 54], [24, 48], [23, 34], [34, 42], [39, 27], [48, 39], [57, 27], [63, 42], [72, 36], [74, 47], [84, 42], [93, 49],
      [93, 59], [80, 65], [76, 70], [78, 84], [63, 84], [60, 73], [40, 73], [38, 84], [23, 84], [23, 71], [14, 68],
    ],
    eye: { x: 84, y: 51 },
  },
];

// rings 从外到内排列，每一项是 [ink, lineWidth]，都画在轮廓线上；body 是身体的 ink，eye 是眼睛的 ink
export function drawFigure(context, inks, index, { rings, body, eye }) {
  const { outline, eye: place } = FIGURES[index];
  context.lineJoin = 'round';
  context.beginPath();
  outline.forEach(([x, y], position) => (position === 0 ? context.moveTo(x, y) : context.lineTo(x, y)));
  context.closePath();
  context.fillStyle = inks[body];
  context.fill();
  for (const [ink, lineWidth] of rings) {
    context.strokeStyle = inks[ink];
    context.lineWidth = lineWidth;
    context.stroke();
  }
  context.fillStyle = inks[eye];
  context.beginPath();
  context.arc(place.x, place.y, 4.5, 0, Math.PI * 2);
  context.fill();
}
