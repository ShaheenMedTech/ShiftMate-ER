# Changelog

All notable user-facing changes to ShiftMate ER will be documented in this file.

## [Unreleased]

### Added

- Installable, offline-capable phone app (PWA) with an "Install on your phone" card in Settings (#65).

### Fixed

- Desktop app now appears in the Linux app menu (desktop entry had no category); window title reads "ShiftMate ER" (#64).
- "More" stays highlighted on its sub-pages, including the clinical tools.
- Trauma checklist timer shows "Resume" after a pause.

### Security

- Web version: drug doses are now removed from the published files. Before, they were hidden on screen but still present in the site's JavaScript. The desktop app is unchanged.
- Build tooling: override `glob` used by `workbox-build` to a patched version (moderate advisories, build-time only).
- Dependency updates: lucide-react, react-router-dom, vite, postcss, @tauri-apps/cli, tauri, serde, serde_json.

## [1.2.0] - 2026-12-15

### Added

- Clinical tools section (More → Tools) (#50, #51):
  - ACLS: adult cardiac arrest flow, resus timer with 2-minute CPR cycle and time since epinephrine, event log with copy and undo.
  - ACLS decision trees for bradycardia, tachycardia, post-ROSC care and ACS, ported from the physician-reviewed ED Quick Reference app (#52).
  - Trauma checklist following the ATLS 11th edition primary survey (xABCDE), with status per section and adjuncts (#54).
  - Weight-based drug calculator for 13 drugs (adult and paediatric), each value with a named source (#53, #55).
- Doses are shown in the desktop app only; the public web version hides them (#52).

### Changed

- New visual identity: midnight blue with clinical teal, in dark and light themes (#49, #51).
- Bundled offline fonts: Commissioner, Red Hat Display, Spline Sans Mono and IBM Plex Sans Arabic (#49).
- Light mode: icon tiles, dividers, hover and selected states now follow the theme (#51).

## [1.1.1] - 2026-11-11

- Improve mobile layouts and update the application icons and desktop binary name (#14, #16).
- Migrate the frontend to Tailwind 4 and coordinate React Router, Vite and Tailwind updates (#12, #24, #32).
- Update dependency security and add continuous integration checks for the web build and Tauri project (#10).
- Update the desktop toolchain to Tauri 2.12.2 with the v1 packaging action (#35), and refresh Rust log and JSON dependencies (#26, #22).

## [1.1.0] - 2026-09-29

### Added

- Cross-platform desktop application support with Tauri
- Linux packages:
  - AppImage
  - DEB
  - RPM
- Windows packages:
  - NSIS installer
  - MSI installer
- GitHub Pages deployment for the web application

### Improved

- Linux AppImage compatibility

[1.2.0]: https://github.com/ShaheenMedTech/ShiftMate-ER/releases/tag/v1.2.0
[1.1.1]: https://github.com/ShaheenMedTech/ShiftMate-ER/releases/tag/v1.1.1
[1.1.0]: https://github.com/ShaheenMedTech/ShiftMate-ER/releases/tag/v1.1.0
