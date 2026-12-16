import { useEffect, useMemo, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import {
   SiAntdesign,
   SiDocker,
   SiExpress,
   SiFigma,
   SiGit,
   SiGithub,
   SiGraphql,
   SiHtml5,
   SiJavascript,
   SiMongodb,
   SiNodedotjs,
   SiPostgresql,
   SiPostman,
   SiReact,
   SiRedux,
   SiTailwindcss,
   SiTypescript,
   SiVite,
} from 'react-icons/si';
import { track } from '../../lib/analytics';
import useLocalStorage from '../../hooks/useLocalStorage';
import { AgainButton, Footer, Overlay, Segmented, Stats, Toolbar } from './ui';

const TECH = [
   [SiReact, 'text-sky-400'],
   [SiNodedotjs, 'text-emerald-500'],
   [SiMongodb, 'text-green-500'],
   [SiTypescript, 'text-blue-500'],
   [SiJavascript, 'text-yellow-400'],
   [SiRedux, 'text-violet-400'],
   [SiPostgresql, 'text-sky-600 dark:text-sky-300'],
   [SiExpress, 'text-fg'],
   [SiTailwindcss, 'text-cyan-400'],
   [SiHtml5, 'text-orange-500'],
   [SiGit, 'text-orange-600'],
   [SiGithub, 'text-fg'],
   [SiDocker, 'text-blue-400'],
   [SiGraphql, 'text-pink-500'],
   [SiVite, 'text-purple-400'],
   [SiPostman, 'text-orange-400'],
   [SiFigma, 'text-rose-400'],
   [SiAntdesign, 'text-blue-500'],
].map(([Icon, color], i) => ({ key: `t${i}`, Icon, color }));

const emojiSet = (prefix, list) => [...list].map((ch, i) => ({ key: `${prefix}${i}`, emoji: ch }));
const THEMES = {
   tech: TECH,
   emoji: emojiSet('e', ['😀', '😎', '🤓', '🥳', '😴', '🤯', '😇', '🤠', '😜', '🥶', '😡', '🤖', '👻', '🫠', '🤡', '👽', '😺', '🙈']),
   animals: emojiSet('a', ['🐶', '🐱', '🦊', '🐼', '🐨', '🦁', '🐯', '🐸', '🐵', '🐧', '🦉', '🐙', '🦄', '🐢', '🐝', '🦋', '🐬', '🦖']),
   food: emojiSet('f', ['🍕', '🍔', '🌮', '🍣', '🍩', '🍪', '🍎', '🍉', '🍇', '🥑', '🌶️', '🥨', '🧁', '🍿', '🥥', '🍓', '🥐', '☕']),
};

const SIZES = {
   '4x4': { cols: 4, pairs: 8 },
   '5x4': { cols: 5, pairs: 10 },
   '6x6': { cols: 6, pairs: 18 },
};

const shuffle = arr => {
   const a = [...arr];
   for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [a[i], a[j]] = [a[j], a[i]];
   }
   return a;
};

const buildDeck = (theme, size) => {
   const picks = shuffle(THEMES[theme]).slice(0, SIZES[size].pairs);
   return shuffle([...picks, ...picks]).map((item, i) => ({ ...item, id: i, matched: false }));
};

function Face({ card }) {
   if (card.emoji) return <span className="text-[clamp(1.1rem,5.5cqw,1.9rem)] leading-none">{card.emoji}</span>;
   const { Icon } = card;
   return <Icon className={`size-1/2 ${card.color}`} />;
}

export default function MemoryMatch() {
   const { t } = useTranslation();
   const [theme, setTheme] = useState('tech');
   const [size, setSize] = useState('4x4');
   const [deck, setDeck] = useState(() => buildDeck('tech', '4x4'));
   const [open, setOpen] = useState([]);
   const [moves, setMoves] = useState(0);
   const [start, setStart] = useState(null);
   const [end, setEnd] = useState(null);
   const [, setTick] = useState(0);
   const [bests, setBests] = useLocalStorage('sy.memory.bests', {});
   const lock = useRef(false);

   const done = deck.every(c => c.matched);
   const bestKey = `${theme}-${size}`;
   const seconds = start ? Math.floor(((end || Date.now()) - start) / 1000) : 0;

   useEffect(() => {
      if (!start || end) return;
      const id = setInterval(() => setTick(x => x + 1), 500);
      return () => clearInterval(id);
   }, [start, end]);

   useEffect(() => {
      if (!done || end) return;
      setEnd(Date.now());
      setBests(b => (!b[bestKey] || moves < b[bestKey] ? { ...b, [bestKey]: moves } : b));
      track('game_over', { game: 'memory', moves, theme, size });
   }, [done, end, moves, bestKey, theme, size, setBests]);

   const reset = (nextTheme = theme, nextSize = size) => {
      lock.current = false;
      setTheme(nextTheme);
      setSize(nextSize);
      setDeck(buildDeck(nextTheme, nextSize));
      setOpen([]);
      setMoves(0);
      setStart(null);
      setEnd(null);
   };

   const flip = i => {
      const card = deck[i];
      if (lock.current || card.matched || open.includes(i)) return;
      if (!start) setStart(Date.now());
      const next = [...open, i];
      setOpen(next);
      if (next.length < 2) return;
      setMoves(m => m + 1);
      const [a, b] = next;
      if (deck[a].key === deck[b].key) {
         setDeck(d => d.map((c, idx) => (idx === a || idx === b ? { ...c, matched: true } : c)));
         setOpen([]);
      } else {
         lock.current = true;
         setTimeout(() => {
            setOpen([]);
            lock.current = false;
         }, 700);
      }
   };

   const { cols, pairs } = SIZES[size];
   const gridStyle = useMemo(() => ({ gridTemplateColumns: `repeat(${cols}, minmax(0, 1fr))` }), [cols]);
   const rating = moves <= pairs * 1.5 ? 'great' : moves <= pairs * 2.2 ? 'good' : 'ok';

   return (
      <div className="flex h-full flex-col">
         <Toolbar>
            <Segmented
               label={t('memory.theme')}
               value={theme}
               onChange={v => reset(v, size)}
               options={['tech', 'emoji', 'animals', 'food'].map(v => ({ value: v, label: t(`memory.themes.${v}`) }))}
            />
            <Segmented label={t('memory.size')} value={size} onChange={v => reset(theme, v)} options={Object.keys(SIZES).map(v => ({ value: v, label: v.replace('x', '×') }))} />
         </Toolbar>
         <div className="mt-2.5">
            <Stats
               items={[
                  [t('memory.moves'), moves, 'text-accent-ink'],
                  [t('memory.time'), `${seconds}s`],
                  [t('memory.best'), bests[bestKey] ?? '—'],
               ]}
            />
         </div>

         <div className="relative mx-auto mt-3 grid w-full max-w-[330px] gap-1.5 [container-type:inline-size]" style={gridStyle}>
            {deck.map((card, i) => {
               const up = card.matched || open.includes(i);
               return (
                  <button
                     key={card.id}
                     type="button"
                     onClick={() => flip(i)}
                     aria-label={up ? t('memory.card_up', { n: i + 1 }) : t('memory.hidden', { n: i + 1 })}
                     aria-pressed={up}
                     className="aspect-square perspective-[600px] cursor-pointer"
                  >
                     <span className={`relative block size-full transition-transform duration-300 transform-3d ${up ? 'rotate-y-180' : ''}`}>
                        <span className="absolute inset-0 grid place-items-center rounded-lg border border-line bg-surface-2 font-mono text-[10px] text-subtle backface-hidden hover:border-fg/30">
                           {'</>'}
                        </span>
                        <span
                           className={`absolute inset-0 grid place-items-center rounded-lg border backface-hidden rotate-y-180 ${card.matched ? 'border-accent-ink/60 bg-accent/10' : 'border-fg/30 bg-bg'}`}
                        >
                           <Face card={card} />
                        </span>
                     </span>
                  </button>
               );
            })}
            <Overlay show={done} title={t('memory.done')} subtitle={`${t('memory.result', { moves, seconds })} · ${t(`memory.rank_${rating}`)}`}>
               <AgainButton onClick={() => reset()} />
            </Overlay>
         </div>

         <Footer hint={t('memory.hint')} onRestart={() => reset()} />
      </div>
   );
}
