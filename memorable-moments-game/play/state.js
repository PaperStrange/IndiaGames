// State-owned: no browser or DOM access. The renderer must expose only what the current step needs.
import { scenesFor } from './content.js';
import { message, graphemes, limitText, fontStack } from './locales.js';
// triedPlaces:当前这对物件已测试过的 ARRANGEMENTS 位置,按首次测试顺序排列;任何一件物件换成别的文字即清空
export function fresh() { return { step: 'home', mode: 'pair', sceneIndex: 0, answers: [null, null], lines: ['', ''], choice: null, guess: null, objects: ['', ''], arrangement: null, tested: false, triedPlaces: [], assembled: false, editing: false }; }
export function sceneOf(state, locale = 'en') { return scenesFor(locale)[state.sceneIndex]; }
export function begin(state, mode) { return { ...fresh(), mode, step: 'scene', sceneIndex: state.sceneIndex }; }
export const ARRANGEMENTS = Object.freeze(['over', 'beside', 'under']);
export function contribute(state, value) {
  if (!['build-a', 'build-b'].includes(state.step)) return state;
  const text = limitText(value.trim(), 40);
  if (!text) return state;
  const person = state.step === 'build-a' ? 0 : 1;
  const objects = [...state.objects]; objects[person] = text;
  const triedPlaces = text === state.objects[person] ? state.triedPlaces : [];
  return { ...state, objects, tested: false, triedPlaces, assembled: false, editing: false, step: state.editing || person === 1 ? 'assemble' : 'pass-build-b' };
}
export function arrange(state, position) {
  if (state.step !== 'assemble' || !state.objects.every(Boolean) || !ARRANGEMENTS.includes(position)) return state;
  if (position === state.arrangement) return state;
  return { ...state, arrangement: position, tested: false, assembled: false };
}
export function testAssembly(state) {
  if (state.step !== 'assemble' || !state.objects.every(Boolean) || !ARRANGEMENTS.includes(state.arrangement)) return state;
  const triedPlaces = state.triedPlaces.includes(state.arrangement) ? state.triedPlaces : [...state.triedPlaces, state.arrangement];
  return { ...state, tested: true, triedPlaces };
}
export function sealAssembly(state) {
  if (state.step !== 'assemble' || !state.tested || !state.objects.every(Boolean) || !ARRANGEMENTS.includes(state.arrangement)) return state;
  return { ...state, assembled: true, step: state.assemblyReturn === 'keepsake' ? 'keepsake' : 'action' };
}
export function editObject(state, person) {
  if (state.step !== 'assemble' || ![0, 1].includes(person)) return state;
  return { ...state, step: person === 0 ? 'build-a' : 'build-b', editing: true };
}
export function assemblyText(state, locale = 'en') {
  if (!state.objects?.every(Boolean) || !ARRANGEMENTS.includes(state.arrangement)) return '';
  return message(locale, `workshop.${sceneOf(state).id}.${state.arrangement}.result`, {a: state.objects[0], b: state.objects[1]});
}
export function choose(state, kind, id) {
  if (!['choose-a', 'choose-b'].includes(state.step) || !['choice', 'guess'].includes(kind) || !sceneOf(state).choices.some(c => c.id === id)) return state;
  return { ...state, [kind]: id };
}
export function seal(state) {
  if (!['choose-a', 'choose-b'].includes(state.step) || !state.choice || !state.guess) return state;
  const person = state.step === 'choose-a' ? 0 : 1;
  const answers = [...state.answers];
  answers[person] = { choice: state.choice, guess: state.guess };
  return { ...state, answers, choice: null, guess: null, step: person === 0 ? 'pass-b' : 'together' };
}
export function sealLine(state, value, locale = 'en') {
  if (!['write-a', 'write-b'].includes(state.step)) return state;
  const person = state.step === 'write-a' ? 0 : 1;
  const lines = [...state.lines];
  lines[person] = limitText(value.trim()) || message(locale, 'write.fallback');
  return { ...state, lines, step: person === 0 ? 'pass-write-b' : 'keepsake' };
}
export function escapeHtml(value) {
  return String(value).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
}
export function xmlText(value) {
  // XML 1.0 permits these code points. Unicode matching keeps valid surrogate
  // pairs intact while removing lone surrogates and invalid clipboard controls.
  return escapeHtml(value.replace(/[^\u0009\u000A\u000D\u0020-\uD7FF\uE000-\uFFFD\u{10000}-\u{10FFFF}]/gu, ''));
}
// Width is in CSS pixels when a font-measuring callback is supplied. The
// conservative default treats every grapheme as a full em, including CJK.
export function wrappedLines(value, width = 39, measure = text => graphemes(text).length) {
  const output = [];
  for (const paragraph of value.split(/\r?\n/)) {
    let line = '';
    for (const part of graphemes(paragraph)) {
      if (line && measure(line + part) > width) {
        // Keep ordinary closing CJK punctuation with its preceding text. One
        // extra grapheme is fitted by the SVG line's final width guard.
        if (/^[、。，．！？；：）》」』】〕〉〗〙〛…]$/u.test(part) && measure(line + part) <= width + measure(part)) { line += part; continue; }
        const previous = graphemes(line);
        if (/^[（《「『【〔〈〖〘〚]$/u.test(previous.at(-1)) && previous.length > 1) {
          output.push(previous.slice(0, -1).join('')); line = previous.at(-1); line += part; continue;
        }
        const split = line.lastIndexOf(' ');
        if (split > line.length / 2) { output.push(line.slice(0, split)); line = line.slice(split + 1); }
        else { output.push(line); line = ''; }
      }
      // A single unusually wide grapheme stays intact; SVG uses a per-line
      // length cap as a final guard rather than splitting a person's character.
      line += part;
    }
    output.push(line);
  }
  return output;
}
export function keepsakeSvg(state, dateLabel, locale = 'en', measure) {
  const scene = sceneOf(state, locale), font = fontStack(locale);
  const width = 560;
  const wrap = (value, size) => wrappedLines(value, width, measure ? text => measure(text, size, font) : text => graphemes(text).length * size);
  // Shadow Screen:阴影色纸面上的米色文字;发明画在一块琥珀色幕布上,A 与 B 是各自举在木杆上的木偶
  const text = (value, y, size, color = '#FFF1C9') => {
    const estimated = measure ? measure(value, size, font) : graphemes(value).length * size;
    const fit = estimated > width ? ` textLength="${width}" lengthAdjust="spacingAndGlyphs"` : '';
    return `<text x="60" y="${y}" fill="${color}" font-family="${xmlText(font)}" font-size="${size}"${fit}>${xmlText(value)}</text>`;
  };
  let y = 90, body = text(message(locale, 'keepsake.brand'), y, 15);
  y = 170;
  for (const line of wrap(scene.keepsake, 36)) { body += text(line, y, 36); y += 46; }
  y += 22; body += `<path d="M60 ${y}h600" stroke="#FFF1C9"/>`; y += 48;
  if (state.assembled) {
    body += text(message(locale, 'workshop.kept'), y, 14); y += 34;
    for (const [index, object] of state.objects.entries()) {
      for (const line of wrap(`${index ? 'B' : 'A'} · ${object}`, 22)) { body += text(line, y, 22); y += 31; }
    }
    // A diagram of the chosen relationship; names and result remain real text.
    const bx = state.arrangement === 'beside' ? 220 : 120;
    const by = state.arrangement === 'over' ? y + 15 : state.arrangement === 'under' ? y + 105 : y + 60;
    body += `<rect x="60" y="${y - 10}" width="260" height="150" fill="#F0B23E"/><path d="M120 ${y + 60}L${bx} ${by}" stroke="#1E120B" stroke-width="4"/><path d="M110 ${y + 140}L120 ${y + 85}M${bx + 12} ${y + 140}L${bx} ${by + 23}" stroke="#1E120B" stroke-width="4"/><circle cx="120" cy="${y + 60}" r="25" fill="#1F5F58"/><circle cx="${bx}" cy="${by}" r="23" fill="#A5281B"/><text x="120" y="${y + 66}" text-anchor="middle" fill="#FFF1C9" font-size="18">A</text><text x="${bx}" y="${by + 6}" text-anchor="middle" fill="#FFF1C9" font-size="18">B</text>`;
    y += 160;
    for (const line of wrap(message(locale, `workshop.${scene.id}.${state.arrangement}.label`), 24)) { body += text(line, y, 24); y += 34; }
    for (const line of wrap(assemblyText(state, locale), 20)) { body += text(line, y, 20); y += 29; }
    y += 24;
  }
  for (const [index, line] of state.lines.entries()) {
    body += text(message(locale, 'keepsake.person', {person: index ? 'B' : 'A'}), y, 14); y += 36;
    for (const part of wrap(line, 24)) { body += text(part, y, 24); y += 34; }
    y += 34;
  }
  body += `<path d="M60 ${y}h600" stroke="#FFF1C9"/>`; y += 38;
  for (const line of wrap(scene.stamp, 14)) { body += text(line, y, 14); y += 24; }
  for (const line of wrap(`${dateLabel} · ${message(locale, state.mode === 'solo' ? 'keepsake.solo' : 'keepsake.pair')}`, 14)) { body += text(line, y, 14); y += 24; }
  const height = Math.max(850, y + 40);
  return `<svg xmlns="http://www.w3.org/2000/svg" xml:lang="${locale}" lang="${locale}" width="720" height="${height}" viewBox="0 0 720 ${height}"><title>${xmlText(scene.keepsake)}</title><rect width="720" height="${height}" fill="#1E120B"/><rect x="22" y="22" width="676" height="${height - 44}" fill="none" stroke="#FFF1C9"/><circle cx="630" cy="98" r="28" fill="#F0B23E"/>${body}</svg>`;
}
