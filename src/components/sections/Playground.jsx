import { lazy, Suspense, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import { useTranslation } from 'react-i18next';
import { FiShield, FiTable } from 'react-icons/fi';
import SectionHeading from '../SectionHeading';
import Reveal from '../Reveal';

const RbacPlayground = lazy(() => import('../playground/RbacPlayground'));
const ExportDemo = lazy(() => import('../playground/ExportDemo'));

const TABS = [
   { id: 'rbac', icon: FiShield, Component: RbacPlayground },
   { id: 'export', icon: FiTable, Component: ExportDemo },
];

export default function Playground() {
   const { t } = useTranslation();
   const [active, setActive] = useState('rbac');
   const tabRefs = useRef({});
   const { Component: ActivePanel } = TABS.find(tab => tab.id === active);

   const onKeyDown = e => {
      if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return;
      const i = TABS.findIndex(tab => tab.id === active);
      const next = TABS[(i + (e.key === 'ArrowRight' ? 1 : -1) + TABS.length) % TABS.length].id;
      setActive(next);
      tabRefs.current[next]?.focus();
   };

   return (
      <section id="playground" className="border-y border-line bg-surface/40">
         <div className="mx-auto max-w-7xl px-5 py-24 md:px-8 md:py-32">
            <SectionHeading index="02" eyebrow={t('playground.eyebrow')} title={t('playground.title')} subtitle={t('playground.subtitle')} />

            <Reveal className="overflow-hidden rounded-3xl border border-line bg-surface">
               <div role="tablist" aria-label={t('playground.eyebrow')} onKeyDown={onKeyDown} className="flex gap-1 overflow-x-auto border-b border-line p-2">
                  {TABS.map(({ id, icon: Icon }) => (
                     <button
                        key={id}
                        ref={el => (tabRefs.current[id] = el)}
                        id={`tab-${id}`}
                        type="button"
                        role="tab"
                        aria-selected={active === id}
                        aria-controls={`panel-${id}`}
                        tabIndex={active === id ? 0 : -1}
                        onClick={() => setActive(id)}
                        className={`relative flex shrink-0 items-center gap-2 rounded-xl px-4 py-2.5 text-sm transition-colors cursor-pointer ${active === id ? 'text-fg' : 'text-muted hover:text-fg'}`}
                     >
                        {active === id && <motion.span layoutId="playground-tab" className="absolute inset-0 rounded-xl bg-surface-2" transition={{ type: 'spring', stiffness: 420, damping: 34 }} />}
                        <Icon className="relative size-4 text-accent-ink" />
                        <span className="relative">{t(`playground.tabs.${id}`)}</span>
                     </button>
                  ))}
               </div>

               <div id={`panel-${active}`} role="tabpanel" aria-labelledby={`tab-${active}`} className="p-5 sm:p-8">
                  <p className="mb-6 max-w-3xl text-pretty text-muted">{t(`playground.intro.${active}`)}</p>
                  <Suspense fallback={<div className="h-96 animate-pulse rounded-xl bg-surface-2" />}>
                     <ActivePanel />
                  </Suspense>
               </div>
            </Reveal>
            <p className="mt-3 font-mono text-xs text-subtle">{t('playground.note')}</p>
         </div>
      </section>
   );
}
