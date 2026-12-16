const ITEMS = ['React', 'TypeScript', 'Node.js', 'Express', 'MongoDB', 'PostgreSQL', 'Redux', 'OAuth2.0', 'RBAC', 'REST APIs', 'Retool', 'Ant Design', 'Tailwind CSS', 'JWT'];

export default function Marquee() {
   return (
      <div className="relative overflow-hidden border-y border-line py-4 [mask-image:linear-gradient(to_right,transparent,black_12%,black_88%,transparent)]" aria-hidden>
         <div className="animate-marquee flex w-max gap-10">
            {[...ITEMS, ...ITEMS].map((item, i) => (
               <span key={i} className="flex items-center gap-10 font-display text-xl font-medium text-subtle">
                  {item}
                  <span className="text-accent-ink">✦</span>
               </span>
            ))}
         </div>
      </div>
   );
}
