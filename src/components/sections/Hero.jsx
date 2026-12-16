import { useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { useTranslation } from 'react-i18next';
import { FiArrowDown, FiCommand, FiDownload } from 'react-icons/fi';
import { useApp } from '../../context/app-context';
import useActions from '../../hooks/useActions';
import useContent from '../../hooks/useContent';
import { profile } from '../../data/profile';
import { isMac } from '../../lib/constants';
import Arcade from '../visuals/Arcade';
import PersonalBanner from '../PersonalBanner';

const ease = [0.22, 1, 0.36, 1];

export default function Hero() {
   const { t } = useTranslation();
   const { summary } = useContent();
   const { goTo } = useActions();
   const { setPaletteOpen } = useApp();
   const words = t('hero.words', { returnObjects: true });
   const [wordIndex, setWordIndex] = useState(0);
   const sectionRef = useRef(null);
   const modKey = useMemo(() => (isMac() ? '⌘K' : 'Ctrl K'), []);

   useEffect(() => {
      const id = setInterval(() => setWordIndex(i => (i + 1) % words.length), 2200);
      return () => clearInterval(id);
   }, [words.length]);

   const onPointerMove = e => {
      const rect = sectionRef.current?.getBoundingClientRect();
      if (!rect) return;
      sectionRef.current.style.setProperty('--x', `${e.clientX - rect.left}px`);
      sectionRef.current.style.setProperty('--y', `${e.clientY - rect.top}px`);
   };

   const pre = t('hero.pre');

   return (
      <section ref={sectionRef} onPointerMove={onPointerMove} className="grain relative isolate overflow-hidden pb-16 pt-28 md:pb-24 md:pt-36">
         <div aria-hidden className="bg-grid absolute inset-0 -z-10 [mask-image:radial-gradient(ellipse_70%_60%_at_50%_30%,black,transparent)]" />
         <div
            aria-hidden
            className="pointer-events-none absolute inset-0 -z-10 opacity-60 transition-opacity"
            style={{ background: 'radial-gradient(500px circle at var(--x, 70%) var(--y, 30%), color-mix(in oklab, var(--accent) 14%, transparent), transparent 70%)' }}
         />

         <PersonalBanner />
         <div className="mx-auto grid max-w-7xl gap-14 px-5 md:px-8 lg:grid-cols-12 lg:items-start lg:gap-10">
            <div className="min-w-0 lg:col-span-7">
               <motion.p initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5, ease }} className="chip mb-8">
                  <span className="animate-pulse-dot size-2 rounded-full bg-accent" />
                  {t('hero.status')}
               </motion.p>

               <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.1 }} className="eyebrow mb-4">
                  {t('hero.eyebrow')}
               </motion.p>

               <h1 className="font-display text-[clamp(3.4rem,10vw,7.5rem)] font-bold leading-[0.88] tracking-[-0.04em]">
                  {['Sachin', 'Yadav'].map((part, i) => (
                     <span key={part} className="block overflow-hidden pb-[0.06em]">
                        <motion.span className="block" initial={{ y: '105%' }} animate={{ y: 0 }} transition={{ duration: 0.9, delay: 0.15 + i * 0.1, ease }}>
                           {part}
                           {i === 1 && <span className="text-accent-ink">.</span>}
                        </motion.span>
                     </span>
                  ))}
               </h1>

               <motion.p
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.45, duration: 0.6, ease }}
                  className="mt-6 flex flex-wrap items-baseline gap-x-3 gap-y-2 font-display text-2xl font-medium tracking-tight md:text-4xl"
               >
                  {pre && <span className="text-muted">{pre}</span>}
                  <span className="relative inline-flex h-[1.25em] overflow-hidden rounded-lg bg-accent px-2.5 text-on-accent" aria-live="off">
                     <AnimatePresence mode="popLayout" initial={false}>
                        <motion.span
                           key={words[wordIndex]}
                           initial={{ y: '110%' }}
                           animate={{ y: 0 }}
                           exit={{ y: '-110%' }}
                           transition={{ duration: 0.45, ease }}
                           className="block whitespace-nowrap leading-[1.25em]"
                        >
                           {words[wordIndex]}
                        </motion.span>
                     </AnimatePresence>
                  </span>
                  <span className="text-muted">{t('hero.post')}</span>
               </motion.p>

               <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.6 }} className="mt-8 max-w-xl text-pretty text-lg leading-relaxed text-muted">
                  {summary}
               </motion.p>

               <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.7 }} className="mt-10 flex flex-wrap items-center gap-3">
                  <button type="button" onClick={() => goTo('work')} className="btn btn-primary px-6 py-3 text-base">
                     {t('hero.cta_work')} <FiArrowDown />
                  </button>
                  <a href={profile.resume} download="Sachin_Yadav_Resume.pdf" className="btn btn-ghost px-6 py-3 text-base">
                     <FiDownload /> {t('hero.cta_resume')}
                  </a>
                  <button
                     type="button"
                     onClick={() => setPaletteOpen(true)}
                     className="hidden items-center gap-2 px-2 py-3 text-sm text-subtle transition-colors hover:text-fg cursor-pointer md:inline-flex"
                  >
                     <FiCommand className="size-3.5" />
                     {t('hero.cta_palette', { key: modKey })}
                  </button>
               </motion.div>
            </div>

            <motion.div
               className="min-w-0 lg:col-span-5 lg:pt-4"
               initial={{ opacity: 0, y: 30, rotate: 1.5 }}
               animate={{ opacity: 1, y: 0, rotate: 0 }}
               transition={{ delay: 0.35, duration: 0.9, ease }}
            >
               <Arcade />
            </motion.div>
         </div>
      </section>
   );
}
