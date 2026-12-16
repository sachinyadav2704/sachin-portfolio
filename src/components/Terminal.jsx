import { useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import useActions from '../hooks/useActions';
import { experience, profile, projects, skillGroups, text, yearsOfExperience } from '../data/profile';
import { TERMINAL_FOCUS_EVENT } from '../lib/constants';
import { track } from '../lib/analytics';

const PROMPT = 'guest@sachin:~$';
const en = text.en;

const line = (value, tone) => ({ value, tone });
const FILES = ['about.txt', 'experience.log', 'projects/', 'skills.json', 'resume.pdf'];

export default function Terminal() {
   const actions = useActions();
   const navigate = useNavigate();
   const [history, setHistory] = useState([]);
   const [cursor, setCursor] = useState(-1);
   const [input, setInput] = useState('');
   const inputRef = useRef(null);
   const bodyRef = useRef(null);
   const seq = useRef(1);
   const years = yearsOfExperience();

   const welcome = useMemo(
      () => [line(`sachin-os v${years}.0 · type `, 'muted'), line('help', 'accent'), line(' to get started.', 'muted')],
      [years]
   );
   const [output, setOutput] = useState(() => [{ id: 0, parts: welcome }]);

   const commands = useMemo(() => {
      const experienceLines = () =>
         experience.flatMap(c =>
            c.roles.map(r => [line(`${r.start} → ${r.end ?? 'now   '}  `, 'muted'), line(en.roles[r.id].title, 'fg'), line(` @ ${c.company}${c.client ? ` (${c.client})` : ''}`, 'muted')])
         );
      const aboutLines = () => [[line(en.summary.replace('{{years}}', years))]];
      const skillsJson = () =>
         JSON.stringify(Object.fromEntries(skillGroups.map(g => [g.id, g.items])), null, 2)
            .split('\n')
            .map(l => [line(l, 'fg')]);

      const map = {
         help: {
            desc: 'list commands',
            run: () =>
               [
                  ['whoami', 'who is this guy'],
                  ['about', 'short summary'],
                  ['experience', 'work history'],
                  ['projects', 'list case studies'],
                  ['open <slug>', 'read a case study'],
                  ['skills', 'skills as JSON'],
                  ['contact', 'ways to reach me'],
                  ['resume [--web]', 'download résumé / open web version'],
                  ['playground', 'try the RBAC & export demos'],
                  ['play [game]', 'ttt c4 memory wordle 2048 mines slide simon'],
                  ['email', 'copy my email'],
                  ['theme', 'toggle light/dark'],
                  ['ls / cat <file>', 'poke around'],
                  ['hire', 'the important one'],
                  ['clear', 'clear the screen'],
               ].map(([c, d]) => [line(c.padEnd(18), 'accent'), line(d, 'muted')]),
         },
         whoami: { run: () => [[line(`${profile.name} · ${profile.role} · ${profile.location} · ${years}+ yrs`, 'fg')]] },
         about: { run: aboutLines },
         experience: { run: experienceLines },
         exp: { run: experienceLines, hidden: true },
         projects: {
            run: () => [
               ...projects.map(p => [line(p.slug.padEnd(18), 'accent'), line(`${en.projects[p.slug].title} · ${p.org}`, 'muted')]),
               [line('→ run ', 'muted'), line('open <slug>', 'accent'), line(' to read one', 'muted')],
            ],
         },
         open: {
            run: ([slug]) => {
               const p = projects.find(x => x.slug === slug);
               if (!p) return [[line(`open: no such project '${slug ?? ''}'. Try `, 'hot'), line('projects', 'accent')]];
               setTimeout(() => navigate(`/work/${p.slug}`), 400);
               return [[line(`opening ${p.slug}…`, 'muted')]];
            },
         },
         skills: { run: skillsJson },
         contact: {
            run: () => [
               [line('email     ', 'muted'), line(profile.email, 'fg')],
               [line('linkedin  ', 'muted'), line(profile.linkedin.replace('https://www.', ''), 'fg')],
               [line('github    ', 'muted'), line(profile.github.replace('https://', ''), 'fg')],
               [line('phone     ', 'muted'), line(profile.phone, 'fg')],
            ],
         },
         resume: {
            run: ([flag]) => {
               if (flag === '--web') {
                  setTimeout(() => navigate('/resume'), 400);
                  return [[line('opening /resume…', 'muted')]];
               }
               actions.downloadResume();
               return [[line(`downloading ${profile.resumeFileName}… done ✓ `, 'accent'), line('(tip: resume --web)', 'muted')]];
            },
         },
         cv: { run: args => map.resume.run(args), hidden: true },
         playground: {
            run: () => {
               setTimeout(() => actions.goTo('playground'), 400);
               return [[line('scrolling to the playground…', 'muted')]];
            },
         },
         play: {
            run: ([name]) => {
               const alias = { ttt: 'tictactoe', tictactoe: 'tictactoe', c4: 'connect4', connect4: 'connect4', memory: 'memory', wordle: 'wordle', words: 'wordle', 2048: 'g2048', mines: 'mines', minesweeper: 'mines', slide: 'slide', puzzle: 'slide', simon: 'simon' };
               const game = alias[name?.toLowerCase()];
               if (name && !game) return [[line(`play: unknown game '${name}'. Try `, 'hot'), line('ttt c4 memory wordle 2048 mines slide simon', 'accent')]];
               setTimeout(() => actions.playGame(game), 400);
               return [[line(game ? `launching ${game}… good luck` : 'opening the arcade…', 'accent')]];
            },
         },
         game: { run: args => map.play.run(args), hidden: true },
         email: {
            run: () => {
               actions.copyEmail();
               return [[line(`copied ${profile.email} to clipboard ✓`, 'accent')]];
            },
         },
         theme: {
            run: () => {
               actions.toggleTheme();
               return [[line('theme toggled ✓', 'accent')]];
            },
         },
         ls: { run: () => [[line(FILES.join('   '), 'fg')]] },
         cat: {
            run: ([file]) => {
               if (file === 'about.txt') return aboutLines();
               if (file === 'experience.log') return experienceLines();
               if (file === 'skills.json') return skillsJson();
               if (file === 'resume.pdf') return [[line('binary file. Try ', 'muted'), line('resume', 'accent')]];
               if (file === 'projects' || file === 'projects/') return [[line('cat: projects/: Is a directory. Try ', 'muted'), line('projects', 'accent')]];
               return [[line(`cat: ${file ?? ''}: No such file`, 'hot')]];
            },
         },
         hire: {
            run: () => {
               setTimeout(() => actions.goTo('contact'), 1200);
               return [
                  [line('[✓] checking references……………… ok', 'muted')],
                  [line('[✓] full-stack: query → api → auth → ui … ok', 'muted')],
                  [line('[✓] mentors juniors ………………… ok', 'muted')],
                  [line('great choice. redirecting you to contact →', 'accent')],
               ];
            },
         },
         sudo: {
            hidden: true,
            run: args => {
               if (args.join(' ').toLowerCase() === 'hire sachin') return map.hire.run();
               return [[line('sachin is not in the sudoers file. This incident will be reported. (try: sudo hire sachin)', 'hot')]];
            },
         },
         date: { hidden: true, run: () => [[line(new Date().toString(), 'fg')]] },
         echo: { hidden: true, run: args => [[line(args.join(' '), 'fg')]] },
         rm: { hidden: true, run: () => [[line('nice try.', 'hot')]] },
         exit: { hidden: true, run: () => [[line('there is no exit. only ', 'muted'), line('hire', 'accent')]] },
         coffee: { hidden: true, run: () => [[line('☕ brewing… best conversations happen over coffee. ', 'muted'), line('email', 'accent'), line(' me.', 'muted')]] },
         history: { hidden: true, run: () => history.map((h, i) => [line(`${String(i + 1).padStart(3)}  ${h}`, 'muted')]) },
      };
      return map;
   }, [actions, navigate, history, years]);

   const commandNames = Object.keys(commands).filter(k => !commands[k].hidden).concat(['clear']);

   useEffect(() => {
      const focus = () => inputRef.current?.focus({ preventScroll: true });
      window.addEventListener(TERMINAL_FOCUS_EVENT, focus);
      return () => window.removeEventListener(TERMINAL_FOCUS_EVENT, focus);
   }, []);

   useEffect(() => {
      if (bodyRef.current) bodyRef.current.scrollTop = bodyRef.current.scrollHeight;
   }, [output]);

   const execute = raw => {
      const value = raw.trim();
      const echo = { id: seq.current++, parts: [line(`${PROMPT} `, 'accent'), line(value, 'fg')] };
      if (!value) return setOutput(o => [...o, echo]);
      setHistory(h => [...h, value]);
      setCursor(-1);
      const [name, ...args] = value.split(/\s+/);
      const cmd = name.toLowerCase();
      if (cmd === 'clear' || cmd === 'cls') return setOutput([]);
      const handler = commands[cmd];
      track('terminal_command', { cmd: handler ? cmd : 'unknown' });
      const result = handler ? handler.run(args) : [[line(`command not found: ${name}. Type `, 'hot'), line('help', 'accent')]];
      setOutput(o => [...o, echo, ...result.map((parts, i) => ({ id: `${echo.id}-${i}`, parts }))]);
   };

   const onKeyDown = e => {
      if (e.key === 'Enter') {
         execute(input);
         setInput('');
      } else if (e.key === 'ArrowUp') {
         e.preventDefault();
         if (!history.length) return;
         const next = cursor < 0 ? history.length - 1 : Math.max(0, cursor - 1);
         setCursor(next);
         setInput(history[next]);
      } else if (e.key === 'ArrowDown') {
         e.preventDefault();
         if (cursor < 0) return;
         const next = cursor + 1;
         if (next >= history.length) {
            setCursor(-1);
            setInput('');
         } else {
            setCursor(next);
            setInput(history[next]);
         }
      } else if (e.key === 'Tab') {
         const match = commandNames.filter(c => c.startsWith(input.toLowerCase()));
         if (input && match.length === 1) {
            e.preventDefault();
            setInput(`${match[0]} `);
         }
      } else if (e.key.toLowerCase() === 'l' && e.ctrlKey) {
         e.preventDefault();
         setOutput([]);
      }
   };

   const toneClass = { accent: 'text-accent-ink', muted: 'text-subtle', hot: 'text-hot', fg: 'text-fg' };

   return (
      <div className="overflow-hidden rounded-2xl border border-line bg-surface font-mono text-[13px] shadow-2xl shadow-black/10 dark:shadow-black/40">
         <div className="flex items-center gap-1.5 border-b border-line px-4 py-3">
            <span className="size-2.5 rounded-full bg-hot/80" />
            <span className="size-2.5 rounded-full bg-amber-400/80" />
            <span className="size-2.5 rounded-full bg-accent" />
            <span className="ml-3 text-xs text-subtle">zsh · sachin-os</span>
         </div>
         <div ref={bodyRef} onClick={() => inputRef.current?.focus({ preventScroll: true })} className="h-80 cursor-text overflow-y-auto px-4 py-4 leading-relaxed md:h-96">
            <div role="log" aria-live="polite" aria-label="Terminal output">
               {output.map(o => (
                  <p key={o.id} className="whitespace-pre-wrap break-words">
                     {o.parts.map((p, i) => (
                        <span key={i} className={toneClass[p.tone] || ''}>
                           {p.value}
                        </span>
                     ))}
                  </p>
               ))}
            </div>
            <label className="flex items-center gap-2">
               <span className="shrink-0 text-accent-ink">{PROMPT}</span>
               <span className="sr-only">Terminal command</span>
               <input
                  ref={inputRef}
                  value={input}
                  onChange={e => setInput(e.target.value)}
                  onKeyDown={onKeyDown}
                  className="w-full bg-transparent text-fg caret-[var(--accent-ink)] outline-none"
                  autoComplete="off"
                  autoCapitalize="off"
                  spellCheck="false"
               />
            </label>
         </div>
         <div className="flex flex-wrap gap-2 border-t border-line px-4 py-3">
            {['help', 'whoami', 'projects', 'experience', 'sudo hire sachin'].map(c => (
               <button
                  key={c}
                  type="button"
                  onClick={() => {
                     execute(c);
                     inputRef.current?.focus({ preventScroll: true });
                  }}
                  className="rounded-full border border-line px-3 py-1 text-xs text-muted transition-colors hover:border-accent-ink hover:text-accent-ink cursor-pointer"
               >
                  {c}
               </button>
            ))}
         </div>
      </div>
   );
}
