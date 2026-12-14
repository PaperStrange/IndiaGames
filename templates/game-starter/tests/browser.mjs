// 用真实的键盘、鼠标与触摸事件驱动 build 出来的游戏（先运行 npm run build）。
// 通过说明：build 能运行，一局能够完成，三种语言与触屏操作可用，frame 里的第一次点击带来键盘焦点，
// 静音、减少动态效果、横屏手机上的文字与触摸目标尺寸都符合要求。它证明不了游戏好玩。
import assert from 'node:assert/strict';
import { fileURLToPath } from 'node:url';
import { chromium } from 'playwright';
import { preview } from 'vite';
import { LOCALE_NAMES, LOCALES, resources } from '../src/locales.js';
import { TUNING } from '../src/tuning.js';

const root = fileURLToPath(new URL('..', import.meta.url));
const server = await preview({ root, preview: { host: '127.0.0.1', port: 8201 } });
const baseUrl = server.resolvedUrls.local[0];
const browser = await chromium.launch();

const WORLD = TUNING.view;
// 功能性文字与触摸目标在 844×390 的横屏手机上的尺寸下限
const SMALLEST_TEXT_CSS_PIXELS = 14;
const SMALLEST_TARGET_CSS_PIXELS = 44;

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

// 以下读取游戏状态的函数里，target 可以是 page，也可以是 page 里装着游戏的 frame
const waitForScene = (target, key) =>
  target.waitForFunction((sceneKey) => window.game && window.game.scene.isActive(sceneKey), key, { timeout: 10000 });

const sceneIsActive = (target, key) => target.evaluate((sceneKey) => window.game.scene.isActive(sceneKey), key);

// play scene 不在运行时返回 null（一局结束与读取之间存在先后顺序）
const readRound = (target) =>
  target.evaluate(() => {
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

const waitForRoundState = (target, check, detail) =>
  target.waitForFunction(
    ([source, value]) => new Function('state', 'value', `return ${source};`)(window.game.scene.getScene('play').state, value),
    [check, detail],
    { timeout: 5000 },
  );

// 静音控件显示的 texture（sound-on 或 sound-off）变成 textureKey 时返回
const waitForMuteTexture = (target, sceneKey, textureKey) =>
  target.waitForFunction(
    ([key, expected]) => window.game.scene.getScene(key).muteControl.texture.key === expected,
    [sceneKey, textureKey],
    { timeout: 2000 },
  );

// scene 上某个控件中心的 world 坐标
const readControlCenter = (target, sceneKey, controlName) =>
  target.evaluate(
    ([key, name]) => {
      const center = window.game.scene.getScene(key)[name].getCenter();
      return { x: center.x, y: center.y };
    },
    [sceneKey, controlName],
  );

// world 坐标换算成页面坐标；canvasBox 是 canvas 在页面里的位置与尺寸
const toPagePoint = (canvasBox, worldX, worldY) => ({
  x: canvasBox.x + (worldX / WORLD.width) * canvasBox.width,
  y: canvasBox.y + (worldY / WORLD.height) * canvasBox.height,
});

const nearest = (origin, objects) =>
  objects
    .map((object) => ({ ...object, distance: Math.hypot(object.x - origin.x, object.y - origin.y) }))
    .sort((first, second) => first.distance - second.distance)[0];

// 返回的函数让按住的键正好等于 wanted：松开多余的键，按下缺少的键
function createKeyHolder(page) {
  const held = new Set();
  return async (wanted) => {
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
}

// 让 player 靠近 goal 所需要的方向键；flee 为 true 时给出远离 goal 的方向键
function arrowKeysToward(player, goal, flee = false) {
  const wanted = new Set();
  if (goal.x > player.x + 8) wanted.add(flee ? 'ArrowLeft' : 'ArrowRight');
  if (goal.x < player.x - 8) wanted.add(flee ? 'ArrowRight' : 'ArrowLeft');
  if (goal.y > player.y + 8) wanted.add(flee ? 'ArrowUp' : 'ArrowDown');
  if (goal.y < player.y - 8) wanted.add(flee ? 'ArrowDown' : 'ArrowUp');
  return wanted;
}

// 通过 CDP 发送真实的触摸事件。触摸点用 world 坐标给出：{ x, y, id }
async function createTouch(context, page) {
  const devtools = await context.newCDPSession(page);
  const canvasBox = await page.locator('canvas').boundingBox();
  const fingers = (type, worldPoints) =>
    devtools.send('Input.dispatchTouchEvent', {
      type,
      touchPoints: worldPoints.map(({ x, y, id }) => ({ ...toPagePoint(canvasBox, x, y), id })),
    });
  const tap = async (worldX, worldY) => {
    await fingers('touchStart', [{ x: worldX, y: worldY, id: 1 }]);
    await fingers('touchEnd', []);
  };
  return { fingers, tap };
}

// 读取一个 scene 的版面：每条可见文字的 CSS 字号与 world 范围，每个可点按对象的 hit area 的 CSS 尺寸与 world 范围
const measureLayout = (target, sceneKey) =>
  target.evaluate((key) => {
    const scene = window.game.scene.getScene(key);
    const canvasScale = window.game.canvas.getBoundingClientRect().width / window.game.config.width;
    const texts = scene.children.list
      .filter((object) => object.type === 'Text' && object.visible && object.text !== '')
      .map((object) => {
        const bounds = object.getBounds();
        return {
          name: object.text,
          fontCssPixels: parseFloat(object.style.fontSize) * object.scaleY * canvasScale,
          left: bounds.left,
          right: bounds.right,
          top: bounds.top,
          bottom: bounds.bottom,
        };
      });
    const targets = scene.children.list
      .filter((object) => object.input && object.input.enabled)
      .map((object) => {
        const area = object.input.hitArea;
        const left = object.x + (area.x - object.displayOriginX) * object.scaleX;
        const top = object.y + (area.y - object.displayOriginY) * object.scaleY;
        return {
          name: object.type === 'Text' ? object.text : object.texture.key,
          widthCssPixels: area.width * object.scaleX * canvasScale,
          heightCssPixels: area.height * object.scaleY * canvasScale,
          left,
          right: left + area.width * object.scaleX,
          top,
          bottom: top + area.height * object.scaleY,
        };
      });
    return { texts, targets };
  }, sceneKey);

const range = (box) => `x ${Math.round(box.left)}..${Math.round(box.right)}, y ${Math.round(box.top)}..${Math.round(box.bottom)}`;
const insideWorld = (box) => box.left >= 0 && box.top >= 0 && box.right <= WORLD.width && box.bottom <= WORLD.height;

// 版面必须满足：文字不小于 14 CSS 像素，触摸目标不小于 44×44 CSS 像素，两者都完整地位于 world 以内
function assertLayout(layout, label, expectedTargetCount) {
  assert.ok(layout.texts.length > 0, `${label}: the scene shows text`);
  assert.equal(layout.targets.length, expectedTargetCount, `${label}: number of touch targets`);
  for (const text of layout.texts) {
    assert.ok(
      text.fontCssPixels >= SMALLEST_TEXT_CSS_PIXELS,
      `${label}: "${text.name}" is ${text.fontCssPixels.toFixed(1)} CSS px, below ${SMALLEST_TEXT_CSS_PIXELS}`,
    );
    assert.ok(insideWorld(text), `${label}: "${text.name}" reaches outside the world (${range(text)})`);
  }
  for (const control of layout.targets) {
    assert.ok(
      control.widthCssPixels >= SMALLEST_TARGET_CSS_PIXELS && control.heightCssPixels >= SMALLEST_TARGET_CSS_PIXELS,
      `${label}: the target "${control.name}" is ${control.widthCssPixels.toFixed(1)}x${control.heightCssPixels.toFixed(1)} CSS px`,
    );
    assert.ok(insideWorld(control), `${label}: the target "${control.name}" reaches outside the world (${range(control)})`);
  }
}

// 在页面里逐帧记录 play scene 的效果：从 state[counter] 增加的那一帧开始，持续 milliseconds 毫秒。
// 每一帧记下存活的粒子数、运行中的 tween 数、player 的缩放与 texture，以及每个得分数字与静止爆发图形的位置
const recordEffects = (target, counter, milliseconds) =>
  target.evaluate(
    ([counterName, duration]) =>
      new Promise((resolve, reject) => {
        const scene = window.game.scene.getScene('play');
        const startValue = scene.state[counterName];
        const giveUpAt = performance.now() + 15000;
        const ids = new Map();
        const frames = [];
        let stopAt = null;
        const kindOf = (object) => {
          if (object.type === 'Text' && object.text.startsWith('+')) return 'score text';
          if (object.type === 'Image' && object.texture.key === 'burst') return 'still burst';
          return null;
        };
        const step = () => {
          const now = performance.now();
          if (stopAt === null && scene.state[counterName] > startValue) stopAt = now + duration;
          if (stopAt !== null) {
            const effects = [];
            for (const object of scene.children.list) {
              const kind = kindOf(object);
              if (kind === null) continue;
              if (!ids.has(object)) ids.set(object, ids.size);
              effects.push({ id: ids.get(object), kind, x: object.x, y: object.y, alpha: object.alpha, scale: object.scaleX });
            }
            frames.push({
              aliveParticles: scene.sparks.getAliveParticleCount(),
              tweens: scene.tweens.getTweens().length,
              playerScale: scene.player.scaleX,
              playerTexture: scene.player.texture.key,
              effects,
            });
            if (now >= stopAt) {
              resolve(frames);
              return;
            }
          }
          if (now > giveUpAt) {
            reject(new Error(`state.${counterName} did not rise within 15 seconds`));
            return;
          }
          requestAnimationFrame(step);
        };
        requestAnimationFrame(step);
      }),
    [counter, milliseconds],
  );

// 减少动态效果时，记录下来的每一帧都必须没有粒子、没有 tween、player 不缩放，每个效果从出现到消失都停在原处
function assertStillEffects(frames, label, expectedKinds) {
  const firstSeen = new Map();
  for (const frame of frames) {
    assert.equal(frame.aliveParticles, 0, `${label}: no live particle`);
    assert.equal(frame.tweens, 0, `${label}: no running tween`);
    assert.equal(frame.playerScale, 1, `${label}: the player keeps its size`);
    for (const effect of frame.effects) {
      if (!firstSeen.has(effect.id)) firstSeen.set(effect.id, effect);
      assert.deepEqual(effect, firstSeen.get(effect.id), `${label}: a ${effect.kind} stays exactly as it first appeared`);
    }
  }
  const seenKinds = new Set([...firstSeen.values()].map((effect) => effect.kind));
  for (const kind of expectedKinds) assert.ok(seenKinds.has(kind), `${label}: a ${kind} shows what happened`);
}

// 把游戏装在 frame 里的宿主页面
const hostPage = (frameAttributes) => `<!doctype html>
<html lang="en">
<head><meta charset="utf-8"><title>Host page</title></head>
<body>
<p>A page that shows the game in a frame.</p>
<iframe name="game" src="${baseUrl}?seed=7&lang=en" width="960" height="540" ${frameAttributes}></iframe>
<p>Text of the host page below the frame.</p>
</body>
</html>`;

const FRAME_VARIANTS = { plain: '', sandboxed: 'sandbox="allow-scripts allow-same-origin"' };

const readSelectedText = (target) => target.evaluate(() => window.getSelection().toString());

try {
  // ---------- 桌面：键盘 ----------
  const page = await browser.newPage({ viewport: { width: 1280, height: 720 } });
  watch(page, 'desktop');
  await page.goto(`${baseUrl}?seed=7&lang=en`);
  await waitForScene(page, 'title');
  passed('the build boots to the title scene');

  // 等到标题画面用新语言重新创建完成（语言控件显示出新语言的名字）再按下一次 L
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

  await waitForMuteTexture(page, 'title', 'sound-on');
  await page.keyboard.press('KeyM');
  await waitForMuteTexture(page, 'title', 'sound-off');
  passed('M on the title screen mutes, and the mute control shows sound off');

  await page.keyboard.press('Space');
  await waitForScene(page, 'play');
  passed('Space starts a round');

  await waitForMuteTexture(page, 'play', 'sound-off');
  await page.keyboard.press('KeyM');
  await waitForMuteTexture(page, 'play', 'sound-on');
  passed('the round starts with the sound still off, and M during play turns it back on');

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

  // bot：追逐最近的 mote；shade 靠近时，dash 可用就朝它 dash，dash 还在冷却就远离它
  const hold = createKeyHolder(page);
  const deadline = Date.now() + (TUNING.roundSeconds + 20) * 1000;
  while (!(await sceneIsActive(page, 'over'))) {
    assert.ok(Date.now() < deadline, 'the round ends within its time limit');
    const round = await readRound(page);
    if (round) {
      const shade = nearest(round.player, round.shades);
      const shadeIsClose = shade !== undefined && shade.distance < 170;
      const dashNow = shadeIsClose && round.state.dashCooldownSecondsLeft === 0;
      const goal = shadeIsClose ? shade : nearest(round.player, round.motes);
      await hold(arrowKeysToward(round.player, goal, shadeIsClose && !dashNow));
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

  // ---------- 桌面：游戏装在别的页面的 frame 里，键盘与鼠标 ----------
  for (const [variant, frameAttributes] of Object.entries(FRAME_VARIANTS)) {
    const host = await browser.newPage({ viewport: { width: 1280, height: 720 } });
    watch(host, `${variant} frame`);
    await host.setContent(hostPage(frameAttributes));
    const frame = host.frame({ name: 'game' });
    await waitForScene(frame, 'title');
    const frameHasFocus = () => frame.evaluate(() => document.hasFocus());
    // 加载时调用 window.focus() 的游戏，在 plain frame 里会在点击之前就得到焦点，在 sandboxed frame 里会产生 console error
    assert.equal(await frameHasFocus(), false, `${variant} frame: the game takes no focus before the player acts`);

    const canvasBox = await frame.locator('canvas').boundingBox();
    const center = toPagePoint(canvasBox, WORLD.width / 2, WORLD.height / 2);
    await host.mouse.click(center.x, center.y);
    await waitForScene(frame, 'play');
    assert.equal(await frameHasFocus(), true, `${variant} frame: the first click gives the frame keyboard focus`);

    const beforeKey = await readRound(frame);
    await host.keyboard.down('ArrowRight');
    await host.waitForTimeout(400);
    await host.keyboard.up('ArrowRight');
    const afterKey = await readRound(frame);
    const keyTravel = Math.round(afterKey.player.x - beforeKey.player.x);
    assert.ok(keyTravel > 40, `${variant} frame: holding ArrowRight moves the player right (moved ${keyTravel})`);
    await host.keyboard.press('Space');
    await waitForRoundState(frame, 'state.dashes === value', afterKey.state.dashes + 1);
    passed(`in a ${variant} frame the first click gives the game keyboard focus: ArrowRight moves the player ${keyTravel} world px and Space dashes`);

    // 鼠标：按住是转向，拖动不选中任何文字，快速点击是 dash。指针的位置选在 player 朝向 world 中心的一侧
    await waitForRoundState(frame, 'state.dashSecondsLeft <= 0 && state.dashCooldownSecondsLeft === value', 0);
    const beforeSteer = await readRound(frame);
    const steerSide = beforeSteer.player.x > WORLD.width / 2 ? -1 : 1;
    const steerPoint = toPagePoint(canvasBox, beforeSteer.player.x + steerSide * 300, beforeSteer.player.y);
    await host.mouse.move(steerPoint.x, steerPoint.y);
    await host.mouse.down();
    await host.waitForTimeout(600);
    const afterSteer = await readRound(frame);
    const steerTravel = Math.round((afterSteer.player.x - beforeSteer.player.x) * steerSide);
    assert.ok(steerTravel > 40, `${variant} frame: a held mouse button steers the player toward the pointer (moved ${steerTravel})`);
    await host.mouse.move(steerPoint.x + steerSide * 80, steerPoint.y + 60, { steps: 8 });
    assert.equal(await readSelectedText(frame), '', `${variant} frame: a drag selects no text in the game`);
    assert.equal(await readSelectedText(host), '', `${variant} frame: a drag selects no text in the host page`);
    await host.mouse.up();
    await host.waitForTimeout(100);
    const afterRelease = await readRound(frame);
    assert.equal(afterRelease.state.dashes, beforeSteer.state.dashes, `${variant} frame: a held mouse button does not dash`);

    const clickSide = afterRelease.player.x > WORLD.width / 2 ? -1 : 1;
    const clickPoint = toPagePoint(canvasBox, afterRelease.player.x + clickSide * 200, afterRelease.player.y);
    await host.mouse.click(clickPoint.x, clickPoint.y);
    await waitForRoundState(frame, 'state.dashes === value', afterRelease.state.dashes + 1);
    passed(`in a ${variant} frame a held mouse button steers (${steerTravel} world px), a drag selects no text and a quick click dashes`);
    await host.close();
  }

  // ---------- 桌面：玩家要求减少动态效果 ----------
  const calmContext = await browser.newContext({ viewport: { width: 1280, height: 720 }, reducedMotion: 'reduce' });
  const calmPage = await calmContext.newPage();
  watch(calmPage, 'reduced motion');
  await calmPage.goto(`${baseUrl}?seed=7&lang=en`);
  await waitForScene(calmPage, 'title');
  const readTitleMotion = () =>
    calmPage.evaluate(() => {
      const scene = window.game.scene.getScene('title');
      return { tweens: scene.tweens.getTweens().length, alphas: scene.children.list.map((object) => object.alpha) };
    });
  const titleMotion = await readTitleMotion();
  await calmPage.waitForTimeout(400);
  assert.equal(titleMotion.tweens, 0, 'reduced motion: no tween runs on the title screen');
  assert.ok(titleMotion.alphas.every((alpha) => alpha === 1), 'reduced motion: every title object is fully visible');
  assert.deepEqual(await readTitleMotion(), titleMotion, 'reduced motion: the title screen stands still');

  await calmPage.keyboard.press('Space');
  await waitForScene(calmPage, 'play');
  const dashRecording = recordEffects(calmPage, 'dashes', 450);
  await calmPage.keyboard.press('Space');
  const dashFrames = await dashRecording;
  assertStillEffects(dashFrames, 'reduced motion, dash', ['still burst']);
  assert.ok(
    dashFrames.some((frame) => frame.playerTexture === 'player-dash'),
    'reduced motion: the player shows the dash texture while dashing',
  );

  // 用方向键把 player 带到最近的 mote，记录拾取那一刻之后的画面
  let recording = true;
  const stopRecording = () => {
    recording = false;
  };
  const pickupRecording = recordEffects(calmPage, 'collected', 450);
  pickupRecording.then(stopRecording, stopRecording);
  const calmHold = createKeyHolder(calmPage);
  while (recording) {
    const round = await readRound(calmPage);
    await calmHold(arrowKeysToward(round.player, nearest(round.player, round.motes)));
    await calmPage.waitForTimeout(50);
  }
  await calmHold(new Set());
  const pickupFrames = await pickupRecording;
  assertStillEffects(pickupFrames, 'reduced motion, pickup', ['still burst', 'score text']);
  passed(
    `with reduced motion the title prompt stands still, and a dash and a pickup show a still burst and still score text with no particle and no tween (${dashFrames.length + pickupFrames.length} frames observed)`,
  );
  await calmContext.close();

  // ---------- 手机横屏：文字与触摸目标的尺寸，三种语言 ----------
  const phone = await browser.newContext({ viewport: { width: 844, height: 390 }, hasTouch: true, isMobile: true });
  for (const locale of LOCALES) {
    const sizePage = await phone.newPage();
    watch(sizePage, `sizes ${locale}`);
    await sizePage.goto(`${baseUrl}?seed=7&lang=${locale}`);
    await waitForScene(sizePage, 'title');
    const touch = await createTouch(phone, sizePage);
    const layouts = [];
    const measure = async (sceneKey, label, expectedTargetCount) => {
      const layout = await measureLayout(sizePage, sceneKey);
      assertLayout(layout, `844x390 ${locale} ${label}`, expectedTargetCount);
      layouts.push(layout);
      return layout;
    };

    // 标题画面的触摸目标是语言控件与静音控件，play scene 的是暂停控件与静音控件
    await measure('title', 'title', 2);
    await touch.tap(WORLD.width / 2, WORLD.height / 2);
    await waitForScene(sizePage, 'play');
    await measure('play', 'play', 2);

    // 按住手指让 player 移动，提示文字换成 hintDash 之后再测量一次。按住的时间超过 tap 的上限，松开时不会 dash
    const round = await readRound(sizePage);
    await touch.fingers('touchStart', [{ x: round.player.x + 300, y: round.player.y, id: 1 }]);
    await sizePage.waitForTimeout(TUNING.input.tapMilliseconds + 250);
    await touch.fingers('touchEnd', []);
    const afterMoveLayout = await measure('play', 'play after the first move', 2);
    const hintDash = resources[locale].translation.hintDash;
    assert.ok(afterMoveLayout.texts.some((text) => text.name === hintDash), `844x390 ${locale}: the dash hint is on screen`);

    const pauseCenter = await readControlCenter(sizePage, 'play', 'pauseControl');
    await touch.tap(pauseCenter.x, pauseCenter.y);
    await waitForScene(sizePage, 'pause');
    await measure('pause', 'pause', 0);

    const texts = layouts.flatMap((layout) => layout.texts);
    const targets = layouts.flatMap((layout) => layout.targets);
    const smallestText = Math.min(...texts.map((text) => text.fontCssPixels));
    const widestText = Math.max(...texts.map((text) => text.right - text.left));
    const smallestTargetWidth = Math.min(...targets.map((control) => control.widthCssPixels));
    const smallestTargetHeight = Math.min(...targets.map((control) => control.heightCssPixels));
    passed(
      `at 844x390 in ${locale}: smallest text ${smallestText.toFixed(1)} CSS px, smallest touch target ${smallestTargetWidth.toFixed(1)}x${smallestTargetHeight.toFixed(1)} CSS px, widest line ${Math.round(widestText)} of ${WORLD.width} world px`,
    );
    await sizePage.close();
  }

  // ---------- 手机横屏：触摸 ----------
  const touchPage = await phone.newPage();
  watch(touchPage, 'touch');
  await touchPage.goto(`${baseUrl}?seed=7&lang=en`);
  await waitForScene(touchPage, 'title');
  const { fingers, tap } = await createTouch(phone, touchPage);

  const titleMute = await readControlCenter(touchPage, 'title', 'muteControl');
  await tap(titleMute.x, titleMute.y);
  await waitForMuteTexture(touchPage, 'title', 'sound-off');
  const startedByMuteTap = await touchPage.evaluate(() => window.game.scene.getScene('title').starting);
  assert.equal(startedByMuteTap, false, 'a tap on the mute control does not start the round');

  await tap(WORLD.width / 2, WORLD.height / 2);
  await waitForScene(touchPage, 'play');
  passed('a tap starts a round');

  await waitForMuteTexture(touchPage, 'play', 'sound-off');
  const beforeMuteTap = await readRound(touchPage);
  const playMute = await readControlCenter(touchPage, 'play', 'muteControl');
  await tap(playMute.x, playMute.y);
  await waitForMuteTexture(touchPage, 'play', 'sound-on');
  const afterMuteTap = await readRound(touchPage);
  assert.equal(afterMuteTap.state.dashes, beforeMuteTap.state.dashes, 'a tap on the mute control does not dash');
  passed('a tap on the mute control turns the sound off on the title screen and back on during play');

  const beforeSteer = await readRound(touchPage);
  const steerFinger = { x: beforeSteer.player.x + 400, y: beforeSteer.player.y, id: 1 };
  await fingers('touchStart', [steerFinger]);
  await touchPage.waitForTimeout(600);
  const afterSteer = await readRound(touchPage);
  assert.ok(afterSteer.player.x > beforeSteer.player.x + 40, 'a held finger steers the player toward it');
  assert.equal(afterSteer.state.dashes, beforeSteer.state.dashes, 'a held finger does not dash');
  passed('a held finger steers without dashing');

  await fingers('touchStart', [steerFinger, { x: 200, y: 500, id: 2 }]);
  await touchPage.waitForTimeout(150);
  const afterSecondFinger = await readRound(touchPage);
  assert.equal(afterSecondFinger.state.dashes, afterSteer.state.dashes + 1, 'a second finger dashes');
  await fingers('touchEnd', []);
  passed('a second finger dashes while the first one steers');

  await touchPage.waitForTimeout((TUNING.dash.cooldownSeconds + 0.2) * 1000);
  const beforeTap = await readRound(touchPage);
  // tap 的位置选在 player 朝向 world 中心的一侧，保证它在 canvas 以内
  const towardCenter = beforeTap.player.x > WORLD.width / 2 ? -200 : 200;
  await tap(beforeTap.player.x + towardCenter, beforeTap.player.y);
  await touchPage.waitForTimeout(150);
  const afterTap = await readRound(touchPage);
  assert.equal(afterTap.state.dashes, beforeTap.state.dashes + 1, 'a quick tap dashes');
  passed('a quick tap dashes');

  const pauseControl = await readControlCenter(touchPage, 'play', 'pauseControl');
  await tap(pauseControl.x, pauseControl.y);
  await waitForScene(touchPage, 'pause');
  await tap(WORLD.width / 2, WORLD.height / 2);
  await waitForScene(touchPage, 'play');
  passed('the pause control pauses and a tap resumes');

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
