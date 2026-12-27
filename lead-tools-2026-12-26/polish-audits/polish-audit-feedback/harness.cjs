// 共用的测量工具：启动静态服务器、打开浏览器、对每个动作测量 300 ms 内的反馈与声音调用。
const { spawn } = require('node:child_process');
const fs = require('node:fs');
const path = require('node:path');
const { chromium } = require('/opt/node-tools/node_modules/playwright');

const INSTRUMENT_PATH = path.join(__dirname, 'instrument.js');
const RESPONSE_WINDOW_MS = 300;

async function startServer(root, port) {
  const server = spawn('python3', ['-m', 'http.server', String(port), '--bind', '127.0.0.1'], {
    cwd: root, stdio: ['ignore', 'ignore', 'ignore'],
  });
  // 脚本因错误退出时也要停止服务器
  process.on('exit', () => server.kill());
  // 等待端口可用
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

async function openPage({ viewport = { width: 1280, height: 800 }, hasTouch = false, reducedMotion = 'no-preference' } = {}) {
  const browser = await chromium.launch({ executablePath: chromium.executablePath() });
  const context = await browser.newContext({ viewport, hasTouch, reducedMotion, locale: 'en-US', acceptDownloads: true });
  await context.addInitScript({ path: INSTRUMENT_PATH });
  const page = await context.newPage();
  const consoleLog = [];
  page.on('console', message => consoleLog.push({ type: message.type(), text: message.text() }));
  page.on('pageerror', error => consoleLog.push({ type: 'pageerror', text: String(error) }));
  return { browser, context, page, consoleLog };
}

// 页面内：读取所有 live region 的文字，并给节点一个 JS 属性 id（不写入 DOM）
const LIVE_SNAPSHOT = () => {
  window.__qaNodeId = window.__qaNodeId ?? 1;
  const selector = '[aria-live]:not([aria-live="off"]), [role="status"], [role="alert"], [role="log"], output';
  return [...document.querySelectorAll(selector)].map(node => {
    if (!node.__qaId) node.__qaId = window.__qaNodeId++;
    return { id: node.__qaId, where: window.__qa.describe(node), text: node.textContent.replace(/\s+/g, ' ').trim() };
  });
};

const visibleLines = () => document.body.innerText.split('\n').map(line => line.trim()).filter(Boolean);

function diffLines(before, after) {
  const count = list => list.reduce((map, line) => map.set(line, (map.get(line) ?? 0) + 1), new Map());
  const beforeCount = count(before), afterCount = count(after);
  const added = [], removed = [];
  for (const [line, n] of afterCount) for (let i = (beforeCount.get(line) ?? 0); i < n; i += 1) added.push(line);
  for (const [line, n] of beforeCount) for (let i = (afterCount.get(line) ?? 0); i < n; i += 1) removed.push(line);
  return { added, removed };
}

function summarizeLive(before, after) {
  const beforeById = new Map(before.map(entry => [entry.id, entry]));
  const changes = [];
  for (const entry of after) {
    const old = beforeById.get(entry.id);
    if (!old) {
      if (entry.text) changes.push({ how: 'inserted with text', where: entry.where, text: entry.text.slice(0, 160) });
    } else if (old.text !== entry.text && entry.text) {
      changes.push({ how: 'updated in place', where: entry.where, text: entry.text.slice(0, 160) });
    }
  }
  return changes;
}

// 一个动作：执行 run()，在 300 ms 窗口与 settleMs 窗口内收集页面变化
async function measure(page, record, label, run, { settleMs = 1500, kind = 'action' } = {}) {
  const startLines = await page.evaluate(visibleLines);
  const liveBefore = await page.evaluate(LIVE_SNAPSHOT);
  const t0 = await page.evaluate(() => performance.now());
  await run();
  const tRun = await page.evaluate(() => performance.now());
  // 等到 t0 + 300 ms，读取第一个窗口内的状态
  const waitFirst = Math.max(0, RESPONSE_WINDOW_MS - (tRun - t0));
  await page.waitForTimeout(waitFirst);
  const linesAt300 = await page.evaluate(visibleLines);
  const liveAt300 = await page.evaluate(LIVE_SNAPSHOT);
  await page.waitForTimeout(settleMs);
  const liveEnd = await page.evaluate(LIVE_SNAPSHOT);
  const data = await page.evaluate(({ t0, windowMs }) => {
    const qa = window.__qa;
    qa.sampleAnimations();
    const since = list => list.filter(entry => entry.t >= t0);
    const mutations = since(qa.mutations);
    const inWindow = mutations.filter(entry => entry.t - t0 <= windowMs);
    const draws = since(qa.draws);
    const animations = since(qa.animations);
    const classChanges = [...new Set(inWindow.filter(m => m.attr === 'class').map(m => m.target))].slice(0, 6);
    const active = document.activeElement;
    return {
      firstMutationMs: mutations.length ? Math.round(mutations[0].t - t0) : null,
      lastMutationMs: mutations.length ? Math.round(mutations.at(-1).t - t0) : null,
      mutationsIn300: inWindow.length,
      mutationsTotal: mutations.length,
      childListIn300: inWindow.filter(m => m.type === 'childList').length,
      attributesIn300: [...new Set(inWindow.filter(m => m.type === 'attributes').map(m => `${m.target}[${m.attr}]`))].slice(0, 8),
      classChanges,
      animations: animations.map(a => ({ startMs: Math.round(a.t - t0), kind: a.kind, name: a.name, target: a.target, durationMs: a.durationMs, iterations: a.iterations, delayMs: a.delayMs })).slice(0, 12),
      animationCount: animations.length,
      drawsIn300: draws.filter(d => d.t - t0 <= windowMs).length,
      drawsTotal: draws.length,
      lastDrawMs: draws.length ? Math.round(draws.at(-1).t - t0) : null,
      audio: since(qa.audio).map(a => ({ ms: Math.round(a.t - t0), kind: a.kind })),
      focus: since(qa.focus).map(f => f.target),
      activeElement: active ? `${qa.describe(active)} "${(active.getAttribute('aria-label') || active.textContent || '').replace(/\s+/g, ' ').trim().slice(0, 60)}"` : 'none',
      errors: since(qa.errors),
    };
  }, { t0, windowMs: RESPONSE_WINDOW_MS });
  const textDiff = diffLines(startLines, linesAt300);
  const entry = {
    kind, label,
    inputMs: Math.round(tRun - t0),
    ...data,
    textAdded: textDiff.added.slice(0, 6).map(line => line.slice(0, 140)),
    textAddedCount: textDiff.added.length,
    textRemovedCount: textDiff.removed.length,
    liveIn300: summarizeLive(liveBefore, liveAt300),
    liveBySettle: summarizeLive(liveBefore, liveEnd),
  };
  record.steps.push(entry);
  // 为负责人保存每一步的截图；本代理不打开这些图片
  const shot = path.join(record.outDir, `${String(record.steps.length).padStart(2, '0')}.png`);
  await page.screenshot({ path: shot });
  entry.capture = path.basename(shot);
  console.log(`[${record.steps.length}] ${label}: first ${entry.firstMutationMs} ms, mutations300 ${entry.mutationsIn300}, anim ${entry.animationCount}, draws300 ${entry.drawsIn300}, audio ${entry.audio.length}, live ${entry.liveIn300.length}, text +${entry.textAddedCount}`);
  return entry;
}

function newRecord(gameId, scriptName) {
  const stamp = new Date().toISOString().replace(/[:.]/g, '-');
  const outDir = path.join(__dirname, 'runs', `${gameId}-${stamp}`);
  fs.mkdirSync(outDir, { recursive: true });
  return { gameId, script: scriptName, date: new Date().toISOString(), outDir, steps: [], notes: [] };
}

async function finish(record, { page, browser, consoleLog }, server) {
  record.totals = await page.evaluate(() => ({
    audioEvents: window.__qa.audio,
    audioContextExists: Boolean(window.AudioContext),
    mediaElements: document.querySelectorAll('audio, video').length,
    rafCount: window.__qa.rafCount,
  }));
  record.console = consoleLog;
  record.browserVersion = browser.version();
  fs.writeFileSync(path.join(record.outDir, 'results.json'), JSON.stringify(record, null, 2));
  await browser.close();
  server.kill();
  console.log(`written ${path.join(record.outDir, 'results.json')}`);
}

module.exports = { startServer, openPage, measure, newRecord, finish };
