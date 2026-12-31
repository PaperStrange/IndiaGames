// 在 sound-browser.mjs 自己的页面里（游戏的循环停下）运行 triggerAcrossClock，量出每个声音需要的秒数，
// 并数出相遇的 dash 里有几对出现错误。用法：在 templates/game-starter 里运行 node .scratch/pause.mjs <端口> <页数>
// 旧声音的 checkout 会在第一对相遇的 dash 停下，所以它的每一页只说明停下没有
import { chromium } from 'playwright';
import { createServer } from 'vite';
import { openStepped, watch } from '../tests/page.mjs';

const [port, pageCount] = process.argv.slice(2).map(Number);
const server = await createServer({ server: { host: '127.0.0.1', port }, logLevel: 'silent' });
await server.listen();
const browser = await chromium.launch();
try {
  for (let run = 0; run < pageCount; run += 1) {
    const page = await browser.newPage({ viewport: { width: 1280, height: 720 } });
    await watch(page, 'sound');
    await openStepped(page, `${server.resolvedUrls.local[0]}?lang=en&seed=1`);
    const { message, lengths } = await page.evaluate(async () => {
      const live = await import('/tests/sound-live.js');
      await live.startClock();
      const starts = [];
      // triggerAcrossClock 用 for...of 取出每个声音，所以 generator 在每个声音开始的时候记下时间
      function* soundsWithTimes() {
        for (const name of live.soundNames) {
          for (const player of [0, 1]) {
            starts.push([`${name} ${player + 1}`, performance.now()]);
            yield { name, details: { player, combo: 1 } };
          }
        }
      }
      const text = await live.triggerAcrossClock(soundsWithTimes(), 2).then(() => 'passes', (error) => error.message);
      const endsAt = performance.now();
      return { message: text, lengths: starts.map(([label, at], index) => [label, ((starts[index + 1]?.[1] ?? endsAt) - at) / 1000]) };
    });
    const longest = lengths.reduce((found, entry) => (entry[1] > found[1] ? entry : found));
    console.log(`page ${run + 1}: ${message}; ${lengths.length} sounds, the longest ${longest[1].toFixed(1)} s (${longest[0]}): ${lengths.map(([, seconds]) => seconds.toFixed(1)).join(' ')}`);
    await page.close();
  }
} finally {
  await browser.close();
  await server.close();
}
