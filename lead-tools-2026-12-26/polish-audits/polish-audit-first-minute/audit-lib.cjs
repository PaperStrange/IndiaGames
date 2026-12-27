// 四个游戏审计脚本的共用工具：打开页面、记录输入次数和响应时间、读取可见文字、检查文字是否超出容器
const fs = require('fs');
const path = require('path');
const { chromium, devices } = require('/opt/node-tools/node_modules/playwright');

const OUT_ROOT = '/home/user/IndiaGames/.scratch/polish-audit-first-minute';

const VIEWPORTS = {
  desktop: { viewport: { width: 1280, height: 800 } },
  // 模拟手机：390×844，触摸输入，设备像素比 3
  phone: { viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true, deviceScaleFactor: 3, userAgent: devices['iPhone 13'].userAgent },
};

const BROWSER_LOCALE = { en: 'en-US', ja: 'ja-JP', 'zh-Hans': 'zh-CN' };
const LANGS = ['en', 'ja', 'zh-Hans'];

// 英文按空白分词；日文和中文按非空白字符计数
function countWords(text, lang) {
  const clean = text.replace(/\s\|\s/g, ' ');
  if (lang === 'en') return clean.split(/\s+/).filter(Boolean).length;
  return clean.replace(/\s+/g, '').length;
}

class Recorder {
  constructor(gameId) {
    this.dir = path.join(OUT_ROOT, `out-${gameId}`);
    this.captureDir = path.join(this.dir, 'captures');
    fs.mkdirSync(this.captureDir, { recursive: true });
    this.steps = [];
    this.captureIndex = 0;
  }
  step(name, data) {
    this.steps.push({ step: name, ...data });
    console.log(`\n### ${name}\n${JSON.stringify(data, null, 1)}`);
  }
  // 给负责人保存每一步的画面文件；脚本和代理都不打开这些文件
  async capture(page, name) {
    this.captureIndex += 1;
    const file = path.join(this.captureDir, `${String(this.captureIndex).padStart(3, '0')}-${name}.png`);
    await page.screenshot({ path: file });
    return path.relative(OUT_ROOT, file);
  }
  save() {
    fs.writeFileSync(path.join(this.dir, 'steps.json'), JSON.stringify(this.steps, null, 1));
  }
}

// 判断元素是否显示的函数源码；在页面里用 new Function 还原，供 readScreen 和 findOverflow 共用
// 不显示的情况：display none、visibility hidden、hidden 属性、收起的 details 里的内容（checkVisibility 返回 false）、
// aria-hidden、opacity 为 0
const IS_SHOWN_SOURCE = `
  if (!el.checkVisibility()) return false;
  for (let e = el; e && e !== document.documentElement; e = e.parentElement) {
    const cs = getComputedStyle(e);
    if (cs.visibility === 'hidden' || parseFloat(cs.opacity) === 0) return false;
    if (e.hasAttribute('hidden') || e.getAttribute('aria-hidden') === 'true') return false;
  }
  return true;
`;

async function openPage(browser, url, { viewportName, lang, extra = {} }) {
  const context = await browser.newContext({ ...VIEWPORTS[viewportName], locale: BROWSER_LOCALE[lang], ...extra });
  const page = await context.newPage();
  page.setDefaultTimeout(5000);
  const issues = [];
  page.on('console', (m) => { if (m.type() === 'error' || m.type() === 'warning') issues.push(`${m.type()}: ${m.text()}`); });
  page.on('pageerror', (e) => issues.push(`pageerror: ${e.message}`));
  page.on('requestfailed', (r) => issues.push(`requestfailed: ${r.url()}`));
  page.on('response', (r) => { if (r.status() >= 400) issues.push(`http ${r.status()}: ${r.url()}`); });
  // 在页面脚本运行之前安装输入计数器和 DOM 变化记录，页面每次重新加载都会重新安装
  await context.addInitScript(() => {
    window.__inputCount = 0;
    window.__lastInputAt = null;
    window.__firstMutationAfterInputMs = null;
    for (const type of ['keydown', 'pointerdown']) {
      addEventListener(type, () => {
        window.__inputCount += 1;
        window.__lastInputAt = performance.now();
        window.__firstMutationAfterInputMs = null;
      }, true);
    }
    const startObserver = () => {
      new MutationObserver(() => {
        if (window.__lastInputAt !== null && window.__firstMutationAfterInputMs === null) {
          window.__firstMutationAfterInputMs = performance.now() - window.__lastInputAt;
        }
      }).observe(document.documentElement, { subtree: true, childList: true, characterData: true, attributes: true });
    };
    if (document.documentElement) startObserver(); else addEventListener('DOMContentLoaded', startObserver);
  });
  await page.goto(url, { waitUntil: 'load' });
  const navigation = await page.evaluate(() => {
    const nav = performance.getEntriesByType('navigation')[0];
    return { domContentLoadedMs: Math.round(nav.domContentLoadedEventEnd), loadMs: Math.round(nav.loadEventEnd || performance.now()) };
  });
  return { context, page, issues, navigation };
}

// 上一次输入之后 DOM 第一次变化的延迟（毫秒），以及累计输入次数
async function inputStats(page) {
  return page.evaluate(() => ({
    inputCount: window.__inputCount,
    msSinceLoad: Math.round(performance.now()),
    domResponseMs: window.__firstMutationAfterInputMs === null ? null : Math.round(window.__firstMutationAfterInputMs * 10) / 10,
  }));
}

// 读取当前可见文字，分成三组：视口内并且没有被遮住、视口内但被其他元素遮住、视口外；另有最小字号和可操作控件
async function readScreen(page) {
  return page.evaluate((isShownSource) => {
    const isShown = new Function('el', isShownSource);
    // 元素中心点上最上层的元素与该元素没有包含关系，说明它被别的元素遮住
    const isCovered = (el, box) => {
      const x = Math.min(Math.max(box.left + box.width / 2, 0), innerWidth - 1);
      const y = Math.min(Math.max(box.top + box.height / 2, 0), innerHeight - 1);
      const top = document.elementFromPoint(x, y);
      return !(top && (el.contains(top) || top.contains(el)));
    };
    const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
    const inView = [];
    const covered = [];
    const outOfView = [];
    let minFontPx = Infinity;
    let minFontText = '';
    while (walker.nextNode()) {
      const node = walker.currentNode;
      const text = node.textContent.trim().replace(/\s+/g, ' ');
      if (!text) continue;
      const el = node.parentElement;
      if (['SCRIPT', 'STYLE', 'OPTION', 'NOSCRIPT', 'TEMPLATE'].includes(el.tagName)) continue;
      if (!isShown(el)) continue;
      const range = document.createRange();
      range.selectNodeContents(node);
      const box = range.getBoundingClientRect();
      if (box.width === 0 || box.height === 0) continue;
      const insideViewport = box.top < innerHeight && box.bottom > 0 && box.left < innerWidth && box.right > 0;
      if (!insideViewport) { outOfView.push(text); continue; }
      if (isCovered(el, box)) { covered.push(text); continue; }
      inView.push(text);
      const fontPx = parseFloat(getComputedStyle(el).fontSize);
      if (fontPx < minFontPx) { minFontPx = fontPx; minFontText = text.slice(0, 40); }
    }
    const controls = [...document.querySelectorAll('button,a[href],input,select,textarea,[role=button],[tabindex],canvas')]
      .filter((el) => isShown(el) && el.getBoundingClientRect().width > 0)
      .map((el) => {
        const r = el.getBoundingClientRect();
        const label = (el.innerText || el.getAttribute('aria-label') || el.value || el.getAttribute('title') || '').trim().replace(/\s+/g, ' ').slice(0, 60);
        const insideViewport = r.top < innerHeight && r.bottom > 0;
        return {
          tag: el.tagName.toLowerCase() + (el.id ? `#${el.id}` : ''),
          label,
          disabled: el.disabled === true || el.getAttribute('aria-disabled') === 'true',
          covered: insideViewport ? isCovered(el, r) : null,
          box: [Math.round(r.x), Math.round(r.y), Math.round(r.width), Math.round(r.height)],
        };
      });
    const active = document.activeElement;
    return {
      htmlLang: document.documentElement.lang,
      title: document.title,
      inViewText: inView.join(' | '),
      coveredText: covered.join(' | '),
      outOfViewText: outOfView.join(' | '),
      minFontPx,
      minFontText,
      controls,
      scrollHeight: document.documentElement.scrollHeight,
      innerWidth,
      innerHeight,
      focus: active ? active.tagName.toLowerCase() + (active.id ? `#${active.id}` : '') : null,
    };
  }, IS_SHOWN_SOURCE);
}

// 找出文字超出自身容器或超出视口左右两边的元素
async function findOverflow(page) {
  return page.evaluate((isShownSource) => {
    const isShown = new Function('el', isShownSource);
    const found = [];
    for (const el of document.body.querySelectorAll('*')) {
      if (!isShown(el)) continue;
      const ownText = [...el.childNodes].filter((n) => n.nodeType === 3).map((n) => n.textContent.trim()).join(' ').trim();
      if (!ownText) continue;
      const cs = getComputedStyle(el);
      const r = el.getBoundingClientRect();
      if (r.width === 0 || r.height === 0) continue;
      const reasons = [];
      // 元素内容比元素的可见宽度或高度大，并且超出的部分被隐藏或裁剪
      const clipsX = ['hidden', 'clip'].includes(cs.overflowX) || cs.textOverflow === 'ellipsis';
      const clipsY = ['hidden', 'clip'].includes(cs.overflowY);
      if (el.scrollWidth > el.clientWidth + 1 && clipsX) reasons.push(`clipped-x ${el.scrollWidth}>${el.clientWidth}`);
      if (el.scrollHeight > el.clientHeight + 1 && clipsY) reasons.push(`clipped-y ${el.scrollHeight}>${el.clientHeight}`);
      if (el.scrollWidth > el.clientWidth + 1 && cs.overflowX === 'visible' && cs.display !== 'inline') reasons.push(`spills-x ${el.scrollWidth}>${el.clientWidth}`);
      if (r.right > innerWidth + 1) reasons.push(`past-right-edge ${Math.round(r.right)}>${innerWidth}`);
      if (r.left < -1) reasons.push(`past-left-edge ${Math.round(r.left)}`);
      if (reasons.length) {
        const className = typeof el.className === 'string' && el.className.trim() ? `.${el.className.trim().split(/\s+/).join('.')}` : '';
        found.push({ el: el.tagName.toLowerCase() + (el.id ? `#${el.id}` : '') + className, text: ownText.slice(0, 60), reasons });
      }
    }
    return { pageScrollsSideways: document.documentElement.scrollWidth > innerWidth + 1, scrollWidth: document.documentElement.scrollWidth, found };
  }, IS_SHOWN_SOURCE);
}

// 日文和中文画面里只由拉丁字母组成的可见文字，用来找出没有翻译的句子
function latinOnlyPieces(screenText) {
  return screenText.split(' | ')
    .filter((piece) => /[A-Za-z]{2,}/.test(piece) && !/[぀-ヿ㐀-鿿]/.test(piece));
}

// 一个画面的全部测量：字数、视口内字数、最小字号、超出容器的文字、没有翻译的文字
async function measureScreen(page, lang) {
  const screen = await readScreen(page);
  const overflow = await findOverflow(page);
  const allText = [screen.inViewText, screen.coveredText, screen.outOfViewText].filter(Boolean).join(' | ');
  const measure = {
    htmlLang: screen.htmlLang,
    words: countWords(allText, lang),
    wordsInView: countWords(screen.inViewText, lang),
    wordsCovered: countWords(screen.coveredText, lang),
    wordsOutOfView: countWords(screen.outOfViewText, lang),
    minFontPx: screen.minFontPx,
    minFontText: screen.minFontText,
    scrollHeight: screen.scrollHeight,
    viewportHeight: screen.innerHeight,
    pageScrollsSideways: overflow.pageScrollsSideways,
    overflow: overflow.found,
    focus: screen.focus,
  };
  if (lang !== 'en') measure.latinOnly = latinOnlyPieces(allText);
  return { measure, screen };
}

module.exports = { chromium, VIEWPORTS, LANGS, OUT_ROOT, Recorder, countWords, openPage, inputStats, readScreen, findOverflow, latinOnlyPieces, measureScreen };
