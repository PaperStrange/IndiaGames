// 光的检查：视线保持不动，只改变光照计算里的倾斜；受光的唇必须变暗，背光的唇必须变亮。
// 用法：node light-check.mjs <目录> <页面文件名>
import path from 'node:path';
import { launch, serve } from './serve.mjs';

const MIN_LIT_CHANGE = 0.1;
const MIN_SHADED_CHANGE = 0.05;
const PAPER_RED = 231;
const isPaper = ([red, green]) => Math.abs(red - green) < 6;
const mean = (values) => values.reduce((sum, value) => sum + value, 0) / values.length;

const [folder, file] = process.argv.slice(2);
const site = await serve(path.resolve(folder));
const browser = await launch();
const page = await browser.newPage({ viewport: { width: 1280, height: 800 } });
await page.goto(`${site.address}${file}?width=630&height=390&ratio=2`);
await page.waitForFunction(() => window.isReady);
// 样张自己不带读像素的函数，检查时装入；探针自带
if (await page.evaluate(() => 'sample' in window)) await page.addScriptTag({ path: path.join(import.meta.dirname, 'hooks.js') });
await page.evaluate(() => {
  window.clearPage();
  window.layMarks([{ tool: 'draw', points: [{ x: 200, y: 160 }, { x: 640, y: 160 }] }]);
});
const readings = {};
for (const lightTilt of [0, 25]) {
  readings[lightTilt] = await page.evaluate((given) => {
    window.pose({ tilt: 0, lightTilt: given, curl: 520, front: 0 });
    return window.readAcross(420, 160, 0);
  }, lightTilt);
}
await browser.close();
site.close();

const shadeChanges = (accept) =>
  readings[0]
    .map(({ rgb }, index) => ({ before: rgb, after: readings[25][index].rgb }))
    .filter(({ before, after }) => isPaper(before) && isPaper(after) && accept(before[0] / PAPER_RED))
    .map(({ before, after }) => (after[0] - before[0]) / PAPER_RED);
const lit = mean(shadeChanges((shade) => shade > 1.005));
const shaded = mean(shadeChanges((shade) => shade < 0.6));
const passes = lit <= -MIN_LIT_CHANGE && shaded >= MIN_SHADED_CHANGE;
console.log(`light alone from 0 to 25 degrees: lit rim ${lit.toFixed(3)}, shaded rim ${shaded.toFixed(3)} of the paper value; needed ${-MIN_LIT_CHANGE} or less and +${MIN_SHADED_CHANGE} or more: ${passes ? 'pass' : 'FAIL'}`);
process.exitCode = passes ? 0 : 1;
