import { forwardRef, useCallback, useEffect, useImperativeHandle, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import { useTranslation } from 'react-i18next';
import { track } from '../../lib/analytics';
import useLocalStorage from '../../hooks/useLocalStorage';
import { AgainButton, Footer, Overlay, Segmented, Stats, Toolbar } from './ui';

const N = 4;
const TECH_LABELS = { 2: 'HTML', 4: 'CSS', 8: 'JS', 16: 'TS', 32: 'React', 64: 'Redux', 128: 'Node', 256: 'Express', 512: 'Mongo', 1024: 'SQL', 2048: 'Hire me', 4096: 'CTO' };
const TILE_STYLE = {
   2: 'bg-zinc-200 text-zinc-900 dark:bg-zinc-600 dark:text-zinc-50',
   4: 'bg-stone-300 text-stone-900 dark:bg-zinc-500 dark:text-white',
   8: 'bg-amber-300 text-neutral-900',
   16: 'bg-amber-400 text-neutral-900',
   32: 'bg-orange-400 text-neutral-900',
   64: 'bg-hot text-white',
   128: 'bg-sky-400 text-neutral-900',
   256: 'bg-sky-500 text-white',
   512: 'bg-violet-500 text-white',
   1024: 'bg-emerald-500 text-white',
   2048: 'bg-accent text-on-accent',
};

let nextId = 1;
const emptyGrid = () => Array(N * N).fill(null);

const addRandom = grid => {
   const empty = grid.map((v, i) => (v ? null : i)).filter(i => i !== null);
   if (!empty.length) return grid;
   const g = [...grid];
   g[empty[Math.floor(Math.random() * empty.length)]] = { id: nextId++, value: Math.random() < 0.9 ? 2 : 4, fresh: true };
   return g;
};

const fresh = () => addRandom(addRandom(emptyGrid()));

// Slide one line of tiles towards index 0, merging equal neighbours once.
const slideLine = line => {
   const tiles = line.filter(Boolean).map(t => ({ ...t, fresh: false, merged: false }));
   const out = [];
   let gained = 0;
   for (let i = 0; i < tiles.length; i++) {
      if (tiles[i + 1] && tiles[i].value === tiles[i + 1].value) {
         const value = tiles[i].value * 2;
         out.push({ id: tiles[i].id, value, merged: true });
         gained += value;
         i++;
      } else out.push(tiles[i]);
   }
   while (out.length < N) out.push(null);
   return { out, gained };
};

const indexesFor = dir => {
   const lines = [];
   for (let a = 0; a < N; a++) {
      const line = [];
      for (let b = 0; b < N; b++) {
         if (dir === 'left') line.push(a * N + b);
         if (dir === 'right') line.push(a * N + (N - 1 - b));
         if (dir === 'up') line.push(b * N + a);
         if (dir === 'down') line.push((N - 1 - b) * N + a);
      }
      lines.push(line);
   }
   return lines;
};

const move = (grid, dir) => {
   const next = emptyGrid();
   let gained = 0;
   let moved = false;
   for (const idx of indexesFor(dir)) {
      const { out, gained: g } = slideLine(idx.map(i => grid[i]));
      gained += g;
      idx.forEach((cell, k) => {
         next[cell] = out[k];
         if ((out[k]?.id ?? null) !== (grid[cell]?.id ?? null) || out[k]?.merged) moved = true;
      });
   }
   return { next, gained, moved };
};

const canMove = grid => ['left', 'right', 'up', 'down'].some(d => move(grid, d).moved);

const KEY_DIR = { ArrowLeft: 'left', ArrowRight: 'right', ArrowUp: 'up', ArrowDown: 'down', a: 'left', d: 'right', w: 'up', s: 'down' };

const Game2048 = forwardRef(function Game2048(_, ref) {
   const { t } = useTranslation();
   const [grid, setGrid] = useState(fresh);
   const [score, setScore] = useState(0);
   const [best, setBest] = useLocalStorage('sy.2048.best', 0);
   const [mode, setMode] = useLocalStorage('sy.2048.mode', 'tech');
   const [won, setWon] = useState(false);
   const [keepGoing, setKeepGoing] = useState(false);
   const boxRef = useRef(null);
   const touch = useRef(null);

   useImperativeHandle(ref, () => ({ focus: () => boxRef.current?.focus({ preventScroll: true }) }));

   const lost = !canMove(grid);

   useEffect(() => {
      if (score > best) setBest(score);
   }, [score, best, setBest]);

   useEffect(() => {
      if (lost) track('game_over', { game: '2048', score });
      // eslint-disable-next-line react-hooks/exhaustive-deps
   }, [lost]);

   const go = useCallback(
      dir => {
         if (lost || (won && !keepGoing)) return;
         const { next, gained, moved } = move(grid, dir);
         if (!moved) return;
         const withTile = addRandom(next);
         setGrid(withTile);
         setScore(s => s + gained);
         if (!won && withTile.some(c => c?.value === 2048)) setWon(true);
      },
      [grid, lost, won, keepGoing]
   );

   const onKeyDown = e => {
      const dir = KEY_DIR[e.key];
      if (!dir) return;
      e.preventDefault();
      go(dir);
   };

   const onPointerDown = e => {
      touch.current = { x: e.clientX, y: e.clientY };
   };
   const onPointerUp = e => {
      if (!touch.current) return;
      const dx = e.clientX - touch.current.x;
      const dy = e.clientY - touch.current.y;
      touch.current = null;
      if (Math.max(Math.abs(dx), Math.abs(dy)) < 24) return;
      go(Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 'right' : 'left') : dy > 0 ? 'down' : 'up');
   };

   const reset = () => {
      setGrid(fresh());
      setScore(0);
      setWon(false);
      setKeepGoing(false);
      boxRef.current?.focus({ preventScroll: true });
   };

   const label = v => (mode === 'tech' ? TECH_LABELS[v] || v : v);

   return (
      <div ref={boxRef} tabIndex={0} onKeyDown={onKeyDown} aria-label={t('g2048.label')} className="flex h-full flex-col rounded-xl outline-none">
         <Toolbar>
            <Segmented
               label={t('g2048.mode')}
               value={mode}
               onChange={setMode}
               options={[
                  { value: 'tech', label: t('g2048.tech') },
                  { value: 'numbers', label: t('g2048.numbers') },
               ]}
            />
            <Stats
               items={[
                  [t('g2048.score'), score, 'text-accent-ink'],
                  [t('g2048.best'), best],
               ]}
            />
         </Toolbar>

         <div
            onPointerDown={onPointerDown}
            onPointerUp={onPointerUp}
            className="relative mx-auto mt-3 grid aspect-square w-full max-w-[300px] touch-none grid-cols-4 grid-rows-4 gap-2 rounded-xl border border-line bg-bg p-2"
         >
            {grid.map((cell, i) => (
               <div key={i} className="relative min-h-0 rounded-lg bg-surface-2/50">
                  {cell && (
                     <motion.div
                        key={cell.id + '-' + cell.value}
                        initial={cell.fresh ? { scale: 0 } : cell.merged ? { scale: 1.18 } : false}
                        animate={{ scale: 1 }}
                        transition={{ duration: 0.16 }}
                        className={`absolute inset-0 grid place-items-center rounded-lg font-display font-bold ${TILE_STYLE[cell.value] || 'bg-fg text-bg'} ${
                           String(label(cell.value)).length > 4 ? 'text-xs sm:text-sm' : 'text-lg sm:text-xl'
                        }`}
                     >
                        {label(cell.value)}
                     </motion.div>
                  )}
               </div>
            ))}
            <Overlay show={won && !keepGoing} title={t('g2048.won')} subtitle={t('g2048.won_sub')}>
               <button type="button" onClick={() => setKeepGoing(true)} className="btn btn-ghost px-4 py-2 text-sm">
                  {t('g2048.keep')}
               </button>
               <AgainButton onClick={reset} />
            </Overlay>
            <Overlay show={lost} title={t('g2048.lost')} subtitle={t('g2048.lost_sub', { score })}>
               <AgainButton onClick={reset} />
            </Overlay>
         </div>

         <Footer hint={t('g2048.hint')} onRestart={reset} />
      </div>
   );
});

export default Game2048;
