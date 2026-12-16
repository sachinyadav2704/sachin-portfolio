import { useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { useTranslation } from 'react-i18next';
import { FiStar } from 'react-icons/fi';
import ProjectCard from '../ProjectCard';
import { projects } from '../../data/profile';
import { useApp } from '../../context/app-context';
import { relevance } from '../../lib/personalize';
import SectionHeading from '../SectionHeading';

const FILTERS = ['all', 'fullstack', 'frontend', 'internal'];

export default function Work() {
   const { t } = useTranslation();
   const { visitor } = useApp();
   const [filter, setFilter] = useState('all');
   const focus = visitor?.focus;

   // Stable sort: most relevant to the visitor's focus first, original order otherwise.
   const ordered = useMemo(
      () => (focus ? projects.map((p, i) => ({ p, i, s: relevance(p, focus) })).sort((a, b) => b.s - a.s || a.i - b.i).map(x => x.p) : projects),
      [focus]
   );
   const topPicks = focus ? ordered.slice(0, 2).map(p => p.slug) : [];
   const visible = filter === 'all' ? ordered : ordered.filter(p => p.category === filter);

   return (
      <section id="work" className="mx-auto max-w-7xl px-5 py-24 md:px-8 md:py-32">
         <SectionHeading index="01" eyebrow={t('work.eyebrow')} title={t('work.title')} subtitle={t('work.subtitle')} />

         <div role="group" aria-label="Filter projects" className="mb-8 flex flex-wrap items-center gap-2">
            {FILTERS.map(f => (
               <button
                  key={f}
                  type="button"
                  onClick={() => setFilter(f)}
                  aria-pressed={filter === f}
                  className={`relative rounded-full border px-4 py-1.5 text-sm transition-colors cursor-pointer ${
                     filter === f ? 'border-transparent text-on-accent' : 'border-line text-muted hover:text-fg'
                  }`}
               >
                  {filter === f && <motion.span layoutId="work-filter" className="absolute inset-0 -z-0 rounded-full bg-accent" transition={{ type: 'spring', stiffness: 420, damping: 34 }} />}
                  <span className="relative">{t(`work.filters.${f}`)}</span>
               </button>
            ))}
            <span className="ml-auto font-mono text-xs text-subtle">{t('work.count', { count: visible.length })}</span>
         </div>
         {focus && (
            <p className="-mt-4 mb-8 inline-flex items-center gap-2 font-mono text-xs text-accent-ink">
               <FiStar /> {t('work.sorted_for', { company: visitor.company, focus: t(`work.focus.${focus}`) })}
            </p>
         )}

         <motion.ul layout className="grid gap-5 md:grid-cols-2 lg:grid-cols-6">
            <AnimatePresence mode="popLayout">
               {visible.map((p, i) => {
                  const large = filter === 'all' && i < 2;
                  return (
                     <motion.li
                        key={p.slug}
                        layout
                        initial={{ opacity: 0, scale: 0.97 }}
                        animate={{ opacity: 1, scale: 1 }}
                        exit={{ opacity: 0, scale: 0.97 }}
                        transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
                        className={large || filter !== 'all' ? 'lg:col-span-3' : 'lg:col-span-2'}
                     >
                        <ProjectCard project={p} large={large} badge={topPicks.includes(p.slug) ? t('work.top_pick') : null} />
                     </motion.li>
                  );
               })}
            </AnimatePresence>
         </motion.ul>
      </section>
   );
}
