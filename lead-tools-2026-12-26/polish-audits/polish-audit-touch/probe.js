// 在页面（包括 iframe）的任何脚本之前注入的只读观测：动画、帧间隔、游戏的 requestAnimationFrame 调用、
// 按键到达、存储与焦点调用的异常、布局测量。不改变游戏的 DOM 与返回值。
(() => {
  if (window.__touchAudit) return;
  const now = () => performance.now();
  const audit = {
    animations: [],      // {t, kind, name, target, durationMs, iterations, reduceQuery}
    gameRafTimes: [],    // 游戏自己登记的 requestAnimationFrame 回调时间
    frameTimes: [],      // 本观测的帧时间戳（仅在 sampling 期间）
    sampling: false,
    keys: [],            // {t, key, target}
    callErrors: [],      // {t, api, message}
    focusCalls: [],      // {t, target}
    errors: [],
    matchMediaQueries: [],
  };
  window.__touchAudit = audit;

  const describe = node => {
    if (!node) return 'null';
    if (node.nodeType !== Node.ELEMENT_NODE) return node.nodeName;
    const id = node.id ? `#${node.id}` : '';
    const cls = typeof node.className === 'string' && node.className.trim()
      ? '.' + node.className.trim().split(/\s+/).slice(0, 2).join('.') : '';
    return `${node.tagName.toLowerCase()}${id}${cls}`;
  };
  audit.describe = describe;
  const label = node => (node.getAttribute?.('aria-label') || node.textContent || node.value || '')
    .replace(/\s+/g, ' ').trim().slice(0, 40);

  // ---- 调用包装：记录异常后原样抛出 ----
  const wrapCall = (owner, method, api) => {
    const original = owner?.[method];
    if (typeof original !== 'function') return;
    owner[method] = function (...args) {
      try {
        return original.apply(this, args);
      } catch (error) {
        audit.callErrors.push({ t: now(), api, message: String(error) });
        throw error;
      }
    };
  };
  for (const method of ['getItem', 'setItem', 'removeItem', 'clear']) wrapCall(Storage.prototype, method, `Storage.${method}`);
  wrapCall(Element.prototype, 'requestFullscreen', 'Element.requestFullscreen');
  const focus = HTMLElement.prototype.focus;
  HTMLElement.prototype.focus = function (...args) {
    audit.focusCalls.push({ t: now(), target: describe(this) });
    return focus.apply(this, args);
  };
  const matchMedia = window.matchMedia.bind(window);
  window.matchMedia = query => {
    audit.matchMediaQueries.push(query);
    return matchMedia(query);
  };

  // ---- requestAnimationFrame：区分游戏的回调与本观测的回调 ----
  const raf = window.requestAnimationFrame.bind(window);
  window.requestAnimationFrame = callback => raf(time => {
    if (audit.gameRafTimes.length < 200000) audit.gameRafTimes.push(now());
    callback(time);
  });

  // ---- 动画采样：每帧登记新出现的 Animation ----
  const seen = new WeakSet();
  const sampleAnimations = () => {
    for (const animation of document.getAnimations()) {
      if (seen.has(animation)) continue;
      seen.add(animation);
      const timing = animation.effect?.getTiming?.() ?? {};
      audit.animations.push({
        t: now(),
        kind: animation.constructor.name,
        name: animation.animationName ?? animation.transitionProperty ?? animation.id ?? '',
        target: describe(animation.effect?.target),
        durationMs: typeof timing.duration === 'number' ? timing.duration : 0,
        delayMs: timing.delay ?? 0,
        iterations: timing.iterations === Infinity ? 'infinite' : timing.iterations,
      });
    }
  };
  audit.sampleAnimations = sampleAnimations;
  const loop = time => {
    sampleAnimations();
    if (audit.sampling && audit.frameTimes.length < 100000) audit.frameTimes.push(time);
    raf(loop);
  };
  raf(loop);
  for (const type of ['animationstart', 'transitionrun']) window.addEventListener(type, sampleAnimations, true);

  // ---- 按键到达与错误 ----
  window.addEventListener('keydown', event => audit.keys.push({ t: now(), key: event.key, target: describe(event.target) }), true);
  window.addEventListener('error', event => audit.errors.push({ t: now(), message: String(event.message) }));
  window.addEventListener('unhandledrejection', event => audit.errors.push({ t: now(), message: String(event.reason) }));

  // ---- 布局测量：控件尺寸、文字字号、水平溢出、被裁切的文字 ----
  const CONTROL_SELECTOR = [
    'button', 'a[href]', 'input:not([type=hidden])', 'select', 'textarea', 'summary',
    '[role=button]', '[role=slider]', '[role=tab]', '[role=radio]', '[role=checkbox]', '[role=option]',
    '[tabindex]:not([tabindex="-1"])', 'canvas',
  ].join(',');
  const visible = node => node.checkVisibility({ opacityProperty: true, visibilityProperty: true })
    && node.getBoundingClientRect().width > 0 && node.getBoundingClientRect().height > 0;

  audit.layout = () => {
    const viewportWidth = document.documentElement.clientWidth;
    const controls = [];
    for (const node of document.querySelectorAll(CONTROL_SELECTOR)) {
      if (!visible(node)) continue;
      // 单选框与复选框以包住它的 label 作为可点区域
      const hitNode = (node.matches('input[type=radio], input[type=checkbox]') && node.closest('label')) || node;
      const box = hitNode.getBoundingClientRect();
      controls.push({
        key: `${describe(node)} "${label(node)}"`,
        width: Math.round(box.width * 10) / 10,
        height: Math.round(box.height * 10) / 10,
        minSide: Math.round(Math.min(box.width, box.height) * 10) / 10,
        disabled: Boolean(node.disabled || node.getAttribute('aria-disabled') === 'true'),
        outsideX: box.right > viewportWidth + 1 || box.left < -1,
      });
    }
    const texts = [];
    const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
    for (let textNode = walker.nextNode(); textNode; textNode = walker.nextNode()) {
      const content = textNode.textContent.replace(/\s+/g, ' ').trim();
      const parent = textNode.parentElement;
      if (!content || !parent || !visible(parent)) continue;
      const range = document.createRange();
      range.selectNodeContents(textNode);
      const rect = range.getBoundingClientRect();
      if (rect.width === 0 || rect.height === 0) continue;
      const style = getComputedStyle(parent);
      // 被 sr-only 一类样式裁成 1px 的文字不计入
      if (rect.width <= 1 && rect.height <= 1) continue;
      texts.push({
        fontPx: Math.round(parseFloat(style.fontSize) * 100) / 100,
        where: describe(parent),
        sample: content.slice(0, 50),
        right: Math.round(rect.right),
        outsideX: rect.right > viewportWidth + 1 || rect.left < -1,
      });
    }
    const clipped = [];
    for (const node of document.body.querySelectorAll('*')) {
      if (!visible(node) || !node.textContent.trim()) continue;
      const style = getComputedStyle(node);
      const overflowX = style.overflowX;
      if ((overflowX === 'hidden' || overflowX === 'clip' || style.textOverflow === 'ellipsis')
        && node.scrollWidth > node.clientWidth + 1 && node.children.length === 0) {
        clipped.push({ where: describe(node), sample: node.textContent.replace(/\s+/g, ' ').trim().slice(0, 50), scrollWidth: node.scrollWidth, clientWidth: node.clientWidth });
      }
    }
    const scroller = document.scrollingElement;
    return {
      viewport: `${innerWidth}x${innerHeight}`,
      documentScrollWidth: scroller.scrollWidth,
      clientWidth: scroller.clientWidth,
      horizontalOverflowPx: scroller.scrollWidth - scroller.clientWidth,
      documentScrollHeight: scroller.scrollHeight,
      controls, texts, clipped,
      lang: document.documentElement.lang,
    };
  };

  // ---- 样式表中的 :hover 规则：哪些没有对应的 :focus / :active，哪些会显示内容 ----
  audit.hoverRules = () => {
    const rules = [];
    const walk = (list, media) => {
      for (const rule of list) {
        if (rule.cssRules && !rule.selectorText) walk(rule.cssRules, rule.conditionText ?? media);
        else if (rule.selectorText) rules.push({ selector: rule.selectorText, style: rule.style, media });
      }
    };
    for (const sheet of document.styleSheets) walk(sheet.cssRules, '');
    const selectors = new Set(rules.map(rule => rule.selector.replace(/\s+/g, ' ')));
    const hover = [];
    for (const rule of rules.filter(rule => rule.selector.includes(':hover'))) {
      for (const part of rule.selector.split(',').map(item => item.trim()).filter(item => item.includes(':hover'))) {
        const partners = [':focus-visible', ':focus', ':active', ':focus-within'].map(pseudo => part.replaceAll(':hover', pseudo));
        const allParts = [...selectors].flatMap(selector => selector.split(',').map(item => item.trim()));
        const hasPartner = partners.some(partner => allParts.includes(partner));
        const properties = [...rule.style].filter(name => !name.startsWith('--'));
        const reveals = properties.filter(name => ['display', 'visibility', 'opacity', 'max-height', 'content', 'clip-path', 'height'].includes(name));
        hover.push({ selector: part, media: rule.media, hasPartner, properties, reveals });
      }
    }
    const titled = [...document.querySelectorAll('[title]')].filter(visible).map(node => `${describe(node)} title="${node.title.slice(0, 50)}"`);
    return { hover, titled };
  };

  // ---- 计算样式中的动画与过渡 ----
  audit.computedMotion = () => {
    let animated = 0, transitioned = 0;
    const examples = [];
    for (const node of document.querySelectorAll('*')) {
      const style = getComputedStyle(node);
      const hasAnimation = style.animationName !== 'none';
      const transitionSeconds = style.transitionDuration.split(',').map(value => parseFloat(value)).some(value => value > 0);
      if (hasAnimation) animated += 1;
      if (transitionSeconds) transitioned += 1;
      if ((hasAnimation || transitionSeconds) && examples.length < 12 && visible(node)) {
        examples.push({ where: describe(node), animation: hasAnimation ? `${style.animationName} ${style.animationDuration} x${style.animationIterationCount}` : '', transition: transitionSeconds ? `${style.transitionProperty} ${style.transitionDuration}` : '' });
      }
    }
    const running = document.getAnimations().filter(animation => animation.playState === 'running').map(animation => {
      const timing = animation.effect?.getTiming?.() ?? {};
      return { kind: animation.constructor.name, name: animation.animationName ?? animation.transitionProperty ?? '', target: describe(animation.effect?.target), durationMs: timing.duration, iterations: timing.iterations === Infinity ? 'infinite' : timing.iterations };
    });
    return { animated, transitioned, running, examples };
  };
})();
