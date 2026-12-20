import './style.css';
import { CATALOGS, LOCALES, preferredLocale, type Key } from './ink/content.ts';
import type { Locale } from './ink/content.ts';
import { WIDTH, HEIGHT, SCENARIOS, SAVE_KEY, newGarden, point, distance, center, initialMarks, evaluate, loadGarden, saveGarden, validateGarden } from './ink/engine.ts';
import type { Mark, Result, Store } from './ink/engine.ts';
import { GRAIN_SPACING_PX, isMuted, playSound, setMuted } from './sounds.ts';
const app = document.querySelector<HTMLDivElement>('#app')!;
const storage: Store = { getItem: key => localStorage.getItem(key), setItem: (key, value) => localStorage.setItem(key, value), removeItem: key => localStorage.removeItem(key) };
const saved = loadGarden(storage);
let garden = saved.kind === 'saved' ? saved.garden : newGarden();
// 语言与花园一起保存,只在玩家勾选保存之后写入;?lang= 优先于保存的语言
const LOCALE_KEY = 'toms-notebook.margin-garden.locale.v1';
let locale = preferredLocale(new URLSearchParams(location.search).get('lang') ?? (saved.kind === 'saved' ? storage.getItem(LOCALE_KEY) : null), navigator.languages);
let saveEnabled = saved.kind === 'saved', protectedSave = saved.kind === 'protected';
// 静音选择与语言一样,只随保存的花园写入与读取
const SOUND_KEY = 'toms-notebook.margin-garden.sound.v1';
setMuted(saved.kind === 'saved' && storage.getItem(SOUND_KEY) === 'muted');
const storeSound = () => storage.setItem(SOUND_KEY, isMuted() ? 'muted' : 'on');
// 自上一粒摩擦声以来笔尖或橡皮走过的纸页像素
let grainTravelPx = 0;
let reduceMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;
let tool: Mark['tool'] = garden.page === 2 ? 'erase' : 'draw';
let active: Mark | null = null, result: Result | null = null, gallery = false, keyboardDown = false;
// 仅在刚完成一次测试的那次 render 中为插图加上一次性动画
let freshResult = false;
let cursor = point(SCENARIOS[garden.page].start[0], SCENARIOS[garden.page].start[1]), keyboardVisible = false, pointerId: number | null = null;
let notice: Key = saved.kind === 'protected' ? 'protected' : saved.kind === 'unavailable' ? 'unavailable' : 'ready';
const t = (key: Key) => CATALOGS[locale][key];
const esc = (value: string) => value.replace(/[&<>"']/g, char => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[char]!);
const dynamic = (prefix: string): Key => (prefix + garden.page) as Key;
const marks = () => garden.folios[garden.page].marks;
// 单复数由 Intl.PluralRules 按当前语言决定;ja 与 zh-Hans 只有 other
const markLabel = (count: number) => `${count} ${t(new Intl.PluralRules(locale).select(count) === 'one' ? 'markCountOne' : 'markCount')}`;
// #save-status 只报告存档状态;测试结果与页面提示只在 .result 中出现
const STORAGE_NOTICES: Key[] = ['saved', 'protected', 'unavailable', 'forgotten'];
const storageStatus = () => STORAGE_NOTICES.includes(notice) ? t(notice) : '';
function persist() { if (!saveEnabled) return; const status = saveGarden(storage, garden); notice = status; if (status === 'saved') { storage.setItem(LOCALE_KEY, locale); storeSound(); } else saveEnabled = false; if (status === 'protected') protectedSave = true; }
function startCursor() { cursor = point(SCENARIOS[garden.page].start[0], SCENARIOS[garden.page].start[1]); }
const btn = (action: string, key: Key, extra = '') => `<button type="button" data-action="${action}" ${extra}>${esc(t(key))}</button>`;
function header() { return `<header><a class="wordmark" href="#" data-action="home"><span aria-hidden="true">◒</span>${esc(t('brand'))}</a><span class="edition">${esc(t('preview'))}</span><label class="language">${esc(t('language'))}<select id="language">${LOCALES.map(l => `<option value="${l}" ${locale === l ? 'selected' : ''}>${{ en: 'English', ja: '日本語', 'zh-Hans': '简体中文' }[l]}</option>`).join('')}</select></label><button type="button" class="sound" data-action="mute" aria-pressed="${isMuted()}"><span aria-hidden="true">♪</span><span class="sound-label">${esc(t('mute'))}</span></button></header>`; }
function footer() { return `<footer><details><summary>${esc(t('hints'))}</summary><p>${esc(t(dynamic('rule')))}</p><p>${esc(t('pointer'))}</p><p>${esc(t('origin'))}</p></details><div class="preferences"><label><input type="checkbox" id="save" ${saveEnabled ? 'checked' : ''} ${protectedSave ? 'disabled' : ''}>${esc(t('save'))}</label><label><input type="checkbox" id="motion" ${reduceMotion ? 'checked' : ''}>${esc(t('motion'))}</label></div><p class="fine">${esc(t('saveHint'))}</p><p id="save-status" role="status">${esc(storageStatus())}</p>${btn('forget', 'forget', 'class="text-button"')}<p class="fine draft">${esc(t('draft'))}</p></footer>`; }
function plant(x: number, y: number, big: boolean, bloom = false) { return `<g transform="translate(${x} ${y})"><ellipse cx="0" cy="11" rx="25" ry="8" fill="#b9ac8a" opacity=".35"/><path d="M0 9Q-5 -14 0 -29" fill="none" stroke="#496d51" stroke-width="4"/><path d="M-2 -9Q-33 -35 -25 -8Q-11 1 -2 -9M0 -20Q27 -44 24 -19Q14 -6 0 -20" fill="#6d9568"/>${big ? '<path d="M-1 -24Q-19 -58 -34 -45Q-39 -25 -1 -24M0 -33Q27 -67 40 -43Q30 -25 0 -33" fill="#466e54"/>' : ''}${bloom ? '<g transform="translate(0 -42)" fill="#e5ab60"><ellipse rx="9" ry="19"/><ellipse rx="9" ry="19" transform="rotate(60)"/><ellipse rx="9" ry="19" transform="rotate(120)"/><circle r="6" fill="#78533f"/></g>' : ''}</g>`; }
function moth(x: number, y: number) { return `<g transform="translate(${x} ${y})"><path d="M0 0Q-38 -36 -33 0Q-20 25 0 3M0 0Q38 -36 33 0Q20 25 0 3" fill="#d1ad70" stroke="#8b6a4e" stroke-width="2"/><path d="M0 -10V15M0 -8L-8 -18M0 -8L8 -18" fill="none" stroke="#5b5148" stroke-width="3"/></g>`; }
function scene() {
  const success = result?.ok, label = (x: number, y: number, key: Key) => `<text x="${x}" y="${y}" text-anchor="middle" fill="#6e685b">${esc(t(key))}</text>`;
  const common = '<path d="M20 26H820M20 494H820" stroke="#bcae8e" opacity=".35"/><path d="M35 20V500" stroke="#ac7666" opacity=".25"/>';
  if (garden.page === 0) return common + `<path d="M80 223C77 233 61 251 61 264a19 19 0 0038 0c0-13-16-31-19-41" fill="#4f9baf" stroke="#37768b" stroke-width="2"/><circle cx="80" cy="260" r="31" fill="none" stroke="#4f9baf" stroke-dasharray="4 6" opacity=".5"/>${label(80, 316, 'source')}<path d="M352 217Q360 184 391 192Q442 165 471 203Q508 214 491 253Q520 287 475 309Q451 351 412 326Q368 339 356 301Q322 273 352 217Z" fill="#3e4249" opacity=".9"/><path d="M365 215Q405 196 448 214M371 290Q414 318 468 292" fill="none" stroke="#757679" stroke-width="2" opacity=".6"/>${label(420, 377, 'blot')}${success ? plant(750, 270, true) : '<ellipse cx="750" cy="260" rx="19" ry="13" transform="rotate(-25 750 260)" fill="#ad7950" stroke="#78523c" stroke-width="2"/><path d="M742 266l14-13" stroke="#d7b38c" stroke-width="2"/>'}${label(750, 316, 'seed')}<path d="M111 260H146m-8-6 8 6-8 6" fill="none" stroke="#6197a3" stroke-width="2" stroke-dasharray="3 4"/>`;
  if (garden.page === 1) return common + `<g class="${freshResult && success ? 'sprout' : ''}">${plant(370, 270, !!success)}${plant(470, 270, !!success)}</g>${label(420, 344, 'shoots')}${label(420, 64, 'ash')}${Array.from({ length: 32 }, (_, i) => `<circle cx="${56 + (i * 73) % 744}" cy="${i % 2 ? 90 + (i * 11) % 38 : 439 + i % 23}" r="${i % 3 + 1}" fill="#a08b72" opacity=".55"/>`).join('')}`;
  return common + `<g class="${freshResult && !success ? 'bump' : ''}">${moth(success ? 724 : 80, success ? 188 : 230)}</g>${label(80, 292, 'moth')}${plant(760, 251, true, !!success)}${label(760, 314, 'flower')}<circle cx="720" cy="410" r="37" fill="#d7c590" opacity=".32"/>${[[-15, 0], [10, -13], [13, 13]].map(([x, y]) => `<ellipse cx="${720 + x}" cy="${410 + y}" rx="8" ry="5" transform="rotate(-30 ${720 + x} ${410 + y})" fill="#936a41"/>`).join('')}${label(720, 493, 'bankLabel')}<text x="720" y="445" text-anchor="middle" fill="#936a41">${evaluate(2, marks()).integrity}% / ≥85%</text>`;
}
function currentFocusTarget(): string | null {
  const focused = document.activeElement as HTMLElement | null;
  if (!focused || !app.contains(focused)) return null;
  if (focused.id) return `#${CSS.escape(focused.id)}`;
  if (focused.dataset.action) return `[data-action="${CSS.escape(focused.dataset.action)}"]`;
  if (focused.dataset.page) return `${focused.closest('.gallery-pages') ? '.gallery-pages' : '.folios'} [data-page="${CSS.escape(focused.dataset.page)}"]`;
  return null;
}
function render(focusTarget = currentFocusTarget(), revealFocus = false) {
  document.documentElement.lang = locale; document.title = `${t('title')} — ${t('brand')}`; document.documentElement.dataset.motion = reduceMotion ? 'reduce' : 'full';
  const completed = garden.folios.map((folio, i) => evaluate(i, folio.marks).ok);
  app.innerHTML = header() + `<main><section class="intro"><p class="eyebrow">${esc(t('subtitle'))}</p><h1>${esc(t('title'))}</h1><p>${esc(t('premise'))}</p></section><nav class="folios" aria-label="${esc(t('kept'))}">${SCENARIOS.map((_, i) => `<button data-page="${i}" ${i > garden.unlocked ? 'disabled' : ''} ${i === garden.page ? 'aria-current="page"' : ''}><span class="folio-dot ${completed[i] ? 'done' : ''}" aria-hidden="true">${completed[i] ? '✓' : i + 1}</span><span class="folio-name">${esc(t(('page' + i) as Key))}</span></button>`).join('')}</nav>${gallery ? galleryMarkup() : `<section class="workspace"><aside class="margin"><span class="leaf" aria-hidden="true">✧</span><h2>${esc(t(dynamic('page')))}</h2><p class="story">${esc(t(dynamic('story')))}</p><p class="task" id="task">${esc(t(dynamic('task')))}</p><div class="toolbox" role="group" aria-label="${esc(t('canvas'))}">${btn('draw', 'draw', `aria-pressed="${tool === 'draw'}"`)}${btn('erase', 'erase', `aria-pressed="${tool === 'erase'}"`)}${btn('undo', 'undo', marks().length ? '' : 'disabled')}${btn('reset', 'reset', 'class="text-button"')}</div><p class="nib-info" id="nib">${esc(t('cursor'))}: ${Math.round(cursor.x)}, ${Math.round(cursor.y)} · ${esc(t(keyboardDown ? 'down' : 'up'))}</p></aside><div class="folio-surface"><div class="paper"><svg class="illustration" viewBox="0 0 ${WIDTH} ${HEIGHT}" preserveAspectRatio="none" aria-hidden="true">${scene()}</svg><canvas id="ink" width="${WIDTH}" height="${HEIGHT}" tabindex="0" aria-label="${esc(t('canvas'))}" aria-describedby="task keyboard-summary"></canvas><svg id="feedback" viewBox="0 0 ${WIDTH} ${HEIGHT}" preserveAspectRatio="none" aria-hidden="true"></svg><svg id="cursor-layer" viewBox="0 0 ${WIDTH} ${HEIGHT}" preserveAspectRatio="none" aria-hidden="true"></svg></div><div class="result" data-result="${result?.reason || 'ready'}" role="status" aria-live="polite"><span class="result-icon" aria-hidden="true">${result?.ok ? '✦' : '↳'}</span><p>${esc(t((notice === 'limit' || notice === 'strokeLimit') ? notice : result?.reason || (marks().length ? 'revised' : 'ready')))}</p></div><div class="page-actions">${btn('run', dynamic('run'), 'class="primary"')}${result?.ok ? btn('next', garden.page === 2 ? 'finish' : 'next', 'class="next"') : ''}<span>${esc(markLabel(marks().length))}</span></div><p class="keyboard-summary" id="keyboard-summary">${esc(t('keyboard'))}</p></div></section>`}</main>` + footer();
  if (!gallery) { paint(); paintResult(); bindCanvas(); }
  document.querySelector('#language')!.addEventListener('change', event => { finishMark(); locale = (event.target as HTMLSelectElement).value as Locale; if (saveEnabled) storage.setItem(LOCALE_KEY, locale); render(); (document.querySelector('#language') as HTMLElement).focus(); });
  document.querySelector('#save')!.addEventListener('change', event => { const input = event.target as HTMLInputElement; const revealFocus = input.matches(':focus-visible'); saveEnabled = input.checked; if (saveEnabled) persist(); render(undefined, revealFocus); });
  document.querySelector('#motion')!.addEventListener('change', event => { reduceMotion = (event.target as HTMLInputElement).checked; render(); });
  if (focusTarget) {
    const replacement = document.querySelector<HTMLElement>(focusTarget);
    const target = replacement && !replacement.matches(':disabled') ? replacement : document.querySelector<HTMLElement>(gallery ? '#gallery-title' : '#ink');
    target?.focus({ preventScroll: !revealFocus });
  }
}
function galleryMarkup() { return `<section class="gallery"><p class="eyebrow">✦</p><h2 id="gallery-title" tabindex="-1">${esc(t('gallery'))}</h2><p>${esc(t('ending'))}</p><div class="gallery-pages">${garden.folios.map((folio, i) => `<button data-page="${i}"><svg viewBox="0 0 840 520" aria-hidden="true"><rect width="840" height="520" fill="#efe5cb"/>${thumbnail(i, folio.marks)}</svg><strong>${esc(t(('page' + i) as Key))}</strong><span>${esc(markLabel(folio.marks.length))} · ${esc(t('replay'))}</span></button>`).join('')}</div><div class="gallery-actions">${btn('return', 'return', 'class="primary"')}${btn('restart', 'restart')}</div></section>`; }
function thumbnail(page: number, source: Mark[]) {
  let current = initialMarks(page).map(mark => pathMarkup(mark)).join('');
  source.forEach((mark, i) => { current = mark.tool === 'draw' ? current + pathMarkup(mark) : `<defs><mask id="erase-${page}-${i}"><rect width="840" height="520" fill="white"/>${pathMarkup(mark, 'black')}</mask></defs><g mask="url(#erase-${page}-${i})">${current}</g>`; });
  return current;
}
function pathMarkup(mark: Mark, color = '#405b5a') { if (mark.points.length === 1) { const p = mark.points[0]; return `<circle cx="${p.x}" cy="${p.y}" r="${mark.tool === 'erase' ? 25 : 13}" fill="${color}"/>`; } return `<path d="${mark.points.map((p, i) => `${i ? 'L' : 'M'}${p.x} ${p.y}`).join(' ')}" fill="none" stroke="${color}" stroke-width="${mark.tool === 'erase' ? 50 : 26}" stroke-linecap="round" stroke-linejoin="round"/>`; }
function drawMark(ctx: CanvasRenderingContext2D, mark: Mark) {
  ctx.save(); ctx.globalCompositeOperation = mark.tool === 'erase' ? 'destination-out' : 'source-over'; ctx.strokeStyle = '#405b5a'; ctx.fillStyle = '#405b5a'; ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.lineWidth = mark.tool === 'erase' ? 50 : 26;
  ctx.beginPath(); mark.points.forEach((p, i) => i ? ctx.lineTo(p.x, p.y) : ctx.moveTo(p.x, p.y));
  if (mark.points.length === 1) { const p = mark.points[0]; ctx.arc(p.x, p.y, ctx.lineWidth / 2, 0, Math.PI * 2); ctx.fill(); } else ctx.stroke();
  if (mark.tool === 'draw') { ctx.strokeStyle = '#77918a'; ctx.globalAlpha = .36; for (let i = 1; i < mark.points.length; i++) { ctx.lineWidth = 2 + mark.points[i].pressure * 5; ctx.beginPath(); ctx.moveTo(mark.points[i - 1].x, mark.points[i - 1].y); ctx.lineTo(mark.points[i].x, mark.points[i].y); ctx.stroke(); } } ctx.restore();
}
function paint() { const canvas = document.querySelector<HTMLCanvasElement>('#ink'); if (!canvas) return; const ctx = canvas.getContext('2d')!; ctx.clearRect(0, 0, WIDTH, HEIGHT); [...initialMarks(garden.page), ...marks(), ...(active ? [active] : [])].forEach(mark => drawMark(ctx, mark)); paintCursor(); }
function paintCursor() { const layer = document.querySelector('#cursor-layer'); if (layer) layer.innerHTML = keyboardVisible ? `<circle cx="${cursor.x}" cy="${cursor.y}" r="${tool === 'erase' ? 25 : 15}" fill="none" stroke="#a35e37" stroke-width="2" stroke-dasharray="${keyboardDown ? '0' : '3 3'}"/><path d="M${cursor.x - 5} ${cursor.y}h10M${cursor.x} ${cursor.y - 5}v10" stroke="#a35e37" stroke-width="1.5"/>` : ''; const nib = document.querySelector('#nib'); if (nib) nib.textContent = `${t('cursor')}: ${Math.round(cursor.x)}, ${Math.round(cursor.y)} · ${t(keyboardDown ? 'down' : 'up')}`; }
function paintResult() {
  const layer = document.querySelector('#feedback'); if (!layer) return;
  const path = result?.path.map(i => center(i));
  const trail = path?.length ? `<path class="flow ${result!.ok ? 'good' : 'leak'}" d="${path.map((p, i) => `${i ? 'L' : 'M'}${p.x} ${p.y}`).join(' ')}"/><circle cx="${path.at(-1)!.x}" cy="${path.at(-1)!.y}" r="8" fill="${result!.ok ? '#71c3ba' : '#d39b55'}"/>` : '';
  const damage = result?.damaged?.map(i => { const p = center(i); return `<rect x="${p.x - 5}" y="${p.y - 5}" width="10" height="10" fill="#bc663d" opacity=".65"/>`; }).join('') || '';
  layer.innerHTML = trail + damage;
}
// 返回刚放上纸页的笔迹;没有笔迹或超出容量时返回 null
function finishMark(): Mark | null {
  keyboardDown = false; if (!active) return null;
  const mark = active, candidate = structuredClone(garden); candidate.folios[candidate.page].marks.push(mark);
  const kept = !!validateGarden(candidate);
  if (kept) { garden = candidate; result = null; notice = 'revised'; persist(); } else notice = 'limit';
  active = null; pointerId = null;
  return kept ? mark : null;
}
// 玩家抬笔:笔尖离开纸页的声音;新墨迹再加一声落定
function liftNib() { const mark = finishMark(); playSound('nib-lift'); if (mark?.tool === 'draw') playSound('ink-settle'); }
function lowerNib() { grainTravelPx = 0; playSound(tool === 'draw' ? 'nib-down' : 'eraser-down'); }
function travel(px: number) { grainTravelPx += px; if (grainTravelPx < GRAIN_SPACING_PX) return; grainTravelPx -= GRAIN_SPACING_PX; playSound(tool === 'erase' ? 'eraser-rub' : 'nib-scratch'); }
function refreshCommittedState() {
  paint(); paintResult();
  const sceneLayer = document.querySelector('.illustration'); if (sceneLayer) sceneLayer.innerHTML = scene();
  const icon = document.querySelector('.result-icon'); if (icon) icon.textContent = '↳';
  const undo = document.querySelector<HTMLButtonElement>('[data-action=undo]'); if (undo) undo.disabled = !marks().length;
  const count = document.querySelector('.page-actions > span'); if (count) count.textContent = markLabel(marks().length);
  const status = document.querySelector('#save-status'); if (status) status.textContent = storageStatus();
  const save = document.querySelector<HTMLInputElement>('#save'); if (save) { save.checked = saveEnabled; save.disabled = protectedSave; }
  const message = document.querySelector('.result p'); if (message) message.textContent = t((notice === 'limit' || notice === 'strokeLimit') ? notice : 'revised');
  const row = document.querySelector<HTMLElement>('.result'); if (row) row.dataset.result = 'ready';
  document.querySelector('[data-action=next]')?.remove();
}
function appendPoint(p: ReturnType<typeof point>) {
  if (!active) return;
  const existing = garden.folios.reduce((sum, folio) => sum + folio.marks.reduce((n, mark) => n + mark.points.length, 0), 0);
  if (active.points.length >= 1200 || existing + active.points.length >= 30000) { const capped: Key = existing + active.points.length >= 30000 ? 'limit' : 'strokeLimit'; finishMark(); notice = capped; refreshCommittedState(); return; }
  active.points.push(p);
}
function hasCapacity() { return marks().length < 120 && garden.folios.reduce((sum, folio) => sum + folio.marks.reduce((n, mark) => n + mark.points.length, 0), 0) < 30000; }
function bindCanvas() {
  const canvas = document.querySelector<HTMLCanvasElement>('#ink')!;
  const locate = (event: PointerEvent) => { const r = canvas.getBoundingClientRect(); return point((event.clientX - r.left) * WIDTH / r.width, (event.clientY - r.top) * HEIGHT / r.height, event.pointerType === 'pen' ? event.pressure || .5 : .5); };
  canvas.addEventListener('pointerdown', event => { if (pointerId !== null || event.button !== 0) return; finishMark(); if (!hasCapacity()) { notice = 'limit'; refreshCommittedState(); return; } event.preventDefault(); canvas.focus({ preventScroll: true }); canvas.setPointerCapture(event.pointerId); pointerId = event.pointerId; keyboardVisible = false; cursor = locate(event); active = { tool, points: [cursor] }; result = null; lowerNib(); paintResult(); paint(); });
  canvas.addEventListener('pointermove', event => { if (!active || event.pointerId !== pointerId) return; const p = locate(event); cursor = p; const moved = distance(active.points.at(-1)!, p); if (moved > 2) { appendPoint(p); travel(moved); } paint(); });
  const end = (event: PointerEvent) => { if (event.pointerId !== pointerId) return; liftNib(); refreshCommittedState(); };
  canvas.addEventListener('pointerup', end); canvas.addEventListener('pointercancel', end); canvas.addEventListener('lostpointercapture', end);
  canvas.addEventListener('keydown', event => {
    if (!['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', ' ', 'Enter', 'd', 'D', 'e', 'E'].includes(event.key)) return;
    event.preventDefault(); keyboardVisible = true;
    if (event.key.toLowerCase() === 'd' || event.key.toLowerCase() === 'e') { finishMark(); tool = event.key.toLowerCase() === 'e' ? 'erase' : 'draw'; playSound('tool-pick'); render(); document.querySelector<HTMLElement>('#ink')?.focus(); return; }
    if (event.key === 'Enter') { finishMark(); run(true); return; }
    if (event.key === ' ') { if (event.repeat) return; if (keyboardDown) { liftNib(); render(); document.querySelector<HTMLElement>('#ink')?.focus(); } else { if (!hasCapacity()) { notice = 'limit'; render(); return; } keyboardDown = true; active = { tool, points: [cursor] }; result = null; lowerNib(); paintResult(); } paint(); return; }
    const step = event.shiftKey ? 50 : 10;
    const before = cursor;
    cursor = point(cursor.x + (event.key === 'ArrowRight' ? step : event.key === 'ArrowLeft' ? -step : 0), cursor.y + (event.key === 'ArrowDown' ? step : event.key === 'ArrowUp' ? -step : 0));
    if (keyboardDown && active) { appendPoint(cursor); travel(distance(before, cursor)); } paint();
  });
  canvas.addEventListener('blur', () => { if (keyboardDown) { liftNib(); refreshCommittedState(); } });
}
const TESTS = ['water', 'ash', 'moth'] as const;
function run(revealFocus = false) { finishMark(); result = evaluate(garden.page, marks()); playSound(`${TESTS[garden.page]}-${result.ok ? 'pass' : 'fail'}`); if (result.ok) playSound('folio-done'); if (result.ok) garden.unlocked = Math.min(2, Math.max(garden.unlocked, garden.page + 1)); persist(); freshResult = true; render('[data-action="run"]', revealFocus); freshResult = false; }
document.addEventListener('click', event => {
  const target = (event.target as Element).closest<HTMLElement>('[data-action],[data-page]'); if (!target || target.hasAttribute('disabled')) return;
  event.preventDefault(); finishMark();
  if (target.dataset.page !== undefined) { garden.page = Number(target.dataset.page); gallery = false; tool = garden.page === 2 ? 'erase' : 'draw'; startCursor(); result = null; persist(); playSound('page-turn'); render('#ink', event.detail === 0); return; }
  switch (target.dataset.action) {
    case 'draw': tool = 'draw'; playSound('tool-pick'); break; case 'erase': tool = 'erase'; playSound('tool-pick'); break;
    case 'undo': marks().pop(); result = null; notice = 'revised'; persist(); playSound('undo'); break;
    case 'reset': if (confirm(t('confirmReset'))) { garden.folios[garden.page].marks = []; result = null; notice = 'ready'; persist(); playSound('page-restore'); } break;
    case 'mute': setMuted(!isMuted()); if (saveEnabled) storeSound(); playSound('tool-pick'); break;
    case 'run': run(event.detail === 0); return;
    case 'next': if (!result?.ok) return; if (garden.page === 2) gallery = true; else { garden.page++; tool = garden.page === 2 ? 'erase' : 'draw'; startCursor(); result = null; } persist(); playSound(gallery ? 'garden-reached' : 'page-turn'); render(gallery ? '#gallery-title' : '#ink', event.detail === 0); if (gallery) document.querySelector('.gallery')!.scrollIntoView({ block: 'start' }); return;
    case 'return': case 'home': gallery = false; render('#ink', event.detail === 0); return;
    case 'restart': if (!confirm(t('confirmRestart'))) return; garden = newGarden(); gallery = false; tool = 'draw'; startCursor(); result = null; notice = 'ready'; persist(); playSound('page-restore'); scrollTo(0, 0); render('#ink', event.detail === 0); return;
    case 'forget': if (confirm(t('confirmForget'))) { try { storage.removeItem(SAVE_KEY); storage.removeItem(LOCALE_KEY); storage.removeItem(SOUND_KEY); saveEnabled = false; protectedSave = false; notice = 'forgotten'; } catch { notice = 'unavailable'; } } break;
  }
  render(undefined, event.detail === 0);
});
window.addEventListener('pagehide', () => { finishMark(); persist(); });
render();
