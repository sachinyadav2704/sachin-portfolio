// Provider-agnostic, cookie-less analytics. Configure ONE of these in Netlify → Site → Environment variables:
//   VITE_PLAUSIBLE_DOMAIN=sachin-yadav-portfolio-mern.netlify.app
//   VITE_UMAMI_WEBSITE_ID=<uuid>            (optional: VITE_UMAMI_SRC, defaults to Umami Cloud)
// With neither set, every call is a no-op (events are logged to the console in dev).
// Both providers track SPA page views automatically via the History API.

const PLAUSIBLE_DOMAIN = import.meta.env.VITE_PLAUSIBLE_DOMAIN;
const UMAMI_ID = import.meta.env.VITE_UMAMI_WEBSITE_ID;
const UMAMI_SRC = import.meta.env.VITE_UMAMI_SRC || 'https://cloud.umami.is/script.js';

let initialised = false;

const inject = attrs => {
   const s = document.createElement('script');
   s.defer = true;
   Object.entries(attrs).forEach(([k, v]) => s.setAttribute(k, v));
   document.head.appendChild(s);
};

export function initAnalytics() {
   if (initialised || typeof window === 'undefined') return;
   initialised = true;
   if (PLAUSIBLE_DOMAIN) {
      window.plausible =
         window.plausible ||
         function (...args) {
            (window.plausible.q = window.plausible.q || []).push(args);
         };
      inject({ src: 'https://plausible.io/js/script.js', 'data-domain': PLAUSIBLE_DOMAIN });
   } else if (UMAMI_ID) {
      inject({ src: UMAMI_SRC, 'data-website-id': UMAMI_ID });
   }
}

export function track(event, props = {}) {
   try {
      if (PLAUSIBLE_DOMAIN) window.plausible?.(event, { props });
      else if (UMAMI_ID) window.umami?.track(event, props);
      else if (import.meta.env.DEV) console.debug('[analytics]', event, props);
   } catch {
      /* analytics must never break the UI */
   }
}
