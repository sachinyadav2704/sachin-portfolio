import { useEffect, useRef, useState } from 'react';
import { animate, useInView, useReducedMotion } from 'framer-motion';
import { useTranslation } from 'react-i18next';
import { yearsOfExperience } from '../../data/profile';

function CountUp({ to, suffix = '' }) {
   const ref = useRef(null);
   const inView = useInView(ref, { once: true, amount: 0.6 });
   const reduce = useReducedMotion();
   const [value, setValue] = useState(reduce ? to : 0);

   useEffect(() => {
      if (!inView || reduce) return;
      const controls = animate(0, to, { duration: 1.4, ease: [0.22, 1, 0.36, 1], onUpdate: v => setValue(Math.round(v)) });
      return () => controls.stop();
   }, [inView, reduce, to]);

   return (
      <span ref={ref} className="tabular-nums">
         {value}
         <span className="text-accent-ink">{suffix}</span>
      </span>
   );
}

export default function Stats() {
   const { t } = useTranslation();
   const stats = [
      { key: 'years', to: yearsOfExperience(), suffix: '+' },
      { key: 'pages', to: 15, suffix: '+' },
      { key: 'platforms', to: 6, suffix: '' },
      { key: 'mentored', to: 3, suffix: '+' },
   ];

   return (
      <section aria-label="Highlights" className="mx-auto max-w-7xl px-5 md:px-8">
         <dl className="grid grid-cols-2 divide-line border-y border-line md:grid-cols-4 md:divide-x">
            {stats.map((s, i) => (
               <div key={s.key} className={`px-2 py-8 md:px-8 ${i % 2 ? 'pl-6 md:pl-8' : ''} ${i < 2 ? 'border-b border-line md:border-b-0' : ''}`}>
                  <dt className="sr-only">{t(`stats.${s.key}`)}</dt>
                  <dd className="font-display text-5xl font-bold tracking-tight md:text-6xl">
                     <CountUp to={s.to} suffix={s.suffix} />
                  </dd>
                  <dd aria-hidden className="mt-2 max-w-[16ch] text-sm text-muted">
                     {t(`stats.${s.key}`)}
                  </dd>
               </div>
            ))}
         </dl>
      </section>
   );
}
