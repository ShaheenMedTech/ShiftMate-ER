# CLAUDE.md — ShiftMate ER

Bilingual (Arabic/English) emergency-department shift manager: shifts, cases, tasks, notes, reminders, handover, history. Ships as a web PWA (GitHub Pages) and as a desktop app (Tauri 2). All data stays on the device (localStorage) — there is no backend.
Repo: `ShaheenMedTech/ShiftMate-ER` · version in `package.json` and `src-tauri/tauri.conf.json` (keep both in sync) · MIT.

## Commands
```bash
npm ci               # install
npm run dev          # Vite dev server (web)
npm run build        # production web build -> dist/
npm run check:doses  # after a web build: fails if dist/ contains doses
npm run tauri dev    # desktop app in dev mode
npm run tauri build  # desktop bundles (needs Rust + Linux deps)
cargo fmt --manifest-path src-tauri/Cargo.toml -- --check
cargo check --manifest-path src-tauri/Cargo.toml
```
No unit tests yet; QA notes live in `docs/qa/`. Before finishing a change, `npm run build` must pass (CI also runs the Rust checks above).

## Stack and layout
- React 19 + Vite 8 + Tailwind 4 (`@tailwindcss/postcss`), react-router-dom (HashRouter), date-fns, lucide-react.
- `src/App.jsx` routes + auth gate · `src/pages/*.jsx` one file per screen · `src/components/BottomNav.jsx` mobile nav.
- `src/hooks/useApp.jsx` app-wide state and theme (`ui.*` classes for light/dark) · `src/i18n.js` translations.
- `src/lib/auth.js` local-only login in `localStorage['shiftmate_er_user']`.
- `src/lib/db.js` collections stored as `shiftmate_er_db_<userId>_<collection>`. Never rename these keys — existing users would lose data. Shape changes need a migration.
- `src-tauri/` desktop shell (identifier `com.shaheenahmed.shiftmateer`). `vite.config.js` uses base `./` for Tauri and `/ShiftMate-ER/` for Pages.
- Theme: colour tokens are CSS variables in `src/index.css` (`--sm-*`, swapped by `html.light`), used as Tailwind classes (`bg-canvas`, `bg-surface`, `text-on-surface`, `bg-primary`…). Use these, not hard-coded `bg-white/*` or hex colours.
- Clinical tools: `src/pages/tools/` (`/tools`, `/tools/acls`, `/tools/trauma`, `/tools/drugs`), shared pieces in `src/components/tools.jsx`. Tool state is in memory only, never localStorage.
  - `aclsTrees.js` is ported verbatim from the physician-reviewed ED Quick Reference app; `drugData.js` holds physician-approved doses, each with a named source. Do not change a clinical string or value without the physician's review.
  - Doses: `__SHOW_DOSES__` (defined in `vite.config.js`) is true only for Tauri builds. For the web/PWA build, `scripts/strip-doses-plugin.mjs` removes doses from `aclsTrees.js` and `drugData.js` before bundling. Keep doses in those two files only. They are still readable in this public repo's source.
- PWA: `vite-plugin-pwa` in `vite.config.js` (disabled for Tauri), icons in `public/icons/`, install card `src/components/InstallApp.jsx`.

## CI / release
- `ci.yml`: web build + Tauri Rust checks on PRs/pushes. `deploy.yml`: GitHub Pages on push to `main`. `build.yml`: Tauri release on version tags.
- Release = bump version in `package.json`, `package-lock.json`, `src-tauri/tauri.conf.json`, `src-tauri/Cargo.toml` and `src-tauri/Cargo.lock`, update CHANGELOG.md, tag `vX.Y.Z` (use the `/release-app` skill). Never push tags without the user's OK. `build.yml` creates a **draft** release; the user publishes it.
- Remote Claude sessions cannot push tags or edit releases: the user pushes the tag from their own terminal and publishes the draft.

## Rules
- Every user-visible string works in English and Arabic; layouts work in RTL and LTR, light and dark.
- No patient identifiers in sample data, screenshots, QA docs or commits.
- Clinical wording follows the global clinical-content rules (named sources, `TODO(verify)`).
- Work on a branch and open a PR; `main` deploys to production.
