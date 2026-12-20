import { fresh, begin, choose, seal, sealLine, keepsakeSvg, escapeHtml as h, contribute, arrange, testAssembly, sealAssembly, editObject } from './state.js';
import { view, pageParts, soundButton } from './views.js';
import { createCountdown } from './countdown.js';
import { message, readPreference, savePreference, resolveLocale, LOCALES, limitText, graphemes } from './locales.js';
import { playSound, readMuted, saveMuted, setMuted, isMuted } from './sounds.js';
setMuted(readMuted(() => window.localStorage));
let state = fresh();
const app = document.querySelector('#app');
const preference = readPreference(() => window.localStorage);
let locale = resolveLocale({ explicit: new URLSearchParams(location.search).get('lang'), saved: preference.locale, languages: navigator.languages });
let preferenceAvailable = preference.available;
let composing = false;
const date = new Date();
const dateLabel = () => new Intl.DateTimeFormat(locale, { month: 'long', day: 'numeric', year: 'numeric' }).format(date);
const t = (key, values) => message(locale, key, values);
const countdown = createCountdown({
  onTick: remaining => { app.querySelector('#timer').textContent = `0:${String(remaining).padStart(2, '0')}`; },
  onFinish: () => { app.querySelector('#timer').dataset.state = 'finished'; app.querySelector('#timer-status').textContent = t('timer.finished'); playSound('timer-end'); },
});
function toggleSound(event) {
  setMuted(!isMuted());
  saveMuted(() => window.localStorage, isMuted());
  // 原处换掉按钮，焦点留在按钮上
  event.currentTarget.outerHTML = soundButton(locale, isMuted());
  const button = document.querySelector('#sound-button');
  button.addEventListener('click', toggleSound);
  button.focus();
}
function renderPage() {
  document.documentElement.lang = locale;
  document.title = t('page.title');
  document.querySelector('meta[name="description"]').content = t('page.description');
  const parts = pageParts(locale, isMuted());
  document.querySelector('.topbar').innerHTML = parts.header;
  document.querySelector('.site-footer').innerHTML = parts.footer;
  document.querySelector('#about').innerHTML = parts.about;
  document.querySelector('#about-button').addEventListener('click', () => document.querySelector('#about').showModal());
  document.querySelector('#sound-button').addEventListener('click', toggleSound);
}
function render(focus = true, keepTimer = false) {
  if (!keepTimer) countdown.cancel();
  composing = false;
  app.innerHTML = view(state, dateLabel(), locale, preferenceAvailable);
  if (keepTimer) showTimer();
  if (focus) {
    const heading = app.querySelector('h1');
    heading?.setAttribute('tabindex', '-1');
    heading?.focus({ preventScroll: true });
    window.scrollTo({ top: 0, behavior: 'instant' });
  }
}
function go(step) { state = { ...state, step }; render(); }
function erase() { state = fresh(); render(); }
function confirmEnd() {
  // The dialog covers the current step. Cancel leaves it untouched.
  const dialog = document.createElement('dialog');
  dialog.innerHTML = `<p class="eyebrow">${h(t('end.tag'))}</p><h2>${h(t('end.title'))}</h2><p>${h(t('end.explain'))}</p><div class="dialog-actions"><button class="secondary" data-cancel>${h(t('end.cancel'))}</button><button class="primary" data-confirm>${h(t('end.button'))}</button></div>`;
  document.body.append(dialog);
  dialog.addEventListener('close', () => dialog.remove());
  dialog.querySelector('[data-cancel]').onclick = () => dialog.close();
  dialog.querySelector('[data-confirm]').onclick = () => { dialog.close(); erase(); playSound('end'); };
  dialog.showModal();
}
// 同一画面重新渲染后（例如换语言），按倒数的当前状态恢复计时数字、按钮与提示
function showTimer() {
  const { state: timerState, remaining } = countdown.status();
  const timer = app.querySelector('#timer');
  if (!timer || timerState === 'ready') return;
  timer.textContent = `0:${String(remaining).padStart(2, '0')}`;
  timer.dataset.state = timerState;
  const button = app.querySelector('[data-action="timer"]');
  button.disabled = true;
  button.textContent = t('timer.running');
  if (timerState === 'finished') app.querySelector('#timer-status').textContent = t('timer.finished');
}
function startTimer(button) {
  if (!countdown.start()) return;
  // 按钮停用前先把焦点交给计时数字，键盘焦点不会落到 body
  const timer = app.querySelector('#timer');
  timer.dataset.state = 'running';
  timer.focus({ preventScroll: true });
  button.disabled = true;
  button.textContent = t('timer.running');
  playSound('timer-start');
}
function download() {
  const context = document.createElement('canvas').getContext('2d');
  const measure = context ? (text, size, font) => { context.font = `${size}px ${font}`; return context.measureText(text).width; } : undefined;
  const blob = new Blob([keepsakeSvg(state, dateLabel(), locale, measure)], { type: 'image/svg+xml;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url; link.download = `small-hours-${state.mode === 'solo' ? 'rehearsal-' : ''}keepsake.svg`;
  document.body.append(link); link.click(); link.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
  document.querySelector('#download-status').textContent = t('keepsake.downloaded');
  playSound('download');
}
app.addEventListener('click', event => {
  const button = event.target.closest('[data-action]');
  if (!button || button.disabled) return;
  const action = button.dataset.action;
  if (button.getAttribute('aria-disabled') === 'true') return explainMissingStep(action);
  if (action === 'end') return confirmEnd();
  if (action.startsWith('start-') && ['start-pair','start-solo'].includes(action)) { state = begin(state, action === 'start-solo' ? 'solo' : 'pair'); render(); return playSound('start'); }
  if (action === 'scene' && state.step === 'scene') { state = { ...state, sceneIndex: Number(button.dataset.index) }; render(false); app.querySelector(`[data-index="${state.sceneIndex}"]`).focus({preventScroll:true}); return; }
  const transitions = { 'start-scene': ['scene','build-a'], 'ready-build-b': ['pass-build-b','build-b'], 'ready-a': ['pass-a','choose-a'], 'ready-b': ['pass-b','choose-b'], 'reveal': ['together','reveal'], 'action': ['reveal','action'], 'write': ['action','pass-write-a'], 'ready-write-a': ['pass-write-a','write-a'], 'ready-write-b': ['pass-write-b','write-b'] };
  if (transitions[action] && state.step === transitions[action][0]) { go(transitions[action][1]); if (action === 'reveal') playSound('reveal'); return; }
  if (action === 'example-object' && ['build-a','build-b'].includes(state.step) && !composing) { const field = app.querySelector('#object-name'); field.value = t(`workshop.object.${state.step === 'build-a' ? 'a' : 'b'}`); updateWriting(field); field.focus(); return; }
  if (action === 'contribute' && !composing) { const sound = state.step === 'build-a' ? 'object-a' : 'object-b', next = contribute(state, app.querySelector('#object-name')?.value || ''); if (next !== state) { state = next; render(); playSound(sound); } return; }
  if (action === 'edit-object') { state = editObject(state, Number(button.dataset.person)); return render(); }
  if (action === 'cancel-object' && state.editing && !composing) { state = { ...state, step: 'assemble', editing: false }; return render(); }
  if (action === 'arrange') return positionObject(button.dataset.position, `[data-action="arrange"][data-position="${button.dataset.position}"]`);
  if (action === 'test-invention') { const next = testAssembly(state); state = next; renderKeepingResult(); app.querySelector('[data-action="test-invention"]')?.focus({preventScroll:true}); if (next.tested) playSound(`test-${next.arrangement}`); return; }
  if (action === 'seal-invention') { const next = sealAssembly(state); if (next !== state) { state = next; render(); playSound('kept'); } return; }
  if (action === 'revise-invention' && ['action','keepsake'].includes(state.step)) { state = { ...state, assemblyReturn: state.step, step: 'assemble', assembled: false, tested: false }; return render(); }
  if (action === 'start-mystery' && state.step === 'action') { state = { ...state, step: 'pass-a', answers: [null,null], choice: null, guess: null }; return render(); }
  if (['choose','guess'].includes(action)) {
    state = choose(state, action === 'choose' ? 'choice' : 'guess', button.dataset.id);
    const selector = `[data-action="${action}"][data-id="${button.dataset.id}"]`;
    render(false); app.querySelector(selector)?.focus({ preventScroll: true }); return;
  }
  if (action === 'seal') { const person = state.step === 'choose-a' ? 0 : 1, next = seal(state); if (next !== state) { state = next; render(); playSound('seal', person); } return; }
  if (action === 'seal-line') { if (composing) return; const before = state.step; state = sealLine(state, app.querySelector('#memory')?.value || '', locale); render(); if (state.step !== before) playSound(state.step === 'keepsake' ? 'keepsake' : 'line'); return; }
  if (action === 'timer' && state.step === 'action') return startTimer(button);
  if (action === 'download' && state.step === 'keepsake') return download();
  if (action === 'swap' && state.step === 'action') { state = begin(state, state.mode); return render(); }
  if (action === 'again' && state.step === 'keepsake') { const mode = state.mode; const nextScene = (state.sceneIndex + 1) % 3; state = { ...begin(state, mode), sceneIndex: nextScene }; render(); playSound('again'); }
});
// 灰色按钮被按下时，在 status 区域说出还缺哪一步
function explainMissingStep(action) {
  const other = state.step === 'choose-a' ? 'B' : 'A';
  const missing = {
    contribute: () => t('status.object.missing'),
    seal: () => !state.choice && !state.guess ? t('status.choice.both', {person:other}) : !state.choice ? t('status.choice.own') : t('status.choice.guess', {person:other}),
  }[action];
  app.querySelector('#action-status').textContent = missing();
}
function updateWriting(field) {
  const object = field.id === 'object-name', maximum = object ? 40 : 120;
  if (!composing) {
    const limited = limitText(field.value, maximum);
    if (limited !== field.value) { const start = field.selectionStart, end = field.selectionEnd; field.value = limited; field.setSelectionRange(Math.min(start, limited.length), Math.min(end, limited.length)); }
  }
  document.querySelector(object ? '#object-count' : '#char-count').textContent = t(object ? 'workshop.counter' : 'write.counter', {count: graphemes(field.value).length});
  if (object) {
    const contributeButton = app.querySelector('[data-action="contribute"]');
    contributeButton.disabled = composing;
    if (field.value.trim()) { contributeButton.removeAttribute('aria-disabled'); app.querySelector('#action-status').textContent = ''; }
    else contributeButton.setAttribute('aria-disabled', 'true');
  }
}
const writingField = element => ['memory','object-name'].includes(element.id);
app.addEventListener('compositionstart', event => { if (writingField(event.target)) { composing = true; app.querySelector(event.target.id === 'memory' ? '[data-action="seal-line"]' : '[data-action="contribute"]').disabled = true; } });
app.addEventListener('compositionend', event => { if (writingField(event.target)) { composing = false; updateWriting(event.target); if (event.target.id === 'memory') app.querySelector('[data-action="seal-line"]').disabled = false; } });
app.addEventListener('input', event => { if (writingField(event.target)) updateWriting(event.target); });
// 重绘工作台时保留 #invention-result 这个 live region 元素，只在原处换文字，读屏软件每个结果只读一次
function renderKeepingResult() {
  const kept = app.querySelector('#invention-result');
  render(false);
  const fresh = app.querySelector('#invention-result'), text = fresh.textContent;
  fresh.replaceWith(kept);
  kept.textContent = text;
}
function positionObject(position, selector = '#moving-object') {
  const before = app.querySelector('#moving-object').getBoundingClientRect();
  const previous = state;
  state = arrange(state, position); renderKeepingResult();
  if (state !== previous) playSound(previous.tested ? 'invalidated' : 'move', position);
  // FLIP：新的棋子先放回原位置，再由 CSS transform transition 移到新位置；拖动与键盘移动走同一段动画
  const token = app.querySelector('#moving-object'), after = token.getBoundingClientRect();
  token.style.transform = `translate(calc(-50% + ${before.left - after.left}px), calc(-50% + ${before.top - after.top}px))`;
  token.getBoundingClientRect();
  token.style.transform = '';
  app.querySelector(selector)?.focus({preventScroll:true});
}
app.addEventListener('keydown', event => {
  if (event.target.id !== 'moving-object') return;
  const positions = {ArrowUp:'over',ArrowRight:'beside',ArrowDown:'under',ArrowLeft:'over',Home:'over',End:'under'};
  if (positions[event.key]) { event.preventDefault(); positionObject(positions[event.key]); }
});
let drag = null;
app.addEventListener('pointerdown', event => {
  const token = event.target.closest('#moving-object');
  if (!token || (event.pointerType === 'mouse' && event.button !== 0)) return;
  drag = {id:event.pointerId, token, x:event.clientX, y:event.clientY}; token.setPointerCapture(event.pointerId); token.classList.add('dragging');
});
app.addEventListener('pointermove', event => {
  if (drag?.id !== event.pointerId) return;
  drag.token.style.translate = `${event.clientX - drag.x}px ${event.clientY - drag.y}px`;
});
function finishDrag(event) {
  if (drag?.id !== event.pointerId) return;
  const token = drag.token; token.style.translate = ''; token.classList.remove('dragging'); drag = null;
  if (token.hasPointerCapture(event.pointerId)) token.releasePointerCapture(event.pointerId);
  if (event.type === 'pointercancel') return;
  const target = [...app.querySelectorAll('.drop-spot')].find(spot => { const r = spot.getBoundingClientRect(); return event.clientX >= r.left && event.clientX <= r.right && event.clientY >= r.top && event.clientY <= r.bottom; });
  if (target) positionObject(target.dataset.position);
}
app.addEventListener('pointerup', finishDrag);
app.addEventListener('pointercancel', finishDrag);
app.addEventListener('change', event => {
  if (event.target.id !== 'language' || !LOCALES.includes(event.target.value)) return;
  locale = event.target.value;
  preferenceAvailable = savePreference(() => window.localStorage, locale);
  // 换语言时保留输入框里尚未提交的文字
  const field = app.querySelector('#object-name, #memory'), draft = field?.value;
  renderPage(); render(false, true);
  if (field) { const restored = app.querySelector(`#${field.id}`); restored.value = draft; updateWriting(restored); }
  app.querySelector('#language').focus();
});
// Never retain private DOM in the browser's back-forward cache.
window.addEventListener('pagehide', () => { state = fresh(); countdown.cancel(); app.replaceChildren(); });
window.addEventListener('pageshow', event => { if (event.persisted) render(); });
renderPage(); render(false);
