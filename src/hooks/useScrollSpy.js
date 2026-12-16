import { useEffect, useState } from 'react';

/** Returns the id of the section that currently spans the upper-middle of the viewport (or null). */
export default function useScrollSpy(ids, enabled = true) {
   const [active, setActive] = useState(null);

   useEffect(() => {
      if (!enabled) {
         setActive(null);
         return;
      }
      let frame = 0;
      const measure = () => {
         frame = 0;
         const line = window.innerHeight * 0.45;
         const current = ids.find(id => {
            const rect = document.getElementById(id)?.getBoundingClientRect();
            return rect && rect.top <= line && rect.bottom > line;
         });
         setActive(current ?? null);
      };
      const onScroll = () => {
         if (!frame) frame = requestAnimationFrame(measure);
      };
      measure();
      window.addEventListener('scroll', onScroll, { passive: true });
      window.addEventListener('resize', onScroll);
      return () => {
         cancelAnimationFrame(frame);
         window.removeEventListener('scroll', onScroll);
         window.removeEventListener('resize', onScroll);
      };
   }, [ids, enabled]);

   return active;
}
