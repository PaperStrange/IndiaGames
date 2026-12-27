import i18next from 'i18next';
import LanguageDetector from 'i18next-browser-languagedetector';
import { LOCALES, resources } from './locales.js';

// 浏览器报告的 zh-CN、ja-JP 等统一映射到三个 locale code
function toSupportedLocale(detected) {
  if (detected.startsWith('zh')) return 'zh-Hans';
  if (detected.startsWith('ja')) return 'ja';
  return 'en';
}

// 检测顺序：URL 里的 ?lang=，然后是浏览器语言。
// fallbackLng 为 false：每个 locale 只使用自己的文字。
export async function initI18n() {
  await i18next.use(LanguageDetector).init({
    resources,
    supportedLngs: LOCALES,
    fallbackLng: false,
    detection: {
      order: ['querystring', 'navigator'],
      lookupQuerystring: 'lang',
      caches: [],
      convertDetectedLanguage: toSupportedLocale,
    },
    interpolation: { escapeValue: false },
  });
}

// key 在当前 locale 里不存在时立刻抛出错误
export function t(key, values) {
  if (!i18next.exists(key, values)) {
    throw new Error(`Text key "${key}" does not exist in locale "${currentLocale()}"`);
  }
  return i18next.t(key, values);
}

export function currentLocale() {
  return i18next.resolvedLanguage;
}

export async function switchToNextLocale() {
  const next = LOCALES[(LOCALES.indexOf(currentLocale()) + 1) % LOCALES.length];
  await i18next.changeLanguage(next);
}

// locale 每次确定或切换之后，用当前的 locale code 调用 listener。
// 在 initI18n 之前注册，第一次检测的结果也会送到 listener。
export function onLocaleChange(listener) {
  i18next.on('languageChanged', () => listener(currentLocale()));
}
