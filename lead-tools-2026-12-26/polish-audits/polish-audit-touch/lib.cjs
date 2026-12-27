// 触摸、框架与动态审计的共用工具：静态服务器、设备配置、按步骤执行路线并在每一步测量布局。
const { spawn } = require('node:child_process');
const fs = require('node:fs');
const path = require('node:path');
const { chromium } = require('/opt/node-tools/node_modules/playwright');

const PROBE_PATH = path.join(__dirname, 'probe.js');
const ROUTES_DIR = path.join(__dirname, 'routes');
const RUNS_DIR = path.join(__dirname, 'runs');
const MIN_TARGET_PX = 44;
const MIN_TEXT_PX = 14;

// 模拟设备；全部是 Chromium 的模拟，不是实体设备
const DEVICES = {
  phonePortrait: { viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true, deviceScaleFactor: 3 },
  phoneLandscape: { viewport: { width: 844, height: 390 }, isMobile: true, hasTouch: true, deviceScaleFactor: 3 },
  tablet: { viewport: { width: 820, height: 1180 }, isMobile: true, hasTouch: true, deviceScaleFactor: 2 },
  desktop: { viewport: { width: 1280, height: 800 }, isMobile: false, hasTouch: false, deviceScaleFactor: 1 },
};
const BROWSER_LOCALES = { en: 'en-US', ja: 'ja-JP', 'zh-Hans': 'zh-CN' };

async function startServer(root, port) {
  const server = spawn('python3', ['-m', 'http.server', String(port), '--bind', '127.0.0.1'], {
    cwd: root, stdio: ['ignore', 'ignore', 'ignore'],
  });
  process.on('exit', () => server.kill());
  for (let attempt = 0; attempt < 50; attempt += 1) {
    try {
      const response = await fetch(`http://127.0.0.1:${port}/`);
      if (response.ok) return server;
    } catch (error) {
      if (error.cause?.code !== 'ECONNREFUSED') throw error;
    }
    await new Promise(resolve => setTimeout(resolve, 100));
  }
  throw new Error(`server on port ${port} did not start`);
}

async function launch() {
  return chromium.launch({ executablePath: chromium.executablePath() });
}

async function newSession(browser, { device, locale = 'en', reducedMotion = 'no-preference' }) {
  const context = await browser.newContext({
    ...DEVICES[device], reducedMotion, locale: BROWSER_LOCALES[locale], acceptDownloads: true,
  });
  await context.addInitScript({ path: PROBE_PATH });
  const page = await context.newPage();
  const consoleLog = [];
  page.on('console', message => consoleLog.push({ type: message.type(), text: message.text().slice(0, 300) }));
  page.on('pageerror', error => consoleLog.push({ type: 'pageerror', text: String(error).slice(0, 300) }));
  return { context, page, consoleLog };
}

// 路线中的目标：css 选择器，可选按可见名称匹配。en 运行时把名称换算成序号并保存，其它语言按序号重放。
class RouteIndex {
  constructor(gameId) {
    this.file = path.join(ROUTES_DIR, `${gameId}.json`);
    this.map = fs.existsSync(this.file) ? JSON.parse(fs.readFileSync(this.file, 'utf8')) : {};
  }
  save() {
    fs.mkdirSync(ROUTES_DIR, { recursive: true });
    fs.writeFileSync(this.file, JSON.stringify(this.map, null, 1));
  }
}

class Route {
  constructor({ page, session, gameId, device, locale, touch, record, routeIndex, rotateAtStep }) {
    Object.assign(this, { page, session, gameId, device, locale, touch, record, routeIndex, rotateAtStep });
    this.stepNumber = 0;
    this.cdp = null;
  }

  async resolve(target) {
    const all = this.page.locator(target.css);
    if (!target.name) return all.nth(target.nth ?? 0);
    const key = `${target.css} :: ${target.name} :: ${target.nth ?? 0}`;
    if (this.locale === 'en') {
      // 等待至少一个候选出现后再按名称匹配
      await all.first().waitFor({ state: 'attached', timeout: 20000 });
      const deadline = Date.now() + 20000;
      while (Date.now() < deadline) {
        const names = await all.evaluateAll(nodes => nodes.map(node => (node.getAttribute('aria-label') || node.textContent || '').replace(/\s+/g, ' ').trim()));
        const matches = names.map((name, index) => (name.includes(target.name) ? index : -1)).filter(index => index >= 0);
        if (matches.length > (target.nth ?? 0)) {
          this.routeIndex.map[key] = matches[target.nth ?? 0];
          return all.nth(matches[target.nth ?? 0]);
        }
        await this.page.waitForTimeout(100);
      }
      throw new Error(`no "${target.name}" in ${target.css}`);
    }
    if (!(key in this.routeIndex.map)) throw new Error(`no recorded index for ${key}; run en first`);
    return all.nth(this.routeIndex.map[key]);
  }

  // 等到目标可见且可用，返回等待的毫秒数
  async waitActionable(locator, { allowDisabled = false } = {}) {
    const t0 = Date.now();
    await locator.waitFor({ state: 'visible', timeout: 60000 });
    if (!allowDisabled) {
      const deadline = Date.now() + 60000;
      while (await locator.isDisabled() && Date.now() < deadline) await this.page.waitForTimeout(50);
    }
    return Date.now() - t0;
  }

  // 触摸设备用 touchscreen.tap，桌面用鼠标点击；点中的元素与目标不一致时记下来
  async tap(label, target, { settleMs = 500, allowDisabled = false, kind = 'action' } = {}) {
    const locator = await this.resolve(target);
    const waitMs = await this.waitActionable(locator, { allowDisabled });
    await locator.scrollIntoViewIfNeeded();
    const box = await locator.boundingBox();
    const x = box.x + box.width / 2, y = box.y + box.height / 2;
    const hit = await locator.evaluate((node, point) => {
      const top = document.elementFromPoint(point.x, point.y);
      return { ok: Boolean(top && (top === node || node.contains(top) || top.contains(node))), top: top ? window.__touchAudit.describe(top) : 'null' };
    }, { x, y });
    if (this.touch) await this.page.touchscreen.tap(x, y);
    else await this.page.mouse.click(x, y);
    await this.after(label, { kind, waitMs, hit, targetBox: { width: Math.round(box.width), height: Math.round(box.height) } }, settleMs);
  }

  async typeInto(label, target, text, { settleMs = 300 } = {}) {
    const locator = await this.resolve(target);
    const waitMs = await this.waitActionable(locator);
    await locator.scrollIntoViewIfNeeded();
    const box = await locator.boundingBox();
    if (this.touch) await this.page.touchscreen.tap(box.x + box.width / 2, box.y + box.height / 2);
    else await this.page.mouse.click(box.x + box.width / 2, box.y + box.height / 2);
    await this.page.keyboard.type(text);
    await this.after(label, { kind: 'type', waitMs }, settleMs);
  }

  async key(label, keys, { settleMs = 300 } = {}) {
    for (const key of keys) await this.page.keyboard.press(key);
    await this.after(label, { kind: 'key' }, settleMs);
  }

  // 拖动：触摸设备经 CDP Input.dispatchTouchEvent，桌面用鼠标。记录拖动中页面是否滚动或缩放
  async drag(label, points, { settleMs = 500 } = {}) {
    const page = this.page;
    const view = () => page.evaluate(() => ({ scrollX: Math.round(scrollX), scrollY: Math.round(scrollY), scale: visualViewport.scale, offsetTop: Math.round(visualViewport.offsetTop) }));
    const before = await view();
    const samples = [];
    await page.evaluate(() => {
      window.__dragProbe = { moves: 0, prevented: 0, cancelable: 0, pointerCancel: 0, pointerMoves: 0 };
      // 冒泡阶段最后一个监听：读取游戏处理后的 defaultPrevented
      window.addEventListener('touchmove', event => { window.__dragProbe.moves += 1; if (event.defaultPrevented) window.__dragProbe.prevented += 1; if (event.cancelable) window.__dragProbe.cancelable += 1; }, { passive: true });
      window.addEventListener('pointercancel', () => { window.__dragProbe.pointerCancel += 1; }, true);
      window.addEventListener('pointermove', () => { window.__dragProbe.pointerMoves += 1; }, true);
    });
    const startTarget = await page.evaluate(([x, y]) => {
      const node = document.elementFromPoint(x, y);
      const chain = [];
      for (let item = node; item && item !== document.documentElement; item = item.parentElement) {
        const value = getComputedStyle(item).touchAction;
        if (value !== 'auto') chain.push(`${window.__touchAudit.describe(item)}:${value}`);
      }
      return { element: window.__touchAudit.describe(node), touchActionChain: chain };
    }, points[0]);
    if (this.touch) {
      this.cdp = this.cdp ?? await page.context().newCDPSession(page);
      const send = (type, x, y) => this.cdp.send('Input.dispatchTouchEvent', { type, touchPoints: type === 'touchEnd' ? [] : [{ x, y, id: 1 }] });
      await send('touchStart', ...points[0]);
      for (let index = 1; index < points.length; index += 1) {
        const [fromX, fromY] = points[index - 1], [toX, toY] = points[index];
        for (let part = 1; part <= 10; part += 1) {
          await send('touchMove', fromX + (toX - fromX) * part / 10, fromY + (toY - fromY) * part / 10);
          await page.waitForTimeout(16);
        }
        samples.push(await view());
      }
      await send('touchEnd', ...points.at(-1));
    } else {
      await page.mouse.move(...points[0]);
      await page.mouse.down();
      for (const point of points.slice(1)) {
        await page.mouse.move(...point, { steps: 10 });
        samples.push(await view());
      }
      await page.mouse.up();
    }
    const after = await view();
    const probe = await page.evaluate(() => window.__dragProbe);
    const moved = samples.some(sample => sample.scrollX !== before.scrollX || sample.scrollY !== before.scrollY) || after.scrollY !== before.scrollY || after.scrollX !== before.scrollX;
    const zoomed = samples.some(sample => sample.scale !== before.scale) || after.scale !== before.scale;
    const dragInfo = { before, after, scrolledDuringDrag: moved, zoomedDuringDrag: zoomed, maxScrollDelta: Math.max(0, ...samples.map(sample => Math.abs(sample.scrollY - before.scrollY))), ...probe, startTarget };
    this.record.drags.push({ step: this.stepNumber + 1, label, ...dragInfo });
    await this.after(label, { kind: 'drag', drag: dragInfo }, settleMs);
  }

  async wait(label, ms) {
    await this.page.waitForTimeout(ms);
    await this.after(label, { kind: 'wait' }, 0);
  }

  // 每一步之后：等待、测布局、到了指定步就旋转
  async after(label, info, settleMs) {
    if (settleMs) await this.page.waitForTimeout(settleMs);
    this.stepNumber += 1;
    const layout = await this.page.evaluate(() => window.__touchAudit.layout());
    const motion = this.record.collectMotion ? await this.page.evaluate(() => window.__touchAudit.computedMotion()) : null;
    this.record.steps.push({ step: this.stepNumber, label, ...info, layout, motion });
    if (this.rotateAtStep === this.stepNumber) await this.rotate();
  }

  async rotate() {
    const page = this.page;
    const signature = () => page.evaluate(() => {
      const visibleText = selector => [...document.querySelectorAll(selector)].filter(node => node.checkVisibility()).map(node => node.textContent.replace(/\s+/g, ' ').trim().slice(0, 80));
      const active = document.activeElement;
      return {
        headings: visibleText('h1, h2, h3'),
        live: visibleText('[aria-live]:not([aria-live="off"]), [role=status]'),
        activeElement: active ? `${window.__touchAudit.describe(active)}` : 'none',
        scrollY: Math.round(scrollY),
        canvases: [...document.querySelectorAll('canvas')].map(node => `${node.width}x${node.height} css ${Math.round(node.getBoundingClientRect().width)}x${Math.round(node.getBoundingClientRect().height)}`),
        url: location.href,
      };
    });
    const before = await signature();
    const viewport = page.viewportSize();
    await page.setViewportSize({ width: viewport.height, height: viewport.width });
    await page.waitForTimeout(800);
    const after = await signature();
    const layout = await page.evaluate(() => window.__touchAudit.layout());
    this.record.rotation = {
      atStep: this.stepNumber, from: `${viewport.width}x${viewport.height}`, to: `${viewport.height}x${viewport.width}`,
      before, after,
      headingsKept: JSON.stringify(before.headings) === JSON.stringify(after.headings),
      urlKept: before.url === after.url,
      focusKept: before.activeElement === after.activeElement,
      horizontalOverflowPxAfter: layout.horizontalOverflowPx,
    };
    this.record.steps.push({ step: `${this.stepNumber}r`, label: 'rotation', kind: 'rotation', layout });
  }
}

// 把一次运行的所有步骤合并成表格所需的数字
function aggregate(record) {
  const controls = new Map();
  const smallText = new Map();
  let minText = Infinity, minTextSample = null, maxOverflow = { px: 0, step: null };
  const overflowingText = new Map(), clipped = new Map(), outsideControls = new Map();
  for (const step of record.steps) {
    const layout = step.layout;
    if (!layout) continue;
    for (const control of layout.controls) {
      const old = controls.get(control.key);
      if (!old || control.minSide < old.minSide) controls.set(control.key, { ...control, step: step.step });
      if (control.outsideX) outsideControls.set(control.key, step.step);
    }
    for (const text of layout.texts) {
      if (text.fontPx < minText) { minText = text.fontPx; minTextSample = `${text.where} "${text.sample}"`; }
      if (text.fontPx < MIN_TEXT_PX) {
        const key = `${text.fontPx}px ${text.where}`;
        if (!smallText.has(key)) smallText.set(key, { fontPx: text.fontPx, where: text.where, sample: text.sample, step: step.step });
      }
      if (text.outsideX && !overflowingText.has(text.sample)) overflowingText.set(text.sample, { where: text.where, right: text.right, step: step.step });
    }
    for (const item of layout.clipped) if (!clipped.has(item.sample)) clipped.set(item.sample, { ...item, step: step.step });
    if (layout.horizontalOverflowPx > maxOverflow.px) maxOverflow = { px: layout.horizontalOverflowPx, step: step.step, viewport: layout.viewport };
  }
  const all = [...controls.values()];
  const under = all.filter(control => control.minSide < MIN_TARGET_PX && !control.key.startsWith('canvas'));
  return {
    controlCount: all.length,
    smallestControl: all.filter(control => !control.key.startsWith('canvas')).sort((a, b) => a.minSide - b.minSide)[0] ?? null,
    under44: under.sort((a, b) => a.minSide - b.minSide).map(control => `${control.minSide}px (${control.width}x${control.height}) ${control.key}${control.disabled ? ' [disabled]' : ''} @${control.step}`),
    minTextPx: minText, minTextSample,
    textUnder14: [...smallText.values()].sort((a, b) => a.fontPx - b.fontPx),
    maxHorizontalOverflow: maxOverflow,
    textOutsideViewport: [...overflowingText.entries()].map(([sample, info]) => ({ sample, ...info })),
    controlsOutsideViewport: [...outsideControls.entries()].map(([key, step]) => ({ key, step })),
    clippedText: [...clipped.values()],
    coveredTaps: record.steps.filter(step => step.hit && !step.hit.ok).map(step => `${step.step} ${step.label}: top element ${step.hit.top}`),
  };
}

function writeRun(record, name) {
  fs.mkdirSync(RUNS_DIR, { recursive: true });
  const file = path.join(RUNS_DIR, `${name}.json`);
  fs.writeFileSync(file, JSON.stringify(record, null, 1));
  return file;
}

// 一次完整的路线运行：设备、语言、旋转、动态设置均可选
async function runRoute({ gameId, buildRoot, port, url, device, locale = 'en', reducedMotion = 'no-preference', rotateAtStep = null, collectMotion = false, sampleFrames = false, routeSteps, runName }) {
  const server = await startServer(buildRoot, port);
  const browser = await launch();
  const session = await newSession(browser, { device, locale, reducedMotion });
  const { page } = session;
  const routeIndex = new RouteIndex(gameId);
  const record = {
    gameId, runName, url, device, deviceConfig: DEVICES[device], locale, reducedMotion, rotateAtStep,
    browserVersion: browser.version(), date: new Date().toISOString(), steps: [], drags: [], collectMotion,
  };
  const t0 = Date.now();
  await page.goto(url);
  const route = new Route({ page, session, gameId, device, locale, touch: DEVICES[device].hasTouch, record, routeIndex, rotateAtStep });
  if (sampleFrames) await page.evaluate(() => { window.__touchAudit.sampling = true; });
  try {
    await routeSteps(route, page);
    record.completed = true;
  } catch (error) {
    record.completed = false;
    record.stoppedAt = { step: route.stepNumber, error: String(error).split('\n')[0] };
  }
  record.durationMs = Date.now() - t0;
  const pageData = await page.evaluate(() => {
    const audit = window.__touchAudit;
    audit.sampling = false;
    const gaps = audit.frameTimes.slice(1).map((time, index) => time - audit.frameTimes[index]).sort((a, b) => a - b);
    return {
      frames: gaps.length ? {
        count: gaps.length,
        sampledMs: Math.round(audit.frameTimes.at(-1) - audit.frameTimes[0]),
        medianGapMs: Math.round(gaps[Math.floor(gaps.length / 2)] * 10) / 10,
        p95GapMs: Math.round(gaps[Math.floor(gaps.length * 0.95)] * 10) / 10,
        worstGapMs: Math.round(gaps.at(-1) * 10) / 10,
        gapsOver50Ms: gaps.filter(gap => gap > 50).length,
      } : null,
      animations: audit.animations,
      gameRafCalls: audit.gameRafTimes.length,
      callErrors: audit.callErrors,
      errors: audit.errors,
      matchMediaQueries: [...new Set(audit.matchMediaQueries)],
      hoverRules: audit.hoverRules(),
      meta: document.querySelector('meta[name=viewport]')?.content ?? null,
      lang: document.documentElement.lang,
    };
  });
  Object.assign(record, pageData);
  record.console = session.consoleLog;
  record.summary = aggregate(record);
  if (locale === 'en') routeIndex.save();
  const file = writeRun(record, runName);
  await browser.close();
  server.kill();
  console.log(`${runName}: completed=${record.completed} steps=${record.steps.length} under44=${record.summary.under44.length} minText=${record.summary.minTextPx} overflow=${record.summary.maxHorizontalOverflow.px} -> ${file}`);
  if (record.stoppedAt) console.log('  stopped:', JSON.stringify(record.stoppedAt));
  return record;
}

module.exports = { DEVICES, startServer, launch, newSession, runRoute, aggregate, writeRun, RUNS_DIR };
