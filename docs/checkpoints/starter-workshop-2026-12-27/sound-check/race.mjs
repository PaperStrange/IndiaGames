// 四个噪声在任意的时刻连续触发，数出抛出错误的次数。用法：node .scratch/race.mjs <组数> <端口>
import { chromium } from 'playwright';
import { createServer } from 'vite';

const [groupCount, port] = process.argv.slice(2).map(Number);
const GROUPS_PER_CALL = 50;
const server = await createServer({ server: { host: '127.0.0.1', port }, logLevel: 'silent' });
await server.listen();
const browser = await chromium.launch();
try {
  const page = await browser.newPage();
  await page.goto(`${server.resolvedUrls.local[0]}?lang=en&seed=1`);
  await page.waitForFunction(() => window.game?.scene.isActive('title'));
  await page.evaluate(async () => (await import('/tests/sound-live.js')).startClock());
  let errorCount = 0;
  for (let done = 0; done < groupCount; done += GROUPS_PER_CALL) {
    errorCount += await page.evaluate(async (count) => (await import('/.scratch/race-page.js')).race(count), GROUPS_PER_CALL);
  }
  console.log(`${groupCount} groups of four noises, ${groupCount * 4} triggers: ${errorCount} errors`);
} finally {
  await browser.close();
  await server.close();
}
