import { useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { AnimatePresence, motion, useScroll, useSpring } from 'framer-motion';
import { useTranslation } from 'react-i18next';
import { FiArrowUpRight, FiChevronDown, FiTrendingUp } from 'react-icons/fi';
import useContent from '../../hooks/useContent';
import { experience } from '../../data/profile';
import { formatDuration, formatMonth } from '../../lib/format';
import SectionHeading from '../SectionHeading';
import Reveal from '../Reveal';

const PREVIEW = 2;

function Role({ role, current }) {
   const { t } = useTranslation();
   const content = useContent();
   const copy = content.roles[role.id];
   const [open, setOpen] = useState(current);
   const hidden = copy.bullets.length - PREVIEW;
   const bullets = open ? copy.bullets : copy.bullets.slice(0, PREVIEW);
   const end = role.end ? formatMonth(role.end, content.lang) : t('experience.present');

   return (
      <div className="relative rounded-2xl border border-line bg-surface p-6 md:p-8">
         <div className="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-1">
            <h4 className="font-display text-2xl font-semibold tracking-tight">{copy.title}</h4>
            <p className="font-mono text-xs text-subtle">
               {formatMonth(role.start, content.lang)} → {end} · {formatDuration(role.start, role.end, content.lang)}
            </p>
         </div>
         <p className="mt-3 text-pretty text-muted">{copy.summary}</p>

         <ul className="mt-5 space-y-3">
            <AnimatePresence initial={false}>
               {bullets.map((b, i) => (
                  <motion.li
                     key={b}
                     initial={{ opacity: 0, height: 0 }}
                     animate={{ opacity: 1, height: 'auto' }}
                     exit={{ opacity: 0, height: 0 }}
                     transition={{ duration: 0.25, delay: i >= PREVIEW ? (i - PREVIEW) * 0.04 : 0 }}
                     className="flex gap-3 overflow-hidden text-pretty"
                  >
                     <span aria-hidden className="mt-2.5 size-1.5 shrink-0 rounded-full bg-accent-ink" />
                     <span>{b}</span>
                  </motion.li>
               ))}
            </AnimatePresence>
         </ul>

         {hidden > 0 && (
            <button
               type="button"
               onClick={() => setOpen(o => !o)}
               aria-expanded={open}
               className="mt-4 inline-flex items-center gap-1.5 font-mono text-xs text-subtle transition-colors hover:text-fg cursor-pointer"
            >
               {open ? t('experience.show_less') : `${t('experience.show_more')} (+${hidden})`}
               <FiChevronDown className={`transition-transform ${open ? 'rotate-180' : ''}`} />
            </button>
         )}

         <div className="mt-6 flex flex-wrap items-center gap-1.5 border-t border-line pt-5">
            {role.stack.map(s => (
               <span key={s} className="chip py-0.5">
                  {s}
               </span>
            ))}
         </div>

         {role.projects?.length > 0 && (
            <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-2 text-sm">
               <span className="eyebrow text-[10px]">{t('experience.related')}</span>
               {role.projects.map(slug => (
                  <Link key={slug} to={`/work/${slug}`} className="inline-flex items-center gap-1 text-fg underline decoration-line underline-offset-4 hover:decoration-accent-ink">
                     {content.projects[slug].title}
                     <FiArrowUpRight className="size-3.5 text-accent-ink" />
                  </Link>
               ))}
            </div>
         )}
      </div>
   );
}

export default function Experience() {
   const { t } = useTranslation();
   const content = useContent();
   const ref = useRef(null);
   const { scrollYProgress } = useScroll({ target: ref, offset: ['start 75%', 'end 60%'] });
   const fill = useSpring(scrollYProgress, { stiffness: 120, damping: 30 });

   return (
      <section id="experience" className="border-y border-line bg-surface/40">
         <div className="mx-auto max-w-7xl px-5 py-24 md:px-8 md:py-32">
            <SectionHeading index="03" eyebrow={t('experience.eyebrow')} title={t('experience.title')} />

            <div ref={ref} className="relative">
               <div aria-hidden className="absolute bottom-0 left-[7px] top-2 w-px bg-line md:left-[calc(25%-1px)]">
                  <motion.div className="h-full w-full origin-top bg-accent-ink" style={{ scaleY: fill }} />
               </div>

               <ol className="space-y-16">
                  {experience.map((company, ci) => {
                     const note = content.companies[company.id]?.note;
                     const end = company.end ? formatMonth(company.end, content.lang) : t('experience.present');
                     return (
                        <li key={company.id} className="relative grid gap-6 md:grid-cols-4 md:gap-10">
                           <span aria-hidden className="absolute left-0 top-2 size-[15px] rounded-full border-4 border-bg bg-accent-ink md:left-[calc(25%-8px)]" />
                           <Reveal className="pl-8 md:pl-0 md:pr-10 md:text-right">
                              <h3 className="font-display text-3xl font-semibold tracking-tight">{company.company}</h3>
                              {note && <p className="mt-1 text-sm text-muted">{note}</p>}
                              <p className="mt-2 font-mono text-xs text-subtle">
                                 {formatMonth(company.start, content.lang)} → {end}
                              </p>
                              <p className="font-mono text-xs text-subtle">{formatDuration(company.start, company.end, content.lang)}</p>
                              {company.roles.length > 1 && (
                                 <p className="chip mt-3 border-accent-ink/40 text-accent-ink">
                                    <FiTrendingUp /> {t('experience.promoted')}
                                 </p>
                              )}
                              {ci === 0 && <p className="chip mt-3 border-accent-ink/40 text-accent-ink">● {t('experience.present')}</p>}
                           </Reveal>
                           <div className="space-y-5 pl-8 md:col-span-3 md:pl-6">
                              {company.roles.map((role, ri) => (
                                 <Reveal key={role.id} delay={ri * 0.08}>
                                    <Role role={role} current={ci === 0 && ri === 0} />
                                 </Reveal>
                              ))}
                           </div>
                        </li>
                     );
                  })}
               </ol>
            </div>
         </div>
      </section>
   );
}
