import { lazy, Suspense } from 'react';
import { Routes, Route } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import Header from './components/Header';
import Footer from './components/Footer';
import CommandPalette from './components/CommandPalette';
import Toast from './components/Toast';
import ScrollManager from './components/ScrollManager';
import Home from './pages/Home';

const CaseStudy = lazy(() => import('./pages/CaseStudy'));
const NotFound = lazy(() => import('./pages/NotFound'));
const Resume = lazy(() => import('./pages/Resume'));
const Share = lazy(() => import('./pages/Share'));

export default function App() {
   const { t } = useTranslation();

   return (
      <div className="relative flex min-h-screen flex-col">
         <a
            href="#main"
            className="print:hidden sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[100] focus:rounded-full focus:bg-accent focus:px-4 focus:py-2 focus:text-on-accent"
         >
            {t('header.skip')}
         </a>
         <ScrollManager />
         <Header />
         <main id="main" className="flex-1">
            <Suspense fallback={<div className="min-h-[60vh]" />}>
               <Routes>
                  <Route path="/" element={<Home />} />
                  <Route path="/work/:slug" element={<CaseStudy />} />
                  <Route path="/resume" element={<Resume />} />
                  <Route path="/share" element={<Share />} />
                  <Route path="*" element={<NotFound />} />
               </Routes>
            </Suspense>
         </main>
         <Footer />
         <CommandPalette />
         <Toast />
      </div>
   );
}
