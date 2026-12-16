import { AnimatePresence, motion } from 'framer-motion';
import { useTranslation } from 'react-i18next';
import { FiX } from 'react-icons/fi';
import { useApp } from '../context/app-context';
import useActions from '../hooks/useActions';

/** Greeting shown when the page is opened from a personalised link (?for=Company&role=…). */
export default function PersonalBanner() {
   const { t } = useTranslation();
   const { visitor, dismissVisitor } = useApp();
   const { goTo } = useActions();

   return (
      <AnimatePresence>
         {visitor && (
            <motion.aside
               initial={{ opacity: 0, y: -10 }}
               animate={{ opacity: 1, y: 0 }}
               exit={{ opacity: 0, height: 0, marginTop: 0 }}
               className="mx-auto mb-10 max-w-7xl px-5 md:-mt-6 md:mb-14 md:px-8"
               aria-label={t('banner.label')}
            >
               <div className="relative flex flex-col gap-4 rounded-2xl border border-accent-ink/40 bg-accent/10 p-5 pr-12 sm:flex-row sm:items-center sm:gap-6">
                  <p className="text-pretty">
                     <span className="font-display text-lg font-semibold">{t('banner.hello', { company: visitor.company })}</span>{' '}
                     <span className="text-muted">{visitor.role ? t('banner.body_role', { role: visitor.role }) : t('banner.body')}</span>
                  </p>
                  <div className="flex shrink-0 gap-2 sm:ml-auto">
                     <button type="button" onClick={() => goTo('tldr')} className="btn btn-primary py-2 text-xs">
                        {t('banner.tldr')}
                     </button>
                     <button type="button" onClick={() => goTo('work')} className="btn btn-ghost py-2 text-xs">
                        {t('banner.work')}
                     </button>
                  </div>
                  <button
                     type="button"
                     onClick={dismissVisitor}
                     aria-label={t('banner.dismiss')}
                     className="absolute right-3 top-3 grid size-8 place-items-center rounded-full text-subtle transition-colors hover:text-fg cursor-pointer"
                  >
                     <FiX />
                  </button>
               </div>
            </motion.aside>
         )}
      </AnimatePresence>
   );
}
