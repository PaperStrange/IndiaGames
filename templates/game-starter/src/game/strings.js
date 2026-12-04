// All player-facing text. ja and zh-Hans are drafts: a fluent human must
// review them before they are called done.
const STRINGS = {
  en: {
    title: 'SPARK',
    tagline: 'Gather light. Dash through the dark.',
    start: 'Press Space or tap to start',
    controls: 'Move: arrows / WASD / drag   Dash: Space / quick tap   Pause: P   Mute: M',
    paused: 'Paused',
    resume: 'Press P to resume',
    score: 'Score',
    best: 'Best',
    time: 'Time',
    combo: 'x{n}',
    survived: 'You kept the light',
    faded: 'The light went out',
    newBest: 'New best!',
    again: 'Press Space or tap to play again',
    hintMove: 'Move to gather the motes',
    hintDash: 'Dash THROUGH a shade to break it',
  },
  ja: {
    title: 'SPARK',
    tagline: '光を集め、闇を突き抜けろ。',
    start: 'スペースキーかタップでスタート',
    controls: '移動: 矢印 / WASD / ドラッグ   ダッシュ: スペース / 短くタップ   ポーズ: P   ミュート: M',
    paused: 'ポーズ中',
    resume: 'Pキーで再開',
    score: 'スコア',
    best: 'ベスト',
    time: '残り',
    combo: 'x{n}',
    survived: '光を守りきった',
    faded: '光が消えた',
    newBest: '新記録！',
    again: 'スペースキーかタップでもう一度',
    hintMove: '動いて光の粒を集めよう',
    hintDash: 'ダッシュで影を突き抜けると壊せる',
  },
  'zh-Hans': {
    title: 'SPARK',
    tagline: '收集光点，冲破黑暗。',
    start: '按空格键或点击屏幕开始',
    controls: '移动：方向键 / WASD / 拖动   冲刺：空格 / 轻点   暂停：P   静音：M',
    paused: '已暂停',
    resume: '按 P 继续',
    score: '得分',
    best: '最佳',
    time: '时间',
    combo: 'x{n}',
    survived: '你守住了光',
    faded: '光熄灭了',
    newBest: '新纪录！',
    again: '按空格键或点击屏幕再来一局',
    hintMove: '移动来收集光点',
    hintDash: '冲刺穿过暗影可以击碎它',
  },
};

function pickLocale() {
  const asked = new URLSearchParams(globalThis.location?.search || '').get('lang') || globalThis.navigator?.language || 'en';
  if (STRINGS[asked]) return asked;
  if (asked.startsWith('zh')) return 'zh-Hans';
  if (asked.startsWith('ja')) return 'ja';
  return 'en';
}

export const locale = pickLocale();
export const LOCALES = Object.keys(STRINGS);
export const KEYS = Object.keys(STRINGS.en);
export const table = (lang) => STRINGS[lang];

export function t(key, vars = {}) {
  const str = STRINGS[locale][key] ?? STRINGS.en[key] ?? key;
  return str.replace(/\{(\w+)\}/g, (_, name) => vars[name] ?? '');
}
