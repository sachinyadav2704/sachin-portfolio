import { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { useTranslation } from 'react-i18next';
import { FiCheckCircle, FiCopy, FiGithub, FiLinkedin, FiMail, FiMapPin, FiPhone, FiSend } from 'react-icons/fi';
import useActions from '../../hooks/useActions';
import { useApp } from '../../context/app-context';
import { track } from '../../lib/analytics';
import { profile } from '../../data/profile';
import SectionHeading from '../SectionHeading';
import Reveal from '../Reveal';

const REASONS = ['hiring', 'contract', 'hello'];
const EMPTY = { name: '', email: '', company: '', reason: 'hiring', message: '', 'bot-field': '' };
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

const encode = data => new URLSearchParams(data).toString();

function Field({ id, label, error, children }) {
   return (
      <div>
         <label htmlFor={id} className="mb-1.5 flex items-baseline justify-between text-sm font-medium">
            {label}
            {error && (
               <span id={`${id}-error`} className="font-mono text-xs font-normal text-hot">
                  {error}
               </span>
            )}
         </label>
         {children}
      </div>
   );
}

const inputClass = invalid =>
   `w-full rounded-xl border bg-bg px-4 py-3 text-fg outline-none transition-colors placeholder:text-subtle focus:border-accent-ink ${invalid ? 'border-hot' : 'border-line'}`;

export default function Contact() {
   const { t } = useTranslation();
   const { copyEmail } = useActions();
   const { visitor } = useApp();
   const [form, setForm] = useState(() =>
      visitor
         ? {
              ...EMPTY,
              company: visitor.company,
              message: t(visitor.role ? 'contact.prefill_role' : 'contact.prefill', { company: visitor.company, role: visitor.role }),
           }
         : EMPTY
   );
   const [errors, setErrors] = useState({});
   const [status, setStatus] = useState('idle');

   const update = e => {
      const { name, value } = e.target;
      setForm(f => ({ ...f, [name]: value }));
      if (errors[name]) setErrors(er => ({ ...er, [name]: undefined }));
   };

   const validate = () => {
      const er = {};
      if (!form.name.trim()) er.name = t('contact.required');
      if (!form.email.trim()) er.email = t('contact.required');
      else if (!EMAIL_RE.test(form.email.trim())) er.email = t('contact.invalid_email');
      if (!form.message.trim()) er.message = t('contact.required');
      setErrors(er);
      return Object.keys(er).length === 0;
   };

   const onSubmit = async e => {
      e.preventDefault();
      if (!validate()) return;
      setStatus('sending');
      try {
         const res = await fetch('/', {
            method: 'POST',
            headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
            body: encode({ 'form-name': 'contact', ...form }),
         });
         if (!res.ok) throw new Error(`HTTP ${res.status}`);
         setStatus('success');
         track('contact_submitted', { reason: form.reason, personalised: !!visitor });
         setForm(EMPTY);
      } catch {
         setStatus('error');
      }
   };

   const mailto = `mailto:${profile.email}?subject=${encodeURIComponent(`Hello from ${form.name || 'your portfolio'}`)}&body=${encodeURIComponent(form.message)}`;

   const direct = [
      { icon: FiMail, label: profile.email, href: `mailto:${profile.email}` },
      { icon: FiLinkedin, label: 'linkedin.com/in/sachin-yadav-b57426141', href: profile.linkedin },
      { icon: FiGithub, label: 'github.com/sachinyadav2704', href: profile.github },
      { icon: FiPhone, label: profile.phone, href: profile.phoneHref },
      { icon: FiMapPin, label: profile.location },
   ];

   return (
      <section id="contact" className="mx-auto max-w-7xl px-5 py-24 md:px-8 md:py-32">
         <SectionHeading index="07" eyebrow={t('contact.eyebrow')} title={t('contact.title')} subtitle={t('contact.subtitle')} />

         <div className="grid gap-10 lg:grid-cols-12">
            <Reveal className="min-w-0 lg:col-span-5">
               <button
                  type="button"
                  onClick={copyEmail}
                  className="group flex w-full items-center justify-between gap-4 rounded-2xl border border-line bg-accent p-6 text-left text-on-accent transition-transform hover:-translate-y-0.5 cursor-pointer"
               >
                  <span className="min-w-0">
                     <span className="block font-mono text-xs uppercase tracking-widest opacity-70">{t('recruiter.copy_email')}</span>
                     <span className="mt-1 block truncate font-display text-xl font-semibold sm:text-2xl">{profile.email}</span>
                  </span>
                  <FiCopy className="size-5 shrink-0 transition-transform group-hover:scale-110" />
               </button>

               <p className="eyebrow mb-3 mt-10">{t('contact.direct')}</p>
               <ul className="divide-y divide-line border-y border-line">
                  {direct.map(({ icon: Icon, label, href }) => (
                     <li key={label}>
                        {href ? (
                           <a
                              href={href}
                              target={href.startsWith('http') ? '_blank' : undefined}
                              rel="noopener noreferrer"
                              className="flex items-center gap-3 py-3.5 text-fg transition-colors hover:text-accent-ink"
                           >
                              <Icon className="shrink-0 text-subtle" /> <span className="truncate">{label}</span>
                           </a>
                        ) : (
                           <p className="flex items-center gap-3 py-3.5 text-muted">
                              <Icon className="shrink-0 text-subtle" /> {label}
                           </p>
                        )}
                     </li>
                  ))}
               </ul>
            </Reveal>

            <Reveal delay={0.1} className="min-w-0 lg:col-span-7">
               <form
                  name="contact"
                  method="POST"
                  data-netlify="true"
                  netlify-honeypot="bot-field"
                  onSubmit={onSubmit}
                  noValidate
                  className="space-y-5 rounded-2xl border border-line bg-surface p-6 sm:p-8"
               >
                  <input type="hidden" name="form-name" value="contact" />
                  <p className="hidden">
                     <label>
                        Don&apos;t fill this out: <input name="bot-field" value={form['bot-field']} onChange={update} tabIndex={-1} autoComplete="off" />
                     </label>
                  </p>

                  <fieldset>
                     <legend className="mb-2 text-sm font-medium">{t('contact.reason')}</legend>
                     <div className="flex flex-wrap gap-2">
                        {REASONS.map(r => (
                           <label
                              key={r}
                              className={`cursor-pointer rounded-full border px-4 py-1.5 text-sm transition-colors has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-accent-ink ${
                                 form.reason === r ? 'border-accent-ink bg-accent text-on-accent' : 'border-line text-muted hover:text-fg'
                              }`}
                           >
                              <input type="radio" name="reason" value={r} checked={form.reason === r} onChange={update} className="sr-only" />
                              {t(`contact.reasons.${r}`)}
                           </label>
                        ))}
                     </div>
                  </fieldset>

                  <div className="grid gap-5 sm:grid-cols-2">
                     <Field id="name" label={t('contact.name')} error={errors.name}>
                        <input
                           id="name"
                           name="name"
                           autoComplete="name"
                           value={form.name}
                           onChange={update}
                           aria-invalid={!!errors.name}
                           aria-describedby={errors.name ? 'name-error' : undefined}
                           className={inputClass(errors.name)}
                        />
                     </Field>
                     <Field id="email" label={t('contact.email')} error={errors.email}>
                        <input
                           id="email"
                           name="email"
                           type="email"
                           autoComplete="email"
                           value={form.email}
                           onChange={update}
                           aria-invalid={!!errors.email}
                           aria-describedby={errors.email ? 'email-error' : undefined}
                           className={inputClass(errors.email)}
                        />
                     </Field>
                  </div>
                  <Field id="company" label={t('contact.company')}>
                     <input id="company" name="company" autoComplete="organization" value={form.company} onChange={update} className={inputClass(false)} />
                  </Field>
                  <Field id="message" label={t('contact.message')} error={errors.message}>
                     <textarea
                        id="message"
                        name="message"
                        rows={5}
                        value={form.message}
                        onChange={update}
                        placeholder={t('contact.message_placeholder')}
                        aria-invalid={!!errors.message}
                        aria-describedby={errors.message ? 'message-error' : undefined}
                        className={`${inputClass(errors.message)} resize-y`}
                     />
                  </Field>

                  <button type="submit" disabled={status === 'sending'} className="btn btn-primary w-full py-3.5 text-base">
                     <FiSend /> {status === 'sending' ? t('contact.sending') : t('contact.send')}
                  </button>

                  <AnimatePresence>
                     {status === 'success' && (
                        <motion.p role="status" initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} className="flex items-center gap-2 text-sm text-accent-ink">
                           <FiCheckCircle /> {t('contact.success')}
                        </motion.p>
                     )}
                     {status === 'error' && (
                        <motion.p role="alert" initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} className="text-sm text-hot">
                           {t('contact.error')}{' '}
                           <a href={mailto} className="underline underline-offset-4">
                              {profile.email}
                           </a>
                        </motion.p>
                     )}
                  </AnimatePresence>
               </form>
            </Reveal>
         </div>
      </section>
   );
}
