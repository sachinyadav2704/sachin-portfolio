import { useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { useTranslation } from 'react-i18next';
import { FiCheck, FiLock, FiMinus, FiSend, FiX } from 'react-icons/fi';
import { track } from '../../lib/analytics';

const ROLES = ['viewer', 'editor', 'admin'];
const RANK = { viewer: 1, editor: 2, admin: 3 };
const TOKENS = ['valid', 'missing', 'expired'];
const STEPS = ['authenticate', 'authorize', 'validate', 'handler'];

const ENDPOINTS = [
   { id: 'list', method: 'GET', path: '/api/workouts', min: 'viewer' },
   { id: 'create', method: 'POST', path: '/api/workouts', min: 'editor', body: true },
   { id: 'update', method: 'PATCH', path: '/api/workouts/:id', min: 'editor' },
   { id: 'remove', method: 'DELETE', path: '/api/workouts/:id', min: 'admin' },
   { id: 'users', method: 'GET', path: '/api/admin/users', min: 'admin' },
];

const METHOD_CLASS = {
   GET: 'text-sky-500 dark:text-sky-400',
   POST: 'text-accent-ink',
   PATCH: 'text-amber-600 dark:text-amber-400',
   DELETE: 'text-hot',
};

const STATUS_TEXT = { 200: 'OK', 201: 'Created', 204: 'No Content', 401: 'Unauthorized', 403: 'Forbidden', 404: 'Not Found', 422: 'Unprocessable Entity' };

const SEED = [
   { id: 'w_101', name: 'Morning HIIT', minutes: 20 },
   { id: 'w_102', name: 'Yoga Flow', minutes: 35 },
];

const traceId = () => `tr_${Math.random().toString(16).slice(2, 8)}`;

const fail = (status, code, message, extra = {}) => ({ status, body: { error: { code, message, ...extra, traceId: traceId() } } });

/** Simulates the Express middleware chain: authenticate → authorize(role) → validate → handler. */
function simulate(endpoint, { role, token, validPayload, workouts }) {
   const steps = { authenticate: 'skip', authorize: 'skip', validate: 'skip', handler: 'skip' };
   if (token !== 'valid') {
      steps.authenticate = 'fail';
      const res = token === 'missing' ? fail(401, 'AUTH_401_TOKEN_MISSING', 'Bearer token is required') : fail(401, 'AUTH_401_TOKEN_EXPIRED', 'Access token has expired, refresh and retry');
      return { ...res, steps };
   }
   steps.authenticate = 'pass';
   if (RANK[role] < RANK[endpoint.min]) {
      steps.authorize = 'fail';
      return { ...fail(403, 'AUTH_403_FORBIDDEN', `Role '${role}' cannot ${endpoint.method} ${endpoint.path}`, { requiredRole: endpoint.min }), steps };
   }
   steps.authorize = 'pass';
   if (endpoint.body && !validPayload) {
      steps.validate = 'fail';
      return { ...fail(422, 'VAL_422_FIELD_REQUIRED', 'Request body failed validation', { details: [{ field: 'name', rule: 'required' }] }), steps };
   }
   steps.validate = 'pass';
   const target = workouts[workouts.length - 1];
   if ((endpoint.id === 'update' || endpoint.id === 'remove') && !target) {
      steps.handler = 'fail';
      return { ...fail(404, 'RES_404_NOT_FOUND', 'Workout not found'), steps };
   }
   steps.handler = 'pass';
   switch (endpoint.id) {
      case 'list':
         return { status: 200, body: { data: workouts, count: workouts.length }, steps };
      case 'create': {
         const item = { id: `w_${200 + Math.floor(Math.random() * 800)}`, name: 'Core Blast', minutes: 15 };
         return { status: 201, body: { data: item }, steps, next: [...workouts, item] };
      }
      case 'update': {
         const updated = { ...target, minutes: target.minutes + 5 };
         return { status: 200, body: { data: updated }, steps, next: workouts.map(w => (w.id === target.id ? updated : w)) };
      }
      case 'remove':
         return { status: 204, body: null, steps, next: workouts.filter(w => w.id !== target.id) };
      default:
         return {
            status: 200,
            body: {
               data: [
                  { id: 'u_1', email: 'a***@example.com', role: 'admin' },
                  { id: 'u_2', email: 'r***@example.com', role: 'editor' },
               ],
            },
            steps,
         };
   }
}

function Segmented({ label, options, value, onChange, render }) {
   return (
      <div>
         <p className="eyebrow mb-2 text-[10px]">{label}</p>
         <div role="radiogroup" aria-label={label} className="inline-flex flex-wrap gap-1 rounded-xl border border-line bg-bg p-1">
            {options.map(o => (
               <button
                  key={o}
                  type="button"
                  role="radio"
                  aria-checked={value === o}
                  onClick={() => onChange(o)}
                  className={`rounded-lg px-3 py-1.5 font-mono text-xs transition-colors cursor-pointer ${value === o ? 'bg-accent text-on-accent' : 'text-muted hover:text-fg'}`}
               >
                  {render ? render(o) : o}
               </button>
            ))}
         </div>
      </div>
   );
}

function Json({ value }) {
   if (value === null) return <span className="text-subtle">{'// empty body'}</span>;
   return JSON.stringify(value, null, 2)
      .split('\n')
      .map((ln, i) => {
         const m = ln.match(/^(\s*)("[^"]+")(:\s*)(.*)$/);
         return (
            <span key={i} className="block">
               {m ? (
                  <>
                     {m[1]}
                     <span className="text-sky-500 dark:text-sky-400">{m[2]}</span>
                     {m[3]}
                     <span className={m[4].startsWith('"') ? 'text-accent-ink' : 'text-amber-600 dark:text-amber-400'}>{m[4]}</span>
                  </>
               ) : (
                  ln
               )}
            </span>
         );
      });
}

export default function RbacPlayground() {
   const { t } = useTranslation();
   const [role, setRole] = useState('viewer');
   const [token, setToken] = useState('valid');
   const [validPayload, setValidPayload] = useState(true);
   const [workouts, setWorkouts] = useState(SEED);
   const [result, setResult] = useState(null);
   const [pending, setPending] = useState(null);
   const [log, setLog] = useState([]);
   const timer = useRef(0);
   const seq = useRef(0);

   const send = endpoint => {
      clearTimeout(timer.current);
      const ms = 120 + Math.round(Math.random() * 180);
      const res = simulate(endpoint, { role, token, validPayload, workouts });
      setPending(endpoint.id);
      setResult(null);
      timer.current = setTimeout(() => {
         if (res.next) setWorkouts(res.next);
         const id = ++seq.current;
         setResult({ ...res, endpoint, ms, id });
         setPending(null);
         setLog(l => [{ id, method: endpoint.method, path: endpoint.path, status: res.status, role }, ...l].slice(0, 5));
         track('playground_request', { demo: 'rbac', endpoint: endpoint.id, status: res.status, role });
      }, ms);
   };

   const reset = () => {
      setWorkouts(SEED);
      setResult(null);
      setLog([]);
   };

   const ok = result && result.status < 400;

   return (
      <div className="grid gap-8 lg:grid-cols-12">
         <div className="min-w-0 space-y-5 lg:col-span-5">
            <Segmented label={t('rbac.role')} options={ROLES} value={role} onChange={setRole} />
            <Segmented label={t('rbac.token')} options={TOKENS} value={token} onChange={setToken} render={o => t(`rbac.tokens.${o}`)} />
            <Segmented
               label={t('rbac.payload')}
               options={['valid', 'invalid']}
               value={validPayload ? 'valid' : 'invalid'}
               onChange={v => setValidPayload(v === 'valid')}
               render={o => t(`rbac.payloads.${o}`)}
            />

            <div>
               <div className="mb-2 flex items-center justify-between">
                  <p className="eyebrow text-[10px]">{t('rbac.endpoints')}</p>
                  <button type="button" onClick={reset} className="font-mono text-[11px] text-subtle hover:text-fg cursor-pointer">
                     {t('rbac.reset')}
                  </button>
               </div>
               <ul className="divide-y divide-line overflow-hidden rounded-xl border border-line bg-bg">
                  {ENDPOINTS.map(ep => {
                     const allowed = RANK[role] >= RANK[ep.min];
                     return (
                        <li key={ep.id}>
                           <button
                              type="button"
                              onClick={() => send(ep)}
                              disabled={!!pending}
                              className="group flex w-full items-center gap-3 px-3 py-2.5 text-left font-mono text-xs transition-colors hover:bg-surface-2 disabled:cursor-wait cursor-pointer"
                           >
                              <span className={`w-12 shrink-0 font-semibold ${METHOD_CLASS[ep.method]}`}>{ep.method}</span>
                              <span className="min-w-0 flex-1 truncate text-fg">{ep.path}</span>
                              <span className={`hidden shrink-0 items-center gap-1 sm:inline-flex ${allowed ? 'text-subtle' : 'text-hot'}`}>
                                 {!allowed && <FiLock className="size-3" />}
                                 {ep.min}+
                              </span>
                              {pending === ep.id ? (
                                 <span className="size-3.5 shrink-0 animate-spin rounded-full border-2 border-line border-t-accent-ink" />
                              ) : (
                                 <FiSend className="size-3.5 shrink-0 text-subtle transition-colors group-hover:text-accent-ink" />
                              )}
                           </button>
                        </li>
                     );
                  })}
               </ul>
               <p className="mt-2 font-mono text-[11px] text-subtle">{t('rbac.data_note', { count: workouts.length })}</p>
            </div>
         </div>

         <div className="min-w-0 space-y-4 lg:col-span-7">
            <ol className="grid grid-cols-4 gap-2" aria-label={t('rbac.pipeline')}>
               {STEPS.map((step, i) => {
                  const state = result?.steps[step] ?? 'idle';
                  const cls =
                     state === 'pass' ? 'border-accent-ink/50 bg-accent/15 text-accent-ink' : state === 'fail' ? 'border-hot/60 bg-hot/10 text-hot' : 'border-line text-subtle';
                  const Icon = state === 'pass' ? FiCheck : state === 'fail' ? FiX : FiMinus;
                  return (
                     <motion.li
                        key={`${step}-${result?.id ?? 'idle'}`}
                        initial={result ? { opacity: 0.3, y: 4 } : false}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: i * 0.08 }}
                        className={`flex min-w-0 flex-col items-center gap-1 rounded-xl border px-1 py-2.5 text-center font-mono text-[10px] sm:text-[11px] ${cls}`}
                     >
                        <Icon className="size-3.5" />
                        <span className="w-full truncate">{step}()</span>
                     </motion.li>
                  );
               })}
            </ol>

            <div className="overflow-hidden rounded-xl border border-line bg-bg" aria-live="polite">
               <div className="flex min-w-0 items-center gap-3 border-b border-line px-4 py-2.5 font-mono text-xs">
                  {result ? (
                     <>
                        <span className={`rounded px-1.5 py-0.5 font-semibold ${ok ? 'bg-accent text-on-accent' : 'bg-hot text-white'}`}>{result.status}</span>
                        <span className="text-fg">{STATUS_TEXT[result.status]}</span>
                        <span className="ml-auto truncate text-subtle">
                           {result.endpoint.method} {result.endpoint.path} · {result.ms}ms
                        </span>
                     </>
                  ) : (
                     <span className="text-subtle">{pending ? t('rbac.sending') : t('rbac.idle')}</span>
                  )}
               </div>
               <pre className="h-64 overflow-auto p-4 font-mono text-[12px] leading-relaxed">
                  <AnimatePresence mode="wait">
                     {result && (
                        <motion.code key={result.id} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="block">
                           <Json value={result.body} />
                        </motion.code>
                     )}
                  </AnimatePresence>
               </pre>
            </div>

            {log.length > 0 && (
               <ul className="space-y-1 font-mono text-[11px]" aria-label={t('rbac.log')}>
                  {log.map(l => (
                     <li key={l.id} className="flex items-center gap-3 text-subtle">
                        <span className={l.status < 400 ? 'text-accent-ink' : 'text-hot'}>{l.status}</span>
                        <span className="w-12">{l.method}</span>
                        <span className="min-w-0 truncate">{l.path}</span>
                        <span className="ml-auto shrink-0">as {l.role}</span>
                     </li>
                  ))}
               </ul>
            )}
         </div>
      </div>
   );
}
