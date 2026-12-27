// 在页面任何脚本之前注入：记录 audio 调用、DOM mutation、动画、canvas 绘制与焦点变化。
// 只读观测：不改变游戏的 DOM，也不改变游戏逻辑的返回值。
(() => {
  const qa = {
    audio: [],      // {t, kind, detail}
    mutations: [],  // {t, type, target, attr}
    animations: [], // {t, kind, name, target, durationMs, iterations, delayMs}
    draws: [],      // {t, api}
    focus: [],      // {t, target}
    errors: [],     // {t, message}
    rafCount: 0,
  };
  window.__qa = qa;
  const now = () => performance.now();
  const MAX_ENTRIES = 200000;
  const push = (list, entry) => { if (list.length < MAX_ENTRIES) list.push(entry); };

  // 用 tag#id.class 描述节点，便于在报告里定位
  const describe = node => {
    if (!node) return 'null';
    if (node.nodeType === Node.TEXT_NODE) return `#text<${describe(node.parentElement)}>`;
    if (node.nodeType !== Node.ELEMENT_NODE) return node.nodeName;
    const id = node.id ? `#${node.id}` : '';
    const cls = typeof node.className === 'string' && node.className.trim()
      ? '.' + node.className.trim().split(/\s+/).slice(0, 3).join('.') : '';
    return `${node.tagName.toLowerCase()}${id}${cls}`;
  };
  qa.describe = describe;

  // ---- Audio ----
  const wrapAudioContext = name => {
    const Original = window[name];
    if (!Original) return;
    const Wrapped = class extends Original {
      constructor(...args) {
        super(...args);
        push(qa.audio, { t: now(), kind: `${name}:construct`, detail: this.state });
      }
    };
    window[name] = Wrapped;
  };
  wrapAudioContext('AudioContext');
  wrapAudioContext('webkitAudioContext');
  wrapAudioContext('OfflineAudioContext');
  if (window.BaseAudioContext) {
    const resume = BaseAudioContext.prototype.resume;
    if (resume) {
      AudioContext.prototype.resume = function (...args) {
        push(qa.audio, { t: now(), kind: 'AudioContext:resume', detail: this.state });
        return resume.apply(this, args);
      };
    }
  }
  if (window.AudioScheduledSourceNode) {
    const start = AudioScheduledSourceNode.prototype.start;
    AudioScheduledSourceNode.prototype.start = function (...args) {
      push(qa.audio, { t: now(), kind: `${this.constructor.name}:start`, detail: '' });
      return start.apply(this, args);
    };
  }
  const play = HTMLMediaElement.prototype.play;
  HTMLMediaElement.prototype.play = function (...args) {
    push(qa.audio, { t: now(), kind: `${this.tagName.toLowerCase()}:play`, detail: this.currentSrc || this.src || '' });
    return play.apply(this, args);
  };
  if (window.speechSynthesis) {
    const speak = speechSynthesis.speak.bind(speechSynthesis);
    speechSynthesis.speak = utterance => {
      push(qa.audio, { t: now(), kind: 'speechSynthesis:speak', detail: utterance.text });
      return speak(utterance);
    };
  }
  if (navigator.vibrate) {
    const vibrate = navigator.vibrate.bind(navigator);
    navigator.vibrate = pattern => {
      push(qa.audio, { t: now(), kind: 'navigator:vibrate', detail: String(pattern) });
      return vibrate(pattern);
    };
  }

  // ---- Canvas 绘制调用 ----
  const wrapDraw = (proto, methods, api) => {
    if (!proto) return;
    for (const method of methods) {
      const original = proto[method];
      if (typeof original !== 'function') continue;
      proto[method] = function (...args) {
        push(qa.draws, { t: now(), api: `${api}.${method}` });
        return original.apply(this, args);
      };
    }
  };
  wrapDraw(window.CanvasRenderingContext2D?.prototype,
    ['fill', 'stroke', 'fillRect', 'strokeRect', 'clearRect', 'drawImage', 'fillText', 'strokeText', 'putImageData'], '2d');
  const glMethods = ['drawArrays', 'drawElements', 'drawArraysInstanced', 'drawElementsInstanced', 'clear'];
  wrapDraw(window.WebGLRenderingContext?.prototype, glMethods, 'webgl');
  wrapDraw(window.WebGL2RenderingContext?.prototype, glMethods, 'webgl2');

  // ---- requestAnimationFrame 与动画采样 ----
  const raf = window.requestAnimationFrame.bind(window);
  const seenAnimations = new WeakSet();
  const sampleAnimations = () => {
    if (!document.getAnimations) return;
    for (const animation of document.getAnimations()) {
      if (seenAnimations.has(animation)) continue;
      seenAnimations.add(animation);
      const timing = animation.effect?.getTiming?.() ?? {};
      const kind = animation.constructor.name;
      const name = animation.animationName ?? animation.transitionProperty ?? animation.id ?? '';
      push(qa.animations, {
        t: now(), kind, name,
        target: describe(animation.effect?.target),
        durationMs: typeof timing.duration === 'number' ? timing.duration : String(timing.duration),
        iterations: timing.iterations === Infinity ? 'infinite' : timing.iterations,
        delayMs: timing.delay ?? 0,
      });
    }
  };
  qa.sampleAnimations = sampleAnimations;
  window.requestAnimationFrame = callback => raf(time => { qa.rafCount += 1; callback(time); });
  const loop = () => { sampleAnimations(); raf(loop); };
  raf(loop);
  // 动画在 animationstart/transitionrun 时也采样一次，避免短于一帧的动画漏记
  for (const type of ['animationstart', 'transitionrun']) {
    window.addEventListener(type, sampleAnimations, true);
  }

  // ---- DOM mutation ----
  const observer = new MutationObserver(records => {
    const t = now();
    for (const record of records) {
      push(qa.mutations, {
        t, type: record.type, target: describe(record.target), attr: record.attributeName ?? '',
        added: record.addedNodes.length, removed: record.removedNodes.length,
      });
    }
  });
  const startObserver = () => observer.observe(document, {
    subtree: true, childList: true, attributes: true, characterData: true,
  });
  startObserver();

  // ---- 焦点与错误 ----
  window.addEventListener('focusin', event => push(qa.focus, { t: now(), target: describe(event.target) }), true);
  window.addEventListener('error', event => push(qa.errors, { t: now(), message: String(event.message) }));
  window.addEventListener('unhandledrejection', event => push(qa.errors, { t: now(), message: String(event.reason) }));
})();
