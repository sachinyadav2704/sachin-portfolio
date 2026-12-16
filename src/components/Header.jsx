import { useEffect, useMemo, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { AnimatePresence, motion, useScroll, useSpring } from 'framer-motion';
import { FiCommand, FiDownload, FiMenu, FiMoon, FiSun, FiX } from 'react-icons/fi';
import { useApp } from '../context/app-context';
import useActions from '../hooks/useActions';
import useScrollSpy from '../hooks/useScrollSpy';
import { profile } from '../data/profile';
import { NAV_IDS, isMac } from '../lib/constants';
import { track } from '../lib/analytics';

export default function Header() {
   const { t, i18n } = useTranslation();
   const { pathname } = useLocation();
   const { theme, setPaletteOpen } = useApp();
   const { goTo, toggleTheme, toggleLang } = useActions();
   const [scrolled, setScrolled] = useState(false);
   const [menuOpen, setMenuOpen] = useState(false);
   const active = useScrollSpy(NAV_IDS, pathname === '/');
   const { scrollYProgress } = useScroll();
   const progress = useSpring(scrollYProgress, { stiffness: 140, damping: 30, restDelta: 0.001 });
   const modKey = useMemo(() => (isMac() ? '⌘' : 'Ctrl'), []);

   useEffect(() => {
      const onScroll = () => setScrolled(window.scrollY > 12);
      onScroll();
      window.addEventListener('scroll', onScroll, { passive: true });
      return () => window.removeEventListener('scroll', onScroll);
   }, []);

   useEffect(() => {
      document.body.style.overflow = menuOpen ? 'hidden' : '';
      if (!menuOpen) return;
      const onKey = e => e.key === 'Escape' && setMenuOpen(false);
      window.addEventListener('keydown', onKey);
      return () => window.removeEventListener('keydown', onKey);
   }, [menuOpen]);

   const navigateTo = id => {
      setMenuOpen(false);
      goTo(id);
   };

   const isHi = i18n.resolvedLanguage === 'hi';

   return (
      <header
         className={`print:hidden fixed inset-x-0 top-0 z-50 transition-[background-color,border-color] duration-300 ${
            scrolled || menuOpen ? 'border-b border-line bg-bg/80 backdrop-blur-xl' : 'border-b border-transparent'
         }`}
      >
         <div className="mx-auto flex h-16 max-w-7xl items-center gap-4 px-5 md:px-8">
            <Link to="/" className="group flex items-center gap-2.5" aria-label={profile.name}>
               <span className="grid size-8 place-items-center rounded-lg bg-accent font-display text-sm font-extrabold text-on-accent transition-transform group-hover:-rotate-6">
                  SY
               </span>
               <span className="hidden font-mono text-sm text-fg sm:block">
                  sachin<span className="text-subtle">.</span>yadav
               </span>
            </Link>

            <nav aria-label="Primary" className="ml-auto hidden lg:block">
               <ul className="flex items-center gap-1 rounded-full border border-line bg-surface/60 p-1">
                  {NAV_IDS.map(id => (
                     <li key={id} className="relative">
                        {active === id && (
                           <motion.span layoutId="nav-pill" className="absolute inset-0 rounded-full bg-surface-2" transition={{ type: 'spring', stiffness: 400, damping: 34 }} />
                        )}
                        <a
                           href={`/#${id}`}
                           onClick={e => {
                              e.preventDefault();
                              navigateTo(id);
                           }}
                           aria-current={active === id ? 'true' : undefined}
                           className={`relative block rounded-full px-3 py-1.5 text-sm xl:px-4 transition-colors ${active === id ? 'text-fg' : 'text-muted hover:text-fg'}`}
                        >
                           {t(`nav.${id}`)}
                        </a>
                     </li>
                  ))}
               </ul>
            </nav>

            <div className="ml-auto flex items-center gap-1.5 lg:ml-4">
               <button
                  type="button"
                  onClick={() => setPaletteOpen(true)}
                  className="hidden h-9 items-center gap-2 rounded-full border border-line bg-surface px-3 text-sm text-muted transition-colors hover:text-fg md:flex cursor-pointer"
                  aria-label={t('header.quick_actions')}
               >
                  <FiCommand className="size-3.5" />
                  <span className="hidden xl:inline">{t('header.quick_actions')}</span>
                  <span className="kbd">{modKey} K</span>
               </button>
               <button
                  type="button"
                  onClick={toggleLang}
                  className="grid h-9 min-w-9 place-items-center rounded-full border border-line bg-surface px-2.5 font-mono text-xs text-muted transition-colors hover:text-fg cursor-pointer"
                  aria-label={t('header.switch_lang')}
                  title={t('header.switch_lang')}
               >
                  {isHi ? 'EN' : 'हि'}
               </button>
               <button
                  type="button"
                  onClick={toggleTheme}
                  className="grid size-9 place-items-center rounded-full border border-line bg-surface text-muted transition-colors hover:text-fg cursor-pointer"
                  aria-label={t('header.toggle_theme')}
                  title={t('header.toggle_theme')}
               >
                  <AnimatePresence mode="wait" initial={false}>
                     <motion.span key={theme} initial={{ rotate: -90, opacity: 0 }} animate={{ rotate: 0, opacity: 1 }} exit={{ rotate: 90, opacity: 0 }} transition={{ duration: 0.2 }}>
                        {theme === 'dark' ? <FiSun className="size-4" /> : <FiMoon className="size-4" />}
                     </motion.span>
                  </AnimatePresence>
               </button>
               <a href={profile.resume} download="Sachin_Yadav_Resume.pdf" onClick={() => track('resume_download', { source: 'header' })} className="btn btn-primary ml-1 hidden h-9 px-4 sm:inline-flex">
                  <FiDownload className="size-4" />
                  {t('header.resume')}
               </a>
               <button
                  type="button"
                  onClick={() => setMenuOpen(o => !o)}
                  className="grid size-9 place-items-center rounded-full border border-line bg-surface text-fg lg:hidden cursor-pointer"
                  aria-label={menuOpen ? t('header.close') : t('header.menu')}
                  aria-expanded={menuOpen}
                  aria-controls="mobile-menu"
               >
                  {menuOpen ? <FiX className="size-4" /> : <FiMenu className="size-4" />}
               </button>
            </div>
         </div>

         <motion.div aria-hidden className="absolute inset-x-0 bottom-0 h-px origin-left bg-accent" style={{ scaleX: progress }} />

         <AnimatePresence>
            {menuOpen && (
               <motion.nav
                  id="mobile-menu"
                  aria-label="Mobile"
                  initial={{ opacity: 0, y: -8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -8 }}
                  transition={{ duration: 0.2 }}
                  className="h-[calc(100dvh-4rem)] overflow-y-auto border-t border-line bg-bg px-5 pb-10 pt-6 lg:hidden"
               >
                  <ul className="space-y-1">
                     {NAV_IDS.map((id, i) => (
                        <motion.li key={id} initial={{ opacity: 0, x: -12 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.04 * i }}>
                           <a
                              href={`/#${id}`}
                              onClick={e => {
                                 e.preventDefault();
                                 navigateTo(id);
                              }}
                              className="flex items-baseline gap-4 border-b border-line py-4 font-display text-3xl font-semibold"
                           >
                              <span className="font-mono text-xs text-accent-ink">0{i + 1}</span>
                              {t(`nav.${id}`)}
                           </a>
                        </motion.li>
                     ))}
                  </ul>
                  <div className="mt-8 flex flex-wrap gap-3">
                     <a href={profile.resume} download="Sachin_Yadav_Resume.pdf" className="btn btn-primary">
                        <FiDownload /> {t('header.resume')}
                     </a>
                     <button
                        type="button"
                        className="btn btn-ghost"
                        onClick={() => {
                           setMenuOpen(false);
                           setPaletteOpen(true);
                        }}
                     >
                        <FiCommand /> {t('header.quick_actions')}
                     </button>
                  </div>
               </motion.nav>
            )}
         </AnimatePresence>
      </header>
   );
}
