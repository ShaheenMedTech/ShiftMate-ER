import React, { useMemo, useState } from 'react'
import { Pill, Search } from 'lucide-react'
import { useApp } from '../../hooks/useApp'
import { Page, ToolHeader, ClinicalNotice, Segmented, useL } from '../../components/tools'
import { SHOW_DOSES } from '../../lib/doses'

// Weight-based calculator shell. Every dose field is intentionally empty (null).
// TODO(verify): fill dosePerKg (mg/kg), maxDose (mg) and concentration (mg/mL) per drug and
// population from a named source (e.g. BNF / BNFc, departmental RSI protocol) after clinical review.
// A card only calculates when all values it needs are present.
const CATEGORIES = [
  { id: 'rsi', en: 'RSI', ar: 'التنبيب السريع' },
  { id: 'pressors', en: 'Vasopressors', ar: 'رافعات الضغط' },
  { id: 'sedation', en: 'Sedation', ar: 'التهدئة' },
  { id: 'analgesia', en: 'Analgesia', ar: 'المسكنات' },
  { id: 'antidotes', en: 'Antidotes', ar: 'الترياقات' },
]

const empty = { dosePerKg: null, maxDose: null, concentration: null }

const DRUGS = [
  { id: 'ketamine', cat: 'rsi', name: 'Ketamine', route: 'IV', pop: { adult: { ...empty }, paeds: { ...empty } } },
  { id: 'etomidate', cat: 'rsi', name: 'Etomidate', route: 'IV', pop: { adult: { ...empty }, paeds: { ...empty } } },
  { id: 'propofol', cat: 'rsi', name: 'Propofol', route: 'IV', pop: { adult: { ...empty }, paeds: { ...empty } } },
  { id: 'rocuronium', cat: 'rsi', name: 'Rocuronium', route: 'IV', pop: { adult: { ...empty }, paeds: { ...empty } } },
  { id: 'suxamethonium', cat: 'rsi', name: 'Suxamethonium', route: 'IV', pop: { adult: { ...empty }, paeds: { ...empty } } },
  { id: 'noradrenaline', cat: 'pressors', name: 'Noradrenaline', route: 'IV infusion', pop: { adult: { ...empty }, paeds: { ...empty } } },
  { id: 'adrenaline-inf', cat: 'pressors', name: 'Adrenaline (infusion)', route: 'IV infusion', pop: { adult: { ...empty }, paeds: { ...empty } } },
  { id: 'phenylephrine', cat: 'pressors', name: 'Phenylephrine', route: 'IV', pop: { adult: { ...empty } } },
  { id: 'midazolam', cat: 'sedation', name: 'Midazolam', route: 'IV', pop: { adult: { ...empty }, paeds: { ...empty } } },
  { id: 'fentanyl', cat: 'analgesia', name: 'Fentanyl', route: 'IV', pop: { adult: { ...empty }, paeds: { ...empty } } },
  { id: 'morphine', cat: 'analgesia', name: 'Morphine', route: 'IV', pop: { adult: { ...empty }, paeds: { ...empty } } },
  { id: 'naloxone', cat: 'antidotes', name: 'Naloxone', route: 'IV / IM', pop: { adult: { ...empty }, paeds: { ...empty } } },
  { id: 'flumazenil', cat: 'antidotes', name: 'Flumazenil', route: 'IV', pop: { adult: { ...empty } } },
]

const fmt = (n) => (Number.isFinite(n) ? Number(n.toFixed(2)).toString() : '—')

function calc(values, weight) {
  if (!SHOW_DOSES) return { dose: null, volume: null }
  const { dosePerKg, maxDose, concentration } = values || {}
  if (dosePerKg == null || !(weight > 0)) return { dose: null, volume: null }
  let dose = dosePerKg * weight
  if (maxDose != null) dose = Math.min(dose, maxDose)
  return { dose, volume: concentration ? dose / concentration : null }
}

export default function Drugs() {
  const { ui, lang } = useApp()
  const L = useL()
  const [weight, setWeight] = useState('')
  const [pop, setPop] = useState('adult')
  const [cat, setCat] = useState('all')
  const [q, setQ] = useState('')

  const w = parseFloat(weight)
  const validWeight = w > 0 && w <= 300

  const list = useMemo(
    () =>
      DRUGS.filter((d) => d.pop[pop])
        .filter((d) => cat === 'all' || d.cat === cat)
        .filter((d) => d.name.toLowerCase().includes(q.trim().toLowerCase())),
    [pop, cat, q],
  )

  const field = (label, value, unit) => (
    <div className={`rounded-lg px-3 py-2 ${ui.mutedBg}`}>
      <p className={`text-[11px] ${ui.sub}`}>{label}</p>
      <p className="font-mono text-sm tabular-nums">
        {value} <span className={ui.sub}>{unit}</span>
      </p>
    </div>
  )

  return (
    <Page>
      <ToolHeader
        icon={Pill}
        title={L('Drug doses', 'جرعات الأدوية')}
        subtitle={L('Weight-based calculator', 'حاسبة حسب الوزن')}
      />
      <ClinicalNotice>
        {SHOW_DOSES
          ? L(
              'Dose values are empty until reviewed and entered from a named source.',
              'قيم الجرعات فارغة حتى تُراجَع وتُدخَل من مصدر معتمد.',
            )
          : L(
              'Doses are hidden in the web version. Use the desktop app or your departmental protocol.',
              'الجرعات مخفية في نسخة الويب. استخدم تطبيق سطح المكتب أو بروتوكول القسم.',
            )}
      </ClinicalNotice>

      <section className={`mb-4 grid gap-3 rounded-2xl p-4 sm:grid-cols-2 ${ui.card}`}>
        <label className="block">
          <span className={`mb-1 block text-xs ${ui.sub}`}>{L('Weight (kg)', 'الوزن (كغ)')}</span>
          <input
            type="number"
            inputMode="decimal"
            min="0"
            max="300"
            step="0.1"
            value={weight}
            onChange={(e) => setWeight(e.target.value)}
            placeholder="—"
            className={`w-full rounded-xl px-4 py-3 font-mono text-lg outline-none ${ui.input}`}
          />
          {weight !== '' && !validWeight && (
            <span className="mt-1 block text-xs text-red-400">{L('Enter a weight between 0 and 300 kg.', 'أدخل وزناً بين 0 و300 كغ.')}</span>
          )}
        </label>
        <div>
          <span className={`mb-1 block text-xs ${ui.sub}`}>{L('Patient group', 'فئة المريض')}</span>
          <Segmented
            label={L('Patient group', 'فئة المريض')}
            value={pop}
            onChange={setPop}
            options={[
              { value: 'adult', label: L('Adult', 'بالغ') },
              { value: 'paeds', label: L('Paediatric', 'أطفال') },
            ]}
          />
        </div>
      </section>

      <div className="relative mb-3">
        <Search size={16} className={`pointer-events-none absolute top-1/2 -translate-y-1/2 start-3 ${ui.sub}`} />
        <input
          type="search"
          value={q}
          onChange={(e) => setQ(e.target.value)}
          placeholder={L('Search drugs', 'ابحث عن دواء')}
          className={`w-full rounded-xl py-2.5 pe-3 ps-9 text-sm outline-none ${ui.input}`}
        />
      </div>

      <div className="mb-4 flex gap-2 overflow-x-auto pb-1">
        {[{ id: 'all', en: 'All', ar: 'الكل' }, ...CATEGORIES].map((c) => (
          <button
            key={c.id}
            type="button"
            aria-pressed={cat === c.id}
            onClick={() => setCat(c.id)}
            className={`whitespace-nowrap rounded-full border px-3 py-1.5 text-sm ${
              cat === c.id ? 'border-primary/60 bg-primary/15 text-primary' : ui.divider
            }`}
          >
            {lang === 'ar' ? c.ar : c.en}
          </button>
        ))}
      </div>

      <div className="grid gap-3">
        {list.map((d) => {
          const v = d.pop[pop]
          const r = calc(v, validWeight ? w : 0)
          const catLabel = CATEGORIES.find((c) => c.id === d.cat)
          return (
            <article key={d.id} className={`rounded-2xl p-4 ${ui.card}`}>
              <div className="mb-3 flex items-start justify-between gap-3">
                <div>
                  <p className="font-semibold" dir="ltr">{d.name}</p>
                  <p className={`text-xs ${ui.sub}`}>
                    {lang === 'ar' ? catLabel.ar : catLabel.en} · <span dir="ltr">{d.route}</span>
                  </p>
                </div>
                {v.dosePerKg == null && (
                  <span className="shrink-0 rounded-full bg-amber-500/15 px-2.5 py-1 text-xs text-amber-500">
                    {L('Pending review', 'بانتظار المراجعة')}
                  </span>
                )}
              </div>
              <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
                {field(L('Dose / kg', 'الجرعة / كغ'), SHOW_DOSES ? fmt(v.dosePerKg ?? NaN) : '—', 'mg/kg')}
                {field(L('Concentration', 'التركيز'), SHOW_DOSES ? fmt(v.concentration ?? NaN) : '—', 'mg/mL')}
                {field(L('Dose', 'الجرعة'), fmt(r.dose ?? NaN), 'mg')}
                {field(L('Volume', 'الحجم'), fmt(r.volume ?? NaN), 'mL')}
              </div>
            </article>
          )
        })}
        {list.length === 0 && (
          <p className={`rounded-2xl p-6 text-center text-sm ${ui.card} ${ui.sub}`}>{L('No drugs match.', 'لا توجد نتائج.')}</p>
        )}
      </div>
    </Page>
  )
}
