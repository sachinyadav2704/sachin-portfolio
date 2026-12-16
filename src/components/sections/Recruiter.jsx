import { useTranslation } from 'react-i18next';
import { Link } from 'react-router-dom';
import { FiCopy, FiDownload, FiEye, FiFileText, FiLinkedin } from 'react-icons/fi';
import { useApp } from '../../context/app-context';
import { track } from '../../lib/analytics';
import useActions from '../../hooks/useActions';
import Reveal from '../Reveal';
import { profile, yearsOfExperience } from '../../data/profile';

export default function Recruiter() {
   const { t } = useTranslation();
   const { copyEmail, copyPitch } = useActions();
   const { visitor } = useApp();

   const rows = [
      { label: t('recruiter.role'), value: profile.role },
      { label: t('recruiter.experience'), value: t('recruiter.experience_value', { years: yearsOfExperience() }) },
      { label: t('recruiter.current'), value: t('recruiter.current_value') },
      { label: t('recruiter.previous'), value: t('recruiter.previous_value') },
      { label: t('recruiter.stack'), value: 'React · TypeScript · Node.js · Express · MongoDB · PostgreSQL/SQL' },
      { label: t('recruiter.strengths'), value: t('recruiter.strengths_value') },
      { label: t('recruiter.location'), value: profile.location },
      { label: t('recruiter.education'), value: `${profile.education.degree} · SRM IST · ${profile.education.score}` },
      ...(profile.noticePeriod ? [{ label: t('recruiter.notice'), value: profile.noticePeriod }] : []),
   ];

   return (
      <section id="tldr" aria-labelledby="tldr-title" className="mx-auto max-w-7xl px-5 pt-24 md:px-8 md:pt-32">
         <Reveal className="relative overflow-hidden rounded-3xl border border-line bg-surface">
            <span
               aria-hidden
               className="absolute -right-10 top-6 rotate-[18deg] bg-accent px-14 py-1 font-mono text-xs font-semibold uppercase tracking-widest text-on-accent"
            >
               tl;dr
            </span>
            <div className="grid gap-10 p-6 sm:p-10 lg:grid-cols-12 lg:gap-12 lg:p-14">
               <div className="min-w-0 lg:col-span-5">
                  <p className="eyebrow mb-4">{t('recruiter.eyebrow')}</p>
                  <h2 id="tldr-title" className="font-display text-4xl font-semibold tracking-tight md:text-5xl">
                     {visitor ? t('recruiter.title_for', { company: visitor.company }) : t('recruiter.title')}
                  </h2>
                  <p className="mt-4 max-w-md text-pretty text-muted">{t('recruiter.subtitle')}</p>
                  <div className="mt-8 flex flex-wrap gap-2.5">
                     <button type="button" onClick={copyPitch} className="btn btn-primary">
                        <FiFileText /> {t('recruiter.copy_pitch')}
                     </button>
                     <button type="button" onClick={copyEmail} className="btn btn-ghost">
                        <FiCopy /> {t('recruiter.copy_email')}
                     </button>
                     <Link to="/resume" className="btn btn-ghost">
                        <FiEye /> {t('recruiter.view_online')}
                     </Link>
                     <a href={profile.resume} download="Sachin_Yadav_Resume.pdf" onClick={() => track('resume_download', { source: 'tldr' })} className="btn btn-ghost">
                        <FiDownload /> {t('recruiter.download')}
                     </a>
                     <a href={profile.linkedin} target="_blank" rel="noopener noreferrer" className="btn btn-ghost">
                        <FiLinkedin /> {t('recruiter.linkedin')}
                     </a>
                  </div>
               </div>
               <dl className="divide-y divide-line border-y border-line min-w-0 lg:col-span-7">
                  {rows.map(row => (
                     <div key={row.label} className="grid gap-1 py-3.5 sm:grid-cols-[10rem_1fr] sm:gap-6">
                        <dt className="font-mono text-xs uppercase tracking-wider text-subtle sm:pt-0.5">{row.label}</dt>
                        <dd className="text-pretty text-fg">{row.value}</dd>
                     </div>
                  ))}
               </dl>
            </div>
         </Reveal>
      </section>
   );
}
