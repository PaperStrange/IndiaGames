// House lights 的玩家经过音量那一行的底板时，铃与伞的每种颜色与底板的对比度，平时与失去一条生命之后（alpha 0.7）。
// 最后几行是同一些颜色在 navy 上的对比度。数值由颜色计算得出，没有读取画面。
// 用法：STARTER=<templates/game-starter 的绝对路径> node plates.mjs
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';

const { houseLights } = await import(pathToFileURL(join(process.env.STARTER, 'src/looks/house-lights.js')).href);
const STRAY_LIGHTS = [0, 0.05, 0.1];
const ALPHAS = [1, 0.7, 0.5];
const channels = (color) => [1, 3, 5].map((at) => Number.parseInt(color.slice(at, at + 2), 16));
const linear = (value) => (value / 255 <= 0.04045 ? value / 255 / 12.92 : ((value / 255 + 0.055) / 1.055) ** 2.4);
const luminance = (values) => {
  const [r, g, b] = values.map(linear);
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};
const contrast = (first, second, strayLight) => (Math.max(first, second) + strayLight + 0.05) / (Math.min(first, second) + strayLight + 0.05);

for (const ground of ['grey', 'navy']) {
  for (const ink of ['coral', 'mint', 'cream']) {
    for (const alpha of ALPHAS) {
      const under = channels(houseLights.inks[ground]);
      const over = channels(houseLights.inks[ink]).map((value, at) => value * alpha + under[at] * (1 - alpha));
      const values = STRAY_LIGHTS.map((strayLight) => contrast(luminance(over), luminance(under), strayLight).toFixed(2));
      console.log(`${ink} on ${ground}, alpha ${alpha}: ${values.join(' | ')}`);
    }
  }
}
