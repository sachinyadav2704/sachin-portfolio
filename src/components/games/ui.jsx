import { AnimatePresence, motion } from 'framer-motion';
import { useTranslation } from 'react-i18next';
import { FiRotateCcw } from 'react-icons/fi';

/** Compact segmented control used for every game setting. */
export function Segmented({ label, options, value, onChange }) {
   return (
      <div role="radiogroup" aria-label={label} className="inline-flex shrink-0 gap-0.5 rounded-lg border border-line bg-bg p-0.5">
         {options.map(o => (
            <button
               key={o.value}
               type="button"
               role="radio"
               aria-checked={value === o.value}
               onClick={() => onChange(o.value)}
               className={`whitespace-nowrap rounded-md px-2.5 py-1 font-mono text-[11px] transition-colors cursor-pointer ${
                  value === o.value ? 'bg-accent text-on-accent' : 'text-muted hover:text-fg'
               }`}
            >
               {o.label}
            </button>
         ))}
      </div>
   );
}

export function Toolbar({ children }) {
   return <div className="flex flex-wrap items-center justify-between gap-2">{children}</div>;
}

export function Stats({ items }) {
   return (
      <p className="flex shrink-0 items-center gap-3 font-mono text-[11px] text-subtle">
         {items.filter(Boolean).map(([label, value, tone]) => (
            <span key={label}>
               {label} <span className={`tabular-nums ${tone || 'text-fg'}`}>{value}</span>
            </span>
         ))}
      </p>
   );
}

export function Footer({ hint, onRestart, label }) {
   const { t } = useTranslation();
   return (
      <div className="mt-auto flex items-center justify-between gap-3 pt-3">
         <p className="min-w-0 text-pretty font-mono text-[11px] leading-snug text-subtle">{hint}</p>
         {onRestart && (
            <button type="button" onClick={onRestart} className="btn btn-ghost shrink-0 px-3.5 py-1.5 text-xs">
               <FiRotateCcw /> {label || t('games.restart')}
            </button>
         )}
      </div>
   );
}

/** Result card shown on top of a board (win / lose). */
export function Overlay({ show, title, subtitle, children }) {
   return (
      <AnimatePresence>
         {show && (
            <motion.div
               initial={{ opacity: 0 }}
               animate={{ opacity: 1 }}
               exit={{ opacity: 0 }}
               role="status"
               className="absolute inset-0 z-10 grid place-items-center rounded-xl bg-surface/85 p-4 text-center backdrop-blur-sm"
            >
               <motion.div initial={{ scale: 0.92, y: 8 }} animate={{ scale: 1, y: 0 }}>
                  <p className="font-display text-2xl font-bold tracking-tight">{title}</p>
                  {subtitle && <p className="mt-1 text-pretty text-sm text-muted">{subtitle}</p>}
                  <div className="mt-4 flex flex-wrap justify-center gap-2">{children}</div>
               </motion.div>
            </motion.div>
         )}
      </AnimatePresence>
   );
}

export function AgainButton({ onClick }) {
   const { t } = useTranslation();
   return (
      <button type="button" onClick={onClick} className="btn btn-primary px-4 py-2 text-sm">
         <FiRotateCcw /> {t('games.again')}
      </button>
   );
}
