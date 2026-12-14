// 用真实的键盘事件与触摸事件驱动 build 出来的游戏（先运行 npm run build）。
// 通过说明 build 能运行、一局能打完、三种语言与触屏操作可用；它证明不了游戏好玩。
import assert from 'node:assert/strict';
import { fileURLToPath } from 'node:url';
import { chromium } from 'playwright';
import { preview } from 'vite';
import { LOCALE_NAMES } from '../src/locales.js';
import { TUNING } from '../src/tuning.js';

const root = fileURLToPath(new URL('..', import.meta.url));
const server = await preview({ root, preview: { host: '127.0.0.1', port: 8201 } });
const baseUrl = server.resolvedUrls.local[0];
const browser = await chromium.launch();

const passed = (label) => console.log(`ok   ${label}`);

// 页面里出现任何错误，测试进程就在出错的那一刻终止
function watch(page, name) {
  const stop = (problem) => {
    throw new Error(`${name}: ${problem}`);
  };
  page.on('pageerror', (error) => stop(`page error: ${error.stack}`));
  page.on('console', (message) => message.type() === 'error' && stop(`console error: ${message.text()}`));
  page.on('requestfailed', (request) => stop(`request failed: ${request.url()}`));
  page.on('response', (response) => response.status() >= 400 && stop(`${response.status()}: ${response.url()}`));
}

const waitForScene = (page, key) =>
  page.waitForFunction((sceneKey) => window.game && window.game.scene.isActive(sceneKey), key, { timeout: 10000 });

const sceneIsActive = (page, key) => page.evaluate((sceneKey) => window.game.scene.isActive(sceneKey), key);

// play scene 不在运行时返回 null（一局结束与读取之间存在先后顺序）
const readRound = (page) =>
  page.evaluate(() => {
    if (!window.game.scene.isActive('play')) return null;
    const scene = window.game.scene.getScene('play');
    const position = (object) => ({ x: object.x, y: object.y });
    return {
      state: { ...scene.state },
      player: position(scene.player),
      motes: scene.motes.getChildren().map(position),
      shades: scene.shades.getChildren().map(position),
    };
  });

const nearest = (origin, objects) =>
  objects
    .map((object) => ({ ...object, distance: Math.hypot(object.x - origin.x, object.y - origin.y) }))
    .sort((first, second) => first.distance - second.distance)[0];

try {
  // ---------- 桌面：键盘 ----------
  const page = await browser.newPage({ viewport: { width: 1280, height: 720 } });
  watch(page, 'desktop');
  await page.goto(`${baseUrl}?seed=7&lang=en`);
  await waitForScene(page, 'title');
  passed('the build boots to the title scene');

  // 等到标题画面用新语言重新建好（语言按钮显示出新语言的名字）再按下一次 L
  for (const locale of ['ja', 'zh-Hans', 'en']) {
    await page.keyboard.press('KeyL');
    await page.waitForFunction(
      ([expectedLocale, expectedName]) =>
        document.documentElement.lang === expectedLocale &&
        window.game.scene.isActive('title') &&
        window.game.scene.getScene('title').languageText.text.includes(expectedName),
      [locale, LOCALE_NAMES[locale]],
      { timeout: 5000 },
    );
  }
  passed('L switches the language to ja, zh-Hans and back to en');

  await page.keyboard.press('Space');
  await waitForScene(page, 'play');
  passed('Space starts a round');

  const beforeMove = await readRound(page);
  await page.keyboard.down('ArrowRight');
  await page.waitForTimeout(400);
  await page.keyboard.up('ArrowRight');
  const afterMove = await readRound(page);
  assert.ok(afterMove.player.x > beforeMove.player.x + 40, 'holding ArrowRight moves the player right');
  passed('holding ArrowRight moves the player right');

  await page.keyboard.press('KeyP');
  await waitForScene(page, 'pause');
  const secondsLeftWhenPaused = await page.evaluate(() => window.game.scene.getScene('play').state.secondsLeft);
  await page.waitForTimeout(300);
  const secondsLeftLater = await page.evaluate(() => window.game.scene.getScene('play').state.secondsLeft);
  assert.equal(secondsLeftLater, secondsLeftWhenPaused, 'the round clock stands still while paused');
  await page.keyboard.press('KeyP');
  await waitForScene(page, 'play');
  passed('P pauses and resumes the round');

  // bot：追最近的 mote；shade 靠近时，dash 可用就朝它 dash，dash 还在冷却就远离它
  const held = new Set();
  const hold = async (wanted) => {
    for (const key of [...held]) {
      if (!wanted.has(key)) {
        await page.keyboard.up(key);
        held.delete(key);
      }
    }
    for (const key of wanted) {
      if (!held.has(key)) {
        await page.keyboard.down(key);
        held.add(key);
      }
    }
  };
  const deadline = Date.now() + (TUNING.roundSeconds + 20) * 1000;
  while (!(await sceneIsActive(page, 'over'))) {
    assert.ok(Date.now() < deadline, 'the round ends within its time limit');
    const round = await readRound(page);
    if (round) {
      const shade = nearest(round.player, round.shades);
      const shadeIsClose = shade !== undefined && shade.distance < 170;
      const dashNow = shadeIsClose && round.state.dashCooldownSecondsLeft === 0;
      const flee = shadeIsClose && !dashNow;
      const target = shadeIsClose ? shade : nearest(round.player, round.motes);
      const wanted = new Set();
      if (target.x > round.player.x + 8) wanted.add(flee ? 'ArrowLeft' : 'ArrowRight');
      if (target.x < round.player.x - 8) wanted.add(flee ? 'ArrowRight' : 'ArrowLeft');
      if (target.y > round.player.y + 8) wanted.add(flee ? 'ArrowUp' : 'ArrowDown');
      if (target.y < round.player.y - 8) wanted.add(flee ? 'ArrowDown' : 'ArrowUp');
      await hold(wanted);
      if (dashNow) await page.keyboard.press('Space');
    }
    await page.waitForTimeout(50);
  }
  await hold(new Set());
  const result = await page.evaluate(() => window.game.scene.getScene('over').result);
  assert.ok(result.score > 0 && result.collected > 0, 'the bot scored during the round');
  passed(`a full round reaches the result screen (${result.reason}, score ${result.score}, motes ${result.collected}, shades ${result.smashed})`);

  await page.waitForTimeout(TUNING.input.resultHoldSeconds * 1000 + 300);
  await page.keyboard.press('Space');
  await waitForScene(page, 'play');
  passed('Space on the result screen starts the next round');
  await page.close();

  // ---------- 手机横屏：触摸 ----------
  const context = await browser.newContext({ viewport: { width: 844, height: 390 }, hasTouch: true, isMobile: true });
  const touchPage = await context.newPage();
  watch(touchPage, 'touch');
  await touchPage.goto(`${baseUrl}?seed=7&lang=en`);
  await waitForScene(touchPage, 'title');
  const devtools = await context.newCDPSession(touchPage);
  const fingers = (type, touchPoints) => devtools.send('Input.dispatchTouchEvent', { type, touchPoints });
  const canvasBox = await touchPage.locator('canvas').boundingBox();
  // world 坐标换算成页面坐标
  const toPagePoint = (worldX, worldY, id) => ({
    x: canvasBox.x + (worldX / TUNING.view.width) * canvasBox.width,
    y: canvasBox.y + (worldY / TUNING.view.height) * canvasBox.height,
    id,
  });
  const tap = async (worldX, worldY) => {
    await fingers('touchStart', [toPagePoint(worldX, worldY, 1)]);
    await fingers('touchEnd', []);
  };

  await tap(TUNING.view.width / 2, TUNING.view.height / 2);
  await waitForScene(touchPage, 'play');
  passed('a tap starts a round');

  const beforeSteer = await readRound(touchPage);
  const steerPoint = toPagePoint(beforeSteer.player.x + 400, beforeSteer.player.y, 1);
  await fingers('touchStart', [steerPoint]);
  await touchPage.waitForTimeout(600);
  const afterSteer = await readRound(touchPage);
  assert.ok(afterSteer.player.x > beforeSteer.player.x + 40, 'a held finger steers the player toward it');
  assert.equal(afterSteer.state.dashes, beforeSteer.state.dashes, 'a held finger does not dash');
  passed('a held finger steers without dashing');

  await fingers('touchStart', [steerPoint, toPagePoint(200, 500, 2)]);
  await touchPage.waitForTimeout(150);
  const afterSecondFinger = await readRound(touchPage);
  assert.equal(afterSecondFinger.state.dashes, afterSteer.state.dashes + 1, 'a second finger dashes');
  await fingers('touchEnd', []);
  passed('a second finger dashes while the first one steers');

  await touchPage.waitForTimeout((TUNING.dash.cooldownSeconds + 0.2) * 1000);
  const beforeTap = await readRound(touchPage);
  // tap 的位置选在 player 朝向 world 中心的一侧，保证它在 canvas 以内
  const towardCenter = beforeTap.player.x > TUNING.view.width / 2 ? -200 : 200;
  await tap(beforeTap.player.x + towardCenter, beforeTap.player.y);
  await touchPage.waitForTimeout(150);
  const afterTap = await readRound(touchPage);
  assert.equal(afterTap.state.dashes, beforeTap.state.dashes + 1, 'a quick tap dashes');
  passed('a quick tap dashes');

  await tap(TUNING.view.width - 44, 30);
  await waitForScene(touchPage, 'pause');
  await tap(TUNING.view.width / 2, TUNING.view.height / 2);
  await waitForScene(touchPage, 'play');
  passed('the pause button pauses and a tap resumes');

  // ---------- 手机竖屏：canvas 完整显示 ----------
  await touchPage.setViewportSize({ width: 390, height: 844 });
  await touchPage.waitForTimeout(400);
  const portraitBox = await touchPage.locator('canvas').boundingBox();
  assert.ok(portraitBox.width <= 390 && portraitBox.width > 300 && portraitBox.height <= 844, 'the canvas fits a portrait phone');
  passed(`the canvas fits a portrait phone (${Math.round(portraitBox.width)}x${Math.round(portraitBox.height)})`);

  console.log('\nbrowser checks passed: no page errors, console errors or failed requests along the way');
} finally {
  await browser.close();
  await server.close();
}
