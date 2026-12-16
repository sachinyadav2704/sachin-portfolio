import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { FiArrowLeft } from 'react-icons/fi';
import SEO from '../components/SEO';

export default function NotFound() {
   const { t } = useTranslation();
   return (
      <section className="mx-auto flex min-h-[80vh] max-w-3xl flex-col justify-center px-5 pt-24 md:px-8">
         <SEO title="404" noindex />
         <p className="font-mono text-sm text-hot">$ curl {typeof window !== 'undefined' ? window.location.pathname : ''}</p>
         <p className="font-mono text-sm text-subtle">HTTP/1.1 404 Not Found</p>
         <h1 className="mt-6 font-display text-5xl font-bold tracking-tight md:text-7xl">{t('notfound.title')}</h1>
         <p className="mt-4 text-lg text-muted">{t('notfound.body')}</p>
         <Link to="/" className="btn btn-primary mt-10 self-start">
            <FiArrowLeft /> {t('notfound.home')}
         </Link>
      </section>
   );
}
