// 围栏上留一个看得见的缺口,量规则在多宽时才漏灰:缺口宽度 = 两个笔端圆头之间的净距(纸页单位)
import { evaluate, point } from '../notebook-run/game/src/ink/engine.ts';

const PEN_RADIUS = 13;
const OFFSETS = Array.from({ length: 10 }, (_, i) => i);
const fence = (x, middle, gap) => {
  const half = gap / 2 + PEN_RADIUS;
  const corners = [[x, middle + half], [x, 390], [280, 390], [280, 150], [x, 150], [x, middle - half]];
  return { tool: 'draw', points: corners.map(([px, py]) => point(px, py)) };
};
for (const gap of [0, 1, 2, 4, 6, 8, 10, 12, 14]) {
  let leaks = 0;
  for (const dx of OFFSETS) for (const dy of OFFSETS) if (evaluate(1, [fence(565 + dx, 265 + dy, gap)]).reason === 'exposed') leaks += 1;
  console.log(JSON.stringify({ gap, leakShare: leaks / OFFSETS.length ** 2 }));
}
