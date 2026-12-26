// 每个文件从它的 file 地址打开一次，用两个玩家的按键开始一局，读出正在运行的 scene、错误与网络请求
const { chromium } = require('/opt/node-tools/node_modules/playwright');
const fs = require('node:fs');
const folder = '/home/user/IndiaGames/.scratch/table';

(async () => {
  const browser = await chromium.launch();
  for (const file of fs.readdirSync(folder).filter((name) => name.endsWith('.html'))) {
    const page = await browser.newPage({ viewport: { width: 1280, height: 720 } });
    const problems = [];
    const requests = [];
    page.on('pageerror', (error) => problems.push(error.message));
    page.on('request', (request) => { if (/^https?:/.test(request.url())) requests.push(request.url()); });
    await page.goto(`file://${folder}/${file}`);
    await page.waitForTimeout(2500);
    await page.keyboard.press('Space');
    await page.waitForTimeout(300);
    await page.keyboard.press('Enter');
    await page.waitForTimeout(2500);
    const text = await page.evaluate(() => {
      const game = window.game;
      if (!game) return 'window.game is absent';
      return game.scene.getScenes(true).map((scene) => `${scene.scene.key}: ${scene.children.list.filter((o) => o.type === 'Text' && o.visible).map((o) => o.text).join(' | ')}`);
    });
    console.log(file, JSON.stringify({ title: await page.title(), text, problems, requests }));
    await page.close();
  }
  await browser.close();
})();
