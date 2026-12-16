import { useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { FiCopy, FiExternalLink } from 'react-icons/fi';
import SEO from '../components/SEO';
import useActions from '../hooks/useActions';
import { useApp } from '../context/app-context';
import { copyText } from '../lib/clipboard';
import { buildLink, FOCUSES, inferFocus } from '../lib/personalize';
import { profile } from '../data/profile';

const inputClass = 'w-full rounded-xl border border-line bg-bg px-4 py-3 text-fg outline-none transition-colors placeholder:text-subtle focus:border-accent-ink';

/** Private helper (not linked anywhere) to generate personalised links for applications. */
export default function Share() {
   const { t } = useTranslation();
   const { showToast } = useApp();
   const { openExternal } = useActions();
   const [company, setCompany] = useState('');
   const [role, setRole] = useState('');
   const [focus, setFocus] = useState('auto');
   const [recruiter, setRecruiter] = useState('');

   const resolvedFocus = focus === 'auto' ? inferFocus(role) : focus;
   const origin = import.meta.env.DEV ? window.location.origin : profile.site;
   const link = useMemo(() => (company.trim() ? buildLink({ company: company.trim(), role: role.trim(), focus: focus === 'auto' ? null : focus }, origin) : ''), [company, role, focus, origin]);

   const message = link
      ? `Hi${recruiter.trim() ? ` ${recruiter.trim()}` : ''}, thanks for reaching out${role.trim() ? ` about the ${role.trim()} role` : ''}. Here's my profile with the most relevant work for ${company.trim()}: ${link}`
      : '';

   const copy = async value => showToast((await copyText(value)) ? t('share.copied') : t('recruiter.copy_failed'));

   return (
      <section className="mx-auto max-w-3xl px-5 pb-24 pt-28 md:px-8 md:pt-36">
         <SEO title="Share" noindex />
         <p className="eyebrow mb-4">{t('share.eyebrow')}</p>
         <h1 className="font-display text-4xl font-semibold tracking-tight md:text-5xl">{t('share.title')}</h1>
         <p className="mt-4 text-pretty text-muted">{t('share.subtitle')}</p>

         <div className="mt-10 grid gap-5 rounded-2xl border border-line bg-surface p-6 sm:grid-cols-2 sm:p-8">
            <label className="block">
               <span className="mb-1.5 block text-sm font-medium">{t('share.company')}</span>
               <input value={company} onChange={e => setCompany(e.target.value)} placeholder="Razorpay" className={inputClass} />
            </label>
            <label className="block">
               <span className="mb-1.5 block text-sm font-medium">{t('share.role')}</span>
               <input value={role} onChange={e => setRole(e.target.value)} placeholder="Senior Full-Stack Engineer" className={inputClass} />
            </label>
            <label className="block">
               <span className="mb-1.5 block text-sm font-medium">{t('share.focus')}</span>
               <select value={focus} onChange={e => setFocus(e.target.value)} className={inputClass}>
                  <option value="auto">{t('share.auto', { focus: resolvedFocus || '-' })}</option>
                  {FOCUSES.map(f => (
                     <option key={f} value={f}>
                        {f}
                     </option>
                  ))}
               </select>
            </label>
            <label className="block">
               <span className="mb-1.5 block text-sm font-medium">{t('share.recruiter')}</span>
               <input value={recruiter} onChange={e => setRecruiter(e.target.value)} placeholder="Priya" className={inputClass} />
            </label>
         </div>

         {link && (
            <div className="mt-6 space-y-4">
               <div className="rounded-2xl border border-line bg-surface p-5">
                  <p className="eyebrow mb-2 text-[10px]">{t('share.link')}</p>
                  <p className="break-all font-mono text-sm text-accent-ink">{link}</p>
                  <div className="mt-4 flex flex-wrap gap-2">
                     <button type="button" onClick={() => copy(link)} className="btn btn-primary py-2 text-sm">
                        <FiCopy /> {t('share.copy_link')}
                     </button>
                     <button type="button" onClick={() => openExternal(link)} className="btn btn-ghost py-2 text-sm">
                        <FiExternalLink /> {t('share.preview')}
                     </button>
                  </div>
               </div>
               <div className="rounded-2xl border border-line bg-surface p-5">
                  <p className="eyebrow mb-2 text-[10px]">{t('share.message')}</p>
                  <p className="text-pretty">{message}</p>
                  <button type="button" onClick={() => copy(message)} className="btn btn-ghost mt-4 py-2 text-sm">
                     <FiCopy /> {t('share.copy_message')}
                  </button>
               </div>
            </div>
         )}
      </section>
   );
}
