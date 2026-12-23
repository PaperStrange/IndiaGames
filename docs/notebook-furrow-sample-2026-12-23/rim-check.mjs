// 线两侧连续的暗带：对比不低于 3 : 1、宽度不少于 1 CSS px；光的检查也在这里用于样张。用法：node rim-check.mjs
import { launch, serve } from './serve.mjs';
import { openSample } from './open.mjs';

const MIN_CONTRAST = 3;
const MIN_BAND_CSS_PX = 1;
const PAPER = [231, 229, 222];
const luminance = (rgb) => rgb.map((value) => value / 255).map((value) => (value <= 0.04045 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4)).reduce((sum, value, channel) => sum + value * [0.2126, 0.7152, 0.0722][channel], 0);
const contrast = (rgb) => (luminance(PAPER) + 0.05) / (luminance(rgb) + 0.05);
const isPaper = (rgb) => Math.abs(rgb[0] - rgb[1]) < 6;
const SIZES = { laptop: [630, 390], phone: [354, 253] };
// 测试时纸簿倾斜 22 度，样张的滑块最多到 25 度
const TILTS = [0, 22, 25];
// 直线按页面单位给出方向；两端取在同一方向上
const lineAt = (degrees) => {
  const angle = (degrees * Math.PI) / 180;
  return { name: `${degrees}`, marks: [{ tool: 'draw', points: [-1, 1].map((end) => ({ x: 230 + end * Math.cos(angle) * 80, y: 405 + end * Math.sin(angle) * 80 })) }], places: [{ x: 230, y: 405, angle }] };
};
const arc = Array.from({ length: 121 }, (_, index) => ({ x: 420 + Math.cos((index / 60) * Math.PI) * 70, y: 420 + Math.sin((index / 60) * Math.PI) * 60 }));
const SHAPES = [
  ...Array.from({ length: 12 }, (_, index) => lineAt(index * 15)),
  { name: 'crossing', marks: [{ tool: 'draw', points: [{ x: 560, y: 380 }, { x: 760, y: 440 }] }, { tool: 'draw', points: [{ x: 600, y: 470 }, { x: 720, y: 350 }] }], places: [{ x: 600, y: 392, angle: Math.atan2(60, 200) }, { x: 620, y: 450, angle: Math.atan2(-120, 120) }, { x: 720, y: 428, angle: Math.atan2(60, 200) }] },
  { name: 'curve', marks: [{ tool: 'draw', points: arc }], places: [10, 35, 70, 100].map((index) => ({ ...arc[index], angle: Math.atan2(arc[index + 1].y - arc[index - 1].y, arc[index + 1].x - arc[index - 1].x) })) },
];
// 从沟边向外，第一段连续暗带的宽度；一步 0.25 页面单位，按这一方向在屏幕上的长度换算成 CSS px
function bandOf(readings, side, unitPx) {
  const outward = readings.filter(({ offset }) => Math.sign(offset) === side).toSorted((a, b) => Math.abs(a.offset) - Math.abs(b.offset));
  let longest = 0;
  let current = 0;
  for (const { rgb } of outward) {
    current = isPaper(rgb) && contrast(rgb) >= MIN_CONTRAST ? current + 0.25 : 0;
    longest = Math.max(longest, current);
  }
  return longest * unitPx;
}

const site = await serve(import.meta.dirname);
const browser = await launch();
const cases = [14, 18].flatMap((groove) => Object.entries(SIZES).map(([size, box]) => ({ groove, size, box })));
const rows = await Promise.all(
  cases.map(async ({ groove, size, box }) => {
    const page = await openSample(browser, site, { groove, size: box });
    const bands = [];
    for (const tilt of TILTS)
      for (const { name, marks, places } of SHAPES) {
        await page.evaluate(([given, angle]) => {
          window.clearPage();
          window.layMarks(given);
          window.pose({ tilt: angle, curl: 520, front: 0 });
        }, [marks, tilt]);
        for (const { x, y, angle } of places) {
          const seenY = 260 + (y - 260) * Math.cos((tilt * Math.PI) / 180);
          const seenAngle = Math.atan2(Math.sin(angle) * Math.cos((tilt * Math.PI) / 180), Math.cos(angle));
          const readings = await page.evaluate((given) => window.readAcross(...given), [x, seenY, seenAngle]);
          const unitPx = Math.hypot((Math.sin(seenAngle) * box[0]) / 840, (Math.cos(seenAngle) * box[1]) / 520);
          bands.push({ name, tilt, band: Math.min(bandOf(readings, -1, unitPx), bandOf(readings, 1, unitPx)) });
        }
      }
    await page.context().close();
    return { groove, size, bands };
  }),
);
await browser.close();
site.close();
let failures = 0;
for (const { groove, size, bands } of rows)
  for (const tilt of TILTS) {
    const here = bands.filter((row) => row.tilt === tilt);
    const narrow = here.filter(({ band }) => band < MIN_BAND_CSS_PX);
    failures += narrow.length;
    console.log(`groove ${groove}, ${size}, tilt ${tilt}: narrowest ${Math.min(...here.map(({ band }) => band)).toFixed(2)} CSS px of ${here.length} places; below 1 px: ${narrow.map(({ name, band }) => `${name} (${band.toFixed(2)})`).join(', ') || 'none'}`);
  }
process.exitCode = failures ? 1 : 0;
