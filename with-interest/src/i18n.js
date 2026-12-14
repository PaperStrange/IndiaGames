import i18next from 'i18next';
import LanguageDetector from 'i18next-browser-languagedetector';
import { LOCALES, resources } from './locales.js';

// 浏览器报告的 zh-CN、ja-JP 等统一映射到三个 locale code
function toSupportedLocale(detected) {
  if (detected.startsWith('zh')) return 'zh-Hans';
  if (detected.startsWith('ja')) return 'ja';
  return 'en';
}

// 检测顺序：URL 里的 ?lang=，然后是浏览器语言
export async function initI18n() {
  await i18next.use(LanguageDetector).init({
    resources,
    supportedLngs: LOCALES,
    fallbackLng: 'en',
    detection: {
      order: ['querystring', 'navigator'],
      lookupQuerystring: 'lang',
      caches: [],
      convertDetectedLanguage: toSupportedLocale,
    },
    interpolation: { escapeValue: false },
  });
  document.documentElement.lang = i18next.resolvedLanguage;
}

export function t(key, values) {
  return i18next.t(key, values);
}

export function currentLocale() {
  return i18next.resolvedLanguage;
}

export async function switchToNextLocale() {
  const next = LOCALES[(LOCALES.indexOf(i18next.resolvedLanguage) + 1) % LOCALES.length];
  await i18next.changeLanguage(next);
  document.documentElement.lang = next;
}
