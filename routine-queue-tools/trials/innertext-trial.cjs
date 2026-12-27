// 打开 starter 的 session build，看 document.body.innerText 是否带出 #game-words 的文字
// 参数：dist-session/index.html 的绝对路径
const { chromium } = require('playwright');

(async () => {
  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: 1280, height: 720 } });
  await page.goto(`file://${process.argv[2]}?lang=en`);
  await page.waitForFunction(() => document.getElementById('game-description').children.length > 0);
  console.log('body.innerText:', JSON.stringify(await page.evaluate(() => document.body.innerText)));
  console.log('#turn-hint:', JSON.stringify(await page.evaluate(() => document.getElementById('turn-hint').innerText)));
  await browser.close();
})();
