import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { FiFlag } from 'react-icons/fi';
import { track } from '../../lib/analytics';
import useLocalStorage from '../../hooks/useLocalStorage';
import { AgainButton, Footer, Segmented, Stats, Toolbar } from './ui';

const LEVELS = {
   easy: { size: 8, mines: 10 },
   medium: { size: 10, mines: 16 },
   hard: { size: 12, mines: 28 },
};
const NUM_COLOR = ['', 'text-sky-500', 'text-emerald-500', 'text-hot', 'text-violet-500', 'text-amber-600', 'text-cyan-500', 'text-fg', 'text-subtle'];

const neighbours = (i, n) => {
   const r = Math.floor(i / n);
   const c = i % n;
   const out = [];
   for (let dr = -1; dr <= 1; dr++)
      for (let dc = -1; dc <= 1; dc++) {
         if (!dr && !dc) continue;
         const rr = r + dr;
         const cc = c + dc;
         if (rr >= 0 && rr < n && cc >= 0 && cc < n) out.push(rr * n + cc);
      }
   return out;
};

const blank = n => Array.from({ length: n * n }, () => ({ mine: false, count: 0, open: false, flag: false }));

// Mines are placed after the first click so it is always safe (and opens an area).
const plant = (cells, n, mines, safe) => {
   const banned = new Set([safe, ...neighbours(safe, n)]);
   const next = cells.map(c => ({ ...c }));
   let placed = 0;
   while (placed < mines) {
      const i = Math.floor(Math.random() * n * n);
      if (banned.has(i) || next[i].mine) continue;
      next[i].mine = true;
      placed++;
   }
   next.forEach((c, i) => (c.count = neighbours(i, n).filter(j => next[j].mine).length));
   return next;
};

const flood = (cells, n, start) => {
   const next = cells.map(c => ({ ...c }));
   const stack = [start];
   while (stack.length) {
      const i = stack.pop();
      const c = next[i];
      if (c.open || c.flag) continue;
      c.open = true;
      if (c.count === 0 && !c.mine) neighbours(i, n).forEach(j => !next[j].open && stack.push(j));
   }
   return next;
};

export default function Minesweeper() {
   const { t } = useTranslation();
   const [level, setLevel] = useState('easy');
   const { size: n, mines } = LEVELS[level];
   const [cells, setCells] = useState(() => blank(LEVELS.easy.size));
   const [planted, setPlanted] = useState(false);
   const [state, setState] = useState('playing');
   const [flagMode, setFlagMode] = useState(false);
   const [start, setStart] = useState(null);
   const [end, setEnd] = useState(null);
   const [, setTick] = useState(0);
   const [bests, setBests] = useLocalStorage('sy.mines.bests', {});

   const flags = cells.filter(c => c.flag).length;
   const seconds = start ? Math.floor(((end || Date.now()) - start) / 1000) : 0;

   useEffect(() => {
      if (!start || end) return;
      const id = setInterval(() => setTick(x => x + 1), 1000);
      return () => clearInterval(id);
   }, [start, end]);

   const finish = (result, finalCells) => {
      const now = Date.now();
      setEnd(now);
      setState(result);
      setCells(result === 'lost' ? finalCells.map(c => (c.mine ? { ...c, open: true } : c)) : finalCells);
      if (result === 'won') {
         const time = Math.floor((now - start) / 1000);
         setBests(b => (!b[level] || time < b[level] ? { ...b, [level]: time } : b));
      }
      track('game_over', { game: 'minesweeper', result, level });
   };

   const reveal = i => {
      if (state !== 'playing') return;
      let current = cells;
      if (!planted) {
         current = plant(cells, n, mines, i);
         setPlanted(true);
         setStart(Date.now());
      }
      const cell = current[i];
      if (cell.flag) return;
      if (cell.open) {
         // Chord: clicking an opened number with enough flags around opens the rest.
         const around = neighbours(i, n);
         if (cell.count && around.filter(j => current[j].flag).length === cell.count) {
            let next = current;
            for (const j of around) if (!next[j].flag && !next[j].open) next = flood(next, n, j);
            if (around.some(j => next[j].mine && next[j].open)) return finish('lost', next);
            return check(next);
         }
         return;
      }
      if (cell.mine) return finish('lost', current.map((c, j) => (j === i ? { ...c, open: true, boom: true } : c)));
      check(flood(current, n, i));
   };

   const check = next => {
      if (next.every(c => c.mine || c.open)) finish('won', next);
      else setCells(next);
   };

   const toggleFlag = i => {
      if (state !== 'playing' || cells[i].open) return;
      setCells(cs => cs.map((c, j) => (j === i ? { ...c, flag: !c.flag } : c)));
   };

   const reset = (nextLevel = level) => {
      setLevel(nextLevel);
      setCells(blank(LEVELS[nextLevel].size));
      setPlanted(false);
      setState('playing');
      setStart(null);
      setEnd(null);
   };

   return (
      <div className="flex h-full flex-col">
         <Toolbar>
            <Segmented label={t('mines.level')} value={level} onChange={reset} options={Object.keys(LEVELS).map(v => ({ value: v, label: t(`mines.${v}`) }))} />
            <button
               type="button"
               onClick={() => setFlagMode(f => !f)}
               aria-pressed={flagMode}
               className={`inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1 font-mono text-[11px] transition-colors cursor-pointer ${
                  flagMode ? 'border-hot bg-hot/10 text-hot' : 'border-line text-muted hover:text-fg'
               }`}
            >
               <FiFlag className="size-3" /> {t('mines.flag_mode')}
            </button>
         </Toolbar>
         <div className="mt-2.5">
            <Stats
               items={[
                  ['💣', mines - flags, 'text-hot'],
                  ['⏱', `${seconds}s`],
                  [t('mines.best'), bests[level] ? `${bests[level]}s` : '—', 'text-accent-ink'],
               ]}
            />
         </div>

         <div
            className="relative mx-auto mt-3 grid aspect-square w-full max-w-[330px] gap-[3px] select-none [container-type:inline-size]"
            style={{ gridTemplateColumns: `repeat(${n}, minmax(0, 1fr))`, gridTemplateRows: `repeat(${n}, minmax(0, 1fr))` }}
            onContextMenu={e => e.preventDefault()}
         >
            {cells.map((c, i) => (
               <button
                  key={`${level}-${i}`}
                  type="button"
                  onClick={() => (flagMode ? toggleFlag(i) : reveal(i))}
                  onContextMenu={e => {
                     e.preventDefault();
                     toggleFlag(i);
                  }}
                  aria-label={c.open ? (c.mine ? t('mines.mine') : String(c.count || t('mines.empty'))) : c.flag ? t('mines.flagged') : t('mines.hidden')}
                  className={`grid min-h-0 place-items-center rounded-[5px] font-mono text-[clamp(9px,2.6cqw,14px)] font-bold leading-none transition-colors ${
                     c.open
                        ? c.boom
                           ? 'bg-hot text-white'
                           : c.mine
                             ? 'bg-hot/20'
                             : 'bg-bg ' + NUM_COLOR[c.count]
                        : 'cursor-pointer bg-surface-2 hover:bg-line'
                  }`}
               >
                  {c.open ? (c.mine ? '💣' : c.count || '') : c.flag ? '🚩' : ''}
               </button>
            ))}
         </div>

         {state !== 'playing' ? (
            <div role="status" className="mt-auto flex items-center justify-between gap-3 pt-3">
               <p className="min-w-0 text-sm">
                  <span className={`font-display font-semibold ${state === 'won' ? 'text-accent-ink' : 'text-hot'}`}>{state === 'won' ? t('mines.won') : t('mines.lost')}</span>{' '}
                  <span className="text-muted">{state === 'won' ? t('mines.won_sub', { seconds }) : t('mines.lost_sub')}</span>
               </p>
               <AgainButton onClick={() => reset()} />
            </div>
         ) : (
            <Footer hint={t('mines.hint')} onRestart={() => reset()} />
         )}
      </div>
   );
}
