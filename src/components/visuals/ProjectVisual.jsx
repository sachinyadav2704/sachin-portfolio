const Bar = ({ w = 'w-full', className = '' }) => <span className={`block h-1.5 rounded-full bg-fg/15 ${w} ${className}`} />;

function Frame({ children, title }) {
   return (
      <div className="flex h-full flex-col overflow-hidden rounded-xl border border-line bg-surface shadow-xl shadow-black/10 transition-transform duration-500 group-hover:-translate-y-1 group-hover:rotate-[-0.6deg]">
         <div className="flex items-center gap-1.5 border-b border-line px-3 py-2">
            <span className="size-1.5 rounded-full bg-line" />
            <span className="size-1.5 rounded-full bg-line" />
            <span className="size-1.5 rounded-full bg-line" />
            <span className="ml-2 font-mono text-[9px] text-subtle">{title}</span>
         </div>
         <div className="flex-1 p-3">{children}</div>
      </div>
   );
}

function Checklist() {
   const col = (label, done) => (
      <div className="space-y-2">
         <p className="font-mono text-[9px] uppercase text-subtle">{label}</p>
         {[0, 1, 2, 3].map(i => (
            <div key={i} className="flex items-center gap-2 rounded-md border border-line bg-bg/50 p-1.5">
               <span className={`grid size-3 place-items-center rounded-sm border ${done && i < 3 ? 'border-accent-ink bg-accent' : 'border-line'}`} />
               <Bar w={['w-4/5', 'w-3/5', 'w-2/3', 'w-1/2'][i]} />
            </div>
         ))}
      </div>
   );
   return (
      <div className="grid h-full grid-cols-2 gap-3">
         {col('assigned', true)}
         {col('unassigned', false)}
      </div>
   );
}

function Admin() {
   return (
      <div className="grid h-full grid-cols-[28%_1fr] gap-3">
         <div className="space-y-2 rounded-md bg-surface-2 p-2">
            {[0, 1, 2, 3, 4].map(i => (
               <Bar key={i} w={i === 1 ? 'w-full' : 'w-3/4'} className={i === 1 ? 'bg-accent' : ''} />
            ))}
         </div>
         <div className="space-y-2.5">
            <div className="flex gap-1.5">
               {['admin', 'editor', 'viewer'].map((r, i) => (
                  <span key={r} className={`rounded-full border px-1.5 py-0.5 font-mono text-[8px] ${i === 0 ? 'border-hot text-hot' : 'border-line text-subtle'}`}>
                     {r}
                  </span>
               ))}
            </div>
            {[0, 1, 2].map(i => (
               <div key={i} className="space-y-1">
                  <Bar w="w-1/3" />
                  <span className="block h-4 rounded border border-line bg-bg/50" />
               </div>
            ))}
            <span className="block h-4 w-1/3 rounded bg-accent" />
         </div>
      </div>
   );
}

function Dashboard() {
   const bars = [40, 65, 50, 80, 58, 92, 70, 86];
   return (
      <div className="flex h-full flex-col gap-3">
         <div className="grid grid-cols-3 gap-2">
            {['views', 'fill', 'jobs'].map((k, i) => (
               <div key={k} className="rounded-md border border-line bg-bg/50 p-1.5">
                  <p className="font-mono text-[8px] text-subtle">{k}</p>
                  <p className={`font-display text-sm font-bold ${i === 0 ? 'text-accent-ink' : ''}`}>{['1.2M', '87%', '342'][i]}</p>
               </div>
            ))}
         </div>
         <div className="flex flex-1 items-end gap-1.5 rounded-md border border-line bg-bg/50 p-2">
            {bars.map((h, i) => (
               <span key={i} className={`flex-1 rounded-t ${i === 5 ? 'bg-accent' : 'bg-fg/15'}`} style={{ height: `${h}%` }} />
            ))}
         </div>
      </div>
   );
}

function Table() {
   return (
      <div className="flex h-full flex-col gap-2">
         <div className="flex items-center gap-1.5">
            {['status: active', 'region', '+ filter'].map((f, i) => (
               <span key={f} className={`rounded-full border px-1.5 py-0.5 font-mono text-[8px] ${i === 0 ? 'border-accent-ink text-accent-ink' : 'border-line text-subtle'}`}>
                  {f}
               </span>
            ))}
            <span className="ml-auto rounded bg-accent px-1.5 py-0.5 font-mono text-[8px] text-on-accent">export.csv</span>
         </div>
         <div className="flex-1 divide-y divide-line overflow-hidden rounded-md border border-line bg-bg/50">
            {[0, 1, 2, 3, 4].map(i => (
               <div key={i} className="grid grid-cols-[1.4fr_1fr_0.7fr] items-center gap-2 px-2 py-1.5">
                  <Bar w={i === 0 ? 'w-1/2' : 'w-4/5'} className={i === 0 ? 'bg-fg/30' : ''} />
                  <Bar w="w-2/3" />
                  <span className={`h-1.5 w-full rounded-full ${i % 2 ? 'bg-hot/50' : 'bg-accent/70'}`} />
               </div>
            ))}
         </div>
      </div>
   );
}

function Audience() {
   return (
      <div className="grid h-full grid-cols-2 items-center gap-3">
         <div className="relative mx-auto aspect-square w-4/5">
            <span className="absolute left-0 top-[10%] size-[62%] rounded-full border border-accent-ink bg-accent/20" />
            <span className="absolute right-0 top-[10%] size-[62%] rounded-full border border-hot bg-hot/15" />
            <span className="absolute bottom-0 left-[19%] size-[62%] rounded-full border border-sky-400 bg-sky-400/15" />
         </div>
         <div className="space-y-1.5 font-mono text-[8px] text-subtle">
            <p className="text-fg">taxonomy/</p>
            {['├─ interests', '│  ├─ sports', '│  └─ music', '├─ geo', '└─ device'].map(l => (
               <p key={l} className="whitespace-pre">
                  {l}
               </p>
            ))}
         </div>
      </div>
   );
}

function Campaign() {
   return (
      <div className="grid h-full grid-cols-3 gap-2">
         {[0, 1, 2].map(i => (
            <div key={i} className="flex flex-col gap-1.5 rounded-md border border-line bg-bg/50 p-1.5">
               <span className={`block aspect-video rounded ${['bg-accent/60', 'bg-hot/40', 'bg-sky-400/40'][i]}`} />
               <Bar w="w-4/5" />
               <Bar w="w-1/2" />
               <div className="mt-auto h-1 rounded-full bg-surface-2">
                  <span className="block h-full rounded-full bg-fg/40" style={{ width: `${[72, 45, 88][i]}%` }} />
               </div>
            </div>
         ))}
      </div>
   );
}

const VARIANTS = { checklist: Checklist, admin: Admin, dashboard: Dashboard, table: Table, audience: Audience, campaign: Campaign };

export default function ProjectVisual({ variant, title, frameClassName = '' }) {
   const Inner = VARIANTS[variant] ?? Table;
   return (
      <div aria-hidden className="bg-grid relative h-full w-full overflow-hidden bg-surface-2/60 p-5 sm:p-7">
         <div className={`h-full ${frameClassName}`}>
            <Frame title={title}>
               <Inner />
            </Frame>
         </div>
      </div>
   );
}
