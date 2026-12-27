// 共用工具：计时、输入计数、DOM 变化检测
const { chromium } = require('/opt/node-tools/node_modules/playwright');
const base = 'http://127.0.0.1:8131/development/';

async function open(browser, path, lang, opts = {}) {
  const ctx = await browser.newContext({ viewport: { width: 1280, height: 720 }, locale: lang === 'zh-Hans' ? 'zh-CN' : lang, ...opts });
  const page = await ctx.newPage();
  const log = { errors: [], requests: [] };
  page.on('console', m => { if (m.type() === 'error') log.errors.push(m.text()); });
  page.on('pageerror', e => log.errors.push('pageerror ' + e.message));
  page.on('requestfailed', r => log.errors.push('requestfailed ' + r.url()));
  await page.goto(`${base}${path}?lang=${lang}`, { waitUntil: 'load' });
  await page.waitForTimeout(800);
  // 输入计数与时间基准
  await page.evaluate(() => {
    window.__inputs = 0; window.__t0 = performance.now();
    for (const t of ['keydown', 'pointerdown', 'touchstart']) {
      addEventListener(t, () => { window.__inputs++; }, true);
    }
    window.__mut = [];
    new MutationObserver(ms => { window.__mut.push({ t: performance.now(), n: ms.length }); })
      .observe(document.documentElement, { subtree: true, childList: true, characterData: true, attributes: true });
  });
  return { ctx, page, log };
}

// 返回自上次调用以来的 DOM 变化次数和第一次变化的时间（毫秒，相对页面基准）
async function mutationsSince(page, sinceMs) {
  return page.evaluate(s => {
    const m = window.__mut.filter(x => x.t >= s);
    return { count: m.length, first: m.length ? m[0].t : null, now: performance.now(), inputs: window.__inputs };
  }, sinceMs);
}

async function bodyText(page) { return page.evaluate(() => document.body.innerText); }

function words(text, lang) {
  if (lang === 'en') return text.split(/\s+/).filter(Boolean).length;
  return text.replace(/\s+/g, '').length;
}

module.exports = { chromium, open, mutationsSince, bodyText, words };
