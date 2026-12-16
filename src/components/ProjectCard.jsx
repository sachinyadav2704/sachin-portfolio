import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { FiArrowUpRight } from 'react-icons/fi';
import useContent from '../hooks/useContent';
import ProjectVisual from './visuals/ProjectVisual';

export default function ProjectCard({ project, large, badge }) {
   const { t } = useTranslation();
   const content = useContent();
   const copy = content.projects[project.slug];

   return (
      <Link
         to={`/work/${project.slug}`}
         className="group relative flex h-full flex-col overflow-hidden rounded-2xl border border-line bg-surface transition-colors hover:border-fg/30"
      >
         {badge && (
            <span className="absolute left-4 top-4 z-10 rounded-full bg-accent px-3 py-1 font-mono text-[11px] font-semibold text-on-accent shadow-lg">{badge}</span>
         )}
         <div className={`${large ? 'aspect-[16/10]' : 'aspect-[16/11]'} border-b border-line`}>
            <ProjectVisual variant={project.visual} title={`${project.slug}.app`} />
         </div>
         <div className="flex flex-1 flex-col p-6">
            <p className="font-mono text-xs text-subtle">
               {project.org} · {project.years}
            </p>
            <h3 className={`mt-2 font-display font-semibold tracking-tight ${large ? 'text-3xl' : 'text-2xl'}`}>{copy.title}</h3>
            <p className="mt-2 text-pretty text-muted">{copy.tagline}</p>
            <ul className="mt-5 flex flex-wrap gap-1.5">
               {project.stack.slice(0, large ? 6 : 4).map(s => (
                  <li key={s} className="chip py-0.5">
                     {s}
                  </li>
               ))}
            </ul>
            <span className="mt-auto inline-flex items-center gap-1.5 pt-6 text-sm font-medium text-fg">
               {t('work.read')}
               <FiArrowUpRight className="text-accent-ink transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
            </span>
         </div>
      </Link>
   );
}
