import { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { FiArrowLeft, FiDownload, FiPrinter } from 'react-icons/fi';
import SEO from '../components/SEO';
import { experience, profile, projects, skillGroups, text, yearsOfExperience } from '../data/profile';
import { fill } from '../hooks/useContent';
import { formatMonth } from '../lib/format';
import { track } from '../lib/analytics';

const en = text.en;
const host = profile.site.replace(/^https?:\/\//, '');

function H2({ children }) {
   return <h2 className="mb-2 mt-5 border-b border-neutral-300 pb-1 text-[11px] font-bold uppercase tracking-[0.14em] text-neutral-900">{children}</h2>;
}

export default function Resume() {
   const { t, i18n } = useTranslation();
   const tEn = i18n.getFixedT('en');
   const summary = fill(en.summary, { years: yearsOfExperience() });

   useEffect(() => track('resume_view'), []);

   const print = () => {
      track('resume_print');
      window.print();
   };

   const contacts = [
      { label: profile.location },
      { label: profile.phone, href: profile.phoneHref },
      { label: profile.email, href: `mailto:${profile.email}` },
      { label: 'linkedin.com/in/sachin-yadav-b57426141', href: profile.linkedin },
      { label: 'github.com/sachinyadav2704', href: profile.github },
      { label: host, href: profile.site },
   ];

   return (
      <div className="mx-auto max-w-5xl px-5 pb-24 pt-24 md:px-8 md:pt-28 print:p-0">
         <SEO title="Résumé" description={`${profile.name}, ${profile.role}. ${summary}`} />

         <div className="mb-6 flex flex-wrap items-center gap-3 print:hidden">
            <Link to="/" className="mr-auto inline-flex items-center gap-2 font-mono text-xs text-subtle transition-colors hover:text-fg">
               <FiArrowLeft /> {t('resume.back')}
            </Link>
            <button type="button" onClick={print} className="btn btn-primary">
               <FiPrinter /> {t('resume.print')}
            </button>
            <a href={profile.resume} download="Sachin_Yadav_Resume.pdf" onClick={() => track('resume_download', { source: 'resume_page' })} className="btn btn-ghost">
               <FiDownload /> {t('resume.pdf')}
            </a>
         </div>
         <p className="mb-6 text-sm text-muted print:hidden">{t('resume.hint')}</p>

         <article
            id="resume-paper"
            lang="en"
            className="mx-auto max-w-[210mm] rounded-sm bg-white px-[14mm] py-[12mm] font-sans text-[12.5px] leading-[1.5] text-neutral-800 shadow-2xl shadow-black/30 print:max-w-none print:rounded-none print:p-0 print:shadow-none"
         >
            <header>
               <h1 className="text-[26px] font-bold leading-tight tracking-tight text-neutral-950">{profile.name}</h1>
               <p className="mt-0.5 text-[13.5px] font-medium text-neutral-700">{profile.role} | React.js, Node.js, TypeScript, MongoDB, SQL</p>
               <ul className="mt-2 flex flex-wrap gap-x-3 gap-y-0.5 text-[11.5px] text-neutral-600">
                  {contacts.map(c => (
                     <li key={c.label}>{c.href ? <a href={c.href} className="text-neutral-700 underline decoration-neutral-300 underline-offset-2">{c.label}</a> : c.label}</li>
                  ))}
               </ul>
            </header>

            <H2>Summary</H2>
            <p className="text-pretty">{summary}</p>

            <H2>Technical skills</H2>
            <ul className="space-y-0.5">
               {skillGroups.map(g => (
                  <li key={g.id}>
                     <span className="font-semibold text-neutral-950">{tEn(`skills.groups.${g.id}`)}:</span> {g.items.join(', ')}
                  </li>
               ))}
            </ul>

            <H2>Professional experience</H2>
            <div className="space-y-4">
               {experience.map(company => (
                  <section key={company.id} className="break-inside-avoid-page">
                     <div className="flex flex-wrap items-baseline justify-between gap-x-4">
                        <h3 className="text-[13.5px] font-bold text-neutral-950">
                           {company.company}
                           {company.client && <span className="font-normal text-neutral-600"> (client: {company.client})</span>}
                        </h3>
                        <p className="text-[11.5px] text-neutral-600">
                           {formatMonth(company.start, 'en')} – {company.end ? formatMonth(company.end, 'en') : 'Present'}
                        </p>
                     </div>
                     {company.roles.length > 1 && <p className="text-[11.5px] italic text-neutral-600">{en.companies[company.id].note}</p>}
                     {company.roles.map(role => {
                        const copy = en.roles[role.id];
                        return (
                           <div key={role.id} className="mt-1.5">
                              <div className="flex flex-wrap items-baseline justify-between gap-x-4">
                                 <h4 className="font-semibold text-neutral-900">{copy.title}</h4>
                                 {company.roles.length > 1 && (
                                    <p className="text-[11.5px] text-neutral-600">
                                       {formatMonth(role.start, 'en')} – {role.end ? formatMonth(role.end, 'en') : 'Present'}
                                    </p>
                                 )}
                              </div>
                              <ul className="mt-1 list-disc space-y-0.5 pl-4 marker:text-neutral-400">
                                 {copy.bullets.map(b => (
                                    <li key={b} className="text-pretty">
                                       {b}
                                    </li>
                                 ))}
                              </ul>
                           </div>
                        );
                     })}
                  </section>
               ))}
            </div>

            <H2>Selected projects</H2>
            <ul className="space-y-1">
               {projects.map(p => (
                  <li key={p.slug} className="break-inside-avoid">
                     <span className="font-semibold text-neutral-950">{en.projects[p.slug].title}</span>
                     <span className="text-neutral-600"> · {p.org}</span>: {en.projects[p.slug].tagline}{' '}
                     <span className="text-neutral-500">({p.stack.slice(0, 5).join(', ')})</span>
                  </li>
               ))}
            </ul>

            <H2>Education</H2>
            <div className="flex flex-wrap items-baseline justify-between gap-x-4">
               <p>
                  <span className="font-semibold text-neutral-950">{profile.education.school}</span>, {profile.education.degree} · {profile.education.score}
               </p>
               <p className="text-[11.5px] text-neutral-600">{profile.education.period}</p>
            </div>

            <p className="mt-6 text-center text-[10px] text-neutral-400">
               Always up to date at {host}/resume · Case studies at {host}/work
            </p>
         </article>
      </div>
   );
}
