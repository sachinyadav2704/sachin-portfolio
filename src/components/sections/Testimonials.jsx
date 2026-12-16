import { useTranslation } from 'react-i18next';
import { FiArrowUpRight } from 'react-icons/fi';
import { testimonials } from '../../data/profile';
import Reveal from '../Reveal';

/** Renders only when real recommendations have been added to profile.js. */
export default function Testimonials() {
   const { t } = useTranslation();
   if (!testimonials.length) return null;

   return (
      <section aria-labelledby="testimonials-title" className="mx-auto max-w-7xl px-5 py-24 md:px-8 md:py-32">
         <Reveal>
            <p className="eyebrow mb-4">{t('testimonials.eyebrow')}</p>
            <h2 id="testimonials-title" className="mb-12 font-display text-4xl font-semibold tracking-tight md:text-5xl">
               {t('testimonials.title')}
            </h2>
         </Reveal>
         <ul className={`grid gap-5 ${testimonials.length > 1 ? 'md:grid-cols-2' : ''} ${testimonials.length > 2 ? 'lg:grid-cols-3' : ''}`}>
            {testimonials.map((item, i) => (
               <Reveal as="li" key={item.name} delay={i * 0.06} className="flex flex-col rounded-2xl border border-line bg-surface p-7">
                  <span aria-hidden className="font-display text-5xl leading-none text-accent-ink">“</span>
                  <blockquote className="mt-2 flex-1 text-pretty text-lg leading-relaxed">{item.quote}</blockquote>
                  <footer className="mt-6 border-t border-line pt-4">
                     <p className="font-medium">{item.name}</p>
                     <p className="text-sm text-muted">{item.title}</p>
                     {item.relation && <p className="mt-1 font-mono text-xs text-subtle">{item.relation}</p>}
                     {item.link && (
                        <a href={item.link} target="_blank" rel="noopener noreferrer" className="mt-3 inline-flex items-center gap-1 text-sm text-accent-ink underline-offset-4 hover:underline">
                           {t('testimonials.verify')} <FiArrowUpRight />
                        </a>
                     )}
                  </footer>
               </Reveal>
            ))}
         </ul>
      </section>
   );
}
