// 用法：node .scratch/open-sample.mjs <样例文件的绝对路径>
// 像两位玩家那样打开 standby 的样例：不按 2，各按一次自己的动作键，读出目标，再用 0 键保存记录
import assert from 'node:assert/strict';
import { basename } from 'node:path';
import { pathToFileURL } from 'node:url';
import { chromium } from 'playwright';
import { readRound } from '../tests/game.mjs';
import { watch } from '../tests/page.mjs';
import { isSceneActive } from '../tests/play.mjs';

const file = process.argv[2];
const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1280, height: 720 } });
const requests = [];
page.on('request', (request) => requests.push(request.url()));
await watch(page, basename(file));
await page.goto(pathToFileURL(file).href);
await page.waitForFunction(() => window.game?.scene.isActive('title'));
await page.waitForTimeout(1000);
await page.keyboard.press('Space');
await page.waitForTimeout(500);
assert.ok(await isSceneActive(page, 'title'), 'the title screen waits for player 2');
await page.keyboard.press('Enter');
await page.waitForFunction(() => window.game.scene.isActive('play'));
await page.waitForTimeout(500);
const { players } = await readRound(page);
assert.equal(players.length, 2, 'Space and Enter alone start a round for two');
const texts = await page.evaluate(() => window.game.scene.getScene('play').children.list.filter((object) => object.type === 'Text' && object.visible).map((object) => object.text));
assert.ok(texts.includes('The higher score wins'), 'the goal shows during the round');
const download = page.waitForEvent('download');
await page.keyboard.press('Digit0');
const name = (await download).suggestedFilename();
assert.match(name, /^session-.*\.json$/);
assert.ok(requests.every((url) => url.startsWith('file:') || url.startsWith('blob:') || url.startsWith('data:')), `requests outside the file: ${requests}`);
await browser.close();
console.log(`${basename(file)}: Space and Enter start a round for two, the goal shows, the key 0 saves ${name}, no request leaves the file`);
