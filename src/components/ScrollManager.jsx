import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';

/** Scrolls to the hash target after navigation, or to the top on a plain route change. */
export default function ScrollManager() {
   const { pathname, hash } = useLocation();

   useEffect(() => {
      if (!hash) {
         window.scrollTo({ top: 0, behavior: 'instant' });
         return;
      }
      const id = decodeURIComponent(hash.slice(1));
      let tries = 0;
      // Target may not be mounted yet right after a route change, so poll briefly.
      const timer = setInterval(() => {
         const el = document.getElementById(id);
         if (el || ++tries > 20) {
            clearInterval(timer);
            el?.scrollIntoView({ behavior: 'smooth', block: 'start' });
         }
      }, 50);
      return () => clearInterval(timer);
   }, [pathname, hash]);

   return null;
}
