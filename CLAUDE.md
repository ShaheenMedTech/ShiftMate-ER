# CLAUDE.md — ShiftMate ER

Bilingual (Arabic/English) emergency-department shift manager: shifts, cases, tasks, notes, reminders, handover, history. Installable PWA. All data stays in the browser (localStorage) — there is no backend.

## Commands
```bash
npm ci            # install
npm run dev       # Vite dev server
npm run build     # production build -> dist/
npm run preview   # serve the build
```
No test runner yet. After changes, `npm run build` must pass with no errors.

## Stack and layout
- React 18 + Vite 5 + Tailwind 3, react-router-dom (HashRouter), date-fns, lucide-react icons.
- `src/App.jsx` — routes + auth gate. `src/pages/*.jsx` — one file per screen. `src/components/BottomNav.jsx` — mobile nav.
- `src/hooks/useApp.jsx` — app-wide state/UI theme (`ui.*` classes for light/dark).
- `src/lib/auth.js` — local-only "login" stored in `localStorage['shiftmate_er_user']`.
- `src/lib/db.js` — collections stored as `shiftmate_er_db_<userId>_<collection>`. Never rename these keys: existing users would lose their data. If a shape must change, add a migration.
- `src/lib/useLive.js` — subscribe components to db changes. `src/i18n.js` — translations (`translate(lang, key)`, falls back to English).
- `src/pwa-install.jsx` — install prompt.

## Rules
- Every user-visible string must work in both English and Arabic, and layouts must work in RTL and LTR, light and dark.
- `vite.config.js` sets `base: '/ShiftMate-ER/'` for GitHub Pages — keep it unless hosting changes.
- No patient identifiers in sample data, screenshots or commits.
- Deployment: GitHub Actions to GitHub Pages on push to `main`. There are two near-identical workflows (`deploy.yml`, `deploy-pages.yml`) — known duplication; ask before removing one.
- Remote is still `shaheenahmed1990/ShiftMate-ER` (old account); the new home is `ShaheenMedTech`. Don't change remotes without asking.
- Clinical wording follows the global clinical-content rules (sources, `TODO(verify)`).
