// 从仓库最上层运行：node docs/ggj-2027/practice-6-2026-12-29/reports/served-folder.mjs <export-root> <version>
// 在 127.0.0.1 上用与网站相同的 sub-path 打开 export，按 docs/ggj-2027/sheets/submission.md 的 "One person alone at the play link" 逐行检查。
// 一个 bot 用两个玩家的真实按键玩完一局。automated demo QA。
import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { chromium } from '/opt/node-tools/node_modules/playwright/index.mjs';
import { resources } from '../../../../out-you-go/src/locales.js';
import takeTurn from '../../../../out-you-go/tests/clip-turns.mjs';

const [root, version] = process.argv.slice(2);
const PORT = 8741;
const path = `development/out-you-go/${version}`;
const url = `http://127.0.0.1:${PORT}/${path}/`;
const server = spawn('python3', ['-m', 'http.server', String(PORT), '--bind', '127.0.0.1', '--directory', root], { stdio: 'ignore' });
process.once('exit', () => server.kill());
const browser = await chromium.launch();
await new Promise((resolve) => setTimeout(resolve, 1000));

const open = async (options) => {
  const context = await browser.newContext(options);
  const page = await context.newPage();
  const problems = [];
  page.on('pageerror', (error) => problems.push(`page error: ${error.message}`));
  page.on('console', (message) => message.type() === 'error' && problems.push(`console: ${message.text()}`));
  page.on('requestfailed', (request) => problems.push(`failed: ${request.url()}`));
  page.on('response', (response) => response.status() >= 400 && problems.push(`${response.status()} ${response.url()}`));
  await page.goto(url);
  await waitForScene(page, 'title');
  return { page, problems };
};
const waitForScene = (page, key) => page.waitForFunction((scene) => window.game?.scene.isActive(scene), key, { timeout: 90_000 });
const textsOf = (page, key) =>
  page.evaluate((sceneKey) => {
    const read = (object) => (Array.isArray(object.list) ? object.list.flatMap(read) : object.visible && object.text ? [object.text] : []);
    return window.game.scene.getScene(sceneKey).children.list.flatMap(read);
  }, key);
const done = (line) => console.log(`ok   ${line}`);

const served = Buffer.from(await (await fetch(url)).arrayBuffer());
const hash = (bytes) => createHash('sha256').update(bytes).digest('hex');
assert.equal(hash(served), hash(readFileSync(`${root}/${path}/index.html`)));
done(`the served index.html has the SHA-256 ${hash(served)} of the packed file, ${served.length} bytes`);

for (const [locale, key] of [['en-US', 'en'], ['ja-JP', 'ja'], ['zh-CN', 'zh-Hans']]) {
  const { page, problems } = await open({ locale, viewport: { width: 1280, height: 720 } });
  const texts = await textsOf(page, 'title');
  assert.ok(texts.includes(resources[key].translation.title), `${locale}: ${texts.join(' | ')}`);
  await page.keyboard.press('KeyL');
  await page.waitForFunction((title) => window.game.scene.isActive('title') && !window.game.scene.getScene('title').children.list.some((object) => object.text === title), resources[key].translation.title);
  assert.deepEqual(problems, []);
  await page.context().close();
}
done('the title shows the name in the language of the browser (en, ja, zh-Hans), and L changes it');

const { page, problems } = await open({ locale: 'en-US', viewport: { width: 1280, height: 720 } });
const openedAt = Date.now();
await page.keyboard.press('Space');
await page.keyboard.press('Enter');
await waitForScene(page, 'play');
done(`one person starts the round with Space and Enter, ${((Date.now() - openedAt) / 1000).toFixed(1)} s after the first key`);
const soundState = await page.evaluate(() => window.game.sound?.context?.state ?? 'no Phaser sound context');
let throws = 0;
while (await page.evaluate(() => window.game.scene.isActive('play'))) {
  await takeTurn(page, 'duo');
  throws = await page.evaluate((last) => (window.game.scene.isActive('play') ? window.game.scene.getScene('play').state.players.reduce((sum, player) => sum + player.throws, 0) : last), throws);
}
assert.ok(throws > 0);
done(`with the keys of both players ${throws} throws hit in the round`);
await waitForScene(page, 'over');
const overTexts = await textsOf(page, 'over');
assert.ok(overTexts.includes(resources.en.translation.title), overTexts.join(' | '));
await page.waitForTimeout(3500);
await page.keyboard.press('Space');
await waitForScene(page, 'play');
done('the round ends by itself on the result with the name of the game, and one key starts the next');
assert.deepEqual(problems, []);
console.log(`     Phaser sound context: ${soundState}; the game plays through Tone.js, and an ear has to judge it`);
await page.context().close();

const phone = { locale: 'en-US', hasTouch: true, isMobile: true, deviceScaleFactor: 2 };
const portrait = await open({ ...phone, viewport: { width: 390, height: 844 } });
const pageText = await portrait.page.evaluate(() => document.body.innerText.replaceAll(/\s+/g, ' ').trim());
console.log(`     a phone held upright reads on the page: "${pageText.slice(0, 160)}"; on the title: "${(await textsOf(portrait.page, 'title')).join(' | ').slice(0, 300)}"`);
await portrait.page.context().close();
const landscape = await open({ ...phone, viewport: { width: 844, height: 390 } });
await landscape.page.touchscreen.tap(211, 250);
await landscape.page.waitForTimeout(300);
await landscape.page.touchscreen.tap(633, 250);
await waitForScene(landscape.page, 'play');
assert.deepEqual([...portrait.problems, ...landscape.problems], []);
done('on a phone held sideways one tap on each half starts the round');
await browser.close();
server.kill();
