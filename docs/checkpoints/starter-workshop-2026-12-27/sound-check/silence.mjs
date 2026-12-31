// 量出没有声音的结果与音乐的结果，看 sound-browser.mjs 的断言能不能区分它们。用法：node .scratch/silence.mjs <端口>
import { chromium } from 'playwright';
import { createServer } from 'vite';

const server = await createServer({ server: { host: '127.0.0.1', port: Number(process.argv[2]) }, logLevel: 'silent' });
await server.listen();
const browser = await chromium.launch();
try {
  const page = await browser.newPage();
  await page.goto(`${server.resolvedUrls.local[0]}?lang=en&seed=1`);
  await page.waitForFunction(() => window.game?.scene.isActive('title'));
  for (const withMusic of [false, true]) {
    const { loudness } = await page.evaluate(
      async (settings) => (await import('/tests/sound-render.js')).measureSounds([], settings),
      { withMusic, renderedSeconds: 5 },
    );
    console.log(`with music ${withMusic}: ${loudness} LKFS, finite ${Number.isFinite(loudness)}`);
  }
} finally {
  await browser.close();
  await server.close();
}
