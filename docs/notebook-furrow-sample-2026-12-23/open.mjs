// 打开样张，装入 hooks.js；size 给出纸页的 CSS 尺寸时按它固定
import path from 'node:path';

export async function openSample(browser, site, { groove = 14, size, ratio = 2, viewport = { width: 1280, height: 800 }, ...options } = {}) {
  const context = await browser.newContext({ viewport, deviceScaleFactor: ratio, ...options });
  const page = await context.newPage();
  page.on('pageerror', (error) => {
    throw error;
  });
  await page.goto(`${site.address}furrow-sample.html?groove=${groove}`);
  await page.waitForFunction(() => window.isReady);
  if (size) {
    await page.evaluate(([width, height]) => {
      const { style } = document.getElementById('stage');
      Object.assign(style, { width: `${width}px`, height: `${height}px`, aspectRatio: 'auto' });
    }, size);
    await page.waitForFunction((width) => Math.abs(document.getElementById('flat').width - width * devicePixelRatio) <= 1, size[0]);
  }
  await page.addScriptTag({ path: path.join(import.meta.dirname, 'hooks.js') });
  return page;
}
