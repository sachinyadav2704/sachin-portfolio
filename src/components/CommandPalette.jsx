import { useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { useTranslation } from 'react-i18next';
import {
   FiArrowRight,
   FiBriefcase,
   FiCopy,
   FiDownload,
   FiFileText,
   FiGithub,
   FiGlobe,
   FiLinkedin,
   FiMail,
   FiMoon,
   FiPlay,
   FiSearch,
   FiTerminal,
} from 'react-icons/fi';
import { useApp } from '../context/app-context';
import useActions from '../hooks/useActions';
import useContent from '../hooks/useContent';
import { profile, projects } from '../data/profile';
import { NAV_IDS, TERMINAL_FOCUS_EVENT } from '../lib/constants';

export default function CommandPalette() {
   const { paletteOpen, setPaletteOpen } = useApp();
   return <AnimatePresence>{paletteOpen && <Palette onClose={() => setPaletteOpen(false)} />}</AnimatePresence>;
}

function Palette({ onClose }) {
   const { t } = useTranslation();
   const content = useContent();
   const actions = useActions();
   const [query, setQuery] = useState('');
   const [index, setIndex] = useState(0);
   const inputRef = useRef(null);
   const listRef = useRef(null);

   const items = useMemo(() => {
      const nav = [...NAV_IDS, 'terminal'].map(id => ({
         id: `nav-${id}`,
         group: 'navigate',
         label: t(`nav.${id}`),
         icon: id === 'terminal' ? FiTerminal : FiArrowRight,
         keywords: id,
         run: () => {
            actions.goTo(id);
            if (id === 'terminal') setTimeout(() => window.dispatchEvent(new Event(TERMINAL_FOCUS_EVENT)), 600);
         },
      }));
      const work = projects.map(p => ({
         id: `work-${p.slug}`,
         group: 'work',
         label: content.projects[p.slug].title,
         hint: p.org,
         icon: FiBriefcase,
         keywords: `${p.slug} ${p.stack.join(' ')} case study`,
         run: () => actions.openCase(p.slug),
      }));
      const acts = [
         { id: 'copy-email', label: t('palette.copy_email'), hint: profile.email, icon: FiCopy, keywords: 'email mail contact', run: actions.copyEmail },
         { id: 'copy-pitch', label: t('palette.copy_pitch'), icon: FiFileText, keywords: 'pitch summary recruiter tldr', run: actions.copyPitch },
         { id: 'resume', label: t('palette.resume'), icon: FiDownload, keywords: 'resume cv pdf download', run: actions.downloadResume },
         { id: 'resume-web', label: t('palette.resume_web'), icon: FiFileText, keywords: 'resume cv online print ats', run: actions.viewResume },
         { id: 'game', label: t('palette.game'), icon: FiPlay, keywords: 'game play tic tac toe memory wordle fun', run: () => actions.playGame() },
         { id: 'theme', label: t('palette.theme'), icon: FiMoon, keywords: 'theme dark light mode', run: actions.toggleTheme },
         { id: 'lang', label: t('palette.lang'), icon: FiGlobe, keywords: 'language hindi english lang', run: actions.toggleLang },
      ].map(a => ({ ...a, group: 'actions' }));
      const links = [
         { id: 'linkedin', label: 'LinkedIn', icon: FiLinkedin, run: () => actions.openExternal(profile.linkedin) },
         { id: 'github', label: 'GitHub', icon: FiGithub, run: () => actions.openExternal(profile.github) },
         { id: 'mail', label: `Email ${profile.email}`, icon: FiMail, run: () => (window.location.href = `mailto:${profile.email}`) },
      ].map(a => ({ ...a, group: 'links', keywords: a.id }));
      return [...nav, ...work, ...acts, ...links];
   }, [t, content, actions]);

   const filtered = useMemo(() => {
      const tokens = query.toLowerCase().trim().split(/\s+/).filter(Boolean);
      if (!tokens.length) return items;
      return items.filter(item => {
         const hay = `${item.label} ${item.hint || ''} ${item.keywords || ''}`.toLowerCase();
         return tokens.every(tok => hay.includes(tok));
      });
   }, [items, query]);

   useEffect(() => setIndex(0), [query]);

   useEffect(() => {
      const previouslyFocused = document.activeElement;
      inputRef.current?.focus();
      document.body.style.overflow = 'hidden';
      return () => {
         document.body.style.overflow = '';
         previouslyFocused?.focus?.({ preventScroll: true });
      };
   }, []);

   useEffect(() => {
      listRef.current?.querySelector(`[data-index="${index}"]`)?.scrollIntoView({ block: 'nearest' });
   }, [index]);

   const run = item => {
      onClose();
      // Let the dialog unmount (and restore focus) before running the action.
      setTimeout(item.run, 0);
   };

   const onKeyDown = e => {
      if (e.key === 'Escape') {
         e.preventDefault();
         onClose();
      } else if (e.key === 'ArrowDown') {
         e.preventDefault();
         setIndex(i => (filtered.length ? (i + 1) % filtered.length : 0));
      } else if (e.key === 'ArrowUp') {
         e.preventDefault();
         setIndex(i => (filtered.length ? (i - 1 + filtered.length) % filtered.length : 0));
      } else if (e.key === 'Enter' && filtered[index]) {
         e.preventDefault();
         run(filtered[index]);
      } else if (e.key === 'Tab') {
         e.preventDefault();
      }
   };

   let lastGroup = null;

   return (
      <motion.div className="fixed inset-0 z-[80] flex items-start justify-center px-4 pt-[12vh]" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
         <div className="absolute inset-0 bg-black/50 backdrop-blur-sm" onClick={onClose} aria-hidden />
         <motion.div
            role="dialog"
            aria-modal="true"
            aria-label={t('header.quick_actions')}
            initial={{ opacity: 0, y: -12, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -8, scale: 0.98 }}
            transition={{ duration: 0.18 }}
            className="relative w-full max-w-xl overflow-hidden rounded-2xl border border-line bg-surface shadow-2xl shadow-black/40"
            onKeyDown={onKeyDown}
         >
            <div className="flex items-center gap-3 border-b border-line px-4">
               <FiSearch className="size-4 shrink-0 text-subtle" />
               <input
                  ref={inputRef}
                  value={query}
                  onChange={e => setQuery(e.target.value)}
                  placeholder={t('palette.placeholder')}
                  className="h-14 w-full bg-transparent text-base outline-none placeholder:text-subtle"
                  role="combobox"
                  aria-expanded="true"
                  aria-controls="palette-list"
                  aria-activedescendant={filtered[index] ? `pal-${filtered[index].id}` : undefined}
                  autoComplete="off"
                  spellCheck="false"
               />
               <span className="kbd">esc</span>
            </div>
            <ul ref={listRef} id="palette-list" role="listbox" className="max-h-[50vh] overflow-y-auto p-2">
               {filtered.length === 0 && <li className="px-3 py-8 text-center text-sm text-subtle">{t('palette.empty')}</li>}
               {filtered.map((item, i) => {
                  const header = item.group !== lastGroup ? t(`palette.groups.${item.group}`) : null;
                  lastGroup = item.group;
                  const Icon = item.icon;
                  const selected = i === index;
                  return (
                     <li key={item.id} role="presentation">
                        {header && <p className="eyebrow px-3 pb-1.5 pt-3 text-[10px]">{header}</p>}
                        <div
                           id={`pal-${item.id}`}
                           role="option"
                           aria-selected={selected}
                           data-index={i}
                           onMouseMove={() => setIndex(i)}
                           onClick={() => run(item)}
                           className={`flex cursor-pointer items-center gap-3 rounded-lg px-3 py-2.5 text-sm ${selected ? 'bg-surface-2 text-fg' : 'text-muted'}`}
                        >
                           <Icon className={`size-4 shrink-0 ${selected ? 'text-accent-ink' : ''}`} />
                           <span className="truncate">{item.label}</span>
                           {item.hint && <span className="ml-auto truncate font-mono text-xs text-subtle">{item.hint}</span>}
                        </div>
                     </li>
                  );
               })}
            </ul>
            <div className="flex items-center gap-2 border-t border-line px-4 py-2.5 text-xs text-subtle">
               <span className="kbd">↑</span>
               <span className="kbd">↓</span>
               {t('palette.hint')}
            </div>
         </motion.div>
      </motion.div>
   );
}
