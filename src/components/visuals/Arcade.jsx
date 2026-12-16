import { lazy, Suspense, useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { useTranslation } from 'react-i18next';
import { FiArrowLeft, FiShuffle } from 'react-icons/fi';
import { GAME_START_EVENT } from '../../lib/constants';
import { track } from '../../lib/analytics';

const GAMES = [
   { id: 'tictactoe', glyph: '✕◯', file: 'tic-tac-toe.js', tone: 'text-accent-ink', load: () => import('../games/TicTacToe') },
   { id: 'connect4', glyph: '●●', file: 'connect-four.js', tone: 'text-hot', load: () => import('../games/ConnectFour') },
   { id: 'memory', glyph: '🃏', file: 'memory.js', tone: '', load: () => import('../games/MemoryMatch') },
   { id: 'wordle', glyph: 'W', file: 'tech-wordle.js', tone: 'text-amber-500', load: () => import('../games/TechWordle'), focus: true },
   { id: 'g2048', glyph: '2048', file: '2048.js', tone: 'text-sky-500', load: () => import('../games/Game2048'), focus: true },
   { id: 'mines', glyph: '💣', file: 'minesweeper.js', tone: '', load: () => import('../games/Minesweeper') },
   { id: 'slide', glyph: '15', file: 'sliding-puzzle.js', tone: 'text-violet-400', load: () => import('../games/SlidingPuzzle'), focus: true },
   { id: 'simon', glyph: '◐', file: 'simon.js', tone: 'text-emerald-500', load: () => import('../games/Simon') },
].map(g => ({ ...g, Component: lazy(g.load) }));

export default function Arcade() {
   const { t } = useTranslation();
   const [active, setActive] = useState(null);
   const gameRef = useRef(null);

   const open = (id, focus = true) => {
      const game = GAMES.find(g => g.id === id) || GAMES[0];
      setActive(game.id);
      track('game_open', { game: game.id });
      if (focus && game.focus) setTimeout(() => gameRef.current?.focus?.(), 250);
   };

   useEffect(() => {
      const onStart = e => (e.detail?.game ? open(e.detail.game) : setActive(null));
      window.addEventListener(GAME_START_EVENT, onStart);
      return () => window.removeEventListener(GAME_START_EVENT, onStart);
   }, []);

   // Warm up the chunks so switching games feels instant.
   useEffect(() => {
      const id = setTimeout(() => GAMES.forEach(g => g.load()), 2500);
      return () => clearTimeout(id);
   }, []);

   const game = GAMES.find(g => g.id === active);

   return (
      <div id="arcade" className="overflow-hidden rounded-2xl border border-line bg-surface shadow-2xl shadow-black/10 dark:shadow-black/40">
         <div className="flex h-12 items-center gap-3 border-b border-line px-4">
            <div className="flex shrink-0 gap-1.5" aria-hidden>
               <span className="size-2.5 rounded-full bg-hot/80" />
               <span className="size-2.5 rounded-full bg-amber-400/80" />
               <span className="size-2.5 rounded-full bg-accent" />
            </div>
            <p className="min-w-0 truncate font-mono text-xs text-subtle">
               arcade/<span className="text-fg">{game ? game.file : ''}</span>
            </p>
            {game ? (
               <button
                  type="button"
                  onClick={() => setActive(null)}
                  className="ml-auto inline-flex shrink-0 items-center gap-1.5 rounded-full border border-line px-3 py-1 font-mono text-[11px] text-muted transition-colors hover:text-fg cursor-pointer"
               >
                  <FiArrowLeft className="size-3" /> {t('games.all')}
               </button>
            ) : (
               <span className="ml-auto shrink-0 font-mono text-[11px] text-subtle">{t('games.count', { count: GAMES.length })}</span>
            )}
         </div>

         <div className="relative h-[520px] p-4 sm:p-5">
            <AnimatePresence mode="wait" initial={false}>
               {!game ? (
                  <motion.div key="menu" initial={{ opacity: 0, x: -12 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -12 }} transition={{ duration: 0.18 }} className="flex h-full flex-col">
                     <div className="flex items-end justify-between gap-3">
                        <div>
                           <p className="font-display text-lg font-semibold leading-tight tracking-tight">{t('games.menu_title')}</p>
                           <p className="text-sm text-muted">{t('games.menu_sub')}</p>
                        </div>
                        <button
                           type="button"
                           onClick={() => open(GAMES[Math.floor(Math.random() * GAMES.length)].id)}
                           className="inline-flex shrink-0 items-center gap-1.5 rounded-full border border-line px-3 py-1.5 font-mono text-[11px] text-muted transition-colors hover:border-accent-ink hover:text-accent-ink cursor-pointer"
                        >
                           <FiShuffle className="size-3" /> {t('games.random')}
                        </button>
                     </div>
                     <ul className="mt-4 grid flex-1 grid-cols-2 gap-2">
                        {GAMES.map((g, i) => (
                           <motion.li key={g.id} initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.03 }}>
                              <button
                                 type="button"
                                 onClick={() => open(g.id)}
                                 className="group flex h-full w-full items-center gap-3 rounded-xl border border-line bg-bg p-3 text-left transition-colors hover:border-fg/30 hover:bg-surface-2 cursor-pointer"
                              >
                                 <span className={`grid size-10 shrink-0 place-items-center rounded-lg bg-surface-2 font-display font-bold transition-transform group-hover:scale-105 group-hover:-rotate-3 ${g.tone}`}>
                                    <span className={/\p{Extended_Pictographic}/u.test(g.glyph) ? 'text-xl' : 'text-sm'}>{g.glyph}</span>
                                 </span>
                                 <span className="min-w-0">
                                    <span className="block text-sm font-semibold leading-tight">{t(`games.names.${g.id}`)}</span>
                                    <span className="mt-0.5 block text-pretty text-[11px] leading-snug text-subtle">{t(`games.desc.${g.id}`)}</span>
                                 </span>
                              </button>
                           </motion.li>
                        ))}
                     </ul>
                  </motion.div>
               ) : (
                  <motion.div key={game.id} initial={{ opacity: 0, x: 12 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: 12 }} transition={{ duration: 0.18 }} className="h-full">
                     <Suspense fallback={<div className="h-full animate-pulse rounded-xl bg-surface-2" />}>
                        <game.Component ref={game.focus ? gameRef : undefined} />
                     </Suspense>
                  </motion.div>
               )}
            </AnimatePresence>
         </div>
      </div>
   );
}
