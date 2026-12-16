import { useEffect } from 'react';
import { Link, useParams } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { motion } from 'framer-motion';
import { FiArrowLeft, FiArrowRight, FiArrowUpRight, FiInfo } from 'react-icons/fi';
import SEO from '../components/SEO';
import Reveal from '../components/Reveal';
import ProjectVisual from '../components/visuals/ProjectVisual';
import useContent from '../hooks/useContent';
import useActions from '../hooks/useActions';
import { projects } from '../data/profile';
import { track } from '../lib/analytics';
import NotFound from './NotFound';

const TOKEN_RE = /(\/\/.*$)|('[^']*'|`[^`]*`)|\b(const|return|if|new|next|await|async|function)\b/g;

function highlight(code) {
   return code.split('\n').map((ln, i) => {
      const parts = [];
      let last = 0;
      for (const m of ln.matchAll(TOKEN_RE)) {
         if (m.index > last) parts.push(ln.slice(last, m.index));
         const cls = m[1] ? 'text-subtle italic' : m[2] ? 'text-accent-ink' : 'text-hot';
         parts.push(
            <span key={m.index} className={cls}>
               {m[0]}
            </span>
         );
         last = m.index + m[0].length;
      }
      parts.push(ln.slice(last));
      return (
         <span key={i} className="block">
            <span className="mr-4 inline-block w-5 select-none text-right text-subtle/60">{i + 1}</span>
            {parts}
         </span>
      );
   });
}

function Block({ label, children }) {
   return (
      <Reveal className="grid gap-4 border-t border-line py-10 md:grid-cols-12 md:gap-10">
         <h2 className="eyebrow md:col-span-3 md:pt-1.5">{label}</h2>
         <div className="min-w-0 md:col-span-9">{children}</div>
      </Reveal>
   );
}

const List = ({ items }) => (
   <ul className="space-y-3">
      {items.map(item => (
         <li key={item} className="flex gap-3 text-pretty text-lg">
            <span aria-hidden className="mt-3 size-1.5 shrink-0 rounded-full bg-accent-ink" />
            {item}
         </li>
      ))}
   </ul>
);

export default function CaseStudy() {
   const { slug } = useParams();
   const { t } = useTranslation();
   const content = useContent();
   const { goTo } = useActions();
   const index = projects.findIndex(p => p.slug === slug);

   useEffect(() => {
      if (index !== -1) track('case_study_view', { slug });
   }, [slug, index]);

   if (index === -1) return <NotFound />;

   const project = projects[index];
   const copy = content.projects[slug];
   const next = projects[(index + 1) % projects.length];
   const nextCopy = content.projects[next.slug];

   const meta = [
      { label: t('case.org'), value: project.org },
      { label: t('case.period'), value: project.years },
      { label: t('case.category'), value: t(`work.filters.${project.category}`) },
   ];

   return (
      <article className="mx-auto max-w-7xl px-5 pb-24 pt-28 md:px-8 md:pt-36">
         <SEO title={copy.title} description={copy.summary} />

         <Link to="/#work" className="inline-flex items-center gap-2 font-mono text-xs text-subtle transition-colors hover:text-fg">
            <FiArrowLeft /> {t('case.back')}
         </Link>

         <header className="mt-8 grid gap-10 lg:grid-cols-12">
            <div className="min-w-0 lg:col-span-7">
               <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="eyebrow">
                  {project.org} · {project.years}
               </motion.p>
               <motion.h1
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
                  className="mt-4 font-display text-5xl font-bold leading-[0.95] tracking-tight text-balance md:text-7xl"
               >
                  {copy.title}
               </motion.h1>
               <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.2 }} className="mt-6 max-w-2xl text-pretty text-xl text-muted">
                  {copy.tagline}
               </motion.p>
            </div>
            <motion.dl initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.25 }} className="min-w-0 self-end divide-y divide-line border-y border-line lg:col-span-5">
               {meta.map(m => (
                  <div key={m.label} className="flex justify-between gap-6 py-3 text-sm">
                     <dt className="font-mono text-xs uppercase tracking-wider text-subtle">{m.label}</dt>
                     <dd className="text-right">{m.value}</dd>
                  </div>
               ))}
               <div className="py-3">
                  <dt className="sr-only">{t('case.stack')}</dt>
                  <dd className="flex flex-wrap gap-1.5">
                     {project.stack.map(s => (
                        <span key={s} className="chip py-0.5">
                           {s}
                        </span>
                     ))}
                  </dd>
               </div>
               {project.links.length > 0 && (
                  <div className="flex flex-wrap gap-2 py-3">
                     {project.links.map(l => (
                        <a key={l.href} href={l.href} target="_blank" rel="noopener noreferrer" className="btn btn-ghost py-2 text-xs">
                           {l.label} <FiArrowUpRight />
                        </a>
                     ))}
                  </div>
               )}
            </motion.dl>
         </header>

         <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3, duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
            className="mt-14 aspect-[16/9] overflow-hidden rounded-3xl border border-line md:aspect-[21/9]"
         >
            <ProjectVisual variant={project.visual} title={`${project.slug}.app`} frameClassName="mx-auto max-w-3xl" />
         </motion.div>
         {project.nda && (
            <p className="mt-3 flex items-center gap-2 font-mono text-xs text-subtle">
               <FiInfo /> {t('case.nda_note')}
            </p>
         )}

         <div className="mt-16">
            <Block label={t('case.context')}>
               <p className="text-pretty font-display text-2xl leading-snug tracking-tight md:text-3xl">{copy.context}</p>
            </Block>
            <Block label={t('case.problem')}>
               <p className="text-pretty text-lg text-muted">{copy.problem}</p>
            </Block>
            <Block label={t('case.role')}>
               <p className="text-pretty text-lg">{copy.role}</p>
            </Block>
            <Block label={t('case.built')}>
               <List items={copy.built} />
            </Block>
            {copy.highlights?.length > 0 && (
               <Block label={t('case.highlights')}>
                  <List items={copy.highlights} />
               </Block>
            )}
            {project.snippet && (
               <Block label={t('case.snippet')}>
                  <pre className="overflow-x-auto rounded-2xl border border-line bg-surface p-5 font-mono text-[13px] leading-relaxed">
                     <code>{highlight(project.snippet)}</code>
                  </pre>
                  <p className="mt-2 font-mono text-xs text-subtle">{t('case.snippet_note')}</p>
               </Block>
            )}
            <Block label={t('case.outcome')}>
               <p className="text-pretty font-display text-2xl leading-snug tracking-tight md:text-3xl">
                  <span className="bg-accent px-1 text-on-accent [box-decoration-break:clone]">{copy.outcome}</span>
               </p>
            </Block>
         </div>

         <div className="mt-10 grid gap-5 border-t border-line pt-10 md:grid-cols-2">
            <div className="rounded-2xl border border-line bg-surface p-8">
               <p className="font-display text-2xl font-semibold tracking-tight">{t('case.cta')}</p>
               <button type="button" onClick={() => goTo('contact')} className="btn btn-primary mt-6">
                  {t('case.cta_button')} <FiArrowRight />
               </button>
            </div>
            <Link to={`/work/${next.slug}`} className="group rounded-2xl border border-line bg-surface p-8 transition-colors hover:border-fg/30">
               <p className="eyebrow">{t('case.next')}</p>
               <p className="mt-3 flex items-center gap-2 font-display text-2xl font-semibold tracking-tight">
                  {nextCopy.title}
                  <FiArrowRight className="text-accent-ink transition-transform group-hover:translate-x-1" />
               </p>
               <p className="mt-2 text-muted">{nextCopy.tagline}</p>
            </Link>
         </div>
      </article>
   );
}
