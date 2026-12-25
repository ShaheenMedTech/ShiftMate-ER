// Checks a finished build for dose content.
//   node scripts/check-doses.mjs dist              web build: must contain no doses
//   node scripts/check-doses.mjs <dir> --desktop   desktop build: must still contain every dose
import { readdirSync, readFileSync } from 'node:fs'
import { join } from 'node:path'
import { TREES } from '../src/pages/tools/aclsTrees.js'
import { DRUGS } from '../src/pages/tools/drugData.js'

const args = process.argv.slice(2)
const desktop = args.includes('--desktop')
const dir = args.find((a) => !a.startsWith('--')) ?? 'dist'

const text = readdirSync(dir, { recursive: true })
  .map(String)
  .filter((f) => /\.(js|html|css|json|map|webmanifest)$/.test(f))
  .map((f) => readFileSync(join(dir, f), 'utf8'))
  .join('\n')
if (!text.includes('Bradycardia with a pulse')) {
  console.error(`FAIL: ${dir} does not look like a finished ShiftMate build.`)
  process.exit(1)
}

const nodes = Object.values(TREES).flatMap((t) => Object.values(t.nodes))
const treeDoses = nodes.flatMap((n) => [...(n.dose ?? []), ...(n.doses ?? [])])
const drugSources = DRUGS.flatMap((d) => [...(d.adult ?? []), ...(d.paeds ?? [])]).map((r) => r.source)
const known = [...new Set([...treeDoses, ...drugSources])]
if (treeDoses.length === 0 || drugSources.length === 0) {
  console.error('FAIL: no dose data found in the source files, so this check cannot work.')
  process.exit(1)
}

let problems
if (desktop) {
  problems = known.filter((s) => !text.includes(s)).map((s) => `missing: ${s}`)
} else {
  // Deliberately wider than the pattern in src/lib/doses.js, so wording it misses fails here.
  const amount = /\d\s?(?:mg|mcg|µg|mL|mmol|mEq|IU|units?|joules?)\b|\d\s(?:g|J|U)\b|\d\s?U\/(?:kg|h)\b/g
  const regimen = /kind:\s*["'`](?:perKg|fixed|rateKg|rate)["'`]/g
  problems = [
    ...known.filter((s) => text.includes(s)),
    ...[...text.matchAll(amount), ...text.matchAll(regimen)].map((m) =>
      text.slice(Math.max(0, m.index - 30), m.index + 30).replace(/\s+/g, ' '),
    ),
  ].map((s) => `found: ${s}`)
}

if (problems.length > 0) {
  console.error(`FAIL: ${desktop ? 'doses missing from the desktop build' : 'dose content in the web build'} (${problems.length})`)
  problems.slice(0, 20).forEach((p) => console.error(`  ${p}`))
  process.exit(1)
}
console.log(desktop ? `PASS: all ${known.length} dose entries are in the desktop build` : 'PASS: no dose content in the web build')
