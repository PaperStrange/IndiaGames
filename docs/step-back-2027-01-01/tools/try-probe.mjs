// 先用一次：probe 在每个文件的标题画面上工作，并量出每秒画多少帧
import { chromium, GAMES, listTextOverlaps, openGame, readMasks, shoot } from './lib.mjs';

const browser = await chromium.launch();
for (const game of Object.keys(GAMES)) {
  const { context, page, problems } = await openGame(browser, game);
  await page.waitForTimeout(1000);
  const frames = await page.evaluate(
    () =>
      new Promise((resolve) => {
        let count = 0;
        const from = performance.now();
        const tick = () => {
          count += 1;
          if (performance.now() - from > 2000) resolve(count / 2);
          else requestAnimationFrame(tick);
        };
        requestAnimationFrame(tick);
      }),
  );
  const from = Date.now();
  const masks = await readMasks(page);
  console.log(`== ${game}: title "${await page.title()}", ${frames} frames a second, renderer ${await page.evaluate(() => window.game.renderer.type)}, ${masks.objects.length} objects in ${Date.now() - from} ms`);
  for (const { index, name, type, text, texture, depth, box, area, isBackground, coveredShare } of masks.objects) console.log(`   ${index} ${name} ${type} ${text ?? texture ?? ''} d${depth} [${box}] ${area}${isBackground ? ' BACKGROUND' : ''} covered ${coveredShare}`);
  for (const found of listTextOverlaps(masks)) console.log('   OVER', JSON.stringify(found));
  console.log(await shoot(page, `try-${game}`), problems);
  await context.close();
}
await browser.close();
