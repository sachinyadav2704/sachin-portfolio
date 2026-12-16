import { forwardRef, useEffect, useImperativeHandle, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import { useTranslation } from 'react-i18next';
import { track } from '../../lib/analytics';
import useLocalStorage from '../../hooks/useLocalStorage';
import { AgainButton, Footer, Overlay, Segmented, Stats, Toolbar } from './ui';

const solved = n => [...Array.from({ length: n * n - 1 }, (_, i) => i + 1), 0];
const isSolved = (tiles, n) => tiles.every((v, i) => v === (i === n * n - 1 ? 0 : i + 1));

const neighboursOf = (i, n) => {
   const r = Math.floor(i / n);
   const c = i % n;
   return [r > 0 && i - n, r < n - 1 && i + n, c > 0 && i - 1, c < n - 1 && i + 1].filter(x => x !== false);
};

// Shuffle by random legal moves from the solved state, so every puzzle is solvable.
const shuffled = n => {
   const tiles = solved(n);
   let blank = tiles.length - 1;
   let prev = -1;
   for (let k = 0; k < n * n * 30; k++) {
      const options = neighboursOf(blank, n).filter(x => x !== prev);
      const pick = options[Math.floor(Math.random() * options.length)];
      [tiles[blank], tiles[pick]] = [tiles[pick], tiles[blank]];
      prev = blank;
      blank = pick;
   }
   return isSolved(tiles, n) ? shuffled(n) : tiles;
};

const SlidingPuzzle = forwardRef(function SlidingPuzzle(_, ref) {
   const { t } = useTranslation();
   const [n, setN] = useState(3);
   const [tiles, setTiles] = useState(() => shuffled(3));
   const [moves, setMoves] = useState(0);
   const [start, setStart] = useState(null);
   const [end, setEnd] = useState(null);
   const [, setTick] = useState(0);
   const [bests, setBests] = useLocalStorage('sy.slide.bests', {});
   const boxRef = useRef(null);

   useImperativeHandle(ref, () => ({ focus: () => boxRef.current?.focus({ preventScroll: true }) }));

   const done = moves > 0 && isSolved(tiles, n);
   const seconds = start ? Math.floor(((end || Date.now()) - start) / 1000) : 0;

   useEffect(() => {
      if (!start || end) return;
      const id = setInterval(() => setTick(x => x + 1), 1000);
      return () => clearInterval(id);
   }, [start, end]);

   useEffect(() => {
      if (!done || end) return;
      setEnd(Date.now());
      setBests(b => (!b[n] || moves < b[n] ? { ...b, [n]: moves } : b));
      track('game_over', { game: 'sliding', size: n, moves });
   }, [done, end, moves, n, setBests]);

   // Clicking any tile in the blank's row or column slides that whole segment.
   const slide = i => {
      if (done) return;
      const blank = tiles.indexOf(0);
      const [br, bc, r, c] = [Math.floor(blank / n), blank % n, Math.floor(i / n), i % n];
      if (i === blank || (br !== r && bc !== c)) return;
      const step = br === r ? (c > bc ? 1 : -1) : r > br ? n : -n;
      const next = [...tiles];
      let k = blank;
      let count = 0;
      while (k !== i) {
         next[k] = next[k + step];
         k += step;
         count++;
      }
      next[i] = 0;
      if (!start) setStart(Date.now());
      setTiles(next);
      setMoves(m => m + count);
   };

   const onKeyDown = e => {
      const blank = tiles.indexOf(0);
      const map = { ArrowLeft: blank % n < n - 1 && blank + 1, ArrowRight: blank % n > 0 && blank - 1, ArrowUp: blank + n < n * n && blank + n, ArrowDown: blank - n >= 0 && blank - n };
      if (!(e.key in map)) return;
      e.preventDefault();
      if (map[e.key] !== false) slide(map[e.key]);
   };

   const reset = (size = n) => {
      setN(size);
      setTiles(shuffled(size));
      setMoves(0);
      setStart(null);
      setEnd(null);
      boxRef.current?.focus({ preventScroll: true });
   };

   const blank = tiles.indexOf(0);
   const movable = i => {
      const [br, bc] = [Math.floor(blank / n), blank % n];
      return i !== blank && (Math.floor(i / n) === br || i % n === bc);
   };

   return (
      <div ref={boxRef} tabIndex={0} onKeyDown={onKeyDown} aria-label={t('slide.label')} className="flex h-full flex-col rounded-xl outline-none">
         <Toolbar>
            <Segmented label={t('slide.size')} value={n} onChange={reset} options={[3, 4, 5].map(v => ({ value: v, label: `${v}×${v}` }))} />
            <Stats
               items={[
                  [t('memory.moves'), moves, 'text-accent-ink'],
                  [t('memory.time'), `${seconds}s`],
                  [t('memory.best'), bests[n] ?? '—'],
               ]}
            />
         </Toolbar>

         <div
            className="relative mx-auto mt-4 grid aspect-square w-full max-w-[300px] gap-1.5 rounded-xl border border-line bg-bg p-1.5"
            style={{ gridTemplateColumns: `repeat(${n}, minmax(0, 1fr))`, gridTemplateRows: `repeat(${n}, minmax(0, 1fr))` }}
         >
            {tiles.map((v, i) =>
               v === 0 ? (
                  <span key="blank" aria-hidden />
               ) : (
                  <motion.button
                     key={v}
                     layout
                     transition={{ type: 'spring', stiffness: 600, damping: 40 }}
                     type="button"
                     onClick={() => slide(i)}
                     aria-label={t('slide.tile', { n: v })}
                     className={`grid min-h-0 place-items-center rounded-lg border font-display font-bold transition-colors ${n === 5 ? 'text-base' : 'text-xl'} ${
                        v === i + 1 ? 'border-accent-ink/50 bg-accent/15 text-accent-ink' : 'border-line bg-surface-2 text-fg'
                     } ${movable(i) ? 'cursor-pointer hover:border-fg/40' : 'cursor-default'}`}
                  >
                     {v}
                  </motion.button>
               )
            )}
            <Overlay show={done} title={t('slide.done')} subtitle={t('memory.result', { moves, seconds })}>
               <AgainButton onClick={() => reset()} />
            </Overlay>
         </div>

         <Footer hint={t('slide.hint')} onRestart={() => reset()} />
      </div>
   );
});

export default SlidingPuzzle;
