import { useEffect, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import { useTranslation } from 'react-i18next';
import { track } from '../../lib/analytics';
import useLocalStorage from '../../hooks/useLocalStorage';
import { Footer, Segmented, Stats, Toolbar } from './ui';

const COLS = 7;
const ROWS = 6;
const HUMAN = 1;
const AI = 2;
const DEPTH = { easy: 2, hard: 5 };
const ORDER = [3, 2, 4, 1, 5, 0, 6];

const empty = () => Array(ROWS * COLS).fill(0);
const at = (b, r, c) => b[r * COLS + c];

const dropRow = (b, c) => {
   for (let r = ROWS - 1; r >= 0; r--) if (!at(b, r, c)) return r;
   return -1;
};

const DIRS = [
   [0, 1],
   [1, 0],
   [1, 1],
   [1, -1],
];

const findWin = b => {
   for (let r = 0; r < ROWS; r++)
      for (let c = 0; c < COLS; c++) {
         const p = at(b, r, c);
         if (!p) continue;
         for (const [dr, dc] of DIRS) {
            const cells = [0, 1, 2, 3].map(k => [r + dr * k, c + dc * k]);
            if (cells.every(([rr, cc]) => rr >= 0 && rr < ROWS && cc >= 0 && cc < COLS && at(b, rr, cc) === p)) return { player: p, cells: cells.map(([rr, cc]) => rr * COLS + cc) };
         }
      }
   return null;
};

// Heuristic: score every window of four for the AI.
const scoreWindow = (w, p) => {
   const mine = w.filter(x => x === p).length;
   const theirs = w.filter(x => x && x !== p).length;
   const blanks = 4 - mine - theirs;
   if (mine === 4) return 1000;
   if (mine === 3 && blanks === 1) return 6;
   if (mine === 2 && blanks === 2) return 2;
   if (theirs === 3 && blanks === 1) return -8;
   return 0;
};

const evaluate = b => {
   let s = 0;
   for (let r = 0; r < ROWS; r++) s += at(b, r, 3) === AI ? 3 : 0;
   for (let r = 0; r < ROWS; r++)
      for (let c = 0; c < COLS; c++)
         for (const [dr, dc] of DIRS) {
            const w = [];
            for (let k = 0; k < 4; k++) {
               const rr = r + dr * k;
               const cc = c + dc * k;
               if (rr < 0 || rr >= ROWS || cc < 0 || cc >= COLS) break;
               w.push(at(b, rr, cc));
            }
            if (w.length === 4) s += scoreWindow(w, AI);
         }
   return s;
};

function search(b, depth, alpha, beta, maximizing) {
   const win = findWin(b);
   if (win) return win.player === AI ? 100000 + depth : -100000 - depth;
   const moves = ORDER.filter(c => dropRow(b, c) !== -1);
   if (!moves.length) return 0;
   if (depth === 0) return evaluate(b);
   let best = maximizing ? -Infinity : Infinity;
   for (const c of moves) {
      const next = [...b];
      next[dropRow(b, c) * COLS + c] = maximizing ? AI : HUMAN;
      const s = search(next, depth - 1, alpha, beta, !maximizing);
      if (maximizing) {
         best = Math.max(best, s);
         alpha = Math.max(alpha, s);
      } else {
         best = Math.min(best, s);
         beta = Math.min(beta, s);
      }
      if (alpha >= beta) break;
   }
   return best;
}

const bestColumn = (b, level) => {
   const moves = ORDER.filter(c => dropRow(b, c) !== -1);
   if (level === 'easy' && Math.random() < 0.3) return moves[Math.floor(Math.random() * moves.length)];
   let best = -Infinity;
   let col = moves[0];
   for (const c of moves) {
      const next = [...b];
      next[dropRow(b, c) * COLS + c] = AI;
      const s = search(next, DEPTH[level] - 1, -Infinity, Infinity, false);
      if (s > best) [best, col] = [s, c];
   }
   return col;
};

const DISC = { 1: 'bg-accent', 2: 'bg-hot' };

export default function ConnectFour() {
   const { t } = useTranslation();
   const [mode, setMode] = useState('hard');
   const [board, setBoard] = useState(empty);
   const [turn, setTurn] = useState(HUMAN);
   const [last, setLast] = useState(null);
   const [hover, setHover] = useState(null);
   const [score, setScore] = useLocalStorage('sy.c4.score', { win: 0, loss: 0, draw: 0 });
   const recorded = useRef(false);

   const win = findWin(board);
   const full = board.every(Boolean);
   const over = !!win || full;
   const aiTurn = mode !== 'pvp' && turn === AI && !over;

   const drop = c => {
      const r = dropRow(board, c);
      if (r === -1 || over) return;
      const next = [...board];
      next[r * COLS + c] = turn;
      setBoard(next);
      setLast(r * COLS + c);
      setTurn(p => (p === HUMAN ? AI : HUMAN));
   };

   useEffect(() => {
      if (!aiTurn) return;
      const id = setTimeout(() => drop(bestColumn(board, mode)), 380);
      return () => clearTimeout(id);
      // drop is recreated each render; board/mode capture what we need.
      // eslint-disable-next-line react-hooks/exhaustive-deps
   }, [aiTurn, board, mode]);

   useEffect(() => {
      if (!over || recorded.current) return;
      recorded.current = true;
      if (mode === 'pvp') return;
      const key = win ? (win.player === HUMAN ? 'win' : 'loss') : 'draw';
      setScore(s => ({ ...s, [key]: s[key] + 1 }));
      track('game_over', { game: 'connect4', result: key, mode });
   }, [over, win, mode, setScore]);

   const reset = (nextMode = mode) => {
      recorded.current = false;
      setMode(nextMode);
      setBoard(empty());
      setTurn(HUMAN);
      setLast(null);
   };

   const pName = p => (p === HUMAN ? t('c4.lime') : t('c4.red'));
   let status;
   if (win) status = mode === 'pvp' ? t('c4.player_wins', { p: pName(win.player) }) : win.player === HUMAN ? t('c4.win') : t('c4.loss');
   else if (full) status = t('c4.draw');
   else if (aiTurn) status = t('c4.thinking');
   else status = mode === 'pvp' ? t('c4.turn_of', { p: pName(turn) }) : t('c4.your_turn');

   return (
      <div className="flex h-full flex-col">
         <Toolbar>
            <Segmented
               label={t('c4.mode')}
               value={mode}
               onChange={reset}
               options={[
                  { value: 'easy', label: t('ttt.easy') },
                  { value: 'hard', label: t('c4.hard') },
                  { value: 'pvp', label: t('ttt.pvp') },
               ]}
            />
            {mode !== 'pvp' && (
               <Stats
                  items={[
                     ['W', score.win, 'text-accent-ink'],
                     ['D', score.draw],
                     ['L', score.loss, 'text-hot'],
                  ]}
               />
            )}
         </Toolbar>

         <p className="mt-2.5 flex min-h-9 items-center justify-center gap-2 text-center font-display text-base font-semibold" aria-live="polite">
            {!over && <span className={`size-3 rounded-full ${DISC[turn]}`} />}
            {status}
         </p>

         <div className="mx-auto mt-1 w-full max-w-[330px] rounded-2xl bg-sky-700/80 p-2 dark:bg-sky-900/70" onMouseLeave={() => setHover(null)}>
            <div className="grid grid-cols-7 gap-1.5" role="grid" aria-label={t('c4.board')}>
               {Array.from({ length: COLS }, (_, c) => (
                  <button
                     key={c}
                     type="button"
                     onClick={() => !aiTurn && drop(c)}
                     onMouseEnter={() => setHover(c)}
                     disabled={over || aiTurn || dropRow(board, c) === -1}
                     aria-label={t('c4.column', { n: c + 1 })}
                     className={`grid gap-1.5 rounded-lg p-0.5 transition-colors ${hover === c && !over && !aiTurn ? 'bg-white/10' : ''} disabled:cursor-default cursor-pointer`}
                  >
                     {Array.from({ length: ROWS }, (_, r) => {
                        const i = r * COLS + c;
                        const v = board[i];
                        const winning = win?.cells.includes(i);
                        return (
                           <span key={r} className="relative aspect-square rounded-full bg-bg/90 shadow-inner">
                              {v ? (
                                 <motion.span
                                    initial={i === last ? { y: `-${(r + 1) * 115}%` } : false}
                                    animate={{ y: 0 }}
                                    transition={{ type: 'spring', stiffness: 500, damping: 32 }}
                                    className={`absolute inset-0 rounded-full ${DISC[v]} ${winning ? 'ring-4 ring-white/80' : ''}`}
                                 />
                              ) : null}
                           </span>
                        );
                     })}
                  </button>
               ))}
            </div>
         </div>

         <Footer hint={t(`c4.hint_${mode}`)} onRestart={() => reset()} label={over ? t('games.again') : undefined} />
      </div>
   );
}
