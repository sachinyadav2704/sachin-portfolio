import { useCallback } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { useApp } from '../context/app-context';
import { profile } from '../data/profile';
import { copyText } from '../lib/clipboard';
import { track } from '../lib/analytics';
import { GAME_START_EVENT } from '../lib/constants';
import useContent from './useContent';

/** Shared actions used by the command palette, terminal, header and recruiter card. */
export default function useActions() {
   const navigate = useNavigate();
   const { pathname } = useLocation();
   const { t, i18n } = useTranslation();
   const { showToast, toggleTheme } = useApp();
   const { pitch } = useContent();

   const goTo = useCallback(
      id => {
         if (pathname === '/') {
            document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
            window.history.replaceState(null, '', `#${id}`);
         } else {
            navigate(`/#${id}`);
         }
      },
      [navigate, pathname]
   );

   const openCase = useCallback(slug => navigate(`/work/${slug}`), [navigate]);

   const copy = useCallback(
      async (value, successKey) => {
         const ok = await copyText(value);
         showToast(t(ok ? successKey : 'recruiter.copy_failed'));
         return ok;
      },
      [showToast, t]
   );

   const copyEmail = useCallback(() => {
      track('email_copied');
      return copy(profile.email, 'recruiter.copied_email');
   }, [copy]);
   const copyPitch = useCallback(() => {
      track('pitch_copied');
      return copy(pitch, 'recruiter.copied_pitch');
   }, [copy, pitch]);

   const downloadResume = useCallback(() => {
      track('resume_download', { source: 'action' });
      const a = document.createElement('a');
      a.href = profile.resume;
      a.download = 'Sachin_Yadav_Resume.pdf';
      document.body.appendChild(a);
      a.click();
      a.remove();
   }, []);

   const viewResume = useCallback(() => navigate('/resume'), [navigate]);

   const playGame = useCallback(
      game => {
         if (pathname !== '/') navigate('/');
         setTimeout(
            () => {
               document.getElementById('arcade')?.scrollIntoView({ behavior: 'smooth', block: 'center' });
               window.dispatchEvent(new CustomEvent(GAME_START_EVENT, { detail: { game } }));
            },
            pathname === '/' ? 0 : 500
         );
      },
      [navigate, pathname]
   );

   const toggleLang = useCallback(() => i18n.changeLanguage(i18n.resolvedLanguage === 'hi' ? 'en' : 'hi'), [i18n]);

   const openExternal = useCallback(url => window.open(url, '_blank', 'noopener,noreferrer'), []);

   return { goTo, openCase, copyEmail, copyPitch, downloadResume, viewResume, playGame, toggleTheme, toggleLang, openExternal };
}
