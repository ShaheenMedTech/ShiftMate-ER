// Vite plugin for the web build: replaces the two clinical data modules with copies that hold no
// doses, so dose values never reach the public site's files. Not used for the desktop (Tauri) build.
import { statSync } from 'node:fs'
import { pathToFileURL } from 'node:url'
import { DOSE_PLACEHOLDER, redactDoses } from '../src/lib/doses.js'

// Doses are redacted here because __SHOW_DOSES__ is not defined when Vite's config runs in Node.
const redactAll = (value) => {
  if (typeof value === 'string') return redactDoses(value, DOSE_PLACEHOLDER)
  if (Array.isArray(value)) return value.map(redactAll)
  if (value && typeof value === 'object') {
    return Object.fromEntries(Object.entries(value).map(([k, v]) => [k, redactAll(v)]))
  }
  return value
}

// Keeps one placeholder where a node has doses, so the screen still says a dose is hidden.
const hideList = (list) => (list && list.length > 0 ? [DOSE_PLACEHOLDER] : list)

function stripTrees({ TREES }) {
  const trees = redactAll(TREES)
  for (const tree of Object.values(trees)) {
    for (const node of Object.values(tree.nodes)) {
      if (node.dose) node.dose = hideList(node.dose)
      if (node.doses) node.doses = hideList(node.doses)
    }
  }
  return `export const TREES = ${JSON.stringify(trees)}\nexport default TREES\n`
}

function stripDrugs({ CATEGORIES, DRUGS }) {
  // Only named fields are copied, so a new field on a drug stays out of the web build by default.
  // A null group means "listed, no value"; a missing group means the drug is not used there.
  const drugs = DRUGS.map(({ id, cat, name, route, adult, paeds }) => ({
    id, cat, name, route,
    ...(adult !== undefined && { adult: null }),
    ...(paeds !== undefined && { paeds: null }),
  }))
  return [
    `export const CATEGORIES = ${JSON.stringify(CATEGORIES)}`,
    `export const DRUGS = ${JSON.stringify(drugs)}`,
    `export const statedDose = () => ''`,
    `export const calculatedDose = () => null`,
  ].join('\n')
}

const MODULES = [
  ['/src/pages/tools/aclsTrees.js', stripTrees],
  ['/src/pages/tools/drugData.js', stripDrugs],
]

export default function stripDoses() {
  const handled = new Set()
  let isBuild = false
  return {
    name: 'shiftmate-strip-doses',
    enforce: 'pre',
    configResolved(config) {
      isBuild = config.command === 'build'
    },
    async load(id) {
      const file = id.split('?')[0]
      const match = MODULES.find(([path]) => file.endsWith(path))
      if (!match) return null
      // The query avoids Node's import cache, so edits show up while the dev server runs.
      const source = await import(`${pathToFileURL(file).href}?v=${statSync(file).mtimeMs}`)
      handled.add(match[0])
      return { code: match[1](source), map: null }
    },
    buildEnd(error) {
      if (error || !isBuild) return
      const missed = MODULES.filter(([path]) => !handled.has(path)).map(([path]) => path)
      if (missed.length > 0) this.error(`Dose stripping did not run for: ${missed.join(', ')}`)
    },
  }
}
