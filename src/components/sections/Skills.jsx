import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { useTranslation } from 'react-i18next';
import { FiArrowUpRight, FiBriefcase } from 'react-icons/fi';
import useContent from '../../hooks/useContent';
import { experience, projects, skillGroups } from '../../data/profile';
import { formatMonth } from '../../lib/format';
import SectionHeading from '../SectionHeading';
import Reveal from '../Reveal';

const roleIndex = experience.flatMap(c => c.roles.map(r => ({ ...r, company: c.company })));

export default function Skills() {
   const { t } = useTranslation();
   const content = useContent();
   const [selected, setSelected] = useState('React');

   const usage = useMemo(
      () => ({
         projects: projects.filter(p => p.stack.includes(selected)),
         roles: roleIndex.filter(r => r.stack.includes(selected)),
      }),
      [selected]
   );

   const empty = !usage.projects.length && !usage.roles.length;

   return (
      <section id="skills" className="mx-auto max-w-7xl px-5 py-24 md:px-8 md:py-32">
         <SectionHeading index="04" eyebrow={t('skills.eyebrow')} title={t('skills.title')} subtitle={t('skills.subtitle')} />

         <div className="grid gap-10 lg:grid-cols-12">
            <div className="min-w-0 space-y-8 lg:col-span-7">
               {skillGroups.map((group, gi) => (
                  <Reveal key={group.id} delay={gi * 0.04}>
                     <h3 className="eyebrow mb-3">{t(`skills.groups.${group.id}`)}</h3>
                     <div className="flex flex-wrap gap-2">
                        {group.items.map(skill => {
                           const active = skill === selected;
                           return (
                              <button
                                 key={skill}
                                 type="button"
                                 onClick={() => setSelected(skill)}
                                 aria-pressed={active}
                                 className={`rounded-xl border px-4 py-2 text-sm transition-all cursor-pointer ${
                                    active ? 'border-accent-ink bg-accent text-on-accent' : 'border-line bg-surface text-fg hover:-translate-y-0.5 hover:border-fg/30'
                                 }`}
                              >
                                 {skill}
                              </button>
                           );
                        })}
                     </div>
                  </Reveal>
               ))}
            </div>

            <div className="min-w-0 lg:col-span-5">
               <div className="rounded-2xl border border-line bg-surface p-6 lg:sticky lg:top-24" aria-live="polite">
                  <AnimatePresence mode="wait">
                     <motion.div key={selected} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }} transition={{ duration: 0.2 }}>
                        <p className="eyebrow mb-2">{t('skills.used_in')}</p>
                        <p className="font-display text-3xl font-semibold tracking-tight">{selected}</p>

                        {empty && <p className="mt-6 text-muted">{t('skills.none')}</p>}

                        {usage.projects.length > 0 && (
                           <ul className="mt-6 divide-y divide-line border-y border-line">
                              {usage.projects.map(p => (
                                 <li key={p.slug}>
                                    <Link to={`/work/${p.slug}`} className="group flex items-center gap-3 py-3">
                                       <span className="min-w-0">
                                          <span className="block truncate font-medium">{content.projects[p.slug].title}</span>
                                          <span className="block font-mono text-xs text-subtle">
                                             {p.org} · {p.years}
                                          </span>
                                       </span>
                                       <FiArrowUpRight className="ml-auto shrink-0 text-subtle transition-colors group-hover:text-accent-ink" />
                                    </Link>
                                 </li>
                              ))}
                           </ul>
                        )}

                        {usage.roles.length > 0 && (
                           <ul className="mt-5 space-y-2">
                              {usage.roles.map(r => (
                                 <li key={r.id} className="flex items-start gap-2.5 text-sm text-muted">
                                    <FiBriefcase className="mt-0.5 shrink-0 text-accent-ink" />
                                    <span>
                                       {content.roles[r.id].title}, {r.company}{' '}
                                       <span className="font-mono text-xs text-subtle">({formatMonth(r.start, content.lang)} → {r.end ? formatMonth(r.end, content.lang) : t('experience.present')})</span>
                                    </span>
                                 </li>
                              ))}
                           </ul>
                        )}
                     </motion.div>
                  </AnimatePresence>
               </div>
            </div>
         </div>
      </section>
   );
}
