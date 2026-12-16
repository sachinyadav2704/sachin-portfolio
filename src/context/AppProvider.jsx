import { useCallback, useEffect, useMemo, useState } from 'react';
import { AppContext } from './app-context';
import { initAnalytics, track } from '../lib/analytics';
import { forgetVisitor, readVisitor } from '../lib/personalize';

const getInitialTheme = () => (document.documentElement.classList.contains('dark') ? 'dark' : 'light');

export default function AppProvider({ children }) {
   const [theme, setTheme] = useState(getInitialTheme);
   const [paletteOpen, setPaletteOpen] = useState(false);
   const [toast, setToast] = useState(null);
   const [visitor, setVisitor] = useState(() => readVisitor());

   useEffect(() => {
      initAnalytics();
      if (visitor?.fresh) track('personalised_visit', { company: visitor.company, role: visitor.role || '-', focus: visitor.focus || '-' });
      // eslint-disable-next-line react-hooks/exhaustive-deps
   }, []);

   useEffect(() => {
      if (paletteOpen) track('palette_open');
   }, [paletteOpen]);

   useEffect(() => {
      const root = document.documentElement;
      root.classList.toggle('dark', theme === 'dark');
      try {
         localStorage.setItem('theme', theme);
      } catch {
         /* storage unavailable (private mode) */
      }
      document.querySelector('meta[name="theme-color"]')?.setAttribute('content', theme === 'dark' ? '#0a0b0d' : '#f3f1ea');
   }, [theme]);

   useEffect(() => {
      const onKey = e => {
         if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
            e.preventDefault();
            setPaletteOpen(open => !open);
         }
      };
      window.addEventListener('keydown', onKey);
      return () => window.removeEventListener('keydown', onKey);
   }, []);

   useEffect(() => {
      if (!toast) return;
      const id = setTimeout(() => setToast(null), 2600);
      return () => clearTimeout(id);
   }, [toast]);

   const toggleTheme = useCallback(() => setTheme(t => (t === 'dark' ? 'light' : 'dark')), []);
   const showToast = useCallback(message => setToast({ message, id: Date.now() }), []);
   const dismissVisitor = useCallback(() => {
      forgetVisitor();
      setVisitor(null);
   }, []);

   const value = useMemo(
      () => ({ theme, toggleTheme, paletteOpen, setPaletteOpen, toast, showToast, visitor, dismissVisitor }),
      [theme, toggleTheme, paletteOpen, toast, showToast, visitor, dismissVisitor]
   );

   return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}
