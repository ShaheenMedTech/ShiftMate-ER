import React, { useState } from 'react'
import { HeartPulse, Play, Pause, RotateCcw, Zap, Syringe, Activity, Wind, CircleCheck, Copy, Trash2 } from 'lucide-react'
import { useApp } from '../../hooks/useApp'
import { Page, ToolHeader, ClinicalNotice, Segmented, useL, useStopwatch, formatClock } from '../../components/tools'
import DecisionTree from './DecisionTree'
import { SHOW_DOSES } from '../../lib/doses'

// Source: AHA Adult Cardiac Arrest Algorithm, cross-checked against the physician-reviewed
// ED Quick Reference app (ACLS, OGH): rhythm check every 2 min, epinephrine every 3–5 min.
const CPR_CYCLE_SEC = 120
const EPI_WINDOW_SEC = [180, 300] // every 3–5 minutes: due at 3, overdue at 5

const EVENTS = [
  { id: 'shock', icon: Zap, en: 'Shock', ar: 'صدمة' },
  { id: 'epi', icon: Syringe, en: 'Epinephrine', ar: 'إبينفرين' },
  { id: 'antiarr', icon: Syringe, en: 'Amiodarone / lidocaine', ar: 'أميودارون / ليدوكايين' },
  { id: 'rhythm', icon: Activity, en: 'Rhythm check', ar: 'فحص النظم' },
  { id: 'airway', icon: Wind, en: 'Advanced airway', ar: 'مجرى هواء متقدم' },
  { id: 'rosc', icon: CircleCheck, en: 'ROSC', ar: 'عودة الدورة الدموية' },
]

const START_STEPS = [
  { en: 'Start CPR', ar: 'ابدأ الإنعاش القلبي الرئوي', sub: { en: 'Give oxygen · attach monitor/defibrillator', ar: 'أعطِ الأكسجين · صِل جهاز المراقبة/مزيل الرجفان' } },
  { en: 'Rhythm shockable?', ar: 'هل النظم قابل للصدمة؟', sub: { en: 'Choose the branch below', ar: 'اختر المسار أدناه' } },
]

const SHOCKABLE = [
  { en: 'Shock', ar: 'صدمة' },
  { en: 'CPR 2 min · IV/IO access', ar: 'إنعاش دقيقتان · وصول وريدي/عظمي' },
  { en: 'Rhythm check → shock if shockable', ar: 'فحص النظم ← صدمة إن كان قابلاً' },
  { en: 'CPR 2 min · epinephrine every 3–5 min', ar: 'إنعاش دقيقتان · إبينفرين كل 3–5 دقائق' },
  { en: 'Consider advanced airway, capnography', ar: 'فكّر بمجرى هواء متقدم وقياس CO₂' },
  { en: 'Rhythm check → shock if shockable', ar: 'فحص النظم ← صدمة إن كان قابلاً' },
  { en: 'CPR 2 min · amiodarone or lidocaine', ar: 'إنعاش دقيقتان · أميودارون أو ليدوكايين' },
  { en: 'Treat reversible causes', ar: 'عالج الأسباب القابلة للعكس' },
]

const NON_SHOCKABLE = [
  { en: 'Epinephrine as soon as possible', ar: 'إبينفرين في أسرع وقت' },
  { en: 'CPR 2 min · IV/IO access', ar: 'إنعاش دقيقتان · وصول وريدي/عظمي' },
  { en: 'Epinephrine every 3–5 min', ar: 'إبينفرين كل 3–5 دقائق' },
  { en: 'Consider advanced airway, capnography', ar: 'فكّر بمجرى هواء متقدم وقياس CO₂' },
  { en: 'Rhythm check → if shockable, go to shockable branch', ar: 'فحص النظم ← إن صار قابلاً للصدمة انتقل للمسار الآخر' },
  { en: 'CPR 2 min · treat reversible causes', ar: 'إنعاش دقيقتان · عالج الأسباب القابلة للعكس' },
]

const HS = [
  { en: 'Hypovolaemia', ar: 'نقص حجم الدم' },
  { en: 'Hypoxia', ar: 'نقص الأكسجة' },
  { en: 'Hydrogen ion (acidosis)', ar: 'الحماض' },
  { en: 'Hypo-/hyperkalaemia', ar: 'نقص/فرط بوتاسيوم الدم' },
  { en: 'Hypothermia', ar: 'انخفاض حرارة الجسم' },
]
const TS = [
  { en: 'Tension pneumothorax', ar: 'استرواح صدري ضاغط' },
  { en: 'Tamponade, cardiac', ar: 'اندحاس قلبي' },
  { en: 'Toxins', ar: 'السموم' },
  { en: 'Thrombosis, pulmonary', ar: 'خثار رئوي' },
  { en: 'Thrombosis, coronary', ar: 'خثار تاجي' },
]

function Steps({ items, tone, ui, lang }) {
  const tones = {
    red: 'border-red-500/40 bg-red-500/10',
    amber: 'border-amber-500/40 bg-amber-500/10',
  }
  return (
    <ol className={`space-y-2 rounded-2xl border p-4 ${tones[tone]}`}>
      {items.map((s, i) => (
        <li key={i} className="flex gap-3 text-sm">
          <span className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-xs font-semibold ${ui.iconBg}`}>
            {i + 1}
          </span>
          <span className="pt-0.5">{lang === 'ar' ? s.ar : s.en}</span>
        </li>
      ))}
    </ol>
  )
}

function ArrestFlow() {
  const { ui, lang } = useApp()
  const L = useL()
  const [branch, setBranch] = useState('shockable')

  return (
    <section className="space-y-3">
      {START_STEPS.map((s, i) => (
        <div key={i} className={`flex gap-3 rounded-2xl p-4 ${ui.card}`}>
          <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-primary/15 text-sm font-semibold text-primary">
            {i + 1}
          </span>
          <div>
            <p className="font-semibold">{lang === 'ar' ? s.ar : s.en}</p>
            <p className={`text-sm ${ui.sub}`}>{lang === 'ar' ? s.sub.ar : s.sub.en}</p>
          </div>
        </div>
      ))}

      <div className="grid grid-cols-2 gap-2">
        <button
          type="button"
          onClick={() => setBranch('shockable')}
          aria-pressed={branch === 'shockable'}
          className={`rounded-xl border px-3 py-3 text-start text-sm transition ${
            branch === 'shockable' ? 'border-red-500/60 bg-red-500/15 font-semibold' : `${ui.divider} ${ui.hoverCard}`
          }`}
        >
          {L('Shockable', 'قابل للصدمة')}
          <span className={`block text-xs ${ui.sub}`}>VF / pVT</span>
        </button>
        <button
          type="button"
          onClick={() => setBranch('non')}
          aria-pressed={branch === 'non'}
          className={`rounded-xl border px-3 py-3 text-start text-sm transition ${
            branch === 'non' ? 'border-amber-500/60 bg-amber-500/15 font-semibold' : `${ui.divider} ${ui.hoverCard}`
          }`}
        >
          {L('Non-shockable', 'غير قابل للصدمة')}
          <span className={`block text-xs ${ui.sub}`}>{L('Asystole / PEA', 'انعدام النبض الكهربائي / PEA')}</span>
        </button>
      </div>

      {branch === 'shockable' ? (
        <Steps items={SHOCKABLE} tone="red" ui={ui} lang={lang} />
      ) : (
        <Steps items={NON_SHOCKABLE} tone="amber" ui={ui} lang={lang} />
      )}

      <div className={`rounded-2xl p-4 ${ui.card}`}>
        <p className="mb-3 font-semibold">{L('Reversible causes (Hs and Ts)', 'الأسباب القابلة للعكس (Hs و Ts)')}</p>
        <div className="grid grid-cols-1 gap-x-6 gap-y-1 text-sm sm:grid-cols-2">
          <ul className="space-y-1">
            {HS.map((x) => (
              <li key={x.en}>{lang === 'ar' ? x.ar : x.en}</li>
            ))}
          </ul>
          <ul className="space-y-1">
            {TS.map((x) => (
              <li key={x.en}>{lang === 'ar' ? x.ar : x.en}</li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  )
}

function ResusTimer() {
  const { ui, lang } = useApp()
  const L = useL()
  const sw = useStopwatch()
  const [log, setLog] = useState([])
  const [copied, setCopied] = useState(false)

  const lastOf = (id) => {
    for (let i = log.length - 1; i >= 0; i -= 1) if (log[i].id === id) return log[i].t
    return null
  }
  const lastCycleStart = Math.max(0, lastOf('rhythm') ?? 0)
  const cycleLeft = CPR_CYCLE_SEC - ((sw.elapsed - lastCycleStart) % CPR_CYCLE_SEC)
  const lastEpi = lastOf('epi')
  const sinceEpi = lastEpi == null ? null : sw.elapsed - lastEpi
  const epiTone =
    sinceEpi == null ? '' : sinceEpi >= EPI_WINDOW_SEC[1] ? 'text-red-400' : sinceEpi >= EPI_WINDOW_SEC[0] ? 'text-amber-500' : ''

  const add = (ev) => {
    if (!sw.running && sw.elapsed === 0) sw.start()
    setLog((l) => [...l, { id: ev.id, t: sw.elapsed }])
  }

  const copy = async () => {
    const text = log
      .map((e) => {
        const ev = EVENTS.find((x) => x.id === e.id)
        return `${formatClock(e.t)}  ${lang === 'ar' ? ev.ar : ev.en}`
      })
      .join('\n')
    try {
      await navigator.clipboard.writeText(text)
      setCopied(true)
      setTimeout(() => setCopied(false), 1500)
    } catch {
      setCopied(false)
    }
  }

  return (
    <section className={`mb-5 rounded-2xl p-4 ${ui.card}`}>
      <div className="grid grid-cols-3 gap-2 text-center">
        <div>
          <p className={`text-xs ${ui.sub}`}>{L('Elapsed', 'المنقضي')}</p>
          <p className="font-mono text-2xl font-semibold tabular-nums">{formatClock(sw.elapsed)}</p>
        </div>
        <div>
          <p className={`text-xs ${ui.sub}`}>{L('CPR cycle', 'دورة الإنعاش')}</p>
          <p className="font-mono text-2xl font-semibold tabular-nums text-primary">
            {sw.elapsed === 0 ? '02:00' : formatClock(cycleLeft)}
          </p>
        </div>
        <div>
          <p className={`text-xs ${ui.sub}`}>{L('Since epinephrine', 'منذ الإبينفرين')}</p>
          <p className={`font-mono text-2xl font-semibold tabular-nums ${epiTone}`}>
            {sinceEpi == null ? '—' : formatClock(sinceEpi)}
          </p>
        </div>
      </div>

      <div className="mt-4 flex gap-2">
        <button
          type="button"
          onClick={sw.running ? sw.pause : sw.start}
          className="inline-flex flex-1 items-center justify-center gap-2 rounded-xl bg-primary px-4 py-3 text-sm font-medium text-on-primary hover:bg-primary/90"
        >
          {sw.running ? <Pause size={16} /> : <Play size={16} />}
          {sw.running ? L('Pause', 'إيقاف مؤقت') : sw.elapsed > 0 ? L('Resume', 'استئناف') : L('Start', 'ابدأ')}
        </button>
        <button
          type="button"
          onClick={() => {
            sw.reset()
            setLog([])
          }}
          aria-label={L('Reset timer and log', 'إعادة ضبط المؤقت والسجل')}
          className={`inline-flex items-center justify-center rounded-xl px-4 py-3 ${ui.buttonSecondary}`}
        >
          <RotateCcw size={16} />
        </button>
      </div>

      <p className={`mt-4 mb-2 text-xs font-medium ${ui.sub}`}>{L('Log event', 'تسجيل حدث')}</p>
      <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
        {EVENTS.map((ev) => (
          <button
            key={ev.id}
            type="button"
            onClick={() => add(ev)}
            className={`inline-flex items-center gap-2 rounded-xl px-3 py-2.5 text-sm ${ui.buttonSecondary}`}
          >
            <ev.icon size={16} className="shrink-0 text-primary" />
            <span className="truncate">{lang === 'ar' ? ev.ar : ev.en}</span>
          </button>
        ))}
      </div>

      {log.length > 0 && (
        <div className={`mt-4 border-t pt-3 ${ui.divider}`}>
          <div className="mb-2 flex items-center justify-between">
            <p className="text-sm font-medium">{L('Event log', 'سجل الأحداث')}</p>
            <div className="flex gap-1">
              <button type="button" onClick={copy} className={`inline-flex items-center gap-1 rounded-lg px-2 py-1 text-xs ${ui.buttonGhost}`}>
                <Copy size={14} /> {copied ? L('Copied', 'تم النسخ') : L('Copy', 'نسخ')}
              </button>
              <button type="button" onClick={() => setLog((l) => l.slice(0, -1))} className={`inline-flex items-center gap-1 rounded-lg px-2 py-1 text-xs ${ui.buttonGhost}`}>
                <Trash2 size={14} /> {L('Undo last', 'تراجع')}
              </button>
            </div>
          </div>
          <ol className="max-h-48 space-y-1 overflow-y-auto text-sm">
            {log
              .map((e, i) => ({ ...e, i }))
              .reverse()
              .map((e) => {
                const ev = EVENTS.find((x) => x.id === e.id)
                return (
                  <li key={e.i} className="flex gap-3">
                    <span className={`font-mono tabular-nums ${ui.sub}`}>{formatClock(e.t)}</span>
                    <span>{lang === 'ar' ? ev.ar : ev.en}</span>
                  </li>
                )
              })}
          </ol>
        </div>
      )}
      <p className={`mt-3 text-xs ${ui.faint}`}>
        {L('The log is not saved. Copy it before leaving this screen.', 'السجل لا يُحفظ. انسخه قبل مغادرة الشاشة.')}
      </p>
    </section>
  )
}

export default function Acls() {
  const L = useL()
  const [tab, setTab] = useState('arrest')

  return (
    <Page>
      <ToolHeader
        icon={HeartPulse}
        title={L('ACLS algorithms', 'خوارزميات الإنعاش المتقدم')}
        subtitle={L('Adult cardiac arrest · AHA', 'توقف القلب لدى البالغين · AHA')}
      />
      <ClinicalNotice>
        {SHOW_DOSES
          ? L('Quick reference only. It does not replace the department\'s approved protocol.', 'مرجع سريع فقط، ولا يغني عن بروتوكول القسم المعتمد.')
          : L('Doses are hidden in the web version. Use the desktop app or your departmental protocol.', 'الجرعات مخفية في نسخة الويب. استخدم تطبيق سطح المكتب أو بروتوكول القسم.')}
      </ClinicalNotice>
      <ResusTimer />
      <div className="mb-4">
        <Segmented
          label={L('Algorithm', 'الخوارزمية')}
          value={tab}
          onChange={setTab}
          options={[
            { value: 'arrest', label: L('Cardiac arrest', 'توقف القلب') },
            { value: 'brady', label: L('Bradycardia', 'بطء القلب') },
            { value: 'tachy', label: L('Tachycardia', 'تسرّع القلب') },
            { value: 'rosc', label: L('Post-ROSC', 'ما بعد عودة النبض') },
            { value: 'acs', label: L('ACS', 'المتلازمة التاجية') },
          ]}
        />
      </div>
      {tab === 'arrest' ? <ArrestFlow /> : <DecisionTree key={tab} treeId={tab} />}
    </Page>
  )
}
