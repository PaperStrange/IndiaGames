// 用真实的键盘事件与触摸事件驱动 build 出来的游戏（先运行 npm run build）。
// 通过说明 build 能运行、borrow 的规则在浏览器里成立、一局能打完、三种语言与触屏操作可用、
// 游戏装在 frame 里时一次点击就带来键盘焦点；它证明不了游戏好玩。
import assert from 'node:assert/strict';
import { fileURLToPath } from 'node:url';
import { chromium } from 'playwright';
import { preview } from 'vite';
import { PALETTE } from '../src/art.js';
import { LOCALE_NAMES, resources } from '../src/locales.js';
import { playerMaxSpeed, shadeSpeed } from '../src/rules.js';
import { TUNING } from '../src/tuning.js';
import { distance, keyHolder, keysToward, playRound, readRound } from './bot.mjs';

// 页面用 ?lang=en 打开，屏幕上的文字与这里的英文一致
const english = resources.en.translation;
// 速度的容许误差，单位是像素每秒
const SPEED_TOLERANCE = 0.5;
// 两个 body 的圆心距离小于半径之和就算碰到；这里再留出一点余量
const TOUCH_DISTANCE = TUNING.player.radius + TUNING.shade.radius - 4;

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

// 把游戏装在 frame 里的宿主页面
const hostPage = (frameAttributes) => `<!doctype html>
<html lang="en">
<head><meta charset="utf-8"><title>Host page</title></head>
<body>
<p>A page that shows the game in a frame.</p>
<iframe name="game" src="${baseUrl}?seed=7&lang=en" width="960" height="540" ${frameAttributes}></iframe>
</body>
</html>`;

const FRAME_VARIANTS = { plain: '', sandboxed: 'sandbox="allow-scripts allow-same-origin"' };

// 下面这些读取游戏的函数里，page 可以是页面，也可以是页面里装着游戏的 frame
const waitForScene = (page, key) =>
  page.waitForFunction((sceneKey) => window.game && window.game.scene.isActive(sceneKey), key, { timeout: 10000 });

const waitForShade = (page) =>
  page.waitForFunction(() => window.game.scene.getScene('play').shades.getLength() > 0, null, { timeout: 10000 });

// 某个 scene 里此刻显示着的全部文字
const textsOn = (page, key) =>
  page.evaluate(
    (sceneKey) =>
      window.game.scene
        .getScene(sceneKey)
        .children.list.filter((child) => child.type === 'Text' && child.visible)
        .map((child) => child.text),
    key,
  );

const position = (object) => ({ x: object.x, y: object.y });

const lenderOf = (round) => round.shades.find((shade) => shade.lending);

// 借出过 loan 的 shade；用到它的那几步检查进行时，全场只有一个
const collectorOf = (round) => round.shades.find((shade) => shade.loansGiven > 0);

// loan 圆环、到期警告、trail 与屏幕上的文字此刻的状态，在同一帧里读出
const readLoan = (page) =>
  page.evaluate(() => {
    const scene = window.game.scene.getScene('play');
    return {
      lending: scene.lender !== null,
      secondsLeft: scene.state.loanSecondsLeft,
      warning: scene.state.loanWarning,
      warningTicks: scene.state.loanWarningTicks,
      ringColor: scene.loanRing.strokeColor,
      ringWidth: scene.loanRing.lineWidth,
      ringScale: scene.loanRing.scale,
      trailCommands: scene.trails.commandBuffer.length,
      texts: scene.children.list.filter((child) => child.type === 'Text' && child.visible).map((child) => child.text),
    };
  });

// play scene 里此刻显示着的、内容等于 content 的每一段文字的位置
const textPositions = (page, content) =>
  page.evaluate(
    (expected) =>
      window.game.scene
        .getScene('play')
        .children.list.filter((child) => child.type === 'Text' && child.visible && child.text === expected)
        .map((child) => ({ x: child.x, y: child.y })),
    content,
  );

// lender 借出第一笔 loan 之后的新速度，按屏幕上显示的样子写出
const firstPrice = english.lenderSpeed.replace('{{speed}}', shadeSpeed(1, TUNING));

// loan 期间任何时刻都成立：到期警告只在最后 warningSeconds 秒里出现；警告期间圆环是警告色，
// 线宽比平时大，已经响过的 tick 数只由剩余时间决定
function checkLoanWarning(loan, calmRingWidth) {
  const inLastSecond = loan.secondsLeft <= TUNING.loan.warningSeconds;
  assert.equal(loan.warning, inLastSecond, `with ${loan.secondsLeft} seconds of the loan left the warning is ${inLastSecond ? 'on' : 'off'}`);
  if (!inLastSecond) {
    assert.equal(loan.warningTicks, 0, 'no warning tick sounds before the last second of a loan');
    assert.equal(loan.ringColor, PALETTE.loanTimer, 'the loan ring keeps its own colour before the last second');
    return;
  }
  const ticksDue = Math.floor((TUNING.loan.warningSeconds - loan.secondsLeft) / TUNING.loan.warningTickSeconds) + 1;
  assert.equal(loan.warningTicks, ticksDue, `with ${loan.secondsLeft} seconds of the loan left ${ticksDue} warning ticks have sounded`);
  assert.equal(loan.ringColor, PALETTE.loanWarning, 'the loan ring takes the warning colour in the last second');
  assert.ok(loan.ringWidth > calmRingWidth, 'the loan ring is thicker in the last second');
}

// 任何时刻都成立：正在出借的 shade 停在原地，其余 shade 的速度只由它借出过几次 loan 决定，
// 每个 shade 头顶的记号数等于它借出过的 loan 次数
function checkShades(round) {
  for (const shade of round.shades) {
    const expectedSpeed = shade.lending ? 0 : shadeSpeed(shade.loansGiven, TUNING);
    assert.ok(
      Math.abs(shade.speed - expectedSpeed) < SPEED_TOLERANCE,
      `a shade that has given ${shade.loansGiven} loans moves at ${expectedSpeed}, read ${shade.speed}`,
    );
    assert.equal(shade.marks.length, shade.loansGiven, 'a shade carries one mark for each loan it has given');
  }
}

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

  // 第一个 shade 要过 firstSpawnSeconds 才出现；在那之前场上没有可以借的对象
  await page.keyboard.press('Space');
  await page.waitForTimeout(150);
  const refusedEarly = await readRound(page);
  assert.equal(refusedEarly.shades.length, 0, 'no shade has spawned this early in the round');
  assert.equal(refusedEarly.state.loans, 0, 'a borrow with no shade takes no loan');
  assert.equal(refusedEarly.state.loanSecondsLeft, 0, 'a borrow with no shade starts no loan clock');
  assert.equal(refusedEarly.player.maxSpeed, playerMaxSpeed(false, TUNING), 'a borrow with no shade leaves the top speed alone');
  assert.ok(!refusedEarly.tetherVisible && !refusedEarly.loanRingVisible, 'a borrow with no shade shows no tether and no loan ring');
  assert.ok((await textsOn(page, 'play')).includes(english.refusedNoShade), 'the refusal is shown on screen');
  passed('Space with no shade in the round takes no loan and shows the refusal');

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

  // ---------- 一笔 loan 从借到还 ----------
  await waitForShade(page);
  await page.keyboard.press('Space');
  await page.waitForTimeout(100);
  const onLoan = await readRound(page);
  const lender = lenderOf(onLoan);
  assert.equal(onLoan.state.loans, 1, 'Space takes a loan');
  assert.ok(lender, 'one shade is the lender');
  // 按键与读取之间，其余 shade 还在朝 player 移动，所以比较距离时留出这段路程
  const drift = 40;
  for (const shade of onLoan.shades) {
    assert.ok(distance(onLoan.player, shade) > distance(onLoan.player, lender) - drift, 'the lender is the nearest shade');
  }
  assert.ok(
    onLoan.state.loanSecondsLeft > 0 && onLoan.state.loanSecondsLeft <= TUNING.loan.seconds,
    'the loan clock runs down from the loan time',
  );
  assert.equal(onLoan.player.maxSpeed, playerMaxSpeed(true, TUNING), 'the loan raises the top speed of the player');
  assert.ok(onLoan.tetherVisible && onLoan.loanRingVisible, 'the tether and the loan ring are shown during the loan');
  checkShades(onLoan);
  passed(`Space borrows from the nearest shade: it stands still and the top speed is ${onLoan.player.maxSpeed}`);
  const loanStartSeconds = onLoan.state.elapsedSeconds - (TUNING.loan.seconds - onLoan.state.loanSecondsLeft);

  // 从这里到 loan 到期，每读一次局面就检查一次到期警告
  const calmLoan = await readLoan(page);
  assert.ok(calmLoan.lending && !calmLoan.warning, 'a loan starts without the warning');
  const loanSeen = { calm: 0, warning: 0, ticks: 0 };
  const watchLoan = async () => {
    const loan = await readLoan(page);
    if (!loan.lending) return;
    checkLoanWarning(loan, calmLoan.ringWidth);
    assert.ok(!loan.texts.includes(firstPrice), 'the new speed of the lender is not shown before the loan ends');
    loanSeen[loan.warning ? 'warning' : 'calm'] += 1;
    loanSeen.ticks = Math.max(loanSeen.ticks, loan.warningTicks);
  };
  await watchLoan();

  await page.keyboard.press('Space');
  await page.waitForTimeout(100);
  const refusedOnLoan = await readRound(page);
  assert.equal(refusedOnLoan.state.loans, 1, 'a borrow during a loan takes no second loan');
  assert.deepEqual(position(lenderOf(refusedOnLoan)), position(lender), 'a borrow during a loan keeps the same lender');
  assert.ok(refusedOnLoan.state.loanSecondsLeft < onLoan.state.loanSecondsLeft, 'a borrow during a loan does not restart the loan clock');
  assert.ok((await textsOn(page, 'play')).includes(english.refusedOnLoan), 'the refusal is shown on screen');
  passed('Space during a loan changes nothing and shows the refusal');

  // 走到 lender 身上：一路上的速度超过 player 自己的最高速度，lender 没有动，碰到它也不掉 life
  const hold = keyHolder(page);
  let fastestSpeed = 0;
  let nearLender = refusedOnLoan;
  while (distance(nearLender.player, lender) > TOUCH_DISTANCE) {
    assert.ok(lenderOf(nearLender), 'the player reaches the lender before the loan ends');
    fastestSpeed = Math.max(fastestSpeed, nearLender.player.speed);
    await hold(keysToward(nearLender.player, lender));
    await page.waitForTimeout(30);
    nearLender = await readRound(page);
    await watchLoan();
  }
  assert.ok(fastestSpeed > playerMaxSpeed(false, TUNING) + 100, 'the player runs faster than its own top speed during the loan');
  assert.deepEqual(position(lenderOf(nearLender)), position(lender), 'the lender has not moved since it lent');
  assert.equal(nearLender.state.lives, TUNING.player.lives, 'touching the lender costs no life');
  assert.equal(nearLender.state.safeSecondsLeft, 0, 'touching the lender starts no safe time');
  passed(`the lender stands still and cannot hurt the player, who ran at ${Math.round(fastestSpeed)} on borrowed speed`);

  // 留在 lender 身上，直到 loan 到期
  let repaid = nearLender;
  while (lenderOf(repaid)) {
    await hold(keysToward(repaid.player, lender));
    await page.waitForTimeout(30);
    repaid = await readRound(page);
    await watchLoan();
  }
  // lender 的新速度在 loan 到期的那一刻出现在它的上方，然后向上升起
  const [price] = await textPositions(page, firstPrice);
  assert.ok(price, `"${firstPrice}" is shown when the loan ends`);
  assert.ok(distance(price, lender) < 200, 'the new speed appears at the lender');
  await page.waitForFunction(
    ([content, startY]) =>
      window.game.scene
        .getScene('play')
        .children.list.some((child) => child.type === 'Text' && child.text === content && child.y < startY - 5),
    [firstPrice, price.y],
    { timeout: 2000 },
  );
  passed(`the new speed of the lender rises from it as "${firstPrice}" when the loan ends`);

  const afterLoan = await readLoan(page);
  assert.ok(loanSeen.calm > 0 && loanSeen.warning > 0, 'the loan was read both before and during its last second');
  assert.ok(!afterLoan.warning && afterLoan.warningTicks === 0, 'the warning ends with the loan');
  assert.ok(afterLoan.trailCommands > 0, 'the woken lender draws a trail behind it');
  passed(
    `the last second of a loan warns: the loan ring takes the warning colour and thickens, ` +
      `and the round counted ${loanSeen.ticks} warning ticks; afterwards the lender draws a trail`,
  );

  const loanLastedSeconds = repaid.state.elapsedSeconds - loanStartSeconds;
  assert.ok(
    loanLastedSeconds >= TUNING.loan.seconds && loanLastedSeconds < TUNING.loan.seconds + 0.5,
    `the loan ends after the loan time, read ${loanLastedSeconds} seconds`,
  );
  assert.equal(repaid.player.maxSpeed, playerMaxSpeed(false, TUNING), 'the top speed returns to normal after the loan');
  assert.ok(!repaid.tetherVisible && !repaid.loanRingVisible, 'the tether and the loan ring are hidden after the loan');
  const woken = collectorOf(repaid);
  assert.ok(woken, 'the lender has given one loan');
  assert.ok(woken.speed > TUNING.shade.baseSpeed, 'the lender wakes up faster than the base speed');
  assert.equal(woken.marks.length, 1, 'the lender carries one mark after one loan');
  assert.ok(distance(woken.marks[0], woken) < TUNING.shade.radius * 3, 'the mark sits next to its shade');
  checkShades(repaid);
  passed(`the loan ends after ${loanLastedSeconds.toFixed(2)} seconds: the lender chases at ${Math.round(woken.speed)} and carries one mark`);

  // player 还在醒来的 lender 身上：它夺走一条 life
  const biteDeadline = Date.now() + 3000;
  let bitten = repaid;
  while (bitten.state.lives === TUNING.player.lives) {
    assert.ok(Date.now() < biteDeadline, 'the woken lender reaches the player');
    await hold(keysToward(bitten.player, collectorOf(bitten)));
    await page.waitForTimeout(30);
    bitten = await readRound(page);
  }
  assert.equal(bitten.state.lives, TUNING.player.lives - 1, 'a shade that is not lending costs one life');
  assert.ok(bitten.state.safeSecondsLeft > 0, 'the safe time starts with the lost life');
  assert.ok(distance(bitten.player, collectorOf(bitten)) < TOUCH_DISTANCE + drift, 'the woken lender is the shade that took the life');

  // 在 safe time 之内朝最远的角落跑开：夺走 life 的 shade 留在场上，带着记号与速度继续追
  const refuge = {
    x: lender.x < TUNING.view.width / 2 ? TUNING.view.width - 120 : 120,
    y: lender.y < TUNING.view.height / 2 ? TUNING.view.height - 120 : 120,
  };
  await hold(keysToward(bitten.player, refuge));
  await page.waitForTimeout(800);
  const escaped = await readRound(page);
  const chaser = collectorOf(escaped);
  assert.ok(escaped.shades.length >= bitten.shades.length, 'no shade leaves the round after taking a life');
  assert.ok(chaser, 'the shade that took the life is still in the round');
  assert.equal(chaser.marks.length, 1, 'the shade that took the life keeps its mark');
  assert.ok(distance(chaser, lender) > 50, 'the shade that took the life keeps chasing');
  checkShades(escaped);
  assert.equal(escaped.state.lives, TUNING.player.lives - 1, 'getting away inside the safe time costs no second life');
  assert.ok(distance(escaped.player, chaser) > TOUCH_DISTANCE, 'the player gets away inside the safe time');
  assert.ok(
    Math.abs(escaped.player.speed - playerMaxSpeed(false, TUNING)) < SPEED_TOLERANCE,
    `the player runs at its own top speed after the loan, read ${escaped.player.speed}`,
  );
  await hold(new Set());
  passed(
    `a shade that takes a life stays in the round with its mark and its speed of ${Math.round(chaser.speed)}; ` +
      `the player gets away at ${Math.round(escaped.player.speed)}, its own top speed`,
  );

  // ---------- bot 打完这一局 ----------
  await playRound(page, 'always-borrow', checkShades);
  await waitForScene(page, 'over');
  const result = await page.evaluate(() => window.game.scene.getScene('over').result);
  assert.ok(result.score > 0 && result.collected > 0, 'the bot scored during the round');
  assert.ok(result.loans >= 1, 'the round counted its loans');
  const resultTexts = await textsOn(page, 'over');
  assert.ok(
    resultTexts.some((text) => [result.score, result.collected, result.loans].every((count) => text.includes(String(count)))),
    'the result screen reports score, motes and loans',
  );
  passed(`a full round reaches the result screen (${result.reason}, score ${result.score}, motes ${result.collected}, loans ${result.loans})`);

  await page.waitForTimeout(TUNING.input.resultHoldSeconds * 1000 + 300);
  await page.keyboard.press('Space');
  await waitForScene(page, 'play');
  const nextRound = await readRound(page);
  assert.equal(nextRound.state.loans, 0, 'the next round starts with no loan taken');
  assert.equal(nextRound.state.lives, TUNING.player.lives, 'the next round starts with all lives');
  assert.equal(nextRound.player.maxSpeed, playerMaxSpeed(false, TUNING), 'the next round starts at the normal top speed');
  assert.ok(nextRound.shades.length === 0 && !nextRound.tetherVisible && !nextRound.loanRingVisible, 'the next round starts with no shade and no loan');
  passed('Space on the result screen starts the next round with its state rebuilt');
  await page.close();

  // ---------- 桌面：浏览器要求 reduced motion ----------
  const stillContext = await browser.newContext({ viewport: { width: 1280, height: 720 }, reducedMotion: 'reduce' });
  const stillPage = await stillContext.newPage();
  watch(stillPage, 'reduced motion');
  await stillPage.goto(`${baseUrl}?seed=7&lang=en`);
  await waitForScene(stillPage, 'title');
  await stillPage.keyboard.press('Space');
  await waitForScene(stillPage, 'play');
  await waitForShade(stillPage);
  await stillPage.keyboard.press('Space');
  await stillPage.waitForTimeout(100);
  const stillCalmLoan = await readLoan(stillPage);
  assert.ok(stillCalmLoan.lending && !stillCalmLoan.warning, 'a loan starts without the warning');
  let stillWarningReadings = 0;
  for (let stillLoan = stillCalmLoan; stillLoan.lending; stillLoan = await readLoan(stillPage)) {
    checkLoanWarning(stillLoan, stillCalmLoan.ringWidth);
    assert.equal(stillLoan.ringScale, 1, 'the loan ring keeps its size with reduced motion');
    if (stillLoan.warning) stillWarningReadings += 1;
    await stillPage.waitForTimeout(30);
  }
  assert.ok(stillWarningReadings > 0, 'the loan was read during its last second');
  const [stillPrice] = await textPositions(stillPage, firstPrice);
  assert.ok(stillPrice, `"${firstPrice}" is shown when the loan ends`);
  await stillPage.waitForTimeout(300);
  const stillAfterLoan = await readLoan(stillPage);
  assert.deepEqual(await textPositions(stillPage, firstPrice), [stillPrice], 'the new speed stays where it appeared with reduced motion');
  assert.ok(stillAfterLoan.trailCommands > 0, 'the woken lender draws a trail behind it with reduced motion');
  passed('with reduced motion the warning shows by colour and thickness, the new speed stays in place and the lender draws a trail');
  await stillContext.close();

  // ---------- 桌面：游戏装在别的页面的 frame 里 ----------
  for (const [variant, frameAttributes] of Object.entries(FRAME_VARIANTS)) {
    const host = await browser.newPage({ viewport: { width: 1280, height: 720 } });
    watch(host, `${variant} frame`);
    await host.setContent(hostPage(frameAttributes));
    const frame = host.frame({ name: 'game' });
    await waitForScene(frame, 'title');
    const frameHasFocus = () => frame.evaluate(() => document.hasFocus());

    // 没有用户动作就调用 window.focus() 的游戏，在这里已经拿到了焦点
    assert.equal(await frameHasFocus(), false, `${variant} frame: the game takes no focus before the player acts`);
    await host.keyboard.press('Space');
    await host.waitForTimeout(300);
    assert.ok(
      await frame.evaluate(() => window.game.scene.isActive('title')),
      `${variant} frame: a key pressed before the click stays with the host page`,
    );

    const canvasBox = await frame.locator('canvas').boundingBox();
    await host.mouse.click(canvasBox.x + canvasBox.width / 2, canvasBox.y + canvasBox.height / 2);
    await waitForScene(frame, 'play');
    assert.equal(await frameHasFocus(), true, `${variant} frame: one click on the canvas gives the frame keyboard focus`);

    const beforeKey = await readRound(frame);
    await host.keyboard.down('ArrowRight');
    await host.waitForTimeout(400);
    await host.keyboard.up('ArrowRight');
    const afterKey = await readRound(frame);
    const keyTravel = Math.round(afterKey.player.x - beforeKey.player.x);
    assert.ok(keyTravel > 40, `${variant} frame: holding ArrowRight moves the player right, moved ${keyTravel}`);
    passed(`in a ${variant} frame one click on the canvas gives the game the keyboard: ArrowRight moves the player ${keyTravel} world pixels`);
    await host.close();
  }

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

  // 场上有了 shade 才借得到速度，所以触摸的检查从第一个 shade 出现以后开始
  await waitForShade(touchPage);
  const beforeSteer = await readRound(touchPage);
  const steerPoint = toPagePoint(beforeSteer.player.x + 400, beforeSteer.player.y, 1);
  await fingers('touchStart', [steerPoint]);
  await touchPage.waitForTimeout(600);
  const afterSteer = await readRound(touchPage);
  assert.ok(afterSteer.player.x > beforeSteer.player.x + 40, 'a held finger steers the player toward it');
  assert.equal(afterSteer.state.loans, 0, 'a held finger does not borrow');
  passed('a held finger steers without borrowing');

  await fingers('touchStart', [steerPoint, toPagePoint(200, 500, 2)]);
  await touchPage.waitForTimeout(150);
  const afterSecondFinger = await readRound(touchPage);
  assert.equal(afterSecondFinger.state.loans, 1, 'a second finger borrows');
  assert.ok(lenderOf(afterSecondFinger), 'a second finger makes a shade the lender');
  assert.equal(afterSecondFinger.player.maxSpeed, playerMaxSpeed(true, TUNING), 'a second finger raises the top speed');
  assert.ok(afterSecondFinger.player.x > afterSteer.player.x, 'the first finger keeps steering');
  await fingers('touchEnd', []);
  passed('a second finger borrows while the first one steers');

  // 等这笔 loan 到期，再用一次 tap 借速度
  await touchPage.waitForFunction(() => window.game.scene.getScene('play').lender === null, null, { timeout: 10000 });
  const beforeTap = await readRound(touchPage);
  // tap 的位置选在 player 朝向 world 中心的一侧，保证它在 canvas 以内
  const towardCenter = beforeTap.player.x > TUNING.view.width / 2 ? -200 : 200;
  await tap(beforeTap.player.x + towardCenter, beforeTap.player.y);
  await touchPage.waitForTimeout(150);
  const afterTap = await readRound(touchPage);
  assert.equal(afterTap.state.loans, beforeTap.state.loans + 1, 'a quick tap borrows');
  assert.ok(lenderOf(afterTap), 'a quick tap makes a shade the lender');
  passed('a quick tap borrows');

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
