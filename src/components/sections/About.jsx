import { useTranslation } from 'react-i18next';
import { FiAward } from 'react-icons/fi';
import useContent from '../../hooks/useContent';
import { profile } from '../../data/profile';
import SectionHeading from '../SectionHeading';
import Reveal from '../Reveal';

export default function About() {
   const { t } = useTranslation();
   const content = useContent();
   const [lead, ...rest] = content.about;

   return (
      <section id="about" className="border-y border-line bg-surface/40">
         <div className="mx-auto max-w-7xl px-5 py-24 md:px-8 md:py-32">
            <SectionHeading index="05" eyebrow={t('about.eyebrow')} title={t('about.title')} />
            <div className="grid gap-14 lg:grid-cols-12">
               <Reveal className="min-w-0 space-y-6 lg:col-span-7">
                  <p className="text-pretty font-display text-2xl leading-snug tracking-tight md:text-3xl">{lead}</p>
                  {rest.map(p => (
                     <p key={p} className="text-pretty text-lg leading-relaxed text-muted">
                        {p}
                     </p>
                  ))}
                  <div className="!mt-10 flex items-start gap-4 rounded-2xl border border-line bg-surface p-5">
                     <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-accent text-on-accent">
                        <FiAward />
                     </span>
                     <div>
                        <p className="font-medium">{profile.education.degree}</p>
                        <p className="text-sm text-muted">{profile.education.school}</p>
                        <p className="mt-1 font-mono text-xs text-subtle">
                           {profile.education.period} · {profile.education.score}
                        </p>
                     </div>
                  </div>
               </Reveal>

               <div className="min-w-0 lg:col-span-5">
                  <p className="eyebrow mb-5">{t('about.principles')}</p>
                  <ol className="divide-y divide-line border-y border-line">
                     {content.principles.map((p, i) => (
                        <Reveal as="li" key={p.title} delay={i * 0.06} className="grid grid-cols-[2.5rem_1fr] gap-2 py-5">
                           <span className="font-mono text-sm text-accent-ink">0{i + 1}</span>
                           <div>
                              <p className="font-display text-xl font-semibold tracking-tight">{p.title}</p>
                              <p className="mt-1 text-pretty text-muted">{p.body}</p>
                           </div>
                        </Reveal>
                     ))}
                  </ol>
               </div>
            </div>
         </div>
      </section>
   );
}
