// 只运行 sound-browser.mjs 的两个新检查，分别记录结果。用法：node .scratch/check-live.mjs <次数> <端口>，在 templates/game-starter 里运行。
// 源码来自运行它的 checkout，所以在没有修复的 checkout 里数出旧代码停下的次数
import { chromium } from 'playwright';
import { createServer } from 'vite';

const [runCount, port] = process.argv.slice(2).map(Number);
const server = await createServer({ server: { host: '127.0.0.1', port }, logLevel: 'silent' });
await server.listen();
const browser = await chromium.launch();
const counts = { starts: 0, music: 0 };
try {
  for (let run = 0; run < runCount; run += 1) {
    const page = await browser.newPage();
    const errors = [];
    page.on('pageerror', (error) => errors.push(error.message));
    page.on('console', (message) => message.type() === 'warning' && console.log(`warning: ${message.text()}`));
    await page.goto(`${server.resolvedUrls.local[0]}?lang=en&seed=1`);
    await page.waitForFunction(() => window.game?.scene.isActive('title'));
    const startsMessage = await page.evaluate(async () => {
      const live = await import('/tests/sound-live.js');
      await live.startClock();
      const sounds = live.soundNames.flatMap((name) => [0, 1].map((player) => ({ name, details: { player, combo: 1 } })));
      return live.triggerAcrossClock(sounds, 2).then(() => null, (error) => error.message);
    });
    if (startsMessage !== null) counts.starts += 1;
    await page.evaluate(async () => (await import('/tests/sound-live.js')).stallMusic({ ringSeconds: 0.5, stallMilliseconds: 800, stallCount: 8 }));
    if (errors.length > 0) counts.music += 1;
    console.log(`run ${run + 1}: sounds ${startsMessage ?? 'ok'}; music ${errors.length} page errors in 8 stalls`);
    await page.close();
  }
  console.log(`stopped: sounds in ${counts.starts} of ${runCount} runs, music in ${counts.music} of ${runCount} runs`);
} finally {
  await browser.close();
  await server.close();
}
