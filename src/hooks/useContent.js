import { useMemo } from 'react';
import { useTranslation } from 'react-i18next';
import { text, yearsOfExperience, profile } from '../data/profile';

const isPlainObject = v => v && typeof v === 'object' && !Array.isArray(v);

const deepMerge = (base, override) => {
   if (!isPlainObject(override)) return override ?? base;
   const out = { ...base };
   for (const key of Object.keys(override)) {
      out[key] = isPlainObject(base?.[key]) ? deepMerge(base[key], override[key]) : override[key];
   }
   return out;
};

export const fill = (str, vars) => str.replace(/\{\{(\w+)\}\}/g, (_, k) => vars[k] ?? '');

export const useLang = () => {
   const { i18n } = useTranslation();
   return i18n.resolvedLanguage === 'hi' ? 'hi' : 'en';
};

/** Résumé content in the active language, with English fallback for any missing field. */
export default function useContent() {
   const lang = useLang();
   return useMemo(() => {
      const c = lang === 'en' ? text.en : deepMerge(text.en, text.hi);
      const vars = { years: yearsOfExperience(), site: profile.site };
      return { ...c, summary: fill(c.summary, vars), pitch: fill(c.pitch, vars), lang };
   }, [lang]);
}
