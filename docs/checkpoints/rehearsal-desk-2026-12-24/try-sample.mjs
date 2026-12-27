// 从文件地址打开 sample，不按 2：Space 与 Enter 开始一局两人的游戏，玩到结算画面，按 0 保存 log；重新载入以后再开始一次。
// 用法: node try-sample.mjs <html file> <output folder>
import { createRequire } from 'node:module';
import { mkdirSync } from 'node:fs';
import { resolve } from 'node:path';

const { chromium } = createRequire('/opt/node-tools/node_modules/')('playwright');
const [filePath, outputFolder] = process.argv.slice(2).map((path) => resolve(path));
mkdirSync(outputFolder, { recursive: true });

const browser = await chromium.launch();
const page = await browser.newPage({ acceptDownloads: true, locale: 'en-US' });
page.on('pageerror', (error) => console.log('page error', error.message));
page.on('request', (request) => {
  if (/^https?:/.test(request.url())) console.log('request', request.url());
});

async function saveLog(name) {
  const waiting = page.waitForEvent('download', { timeout: 5000 });
  await page.keyboard.press('0');
  await (await waiting).saveAs(`${outputFolder}/${name}.json`);
}

async function startRound() {
  await page.waitForTimeout(2500);
  await page.keyboard.press('Space');
  await page.waitForTimeout(500);
  await page.keyboard.press('Enter');
}

await page.goto(`file://${filePath}`);
await startRound();
await page.waitForTimeout(100_000);
await saveLog('full-round');
await page.reload();
await startRound();
await page.waitForTimeout(3000);
await saveLog('after-reload');
console.log(await page.title());
await browser.close();
