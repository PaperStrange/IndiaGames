// Briar & Barter：在 Mac 的窗口里，开店之后能够继续的两个按钮离窗口的下边缘多远；每个窗口拍下第二个画面。
import { chromium, FRAMES } from './lib.mjs';

const FILE = 'file:///home/user/IndiaGames/.scratch/table/briar/play/briar-and-barter-0.1.0-f563311e.html';
const browser = await chromium.launch();
for (const [width, height] of [[1280, 680], [1280, 800], [1366, 648], [1440, 780], [1440, 900], [1512, 862], [1512, 982], [1728, 997], [1728, 1117]]) {
  const context = await browser.newContext({ viewport: { width, height }, locale: 'en-US' });
  const page = await context.newPage();
  await page.goto(FILE);
  await page.waitForTimeout(400);
  const bottomOf = (selector) => page.locator(selector).first().evaluate((element) => Math.round(element.getBoundingClientRect().bottom - innerHeight));
  const start = await bottomOf('[data-ui="start"]');
  await page.locator('[data-ui="start"]').click();
  await page.waitForTimeout(600);
  const depart = await bottomOf('[data-action="DEPART"]');
  const stay = await page.getByText('Stay & open shop').first().evaluate((element) => Math.round(element.getBoundingClientRect().bottom - innerHeight));
  await page.screenshot({ path: `${FRAMES}/briar-morning-${width}x${height}.png` });
  console.log(`${width}x${height}: "Open my shop" ends ${start} px past the window; then "Venture into the wilds" ${depart}, "Stay & open shop" ${stay} (positive: below the edge)`);
  await context.close();
}
await browser.close();
