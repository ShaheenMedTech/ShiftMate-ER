// Drug doses for the calculator. Values approved by Dr. Shaheen Ahmed (Dec 2026) from the
// sources named on each regimen. Do not change a value without the physician's review.
//
// Each population (adult / paeds) is an array of regimens, or null when no reviewed value exists
// (a missing key means the drug is not used in that group).
// Regimen kinds:
//   perKg  – dose per kg (min–max), optional cap in the same unit as the calculated dose
//   fixed  – fixed dose, not weight-based
//   rateKg – infusion rate per kg per minute
//   rate   – fixed infusion rate per minute
// Concentrations are not included: they depend on local stock.

export const CATEGORIES = [
  { id: 'rsi', en: 'RSI', ar: 'التنبيب السريع' },
  { id: 'pressors', en: 'Vasopressors', ar: 'رافعات الضغط' },
  { id: 'sedation', en: 'Sedation', ar: 'التهدئة' },
  { id: 'analgesia', en: 'Analgesia', ar: 'المسكنات' },
  { id: 'antidotes', en: 'Antidotes', ar: 'الترياقات' },
]

const MSD = 'MSD Manuals Professional, Medications to Aid Intubation (2026)'
const OHSU = 'OHSU Pediatric Emergency Management Guide'
const MIZZOU = 'University of Missouri Pediatric RSI Guideline (2025)'
const EBM = 'Emergency Medicine Practice (EB Medicine), procedural sedation table'

export const DRUGS = [
  {
    id: 'ketamine', cat: 'rsi', name: 'Ketamine', route: 'IV',
    adult: [{ kind: 'perKg', min: 1, max: 2, unit: 'mg', source: MSD }],
    paeds: [{ kind: 'perKg', min: 1, max: 2, unit: 'mg', source: OHSU }],
  },
  {
    id: 'etomidate', cat: 'rsi', name: 'Etomidate', route: 'IV',
    adult: [{ kind: 'perKg', min: 0.3, unit: 'mg', source: MSD }],
    paeds: [{ kind: 'perKg', min: 0.3, unit: 'mg', source: OHSU }],
  },
  {
    id: 'propofol', cat: 'rsi', name: 'Propofol', route: 'IV',
    adult: [{ kind: 'perKg', min: 1, max: 2, unit: 'mg', note: 'Reduce the dose if there is haemodynamic concern', source: 'VUMC RSI and Intubation Guideline (April 2026)' }],
    paeds: [{ kind: 'perKg', min: 1, max: 2, unit: 'mg', source: OHSU }],
  },
  {
    id: 'rocuronium', cat: 'rsi', name: 'Rocuronium', route: 'IV',
    adult: [{ kind: 'perKg', min: 1, max: 1.2, unit: 'mg', source: 'UMEM Educational Pearls (University of Maryland)' }],
    paeds: [{ kind: 'perKg', min: 1, unit: 'mg', source: MIZZOU }],
  },
  {
    id: 'suxamethonium', cat: 'rsi', name: 'Suxamethonium', route: 'IV',
    adult: [{ kind: 'perKg', min: 1.5, unit: 'mg', source: MSD }],
    paeds: [
      { label: 'Infants', kind: 'perKg', min: 2, unit: 'mg', source: MIZZOU },
      { label: 'Children', kind: 'perKg', min: 1, unit: 'mg', source: MIZZOU },
    ],
  },
  {
    id: 'noradrenaline', cat: 'pressors', name: 'Noradrenaline', route: 'IV infusion',
    adult: [{ kind: 'rateKg', min: 0.05, max: 0.1, unit: 'mcg', note: 'Starting rate; titrate to target MAP 65 mmHg; usual maximum 1 mcg/kg/min', source: 'Nova Scotia EHS Norepinephrine protocol; NHS Scotland CEM norepinephrine guide' }],
    paeds: [{ kind: 'rateKg', min: 0.05, max: 0.1, unit: 'mcg', note: 'Starting rate; titrate to a maximum of 2 mcg/kg/min', source: 'StatPearls, Norepinephrine' }],
  },
  {
    id: 'adrenaline-inf', cat: 'pressors', name: 'Adrenaline (infusion)', route: 'IV infusion',
    adult: [{ kind: 'rate', min: 2, max: 10, unit: 'mcg', source: 'ED Quick Reference ACLS (OGH), AHA bradycardia algorithm' }],
    paeds: [{ kind: 'rateKg', min: 0.03, max: 0.2, unit: 'mcg', note: 'Hypotensive shock; upper limit varies with the clinical scenario', source: 'AHA PALS Reference Card change notice (2021)' }],
  },
  {
    id: 'phenylephrine', cat: 'pressors', name: 'Phenylephrine (push dose)', route: 'IV',
    adult: [{ kind: 'fixed', min: 50, max: 200, unit: 'mcg', note: 'Every 1–5 minutes', source: 'EMCrit, push-dose pressors' }],
  },
  {
    id: 'midazolam', cat: 'sedation', name: 'Midazolam', route: 'IV',
    adult: [{ kind: 'perKg', min: 0.05, max: 0.1, unit: 'mg', source: EBM }],
    paeds: [{ kind: 'perKg', min: 0.1, unit: 'mg', cap: 2.5, note: 'Maximum initial dose 2.5 mg', source: 'CHOP Procedural Sedation Medication Guidance' }],
  },
  {
    id: 'fentanyl', cat: 'analgesia', name: 'Fentanyl', route: 'IV',
    adult: [{ kind: 'perKg', min: 1, unit: 'mcg', source: EBM }],
    paeds: [{ kind: 'perKg', min: 1, max: 2, unit: 'mcg', note: 'Older infants and children', source: 'MDedge Emergency Medicine, pediatric procedural sedation' }],
  },
  {
    id: 'morphine', cat: 'analgesia', name: 'Morphine', route: 'IV',
    adult: [{ kind: 'perKg', min: 0.1, unit: 'mg', note: 'Starting dose for acute pain; titrate', source: 'NEJM Journal Watch Emergency Medicine (2007); Turk J Emerg Med (2018)' }],
    paeds: [{ kind: 'perKg', min: 0.1, unit: 'mg', source: 'MDedge Emergency Medicine, pediatric procedural sedation' }],
  },
  {
    id: 'naloxone', cat: 'antidotes', name: 'Naloxone', route: 'IV',
    adult: [
      { kind: 'fixed', min: 0.4, max: 2, unit: 'mg', source: 'GoodRx, Narcan dosage (2026)' },
      { label: 'Opioid-dependent: small initial dose', kind: 'fixed', min: 0.04, max: 0.1, unit: 'mg', source: 'StatPearls, Naloxone' },
    ],
    paeds: [{ kind: 'perKg', min: 0.1, unit: 'mg', cap: 2, note: 'IV/IO/IM; maximum 2 mg', source: 'CIUSSS de la Capitale-Nationale antidote guide' }],
  },
  {
    id: 'flumazenil', cat: 'antidotes', name: 'Flumazenil', route: 'IV',
    adult: [{ kind: 'fixed', min: 0.2, unit: 'mg', note: 'May repeat to a maximum of 1 mg', source: 'University of Calgary, Clinical Pharmacology pearl' }],
    paeds: [{ kind: 'perKg', min: 0.01, unit: 'mg', cap: 0.2, note: 'Maximum 0.2 mg', source: 'University of Calgary, Clinical Pharmacology pearl' }],
  },
]

const round = (n) => {
  if (!Number.isFinite(n)) return '—'
  const d = n >= 100 ? 0 : n >= 1 ? 1 : 2
  return Number(n.toFixed(d)).toString()
}

const range = (a, b) => (b != null && b !== a ? `${round(a)}–${round(b)}` : round(a))

// Text for the stated dose, e.g. "1–2 mg/kg", "0.4–2 mg", "0.05–0.1 mcg/kg/min".
export function statedDose(r) {
  const v = range(r.min, r.max)
  if (r.kind === 'perKg') return `${v} ${r.unit}/kg`
  if (r.kind === 'rateKg') return `${v} ${r.unit}/kg/min`
  if (r.kind === 'rate') return `${v} ${r.unit}/min`
  return `${v} ${r.unit}`
}

// Calculated dose for a weight, or null when the regimen is not weight-based or no weight is given.
export function calculatedDose(r, weight) {
  if (!(weight > 0)) return null
  if (r.kind !== 'perKg' && r.kind !== 'rateKg') return null
  let lo = r.min * weight
  let hi = r.max != null ? r.max * weight : null
  let capped = false
  if (r.cap != null) {
    if (lo > r.cap) { lo = r.cap; capped = true }
    if (hi != null && hi > r.cap) { hi = r.cap; capped = true }
  }
  const unit = r.kind === 'rateKg' ? `${r.unit}/min` : r.unit
  return { text: `${range(lo, hi)} ${unit}`, capped }
}
