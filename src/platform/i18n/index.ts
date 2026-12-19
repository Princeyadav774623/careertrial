'use client';
import type { Locale } from '@/src/contracts';
import en from './en.json';
import hi from './hi.json';
import { useDB } from '../hooks';

export type StringKey = keyof typeof en;
const dicts: Record<Locale, Record<string, string>> = { en, hi };

export function translate(locale: Locale, key: StringKey, vars?: Record<string, string | number>): string {
  let s = dicts[locale][key] ?? en[key] ?? key;
  if (vars) for (const [k, v] of Object.entries(vars)) s = s.replaceAll(`{${k}}`, String(v));
  return s;
}

export function useLocale(): Locale {
  return useDB().student?.locale ?? 'en';
}

export function useT() {
  const locale = useLocale();
  return (key: StringKey, vars?: Record<string, string | number>) => translate(locale, key, vars);
}
