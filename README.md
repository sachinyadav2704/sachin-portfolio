# Sachin Yadav · Portfolio

Personal portfolio of **Sachin Yadav**, Senior Full-Stack Engineer (React, Node.js, MongoDB, SQL).
Live: https://sachin-yadav-portfolio-mern.netlify.app

## Stack

React 18 · Vite 6 · Tailwind CSS v4 (via `@tailwindcss/vite`) · Framer Motion · React Router 7 · i18next (English + Hindi) · Netlify (hosting + Forms)

## Scripts

```bash
npm install
npm run dev      # local dev server
npm run lint     # ESLint
npm run build    # production build into dist/
npm run preview  # serve the production build
```

## Updating content

All résumé content lives in [`src/data/profile.js`](src/data/profile.js):

- `profile`: contact links, résumé path, `noticePeriod` (shown on the recruiter card when set)
- `experience`, `projects`, `skillGroups`: shared structural data (dates, stacks, links)
- `text.en` / `text.hi`: prose per language. Missing Hindi fields fall back to English.

UI labels live in `src/locales/{en,hi}/common.json`.

To update the downloadable résumé, drop the new PDF into `public/` and update `profile.resume` and `profile.resumeFileName`. The web résumé at `/resume` is generated from `profile.js` automatically.

To add recommendations, paste them into `testimonials` in `profile.js`. The section stays hidden while the list is empty.

## Features

- Single-page layout with scroll-spy nav, plus a case-study page per project at `/work/:slug`
- `Ctrl/⌘ + K` command palette (navigate, open case studies, copy email/pitch, download résumé, toggle theme/language)
- Recruiter "TL;DR" card with one-click "copy 30-second pitch"
- **Personalised links**: `/?for=Razorpay&role=Senior+Frontend+Engineer[&focus=frontend|fullstack|backend|internal]` greets the company, reorders projects by relevance and pre-fills the contact form. Build links at `/share` (private, `noindex`).
- **`/resume`**: printable, ATS-friendly résumé generated from the same data (Print → Save as PDF gives a clean A4 copy)
- **Playground**: an RBAC + error-code API simulator and a filter → export (CSV/JSON) demo with a live parameterised SQL preview
- Interactive terminal (`help`, `whoami`, `projects`, `open <slug>`, `resume --web`, `playground`, `sudo hire sachin`, …)
- "Skills with receipts": click a skill to see the projects and roles where it was used
- **Arcade** in the hero: 8 brain games for visitors (Tic-Tac-Toe vs minimax AI or 2 players, Connect Four vs alpha-beta AI, Memory Match with 4 themes and 3 board sizes, Tech Wordle with 4–7 letter words, 2048 with a tech-stack tile mode, Minesweeper, Sliding Puzzle, Simon Says). Scores and bests are saved in localStorage. Launch from ⌘K or `play <game>` in the terminal.
- Testimonials section, driven by `profile.js`
- Light/dark theme (no flash on load), English/Hindi, `prefers-reduced-motion` support

## Analytics

Cookie-less analytics via Plausible **or** Umami, configured with env vars (see `.env.example`). With neither set, tracking is a no-op (events are logged to the console in dev).

Custom events: `personalised_visit` (company, role, focus), `resume_download` (source), `resume_view`, `resume_print`, `pitch_copied`, `email_copied`, `case_study_view` (slug), `playground_request`, `export_download`, `terminal_command`, `palette_open`, `contact_submitted`.

## Deployment notes

- `netlify.toml` includes the SPA fallback redirect (deep links like `/work/jiofit` work on refresh) and security/caching headers.
- The contact form uses **Netlify Forms**. A hidden static copy of the form in `index.html` lets Netlify detect it at deploy time. Submissions appear in Netlify → Site → Forms; enable email notifications there. The form only works on the deployed site, not on `npm run dev`.
