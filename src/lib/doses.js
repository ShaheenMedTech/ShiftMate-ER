// Dose visibility. Doses are shown only in the desktop (Tauri) build. For the public web build,
// scripts/strip-doses-plugin.mjs removes them from the data before bundling, using redactDoses below.
// __SHOW_DOSES__ is defined in vite.config.js.
/* global __SHOW_DOSES__ */
export const SHOW_DOSES = typeof __SHOW_DOSES__ !== 'undefined' && __SHOW_DOSES__ === true

export const DOSE_PLACEHOLDER = '[dose per protocol]'

// Matches a number or range followed by a dose/rate/energy unit, e.g. "1 mg", "160–325 mg",
// "1–1.5 mg/kg", "2–10 mcg/min", "120–200 J", "20 mL", "0.4 mg".
const DOSE_RE =
  /\(?\d+(?:\.\d+)?(?:\s*[–-]\s*\d+(?:\.\d+)?)?\s*(?:U\/kg\/h|U\/kg|U\/h|U|mg\/kg\/min|mcg\/kg\/min|mg\/kg|mcg\/kg|mg\/min|mcg\/min|mg|mcg|g|mL|J)\b\)?/g

export function redactDoses(text, placeholder) {
  if (SHOW_DOSES || typeof text !== 'string') return text
  return text.replace(DOSE_RE, placeholder)
}
