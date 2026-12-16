import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';
import LanguageDetector from 'i18next-browser-languagedetector';
import en from './locales/en/common.json';
import hi from './locales/hi/common.json';

export const LANGS = ['en', 'hi'];

i18n
   .use(LanguageDetector)
   .use(initReactI18next)
   .init({
      resources: { en: { common: en }, hi: { common: hi } },
      defaultNS: 'common',
      fallbackLng: 'en',
      supportedLngs: LANGS,
      load: 'languageOnly',
      nonExplicitSupportedLngs: true,
      debug: false,
      interpolation: { escapeValue: false },
      detection: { order: ['localStorage', 'navigator'], caches: ['localStorage'] },
      react: { useSuspense: false },
   });

const syncHtmlLang = lng => document.documentElement.setAttribute('lang', lng?.startsWith('hi') ? 'hi' : 'en');
syncHtmlLang(i18n.resolvedLanguage);
i18n.on('languageChanged', syncHtmlLang);

export default i18n;
