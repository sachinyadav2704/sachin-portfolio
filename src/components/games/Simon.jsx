import { useEffect, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { FiPlay, FiVolume2, FiVolumeX } from 'react-icons/fi';
import { track } from '../../lib/analytics';
import useLocalStorage from '../../hooks/useLocalStorage';
import { AgainButton, Footer, Stats, Toolbar } from './ui';

const PADS = [
   { color: 'bg-accent', glow: 'shadow-[0_0_40px_var(--accent)]', freq: 329.6 },
   { color: 'bg-hot', glow: 'shadow-[0_0_40px_var(--hot)]', freq: 261.6 },
   { color: 'bg-sky-400', glow: 'shadow-[0_0_40px_var(--color-sky-400)]', freq: 392.0 },
   { color: 'bg-amber-400', glow: 'shadow-[0_0_40px_var(--color-amber-400)]', freq: 196.0 },
];
const BASE_GAP = 480;

let audioCtx;
const beep = (freq, ms) => {
   try {
      audioCtx = audioCtx || new (window.AudioContext || window.webkitAudioContext)();
      const osc = audioCtx.createOscillator();
      const gain = audioCtx.createGain();
      osc.type = 'triangle';
      osc.frequency.value = freq;
      gain.gain.setValueAtTime(0.12, audioCtx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.0001, audioCtx.currentTime + ms / 1000);
      osc.connect(gain).connect(audioCtx.destination);
      osc.start();
      osc.stop(audioCtx.currentTime + ms / 1000);
   } catch {
      /* audio not available */
   }
};

export default function Simon() {
   const { t } = useTranslation();
   const [sequence, setSequence] = useState([]);
   const [step, setStep] = useState(0);
   const [phase, setPhase] = useState('idle'); // idle | showing | input | over
   const [lit, setLit] = useState(null);
   const [sound, setSound] = useLocalStorage('sy.simon.sound', true);
   const [best, setBest] = useLocalStorage('sy.simon.best', 0);
   const timers = useRef([]);

   const level = Math.max(0, sequence.length - (phase === 'over' ? 1 : 0));
   const clear = () => {
      timers.current.forEach(clearTimeout);
      timers.current = [];
   };
   useEffect(() => clear, []);

   const flash = (pad, ms) => {
      setLit(pad);
      if (sound) beep(PADS[pad].freq, ms);
      timers.current.push(setTimeout(() => setLit(null), ms * 0.8));
   };

   const playSequence = seq => {
      clear();
      setPhase('showing');
      // Speed up as the sequence grows.
      const gap = Math.max(260, BASE_GAP - seq.length * 14);
      seq.forEach((pad, k) => timers.current.push(setTimeout(() => flash(pad, gap * 0.75), 500 + k * gap)));
      timers.current.push(
         setTimeout(() => {
            setPhase('input');
            setStep(0);
         }, 500 + seq.length * gap)
      );
   };

   const start = () => {
      const seq = [Math.floor(Math.random() * 4)];
      setSequence(seq);
      playSequence(seq);
      track('game_start', { game: 'simon' });
   };

   const press = pad => {
      if (phase !== 'input') return;
      if (pad !== sequence[step]) {
         // Cancel pending timers first so the error flash below can still switch itself off.
         clear();
         flash(pad, 260);
         setPhase('over');
         const reached = sequence.length - 1;
         if (reached > best) setBest(reached);
         if (sound) beep(110, 500);
         track('game_over', { game: 'simon', level: reached });
         return;
      }
      flash(pad, 260);
      if (step + 1 === sequence.length) {
         const next = [...sequence, Math.floor(Math.random() * 4)];
         setSequence(next);
         timers.current.push(setTimeout(() => playSequence(next), 500));
         setPhase('showing');
      } else setStep(s => s + 1);
   };

   const status =
      phase === 'idle' ? t('simon.idle') : phase === 'showing' ? t('simon.watch') : phase === 'input' ? t('simon.your_turn', { left: sequence.length - step }) : t('simon.over', { level });

   return (
      <div className="flex h-full flex-col">
         <Toolbar>
            <Stats
               items={[
                  [t('simon.level'), level, 'text-accent-ink'],
                  [t('simon.best'), best],
               ]}
            />
            <button
               type="button"
               onClick={() => setSound(s => !s)}
               aria-pressed={sound}
               aria-label={t('simon.sound')}
               className="inline-flex items-center gap-1.5 rounded-lg border border-line px-2.5 py-1 font-mono text-[11px] text-muted hover:text-fg cursor-pointer"
            >
               {sound ? <FiVolume2 className="size-3.5" /> : <FiVolumeX className="size-3.5" />} {t('simon.sound')}
            </button>
         </Toolbar>

         <p className="mt-3 flex min-h-8 items-center justify-center text-center font-display text-base font-semibold" aria-live="polite">
            {status}
         </p>

         <div className="relative mx-auto mt-2 grid aspect-square w-full max-w-[260px] grid-cols-2 grid-rows-2 gap-3">
            {PADS.map((p, i) => (
               <button
                  key={i}
                  type="button"
                  onClick={() => press(i)}
                  disabled={phase !== 'input'}
                  aria-label={t('simon.pad', { n: i + 1 })}
                  className={`min-h-0 transition-all duration-100 ${['rounded-tl-[60%]', 'rounded-tr-[60%]', 'rounded-bl-[60%]', 'rounded-br-[60%]'][i]} rounded-xl ${p.color} ${
                     lit === i ? `scale-[1.03] opacity-100 brightness-125 ${p.glow}` : 'opacity-45'
                  } ${phase === 'input' ? 'cursor-pointer hover:opacity-70' : 'cursor-default'}`}
               />
            ))}
            {(phase === 'idle' || phase === 'over') && (
               <div className="absolute inset-0 grid place-items-center">
                  {phase === 'idle' ? (
                     <button type="button" onClick={start} className="btn btn-primary px-5 py-2.5 shadow-xl">
                        <FiPlay /> {t('simon.start')}
                     </button>
                  ) : (
                     <AgainButton onClick={start} />
                  )}
               </div>
            )}
         </div>

         <Footer hint={t('simon.hint')} />
      </div>
   );
}
