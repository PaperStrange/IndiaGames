// 框架测试：每个游戏（http://127.0.0.1:<port>/）放进另一个来源的宿主页面（http://localhost:<hostPort>/plain.html 或 sandbox.html，
// 由 host/ 目录的静态服务器提供）的 <iframe>，普通与 sandbox="allow-scripts allow-same-origin" 各一次。宿主与游戏跨来源。
// 记录：载入后焦点在哪里；在框架里点一次后框架是否拿到键盘；按键是否到达游戏；用 Tab 能否走到开始控件并用 Enter 开始；
// 存储是否可用、游戏的存储/焦点/全屏调用是否抛错；控制台与失败的请求。
const path = require('node:path');
const fs = require('node:fs');
const { startServer, launch } = require('./lib.cjs');

const PROBE_PATH = path.join(__dirname, 'probe.js');
const HOST_ROOT = path.join(__dirname, 'host');
const GAMES = {
  'small-hours': { root: '/home/user/IndiaGames/.scratch/main-builds/development/small-hours/0.3.1', port: 8151, hostPort: 8154, path: '/', start: '[data-action="start-pair"]', after: '[data-action="start-scene"]' },
  'keepers-frame': { root: '/home/user/IndiaGames/.scratch/main-builds/development/keepers-frame/0.3.1', port: 8152, hostPort: 8154, path: '/', start: '#story-cards button, #story-cards a', after: '#actions button' },
  'thirteenth-bell': { root: '/home/user/IndiaGames/.scratch/main-builds/development/thirteenth-bell/0.4.0', port: 8153, hostPort: 8154, path: '/?mode=contrast', start: '#startBtn', after: '#followMina' },
  'toms-notebook': { root: '/home/user/IndiaGames/.scratch/main-builds/development/toms-notebook/0.2.1', port: 8154, hostPort: 8151, path: '/', start: 'canvas#ink', after: null },
};
const MAX_TABS = 25;

async function runOne(browser, gameId, game, sandbox) {
  const context = await browser.newContext({ viewport: { width: 1280, height: 800 }, locale: 'en-US' });
  await context.addInitScript({ path: PROBE_PATH });
  const page = await context.newPage();
  const consoleLog = [], failed = [];
  page.on('console', message => consoleLog.push(`${message.type()}: ${message.text().slice(0, 200)}`));
  page.on('pageerror', error => consoleLog.push(`pageerror: ${String(error).slice(0, 200)}`));
  page.on('response', response => { if (response.status() >= 400) failed.push(`${response.status()} ${response.url()}`); });
  page.on('requestfailed', request => failed.push(`failed ${request.url()} ${request.failure()?.errorText}`));
  const src = `http://127.0.0.1:${game.port}${game.path}`;
  const hostUrl = `http://localhost:${game.hostPort}/${sandbox ? 'sandbox' : 'plain'}.html?src=${encodeURIComponent(src)}`;
  await page.goto(hostUrl);
  const frameHandle = await page.locator('#game').elementHandle();
  const frame = await frameHandle.contentFrame();
  await frame.waitForLoadState('load');
  await frame.locator(game.start).first().waitFor({ state: 'visible', timeout: 20000 });
  await page.waitForTimeout(1500);
  const focusState = async () => ({
    hostActive: await page.evaluate(() => { const node = document.activeElement; return node ? `${node.tagName.toLowerCase()}${node.id ? '#' + node.id : ''}` : 'none'; }),
    frameHasFocus: await frame.evaluate(() => document.hasFocus()),
    frameActive: await frame.evaluate(() => { const node = document.activeElement; return node ? window.__touchAudit.describe(node) : 'none'; }),
  });
  const result = { gameId, sandbox: sandbox ? 'allow-scripts allow-same-origin' : 'none', src, host: hostUrl };
  result.onLoad = await focusState();
  result.focusCallsOnLoad = await frame.evaluate(() => window.__touchAudit.focusCalls.map(call => call.target));
  // 点击之前按键是否到达框架
  await page.keyboard.press('ArrowDown');
  result.keysBeforeClick = await frame.evaluate(() => window.__touchAudit.keys.length);
  // 在框架里一个不是控件的位置点一次：第一个可见标题或段落
  const neutral = frame.locator('h1, h2, p').filter({ visible: true }).first();
  const box = await neutral.boundingBox();
  await page.mouse.click(box.x + Math.min(20, box.width / 2), box.y + box.height / 2);
  await page.waitForTimeout(300);
  result.afterOneClick = { clicked: await neutral.evaluate(node => window.__touchAudit.describe(node)), ...(await focusState()) };
  const keysBefore = await frame.evaluate(() => window.__touchAudit.keys.length);
  await page.keyboard.press('ArrowDown');
  await page.keyboard.press('Escape');
  result.keysReachedAfterClick = (await frame.evaluate(() => window.__touchAudit.keys.length)) - keysBefore;
  // 用 Tab 走到开始控件
  let tabs = 0, reached = false;
  const focusTrail = [];
  for (; tabs < MAX_TABS; tabs += 1) {
    await page.keyboard.press('Tab');
    const state = await frame.evaluate(selector => {
      const node = document.activeElement;
      return { inFrame: document.hasFocus(), at: node ? window.__touchAudit.describe(node) : 'none', match: Boolean(node && node.matches(selector)) };
    }, game.start);
    focusTrail.push(state.inFrame ? state.at : 'left the frame');
    if (state.match) { reached = true; tabs += 1; break; }
  }
  result.tabToStart = { reached, tabs, trail: focusTrail.slice(0, 12) };
  if (reached && game.after) {
    await page.keyboard.press('Enter');
    await page.waitForTimeout(1500);
    result.enterStarted = await frame.locator(game.after).first().isVisible();
  }
  if (reached && gameId === 'toms-notebook') {
    const nibBefore = await frame.locator('#nib').textContent();
    await page.keyboard.press('ArrowRight');
    await page.keyboard.press('ArrowRight');
    await page.waitForTimeout(200);
    result.arrowsMovedNib = { before: nibBefore, after: await frame.locator('#nib').textContent() };
  }
  result.storage = await frame.evaluate(() => {
    try {
      return { localStorageLength: window.localStorage.length, keys: Object.keys(window.localStorage) };
    } catch (error) {
      return { error: String(error) };
    }
  });
  result.callErrors = await frame.evaluate(() => window.__touchAudit.callErrors);
  result.errors = await frame.evaluate(() => window.__touchAudit.errors);
  result.fullscreenEnabled = await frame.evaluate(() => document.fullscreenEnabled);
  result.console = consoleLog;
  result.failedRequests = failed;
  await context.close();
  return result;
}

async function main() {
  const gameIds = process.argv.slice(2).length ? process.argv.slice(2) : Object.keys(GAMES);
  const browser = await launch();
  const results = [];
  for (const gameId of gameIds) {
    const game = GAMES[gameId];
    const server = await startServer(game.root, game.port);
    const hostServer = await startServer(HOST_ROOT, game.hostPort);
    for (const sandbox of [false, true]) {
      const result = await runOne(browser, gameId, game, sandbox);
      results.push(result);
      console.log(JSON.stringify(result));
    }
    server.kill();
    hostServer.kill();
    // 等端口释放后再给下一个游戏使用
    await new Promise(resolve => setTimeout(resolve, 500));
  }
  await browser.close();
  fs.mkdirSync(path.join(__dirname, 'runs'), { recursive: true });
  fs.writeFileSync(path.join(__dirname, 'runs', `frames-${gameIds.join('-')}.json`), JSON.stringify(results, null, 1));
}

main().catch(error => { console.error(error); process.exit(1); });
