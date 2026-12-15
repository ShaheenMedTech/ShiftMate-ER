import React, { useMemo, useState } from 'react'
import { Pill, Search } from 'lucide-react'
import { useApp } from '../../hooks/useApp'
import { Page, ToolHeader, ClinicalNotice, Segmented, useL } from '../../components/tools'
import { SHOW_DOSES } from '../../lib/doses'
import { CATEGORIES, DRUGS, statedDose, calculatedDose } from './drugData'

function Regimen({ r, weight }) {
  const { ui } = useApp()
  const L = useL()
  const calc = calculatedDose(r, weight)

  return (
    <div className={`rounded-xl p-3 ${ui.mutedBg}`} dir="ltr">
      {r.label && <p className="mb-1 text-xs font-medium">{r.label}</p>}
      <div className="grid grid-cols-2 gap-2">
        <div>
          <p className={`text-[11px] ${ui.sub}`}>{L('Dose', 'الجرعة')}</p>
          <p className="font-mono text-sm tabular-nums">{statedDose(r)}</p>
        </div>
        <div>
          <p className={`text-[11px] ${ui.sub}`}>{L('For this weight', 'لهذا الوزن')}</p>
          <p className="font-mono text-sm font-semibold tabular-nums text-primary">
            {calc ? calc.text : r.kind === 'perKg' || r.kind === 'rateKg' ? '—' : L('Not weight-based', 'غير مرتبطة بالوزن')}
          </p>
          {calc?.capped && <p className="text-[11px] text-amber-500">{L('Capped at maximum', 'وصلت للحد الأقصى')}</p>}
        </div>
      </div>
      {r.note && <p className={`mt-2 text-xs ${ui.sub}`}>{r.note}</p>}
      <p className={`mt-2 text-[11px] ${ui.faint}`}>Source: {r.source}</p>
    </div>
  )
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
      DRUGS.filter((d) => d[pop] !== undefined)
        .filter((d) => cat === 'all' || d.cat === cat)
        .filter((d) => d.name.toLowerCase().includes(q.trim().toLowerCase())),
    [pop, cat, q],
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
              'Check the weight basis (ideal or total body weight) and your local concentrations. Volumes are not calculated.',
              'تحقّق من أساس الوزن (المثالي أو الكلي) ومن التراكيز المتوفرة محلياً. الحجم بالمل غير محسوب.',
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
          const regimens = d[pop]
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
                {(!regimens || !SHOW_DOSES) && (
                  <span className="shrink-0 rounded-full bg-amber-500/15 px-2.5 py-1 text-xs text-amber-500">
                    {!SHOW_DOSES ? L('Hidden on web', 'مخفية في الويب') : L('No reviewed value', 'لا توجد قيمة معتمدة')}
                  </span>
                )}
              </div>
              {SHOW_DOSES && regimens && (
                <div className="grid gap-2">
                  {regimens.map((r, i) => (
                    <Regimen key={i} r={r} weight={validWeight ? w : 0} />
                  ))}
                </div>
              )}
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
