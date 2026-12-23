// 三个 look 里每一对颜色的对比度：没有杂散光，以及杂散光是白色亮度的 5% 与 10%
// 用法：STARTER=<templates/game-starter 的绝对路径> node pairs.mjs
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';

const fromStarter = (file) => import(pathToFileURL(join(process.env.STARTER, file)).href);
const { houseLights } = await fromStarter('src/looks/house-lights.js');
const { plain } = await fromStarter('src/looks/plain.js');
const { slant } = await fromStarter('src/looks/slant.js');

const VEILS = [0, 0.05, 0.1];
const channels = (color) => [1, 3, 5].map((at) => Number.parseInt(color.slice(at, at + 2), 16));
const linear = (value) => (value / 255 <= 0.04045 ? value / 255 / 12.92 : ((value / 255 + 0.055) / 1.055) ** 2.4);
const luminance = (color) => {
  const [r, g, b] = channels(color).map(linear);
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};
const contrast = (first, second, veil) => (Math.max(first, second) + veil + 0.05) / (Math.min(first, second) + veil + 0.05);
const half = (over, under, alpha = 0.5) => {
  const mixed = channels(over).map((value, at) => Math.round(value * alpha + channels(under)[at] * (1 - alpha)));
  return `#${mixed.map((value) => value.toString(16).padStart(2, '0')).join('')}`;
};
const show = (name, first, second) =>
  console.log(`  ${name.padEnd(44)} ${VEILS.map((veil) => contrast(luminance(first), luminance(second), veil).toFixed(2).padStart(6)).join('')}`);

for (const look of [plain, slant, houseLights]) {
  console.log(`${look.id}: 0, 5%, 10%`);
  const { inks, roles, texts } = look;
  for (const [role, { ink, plate }] of Object.entries(texts)) show(`text ${role}: ${ink} on ${plate ?? roles.ground}`, inks[ink], inks[plate ?? roles.ground]);
  const names = Object.keys(inks);
  for (const [at, first] of names.entries()) {
    for (const second of names.slice(at + 1)) {
      const value = contrast(luminance(inks[first]), luminance(inks[second]), 0);
      if (value >= 2.5) show(`${first} / ${second}`, inks[first], inks[second]);
    }
  }
  const ground = inks[roles.ground];
  for (const ink of names) for (const alpha of [0.5, 0.65, 0.75]) show(`${ink} at alpha ${alpha} on ${roles.ground}`, half(inks[ink], ground, alpha), ground);
}
