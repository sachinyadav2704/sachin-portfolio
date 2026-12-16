import { forwardRef, useCallback, useEffect, useImperativeHandle, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import { useTranslation } from 'react-i18next';
import { FiCornerDownLeft, FiDelete, FiHelpCircle } from 'react-icons/fi';
import { track } from '../../lib/analytics';
import useLocalStorage from '../../hooks/useLocalStorage';
import { AgainButton, Segmented, Stats, Toolbar } from './ui';

// Answers grouped by length. Notes tie words back to real work where possible.
const WORDS = {
   4: {
      NODE: 'Node.js powers the JioFit backend I built.',
      JSON: 'Every API I design speaks JSON.',
      HTML: 'Where every UI starts.',
      HOOK: 'Custom React hooks keep components small.',
      PROP: 'Reusable components live and die by clean props.',
      AUTH: 'OAuth2.0 + RBAC secured the JioFit APIs.',
      DATA: 'Dashboards are just data with good manners.',
      LOOP: 'The event loop: Node.js in one word.',
      BYTE: 'Eight bits, infinite bugs.',
      PORT: 'localhost:5173 is where this site was built.',
      NULL: 'The billion-dollar mistake.',
      GRID: 'CSS grid lays out this very arcade.',
   },
   5: {
      REACT: 'My daily driver for 6+ years, from Jio Reels to the JioFit admin.',
      REDUX: 'Managed state for the Jio Reels (Instreamo) publisher portal.',
      MONGO: 'MongoDB backs the JioFit app and admin APIs.',
      QUERY: 'SQL/PostgreSQL queries power every HP portal page I own.',
      TOKEN: 'OAuth2.0 token-based access secured the JioFit APIs.',
      ADMIN: 'I built the JioFit admin platform full-stack.',
      INDEX: 'Indexes are half the story in MongoDB query optimisation.',
      TABLE: 'Filter-driven tables with dynamic columns, a Jio Reels speciality.',
      ROUTE: 'Express routes + RBAC middleware = secure APIs.',
      FETCH: 'Integrating external REST APIs is core to my Retool work at HP.',
      ASYNC: 'async/await everywhere in my Node.js services.',
      STATE: 'Good UI is mostly good state design.',
      DEBUG: "Every senior engineer's real job title.",
      CACHE: 'There are only two hard things in computer science…',
      STACK: 'Full stack: query, API, auth and UI. I own all four.',
      MERGE: 'I review PRs so that merges stay boring.',
      SCRUM: 'Six years of Agile/Scrum teams at Jio and Mphasis.',
   },
   6: {
      RETOOL: "I build HP's internal portals (CXE 360, Lease 360) in Retool.",
      EXPORT: 'Retool Workflows that export CSV/Excel from the filters on screen.',
      FILTER: 'Every table I build starts with the filters users need.',
      SCHEMA: 'Good MongoDB schema design keeps queries fast.',
      RENDER: 'React re-renders are cheap until they are not.',
      ROUTER: 'Express routers + middleware keep APIs tidy.',
      SERVER: 'Node.js servers for both the JioFit app and admin.',
      MODULE: 'Modular components replaced legacy code at Jio.',
      BUNDLE: 'Vite keeps this bundle small and fast.',
      OBJECT: 'Everything in JavaScript, eventually.',
      SCRIPT: 'TypeScript made the JioFit admin safer.',
      SOCKET: 'Real-time is just a socket away.',
   },
   7: {
      PROMISE: 'async/await is a promise kept.',
      BACKEND: 'Node.js, Express and MongoDB for JioFit.',
      EXPRESS: 'Express + RBAC middleware secured JioFit APIs.',
      MONGODB: 'The database behind the JioFit app and admin.',
      REDUCER: 'Redux reducers for the Jio Reels portal.',
      PAYLOAD: 'Validated before it ever reaches a handler.',
      POSTMAN: 'Where every API I build gets tested first.',
      RUNTIME: 'Node.js: JavaScript outside the browser.',
      CONTEXT: 'React context for state that everyone needs.',
      PACKAGE: 'package.json: the shopping list of every project.',
      CLOSURE: 'The JavaScript interview classic.',
      BOOLEAN: 'true, false, or "it depends".',
   },
};
const ROWS = 6;
const KEYS = ['QWERTYUIOP', 'ASDFGHJKL', 'ZXCVBNM'];
const TILE_SIZE = { 4: 'size-10', 5: 'size-10', 6: 'size-9', 7: 'size-8' };

const evaluate = (guess, answer) => {
   const res = Array(answer.length).fill('absent');
   const pool = {};
   for (let i = 0; i < answer.length; i++) {
      if (guess[i] === answer[i]) res[i] = 'correct';
      else pool[answer[i]] = (pool[answer[i]] || 0) + 1;
   }
   for (let i = 0; i < answer.length; i++) {
      if (res[i] !== 'correct' && pool[guess[i]]) {
         res[i] = 'present';
         pool[guess[i]] -= 1;
      }
   }
   return res;
};

const TILE = {
   correct: 'border-transparent bg-accent text-on-accent',
   present: 'border-transparent bg-amber-400 text-neutral-900',
   absent: 'border-transparent bg-surface-2 text-subtle',
};
const RANK = { correct: 3, present: 2, absent: 1 };

const pickAnswer = (len, prev) => {
   const list = Object.keys(WORDS[len]);
   let w;
   do w = list[Math.floor(Math.random() * list.length)];
   while (w === prev && list.length > 1);
   return w;
};

const TechWordle = forwardRef(function TechWordle(_, ref) {
   const { t } = useTranslation();
   const [length, setLength] = useState(5);
   const [answer, setAnswer] = useState(() => pickAnswer(5));
   const [guesses, setGuesses] = useState([]);
   const [current, setCurrent] = useState('');
   const [shake, setShake] = useState(0);
   const [message, setMessage] = useState('');
   const [hinted, setHinted] = useState(false);
   const [stats, setStats] = useLocalStorage('sy.wordle.stats', { won: 0, played: 0, streak: 0 });
   const boxRef = useRef(null);

   useImperativeHandle(ref, () => ({ focus: () => boxRef.current?.focus({ preventScroll: true }) }));

   const results = guesses.map(g => evaluate(g, answer));
   const won = guesses.at(-1) === answer;
   const over = won || guesses.length >= ROWS;

   const keyState = {};
   guesses.forEach((g, gi) =>
      [...g].forEach((ch, i) => {
         const s = results[gi][i];
         if (!keyState[ch] || RANK[s] > RANK[keyState[ch]]) keyState[ch] = s;
      })
   );

   useEffect(() => {
      if (!over) return;
      setStats(s => ({ played: s.played + 1, won: s.won + (won ? 1 : 0), streak: won ? s.streak + 1 : 0 }));
      track('game_over', { game: 'wordle', result: won ? 'win' : 'loss', tries: guesses.length, length });
      // Only when a round finishes.
      // eslint-disable-next-line react-hooks/exhaustive-deps
   }, [over]);

   useEffect(() => {
      if (!message) return;
      const id = setTimeout(() => setMessage(''), 1600);
      return () => clearTimeout(id);
   }, [message]);

   const press = useCallback(
      key => {
         if (over) return;
         if (key === 'ENTER') {
            if (current.length < length) {
               setShake(s => s + 1);
               setMessage(t('wordle.short', { n: length }));
               return;
            }
            setGuesses(g => [...g, current]);
            setCurrent('');
         } else if (key === 'BACK') setCurrent(c => c.slice(0, -1));
         else if (/^[A-Z]$/.test(key) && current.length < length) setCurrent(c => c + key);
      },
      [current, over, t, length]
   );

   const onKeyDown = e => {
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      if (e.key === 'Enter') press('ENTER');
      else if (e.key === 'Backspace') press('BACK');
      else if (/^[a-z]$/i.test(e.key)) press(e.key.toUpperCase());
      else return;
      e.preventDefault();
   };

   const newGame = (len = length) => {
      setLength(len);
      setAnswer(a => pickAnswer(len, a));
      setGuesses([]);
      setCurrent('');
      setHinted(false);
      boxRef.current?.focus({ preventScroll: true });
   };

   const hint = () => {
      setHinted(true);
      setMessage(t('wordle.hint_text', { letter: answer[0] }));
   };

   const tile = TILE_SIZE[length];

   return (
      <div ref={boxRef} tabIndex={0} onKeyDown={onKeyDown} aria-label={t('wordle.label')} className="flex h-full flex-col rounded-xl outline-none">
         <Toolbar>
            <Segmented label={t('wordle.length')} value={length} onChange={newGame} options={[4, 5, 6, 7].map(n => ({ value: n, label: t('wordle.letters', { n }) }))} />
            <Stats
               items={[
                  [t('wordle.won_label'), `${stats.won}/${stats.played}`],
                  [t('wordle.streak'), stats.streak, 'text-accent-ink'],
               ]}
            />
         </Toolbar>

         <div className="relative mx-auto mt-3 grid gap-1.5" aria-live="polite">
            {Array.from({ length: ROWS }, (_, r) => {
               const word = r < guesses.length ? guesses[r] : r === guesses.length ? current : '';
               const res = results[r];
               return (
                  <motion.div
                     key={r === guesses.length ? `cur-${shake}` : r}
                     className="flex justify-center gap-1.5"
                     animate={r === guesses.length && shake ? { x: [0, -6, 6, -4, 4, 0] } : {}}
                     transition={{ duration: 0.35 }}
                  >
                     {Array.from({ length }, (_, i) => {
                        const ch = word[i] || '';
                        const state = res?.[i];
                        return (
                           <motion.span
                              key={`${r}-${i}-${state || ''}`}
                              initial={state ? { rotateX: 90 } : false}
                              animate={{ rotateX: 0 }}
                              transition={{ delay: i * 0.1, duration: 0.25 }}
                              className={`grid ${tile} place-items-center rounded-md border font-mono text-sm font-bold sm:text-base ${
                                 state ? TILE[state] : ch ? 'border-fg/40 text-fg' : 'border-line text-fg'
                              }`}
                           >
                              {ch}
                           </motion.span>
                        );
                     })}
                  </motion.div>
               );
            })}
            {message && <p className="absolute left-1/2 top-1/2 z-10 -translate-x-1/2 -translate-y-1/2 whitespace-nowrap rounded-full bg-fg px-3 py-1.5 font-mono text-xs text-bg shadow-lg">{message}</p>}
         </div>

         {over ? (
            <div className="mt-auto pt-3 text-center" role="status">
               <p className="font-display text-lg font-semibold">{won ? t('wordle.won', { tries: guesses.length }) : t('wordle.lost')}</p>
               <p className="mx-auto mt-1 max-w-xs text-pretty text-sm text-muted">
                  <span className="font-mono font-bold text-accent-ink">{answer}</span>: {WORDS[length][answer]}
               </p>
               <div className="mt-3">
                  <AgainButton onClick={() => newGame()} />
               </div>
            </div>
         ) : (
            <div className="mt-auto space-y-1 pt-3" aria-label={t('wordle.keyboard')}>
               {KEYS.map((row, ri) => (
                  <div key={row} className="flex justify-center gap-1">
                     {ri === 2 && (
                        <button type="button" tabIndex={-1} onClick={() => press('ENTER')} aria-label="Enter" className="grid h-8 w-10 place-items-center rounded-md bg-surface-2 text-fg cursor-pointer">
                           <FiCornerDownLeft className="size-3.5" />
                        </button>
                     )}
                     {[...row].map(k => (
                        <button
                           key={k}
                           type="button"
                           tabIndex={-1}
                           onClick={() => press(k)}
                           className={`h-8 min-w-0 max-w-8 flex-1 rounded-md font-mono text-[11px] font-semibold transition-colors cursor-pointer ${keyState[k] ? TILE[keyState[k]] : 'bg-surface-2 text-fg hover:bg-line'}`}
                        >
                           {k}
                        </button>
                     ))}
                     {ri === 2 && (
                        <button type="button" tabIndex={-1} onClick={() => press('BACK')} aria-label="Backspace" className="grid h-8 w-10 place-items-center rounded-md bg-surface-2 text-fg cursor-pointer">
                           <FiDelete className="size-3.5" />
                        </button>
                     )}
                  </div>
               ))}
               <div className="flex items-center justify-between pt-1">
                  <p className="font-mono text-[11px] text-subtle">{t('wordle.hint', { n: length })}</p>
                  <button type="button" onClick={hint} disabled={hinted} className="inline-flex items-center gap-1 font-mono text-[11px] text-subtle hover:text-fg disabled:opacity-40 cursor-pointer">
                     <FiHelpCircle /> {t('wordle.hint_button')}
                  </button>
               </div>
            </div>
         )}
      </div>
   );
});

export default TechWordle;
