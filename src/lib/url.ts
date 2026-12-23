import type { Lang } from './types';

const base = import.meta.env.BASE_URL.replace(/\/$/, '');

/** Site path for a language. `path` starts and ends with a slash. */
export const url = (lang: Lang, path = '/'): string => `${base}${lang === 'en' ? '/en' : ''}${path}`;
export const asset = (path: string): string => `${base}${path}`;
export const pick = (lang: Lang) => (zh: string, en: string): string => (lang === 'zh' ? zh : en);
