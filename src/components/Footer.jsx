import { useTranslation } from 'react-i18next';
import { FiArrowUp, FiGithub, FiLinkedin, FiMail } from 'react-icons/fi';
import { profile } from '../data/profile';

export default function Footer() {
   const { t } = useTranslation();
   const links = [
      { label: 'LinkedIn', href: profile.linkedin, icon: FiLinkedin },
      { label: 'GitHub', href: profile.github, icon: FiGithub },
      { label: 'Email', href: `mailto:${profile.email}`, icon: FiMail },
   ];

   return (
      <footer className="border-t border-line print:hidden">
         <div className="mx-auto flex max-w-7xl flex-col gap-6 px-5 py-10 md:flex-row md:items-center md:justify-between md:px-8">
            <div>
               <p className="font-display text-lg font-semibold">
                  {profile.name} <span className="text-subtle">· {profile.role}</span>
               </p>
               <p className="mt-1 max-w-md text-sm text-subtle">{t('footer.line')}</p>
            </div>
            <div className="flex items-center gap-2">
               {links.map(({ label, href, icon: Icon }) => (
                  <a
                     key={label}
                     href={href}
                     target={href.startsWith('http') ? '_blank' : undefined}
                     rel="noopener noreferrer"
                     aria-label={label}
                     className="grid size-10 place-items-center rounded-full border border-line text-muted transition-colors hover:border-accent-ink hover:text-accent-ink"
                  >
                     <Icon className="size-4" />
                  </a>
               ))}
               <button
                  type="button"
                  onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
                  className="ml-2 inline-flex h-10 items-center gap-2 rounded-full border border-line px-4 text-sm text-muted transition-colors hover:text-fg cursor-pointer"
               >
                  <FiArrowUp className="size-4" /> {t('footer.top')}
               </button>
            </div>
         </div>
         <div className="mx-auto max-w-7xl px-5 pb-8 font-mono text-xs text-subtle md:px-8">© {new Date().getFullYear()} {profile.name}</div>
      </footer>
   );
}
