import ja from '@/locales/ja/common.json';
import en from '@/locales/en/common.json';
import ko from '@/locales/ko/common.json';
import zh from '@/locales/zh/common.json';
import th from '@/locales/th/common.json';

const dictionaries: Record<string, typeof ja> = { ja, en, ko, zh, th };

export const supportedLocales = ['ja', 'en', 'ko', 'zh', 'th'] as const;
export type Locale = (typeof supportedLocales)[number];

export function detectLocale(acceptLanguage?: string): Locale {
  if (!acceptLanguage) return 'ja';
  const lang = acceptLanguage.split(',')[0].split('-')[0].toLowerCase();
  if (lang === 'zh') return 'zh';
  if (supportedLocales.includes(lang as Locale)) return lang as Locale;
  return 'ja';
}

type NestedKeyOf<T> = T extends object
  ? { [K in keyof T & string]: T[K] extends object ? `${K}.${NestedKeyOf<T[K]>}` : K }[keyof T & string]
  : never;

export type TranslationKey = NestedKeyOf<typeof ja>;

export function getTranslations(locale: Locale) {
  const dict = dictionaries[locale] || dictionaries.ja;

  function t(key: TranslationKey, params?: Record<string, string | number>): string {
    const keys = key.split('.');
    let value: unknown = dict;
    for (const k of keys) {
      value = (value as Record<string, unknown>)?.[k];
    }
    if (typeof value !== 'string') return key;
    if (params) {
      return Object.entries(params).reduce(
        (str, [k, v]) => str.replace(`{{${k}}}`, String(v)),
        value
      );
    }
    return value;
  }

  return { t, locale };
}

export function getLanguageLabel(locale: string): string {
  const labels: Record<string, string> = {
    ja: '日本語',
    en: 'English',
    ko: '한국어',
    zh: '中文',
    th: 'ไทย',
  };
  return labels[locale] || locale;
}
