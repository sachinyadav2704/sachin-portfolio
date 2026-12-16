import { useEffect, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import { useTranslation } from 'react-i18next';
import { track } from '../../lib/analytics';
import useLocalStorage from '../../hooks/useLocalStorage';
import { Footer, Segmented, Stats, Toolbar } from './ui';

const LINES = [
   [0, 1, 2],
   [3, 4, 5],
   [6, 7, 8],
   [0, 3, 6],
   [1, 4, 7],
   [2, 5, 8],
   [0, 4, 8],
   [2, 4, 6],
];

const getWinner = b => {
   for (const line of LINES) {
      const [x, y, z] = line;
      if (b[x] && b[x] === b[y] && b[x] === b[z]) return { player: b[x], line };
   }
   return null;
};

// Minimax from O's (AI's) point of view: prefer quick wins, slow losses.
function minimax(b, aiTurn, depth) {
   const w = getWinner(b);
   if (w) return w.player === 'O' ? 10 - depth : depth - 10;
   if (b.every(Boolean)) return 0;
   let best = aiTurn ? -Infinity : Infinity;
   for (let i = 0; i < 9; i++) {
      if (b[i]) continue;
      b[i] = aiTurn ? 'O' : 'X';
      const s = minimax(b, !aiTurn, depth + 1);
      b[i] = null;
      best = aiTurn ? Math.max(best, s) : Math.min(best, s);
   }
   return best;
}

function aiMove(b, mode) {
   const empty = b.map((v, i) => (v ? null : i)).filter(i => i !== null);
   if (mode === 'easy' && Math.random() < 0.55) return empty[Math.floor(Math.random() * empty.length)];
   if (empty.length === 9) return [0, 2, 4, 6, 8][Math.floor(Math.random() * 5)];
   let best = -Infinity;
   let move = empty[0];
   for (const i of empty) {
      const next = [...b];
      next[i] = 'O';
      const s = minimax(next, false, 1);
      if (s > best) [best, move] = [s, i];
   }
   return move;
}

function Mark({ value }) {
   if (!value) return null;
   return (
      <motion.svg viewBox="0 0 40 40" className={`size-[58%] ${value === 'X' ? 'text-accent-ink' : 'text-hot'}`} initial={{ scale: 0.3, opacity: 0 }} animate={{ scale: 1, opacity: 1 }}>
         {value === 'X' ? (
            <path d="M10 10l20 20M30 10L10 30" stroke="currentColor" strokeWidth="5" strokeLinecap="round" />
         ) : (
            <circle cx="20" cy="20" r="11" fill="none" stroke="currentColor" strokeWidth="5" />
         )}
      </motion.svg>
   );
}

const EMPTY = Array(9).fill(null);

export default function TicTacToe() {
   const { t } = useTranslation();
   const [mode, setMode] = useState('hard');
   const [board, setBoard] = useState(EMPTY);
   const [xStarts, setXStarts] = useState(true);
   const [score, setScore] = useLocalStorage('sy.ttt.score', { win: 0, loss: 0, draw: 0 });
   const recorded = useRef(false);

   const winner = getWinner(board);
   const over = !!winner || board.every(Boolean);
   const moves = board.filter(Boolean).length;
   const xTurn = xStarts ? moves % 2 === 0 : moves % 2 === 1;
   const aiTurn = mode !== 'pvp' && !over && !xTurn;

   useEffect(() => {
      if (!aiTurn) return;
      const id = setTimeout(() => setBoard(b => (getWinner(b) || b.every(Boolean) ? b : Object.assign([...b], { [aiMove(b, mode)]: 'O' }))), 420);
      return () => clearTimeout(id);
   }, [aiTurn, mode]);

   useEffect(() => {
      if (!over || recorded.current) return;
      recorded.current = true;
      if (mode === 'pvp') return;
      const key = winner ? (winner.player === 'X' ? 'win' : 'loss') : 'draw';
      setScore(s => ({ ...s, [key]: s[key] + 1 }));
      track('game_over', { game: 'tictactoe', result: key, mode });
   }, [over, winner, mode, setScore]);

   const newRound = (nextMode = mode) => {
      recorded.current = false;
      setXStarts(s => !s);
      setBoard(EMPTY);
      setMode(nextMode);
   };

   const play = i => {
      if (board[i] || over || aiTurn) return;
      setBoard(Object.assign([...board], { [i]: xTurn ? 'X' : 'O' }));
   };

   let status;
   if (winner) status = mode === 'pvp' ? t('ttt.player_wins', { p: winner.player === 'X' ? '✕' : '◯' }) : winner.player === 'X' ? t('ttt.win') : t(mode === 'hard' ? 'ttt.loss_hard' : 'ttt.loss');
   else if (over) status = t('ttt.draw');
   else if (aiTurn) status = t('ttt.thinking');
   else status = mode === 'pvp' ? t('ttt.turn_of', { p: xTurn ? '✕' : '◯' }) : t('ttt.your_turn');

   return (
      <div className="flex h-full flex-col">
         <Toolbar>
            <Segmented
               label={t('ttt.mode')}
               value={mode}
               onChange={newRound}
               options={[
                  { value: 'easy', label: t('ttt.easy') },
                  { value: 'hard', label: t('ttt.hard') },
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

         <p className="mt-3 flex min-h-11 items-center justify-center text-balance text-center font-display text-base font-semibold leading-tight sm:text-lg" aria-live="polite">
            {status}
         </p>

         <div className="mx-auto grid aspect-square w-full max-w-[270px] grid-cols-3 grid-rows-3 gap-2" role="grid" aria-label={t('ttt.board')}>
            {board.map((cell, i) => {
               const hit = winner?.line.includes(i);
               const playable = !cell && !over && !aiTurn;
               return (
                  <button
                     key={i}
                     type="button"
                     onClick={() => play(i)}
                     disabled={!playable}
                     aria-label={t('ttt.cell', { n: i + 1, value: cell || t('ttt.empty') })}
                     className={`grid min-h-0 place-items-center rounded-xl border transition-colors ${hit ? 'border-accent-ink bg-accent/15' : 'border-line bg-bg'} ${
                        playable ? 'cursor-pointer hover:border-fg/30 hover:bg-surface-2' : 'cursor-default'
                     }`}
                  >
                     <Mark value={cell} />
                  </button>
               );
            })}
         </div>

         <Footer hint={t(`ttt.hint_${mode}`)} onRestart={() => newRound()} label={over ? t('games.again') : undefined} />
      </div>
   );
}
