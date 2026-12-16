import { Helmet } from 'react-helmet-async';
import { useLocation } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { profile } from '../data/profile';

export default function SEO({ title, description, noindex = false }) {
   const { t } = useTranslation();
   const { pathname } = useLocation();
   const fullTitle = title ? `${title} · ${profile.name}` : t('seo.title');
   const desc = description || t('seo.description');
   const url = `${profile.site}${pathname === '/' ? '/' : pathname}`;

   return (
      <Helmet>
         <title>{fullTitle}</title>
         <meta name="description" content={desc} />
         <link rel="canonical" href={url} />
         <meta property="og:url" content={url} />
         <meta property="og:title" content={fullTitle} />
         <meta property="og:description" content={desc} />
         <meta name="twitter:title" content={fullTitle} />
         <meta name="twitter:description" content={desc} />
         {noindex && <meta name="robots" content="noindex" />}
      </Helmet>
   );
}
