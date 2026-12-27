const { chromium } = require('/opt/node-tools/node_modules/playwright');
const BASE = 'http://127.0.0.1:8132/development/';
const URLS = {
  'small-hours': BASE + 'small-hours/0.3.1/',
  'keepers-frame': BASE + 'keepers-frame/0.3.1/',
  'thirteenth-bell': BASE + 'thirteenth-bell/0.4.0/',
  'toms-notebook': BASE + 'toms-notebook/0.2.1/',
};

// 在页面加载前注入：包装 Web Audio、HTMLMediaElement.play，并用 MutationObserver 记录时间戳
const INIT = () => {
  const A = (window.__audit = {
    ctxCreated: 0, sources: 0, oscillators: 0, play: 0, speech: 0, vibrate: 0,
    muts: [], t0: performance.now(), log: [], animStarts: 0, transStarts: 0, evT: null,
  });
  for (const name of ['AudioContext', 'webkitAudioContext', 'OfflineAudioContext']) {
    const C = window[name];
    if (!C) continue;
    window[name] = new Proxy(C, {
      construct(t, args, nt) {
        A.ctxCreated++;
        const ctx = Reflect.construct(t, args, nt);
        const wrap = (m, key) => {
          const o = ctx[m];
          ctx[m] = function (...a) {
            const n = o.apply(this, a);
            const s = n.start;
            n.start = function (...b) { A[key]++; return s.apply(this, b); };
            return n;
          };
        };
        wrap('createBufferSource', 'sources');
        wrap('createOscillator', 'oscillators');
        return ctx;
      },
    });
  }
  const op = HTMLMediaElement.prototype.play;
  HTMLMediaElement.prototype.play = function (...a) { A.play++; return op.apply(this, a); };
  if (window.speechSynthesis) {
    const sp = window.speechSynthesis.speak.bind(window.speechSynthesis);
    window.speechSynthesis.speak = (u) => { A.speech++; return sp(u); };
  }
  navigator.vibrate = () => { A.vibrate++; return true; };
  document.addEventListener('animationstart', () => A.animStarts++, true);
  document.addEventListener('transitionrun', () => A.transStarts++, true);
  new MutationObserver((ms) => {
    const t = performance.now();
    for (const m of ms) A.muts.push([t, m.type, m.target.id || m.target.nodeName, m.attributeName || '']);
  }).observe(document, { subtree: true, childList: true, attributes: true, characterData: true });
  for (const t of ['pointerdown', 'keydown', 'touchstart']) {
    window.addEventListener(t, () => { if (A.evT === null) A.evT = performance.now(); }, { capture: true });
  }
};

async function open(game, opts = {}) {
  const browser = await chromium.launch({ args: ['--autoplay-policy=no-user-gesture-required'] });
  const ctx = await browser.newContext({ viewport: opts.viewport || { width: 1280, height: 720 }, hasTouch: !!opts.touch });
  await ctx.addInitScript(INIT);
  const page = await ctx.newPage();
  const logs = [];
  page.on('console', (m) => logs.push(m.type() + ': ' + m.text()));
  page.on('pageerror', (e) => logs.push('pageerror: ' + e.message));
  page.on('requestfailed', (r) => logs.push('reqfail: ' + r.url()));
  await page.goto(URLS[game] + (opts.q || ''), { waitUntil: 'load' });
  await page.waitForTimeout(opts.settle || 800);
  return { browser, page, logs };
}

async function snap(page) {
  return page.evaluate(() => {
    const vis = (e) => { const r = e.getBoundingClientRect(); const s = getComputedStyle(e); return r.width > 0 && r.height > 0 && s.visibility !== 'hidden' && s.display !== 'none'; };
    const ctrls = [...document.querySelectorAll('button,a[href],input,select,textarea,[role=button],canvas')].filter(vis).map((e) => ({
      tag: e.tagName, id: e.id,
      text: (e.innerText || e.value || e.getAttribute('aria-label') || '').trim().replace(/\s+/g, ' ').slice(0, 60),
      dis: e.disabled || e.getAttribute('aria-disabled') || '',
    }));
    return { text: document.body.innerText.replace(/\s+/g, ' ').trim().slice(0, 1800), ctrls };
  });
}

const counters = () => { const A = window.__audit; return { c: A.ctxCreated, s: A.sources, o: A.oscillators, p: A.play, sp: A.speech, v: A.vibrate, an: A.animStarts, tr: A.transStarts }; };

// 执行一个动作并测量：首个 DOM 变化延迟、文字差异、音频计数、运动
async function measure(page, label, fn, wait = 700) {
  const before = await page.evaluate(() => {
    const A = window.__audit; A.muts.length = 0; A.evT = null;
    const c = { c: A.ctxCreated, s: A.sources, o: A.oscillators, p: A.play, sp: A.speech, v: A.vibrate, an: A.animStarts, tr: A.transStarts };
    return { text: document.body.innerText.replace(/\s+/g, ' ').trim(), a: c, anims: document.getAnimations().length };
  });
  await fn();
  await page.waitForTimeout(wait);
  const after = await page.evaluate(() => {
    const A = window.__audit;
    const first = A.muts.find((m) => A.evT !== null && m[0] >= A.evT);
    const last = A.muts.length ? A.muts[A.muts.length - 1][0] : null;
    return {
      text: document.body.innerText.replace(/\s+/g, ' ').trim(),
      firstMutMs: first ? Math.round(first[0] - A.evT) : null,
      lastMutMs: last !== null && A.evT !== null ? Math.round(last - A.evT) : null,
      mutCount: A.muts.length,
      muts: A.muts.slice(0, 6).map((m) => m.slice(1).join(':')),
      a: { c: A.ctxCreated, s: A.sources, o: A.oscillators, p: A.play, sp: A.speech, v: A.vibrate, an: A.animStarts, tr: A.transStarts },
      anims: document.getAnimations().length,
    };
  });
  const d = (k) => after.a[k] - before.a[k];
  const bw = new Set(before.text.split(' ')); const aw = new Set(after.text.split(' '));
  return {
    label, firstMutMs: after.firstMutMs, lastMutMs: after.lastMutMs, mutCount: after.mutCount, muts: after.muts,
    ctx: d('c'), src: d('s'), osc: d('o'), play: d('p'), speech: d('sp'), vib: d('v'),
    animStart: d('an'), transRun: d('tr'), animsAfterWait: after.anims,
    added: after.text.split(' ').filter((w) => !bw.has(w)).join(' ').slice(0, 260),
    removed: before.text.split(' ').filter((w) => !aw.has(w)).join(' ').slice(0, 160),
  };
}

// 无输入时的空闲运动：运行中的动画数、DOM 变化数、canvas 像素是否变化
async function idleProbe(page, ms = 3000) {
  const r = await page.evaluate(async (ms) => {
    const A = window.__audit; A.muts.length = 0;
    const a0 = A.animStarts + A.transStarts;
    const run0 = document.getAnimations().filter((x) => x.playState === 'running').length;
    const cv = [...document.querySelectorAll('canvas')];
    const hash = (c) => { try { const g = c.getContext('2d'); if (!g) return 'webgl'; const d = g.getImageData(0, 0, c.width, c.height).data; let h = 0; for (let i = 0; i < d.length; i += 97) h = (h * 31 + d[i]) | 0; return h; } catch (e) { return 'x'; } };
    const h0 = cv.map(hash);
    await new Promise((r) => setTimeout(r, ms));
    const h1 = cv.map(hash);
    return { runningAnimsStart: run0, newAnimEvents: A.animStarts + A.transStarts - a0, domMutations: A.muts.length, canvasChanged: h0.map((h, i) => h !== h1[i]), canvases: cv.length, runningAnimsEnd: document.getAnimations().filter((x) => x.playState === 'running').length, names: document.getAnimations().filter((x) => x.playState === 'running').slice(0, 5).map((x) => (x.animationName || x.transitionProperty || '?') + '@' + (x.effect && x.effect.target ? (x.effect.target.id || x.effect.target.className || x.effect.target.nodeName) : '')) };
  }, ms);
  return r;
}
module.exports = { open, snap, measure, idleProbe, URLS };
