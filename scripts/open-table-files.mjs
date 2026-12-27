// 从 file:// 地址把一个 folder 里的每个 HTML 文件各打开一次，与 owner 双击文件时相同。
// 每个文件都要在 10 秒之内显示标题，没有页面错误，也不向任何 server 发出请求；有一个文件做不到，这个 script 就以错误结束。
// 它不玩游戏，也不判断游戏的好坏。
//
//   node scripts/open-table-files.mjs <game-folder> <files-folder>
//
// playwright 来自 <game-folder> 的 node_modules。文件要保留 templates/game-starter 的 scene key（title）与 window.game。
import { readdirSync } from 'node:fs';
import { createRequire } from 'node:module';
import { join, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';

// 与 docs/ggj-2027/sheets/gates-1-to-4.md 里等待标题的时间相同
const TITLE_LIMIT_MILLISECONDS = 10_000;

const [gameFolder, filesFolder] = process.argv.slice(2);
if (!gameFolder || !filesFolder) {
  throw new Error('usage: node scripts/open-table-files.mjs <game-folder> <files-folder>');
}
const fileNames = readdirSync(filesFolder).filter((name) => name.endsWith('.html')).sort();
if (fileNames.length === 0) {
  throw new Error(`no HTML file in ${filesFolder}`);
}

const { chromium } = createRequire(resolve(gameFolder, 'package.json'))('playwright');

async function openOnce(browser, fileName) {
  const page = await browser.newPage();
  const pageErrors = [];
  const serverRequests = [];
  page.on('pageerror', (error) => pageErrors.push(error.message));
  page.on('request', (request) => {
    if (/^(https?|wss?):/.test(request.url())) serverRequests.push(request.url());
  });

  const openedAt = Date.now();
  await page.goto(pathToFileURL(resolve(join(filesFolder, fileName))).href);
  await page.waitForFunction(() => window.game?.scene.isActive('title'), null, { timeout: TITLE_LIMIT_MILLISECONDS });
  const secondsToTitle = (Date.now() - openedAt) / 1000;
  const pageTitle = await page.title();
  await page.close();

  if (pageErrors.length > 0) throw new Error(`${fileName}: ${pageErrors.join('; ')}`);
  if (serverRequests.length > 0) throw new Error(`${fileName} asks a server for ${serverRequests.join(', ')}`);
  return `"${pageTitle}", title after ${secondsToTitle.toFixed(1)} s, no error, no request to a server`;
}

const browser = await chromium.launch();
for (const fileName of fileNames) {
  // 名称先写出来：文件打不开的时候，输出的最后一行就是它
  console.log(`${fileName}:`);
  console.log(`  ${await openOnce(browser, fileName)}`);
}
await browser.close();
