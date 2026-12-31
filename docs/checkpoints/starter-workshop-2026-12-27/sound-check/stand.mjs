// 声音设备的时钟在检查的过程中停下的时候，两个检查都要以错误结束。用法：在 templates/game-starter 里运行 node .scratch/stand.mjs <端口>
import { chromium } from 'playwright';
import { createServer } from 'vite';
import { openStepped, watch } from '../tests/page.mjs';

const server = await createServer({ server: { host: '127.0.0.1', port: Number(process.argv[2]) }, logLevel: 'silent' });
await server.listen();
const browser = await chromium.launch();
try {
  for (const name of ['sounds', 'music']) {
    for (const stopMilliseconds of [500, 2000]) {
      const page = await browser.newPage({ viewport: { width: 1280, height: 720 } });
      await watch(page, 'stand');
      await openStepped(page, `${server.resolvedUrls.local[0]}?lang=en&seed=1`);
      const result = await page.evaluate(async (settings) => (await import('/.scratch/stand-page.js')).runUntilStopped(...settings), [name, stopMilliseconds]);
      console.log(`${name}, the clock stops after ${stopMilliseconds} ms: ${result}`);
      await page.close();
    }
  }
} finally {
  await browser.close();
  await server.close();
}
