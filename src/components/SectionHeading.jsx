import Reveal from './Reveal';

export default function SectionHeading({ index, eyebrow, title, subtitle, aside }) {
   return (
      <div className="mb-12 grid gap-6 md:mb-16 md:grid-cols-12 md:items-end">
         <Reveal className="md:col-span-8">
            <p className="eyebrow mb-4 flex items-center gap-3">
               <span className="text-accent-ink">{index}</span>
               <span className="h-px w-8 bg-line" />
               {eyebrow}
            </p>
            <h2 className="font-display text-4xl font-semibold leading-[1.05] tracking-tight text-balance md:text-5xl lg:text-6xl">{title}</h2>
         </Reveal>
         {(subtitle || aside) && (
            <Reveal delay={0.1} className="md:col-span-4">
               {subtitle && <p className="text-pretty text-muted">{subtitle}</p>}
               {aside}
            </Reveal>
         )}
      </div>
   );
}
