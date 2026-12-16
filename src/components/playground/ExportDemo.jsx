import { useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { useTranslation } from 'react-i18next';
import { FiArrowDown, FiArrowUp, FiDownload, FiSearch } from 'react-icons/fi';
import { track } from '../../lib/analytics';

// Deterministic fake dataset (seeded PRNG) so every visitor sees the same rows.
function mulberry32(seed) {
   return () => {
      seed |= 0;
      seed = (seed + 0x6d2b79f5) | 0;
      let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
   };
}

const ACCOUNTS = ['Northwind Traders', 'Globex', 'Initech', 'Umbrella Retail', 'Stark Logistics', 'Wayne Health', 'Acme Labs', 'Soylent Foods', 'Hooli', 'Vandelay Imports', 'Cyberdyne', 'Tyrell Systems'];
const REGIONS = ['APAC', 'EMEA', 'AMER', 'India'];
const STATUSES = ['active', 'pending', 'expired'];
const OWNERS = ['A. Rao', 'M. Chen', 'S. Iyer', 'J. Park', 'L. Gomez'];

const ROWS = (() => {
   const rand = mulberry32(42);
   const pick = arr => arr[Math.floor(rand() * arr.length)];
   return Array.from({ length: 48 }, (_, i) => {
      const month = 1 + Math.floor(rand() * 24);
      return {
         id: `MA-${1001 + i}`,
         account: pick(ACCOUNTS),
         region: pick(REGIONS),
         status: pick(STATUSES),
         value: Math.round((5 + rand() * 245) * 1000),
         start: `${2024 + Math.floor((month - 1) / 12)}-${String(((month - 1) % 12) + 1).padStart(2, '0')}-01`,
         owner: pick(OWNERS),
      };
   });
})();

const COLUMNS = [
   { key: 'id', label: 'ID' },
   { key: 'account', label: 'Account' },
   { key: 'region', label: 'Region' },
   { key: 'status', label: 'Status' },
   { key: 'value', label: 'Value (USD)', numeric: true },
   { key: 'start', label: 'Start date' },
   { key: 'owner', label: 'Owner' },
];

const money = new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 0 });

const STATUS_CLASS = { active: 'bg-accent/20 text-accent-ink', pending: 'bg-amber-400/20 text-amber-600 dark:text-amber-400', expired: 'bg-hot/15 text-hot' };

const csvCell = v => {
   const s = String(v);
   return /[",\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
};

const download = (content, filename, type) => {
   const url = URL.createObjectURL(new Blob([content], { type }));
   const a = Object.assign(document.createElement('a'), { href: url, download: filename });
   document.body.appendChild(a);
   a.click();
   a.remove();
   setTimeout(() => URL.revokeObjectURL(url), 1000);
};

export default function ExportDemo() {
   const { t } = useTranslation();
   const [statuses, setStatuses] = useState(['active', 'pending']);
   const [region, setRegion] = useState('all');
   const [query, setQuery] = useState('');
   const [visible, setVisible] = useState(['id', 'account', 'region', 'status', 'value']);
   const [sort, setSort] = useState({ key: 'value', dir: 'desc' });
   const [workflow, setWorkflow] = useState(null);
   const running = useRef(false);

   const columns = COLUMNS.filter(c => visible.includes(c.key));

   const rows = useMemo(() => {
      const q = query.trim().toLowerCase();
      const filtered = ROWS.filter(
         r => statuses.includes(r.status) && (region === 'all' || r.region === region) && (!q || `${r.id} ${r.account} ${r.owner}`.toLowerCase().includes(q))
      );
      const dir = sort.dir === 'asc' ? 1 : -1;
      return [...filtered].sort((a, b) => (a[sort.key] > b[sort.key] ? dir : a[sort.key] < b[sort.key] ? -dir : 0));
   }, [statuses, region, query, sort]);

   // Parameterised, the way it should be done in real life (no string-concatenated user input).
   const sql = useMemo(() => {
      const where = ['status = ANY($1)'];
      const params = [`$1 = [${statuses.map(s => `'${s}'`).join(', ')}]`];
      if (region !== 'all') {
         where.push(`region = $${params.length + 1}`);
         params.push(`$${params.length + 1} = '${region}'`);
      }
      if (query.trim()) {
         const n = params.length + 1;
         where.push(`(account ILIKE $${n} OR owner ILIKE $${n})`);
         params.push(`$${n} = '%${query.trim()}%'`);
      }
      return {
         text: `SELECT ${columns.map(c => c.key).join(', ') || '*'}\nFROM contracts\nWHERE ${where.join('\n  AND ')}\nORDER BY ${sort.key} ${sort.dir.toUpperCase()};`,
         params: params.join('   '),
      };
   }, [statuses, region, query, columns, sort]);

   const toggle = (list, setList, value, keepOne = true) =>
      setList(list.includes(value) ? (keepOne && list.length === 1 ? list : list.filter(v => v !== value)) : [...list, value]);

   const onSort = key => setSort(s => (s.key === key ? { key, dir: s.dir === 'asc' ? 'desc' : 'asc' } : { key, dir: 'asc' }));

   const runExport = format => {
      if (running.current || !rows.length) return;
      running.current = true;
      const stamp = new Date().toISOString().slice(0, 10);
      const filename = `contracts_${statuses.join('-')}_${region}_${stamp}.${format}`;
      const content =
         format === 'csv'
            ? '\uFEFF' + [columns.map(c => csvCell(c.label)).join(','), ...rows.map(r => columns.map(c => csvCell(r[c.key])).join(','))].join('\r\n')
            : JSON.stringify(rows.map(r => Object.fromEntries(columns.map(c => [c.key, r[c.key]]))), null, 2);
      const kb = (new Blob([content]).size / 1024).toFixed(1);
      const lines = [
         `workflow.trigger   filters={ status: [${statuses.join(', ')}], region: ${region}, q: "${query.trim()}" }`,
         `query.run          ${rows.length} rows matched`,
         `transform          ${rows.length} rows × ${columns.length} cols, sorted by ${sort.key} ${sort.dir}`,
         `${format}.write          ${filename} (${kb} KB)`,
      ];
      setWorkflow({ id: Date.now(), lines, done: false, filename });
      setTimeout(() => {
         download(content, filename, format === 'csv' ? 'text/csv;charset=utf-8' : 'application/json');
         setWorkflow(w => w && { ...w, done: true });
         running.current = false;
         track('export_download', { format, rows: rows.length, cols: columns.length });
      }, lines.length * 220 + 150);
   };

   return (
      <div className="space-y-5">
         <div className="flex flex-wrap items-end gap-x-6 gap-y-4">
            <div>
               <p className="eyebrow mb-2 text-[10px]">{t('export.status')}</p>
               <div className="flex flex-wrap gap-1.5">
                  {STATUSES.map(s => (
                     <button
                        key={s}
                        type="button"
                        aria-pressed={statuses.includes(s)}
                        onClick={() => toggle(statuses, setStatuses, s)}
                        className={`rounded-full border px-3 py-1 font-mono text-xs transition-colors cursor-pointer ${
                           statuses.includes(s) ? 'border-accent-ink bg-accent text-on-accent' : 'border-line text-muted hover:text-fg'
                        }`}
                     >
                        {s}
                     </button>
                  ))}
               </div>
            </div>
            <label className="block">
               <span className="eyebrow mb-2 block text-[10px]">{t('export.region')}</span>
               <select value={region} onChange={e => setRegion(e.target.value)} className="h-8 rounded-lg border border-line bg-bg px-2 font-mono text-xs text-fg outline-none focus:border-accent-ink">
                  <option value="all">all</option>
                  {REGIONS.map(r => (
                     <option key={r} value={r}>
                        {r}
                     </option>
                  ))}
               </select>
            </label>
            <label className="block min-w-0 flex-1 sm:max-w-xs">
               <span className="eyebrow mb-2 block text-[10px]">{t('export.search')}</span>
               <span className="flex h-8 items-center gap-2 rounded-lg border border-line bg-bg px-2.5 focus-within:border-accent-ink">
                  <FiSearch className="size-3.5 shrink-0 text-subtle" />
                  <input value={query} onChange={e => setQuery(e.target.value)} placeholder="globex, M. Chen…" className="w-full bg-transparent font-mono text-xs outline-none placeholder:text-subtle" />
               </span>
            </label>
         </div>

         <div>
            <p className="eyebrow mb-2 text-[10px]">{t('export.columns')}</p>
            <div className="flex flex-wrap gap-1.5">
               {COLUMNS.map(c => (
                  <label key={c.key} className="inline-flex cursor-pointer items-center gap-1.5 rounded-md border border-line px-2 py-1 font-mono text-[11px] text-muted has-[:checked]:text-fg">
                     <input type="checkbox" checked={visible.includes(c.key)} onChange={() => toggle(visible, setVisible, c.key)} className="accent-[var(--accent-ink)]" />
                     {c.key}
                  </label>
               ))}
            </div>
         </div>

         <div className="grid gap-5 lg:grid-cols-12">
            <div className="min-w-0 lg:col-span-8">
               <div className="max-h-80 overflow-auto rounded-xl border border-line bg-bg">
                  <table className="w-full min-w-[520px] border-collapse text-left text-sm">
                     <thead className="sticky top-0 bg-surface-2">
                        <tr>
                           {columns.map(c => (
                              <th key={c.key} scope="col" aria-sort={sort.key === c.key ? (sort.dir === 'asc' ? 'ascending' : 'descending') : 'none'} className="px-3 py-2">
                                 <button
                                    type="button"
                                    onClick={() => onSort(c.key)}
                                    className={`inline-flex items-center gap-1 font-mono text-[11px] uppercase tracking-wider cursor-pointer ${sort.key === c.key ? 'text-fg' : 'text-subtle hover:text-fg'}`}
                                 >
                                    {c.label}
                                    {sort.key === c.key && (sort.dir === 'asc' ? <FiArrowUp className="size-3" /> : <FiArrowDown className="size-3" />)}
                                 </button>
                              </th>
                           ))}
                        </tr>
                     </thead>
                     <tbody className="divide-y divide-line">
                        {rows.map(r => (
                           <tr key={r.id} className="hover:bg-surface-2/60">
                              {columns.map(c => (
                                 <td key={c.key} className={`whitespace-nowrap px-3 py-2 ${c.numeric ? 'text-right font-mono tabular-nums' : ''} ${c.key === 'id' ? 'font-mono text-xs text-subtle' : ''}`}>
                                    {c.key === 'status' ? (
                                       <span className={`rounded-full px-2 py-0.5 font-mono text-[11px] ${STATUS_CLASS[r.status]}`}>{r.status}</span>
                                    ) : c.key === 'value' ? (
                                       money.format(r.value)
                                    ) : (
                                       r[c.key]
                                    )}
                                 </td>
                              ))}
                           </tr>
                        ))}
                        {!rows.length && (
                           <tr>
                              <td colSpan={columns.length} className="px-3 py-10 text-center text-subtle">
                                 {t('export.empty')}
                              </td>
                           </tr>
                        )}
                     </tbody>
                  </table>
               </div>
               <div className="mt-3 flex flex-wrap items-center gap-2">
                  <span className="mr-auto font-mono text-xs text-subtle">{t('export.summary', { rows: rows.length, cols: columns.length })}</span>
                  <button type="button" onClick={() => runExport('csv')} disabled={!rows.length} className="btn btn-primary py-2 text-xs">
                     <FiDownload /> {t('export.csv')}
                  </button>
                  <button type="button" onClick={() => runExport('json')} disabled={!rows.length} className="btn btn-ghost py-2 text-xs">
                     <FiDownload /> JSON
                  </button>
               </div>
            </div>

            <div className="min-w-0 space-y-3 lg:col-span-4">
               <div className="rounded-xl border border-line bg-bg p-3">
                  <p className="eyebrow mb-2 text-[10px]">{t('export.sql')}</p>
                  <pre className="whitespace-pre-wrap break-words font-mono text-[11px] leading-relaxed text-fg">{sql.text}</pre>
                  <p className="mt-2 break-words font-mono text-[10px] text-subtle">{sql.params}</p>
               </div>
               <div className="min-h-32 rounded-xl border border-line bg-bg p-3" aria-live="polite">
                  <p className="eyebrow mb-2 text-[10px]">{t('export.workflow')}</p>
                  {!workflow && <p className="font-mono text-[11px] text-subtle">{t('export.workflow_idle')}</p>}
                  <AnimatePresence>
                     {workflow && (
                        <motion.ol key={workflow.id} className="space-y-1 font-mono text-[10.5px] leading-snug">
                           {workflow.lines.map((l, i) => (
                              <motion.li key={l} initial={{ opacity: 0, x: -6 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: i * 0.22 }} className="break-words text-muted">
                                 <span className="text-accent-ink">▸</span> {l}
                              </motion.li>
                           ))}
                           {workflow.done && (
                              <motion.li initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="text-accent-ink">
                                 ✓ {t('export.done')}
                              </motion.li>
                           )}
                        </motion.ol>
                     )}
                  </AnimatePresence>
               </div>
            </div>
         </div>
      </div>
   );
}
