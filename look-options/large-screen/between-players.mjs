// 两个玩家彼此之间的对比度：每个玩家的图形取它全部像素的平均亮度，也就是远处的观众看到的亮度，
// 再计算两个平均亮度之间的对比度，杂散光是白色亮度的 0、5% 与 10%
// 用法：STARTER=<templates/game-starter 的绝对路径> node between-players.mjs <look id> ...
// 运行之前在 STARTER 里执行 npm ci 与 npm run build。
import { createRequire } from 'node:module';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';

const { STARTER } = process.env;
const fromStarter = (file) => import(pathToFileURL(join(STARTER, file)).href);
const { contrast } = await fromStarter('tests/look-measures.mjs');
const { PLAYER_TEXTURES } = await fromStarter('tests/game.mjs');
const { openStepped, watch } = await fromStarter('tests/page.mjs');
const { builtFileUrl } = await fromStarter('tests/play.mjs');
const { chromium } = createRequire(join(STARTER, 'package.json'))('playwright');

// 图形里不透明的像素的平均亮度，亮度的定义来自 WCAG 2.2
function readMeanLuminance(key) {
  const source = window.game.textures.get(key).getSourceImage();
  const context = new OffscreenCanvas(source.width, source.height).getContext('2d');
  context.drawImage(source, 0, 0);
  const { data } = context.getImageData(0, 0, source.width, source.height);
  const linear = (value) => (value / 255 <= 0.04045 ? value / 255 / 12.92 : ((value / 255 + 0.055) / 1.055) ** 2.4);
  let sum = 0;
  let share = 0;
  for (let at = 0; at < data.length; at += 4) {
    const alpha = data[at + 3] / 255;
    sum += alpha * (0.2126 * linear(data[at]) + 0.7152 * linear(data[at + 1]) + 0.0722 * linear(data[at + 2]));
    share += alpha;
  }
  return sum / share;
}

const browser = await chromium.launch();
for (const look of process.argv.slice(2)) {
  const page = await browser.newPage({ viewport: { width: 1280, height: 720 }, reducedMotion: 'reduce' });
  await watch(page, look);
  await openStepped(page, builtFileUrl('dist', { look, lang: 'en', seed: 1 }));
  for (const state of Object.keys(PLAYER_TEXTURES[0])) {
    const [one, two] = await Promise.all(PLAYER_TEXTURES.map((textures) => page.evaluate(readMeanLuminance, textures[state])));
    const values = [0, 0.05, 0.1].map((strayLight) => contrast(one, two, strayLight).toFixed(2));
    console.log(`${look} ${state}: mean luminance ${one.toFixed(3)} and ${two.toFixed(3)}, contrast ${values.join(' | ')}`);
  }
  await page.close();
}
await browser.close();
