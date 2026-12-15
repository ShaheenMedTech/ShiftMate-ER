import React, { useState } from 'react'
import { ShieldPlus, Play, Pause, RotateCcw, ChevronDown, Check } from 'lucide-react'
import { useApp } from '../../hooks/useApp'
import { Page, ToolHeader, ClinicalNotice, useL, useStopwatch, formatClock } from '../../components/tools'

// ATLS 11th edition (ACS, 2025) primary survey: xABCDE, with exsanguinating external
// haemorrhage controlled first. Wording reviewed and approved by Dr. Shaheen Ahmed (Dec 2026).
const SECTIONS = [
  {
    id: 'c',
    letter: 'x',
    en: 'Exsanguinating external haemorrhage',
    ar: 'النزف الخارجي المميت',
    items: [
      { en: 'Direct pressure applied', ar: 'تطبيق ضغط مباشر' },
      { en: 'Tourniquet / haemostatic packing if needed', ar: 'رباط ضاغط / حشو مرقئ عند الحاجة' },
      { en: 'Pelvic binder considered', ar: 'النظر في حزام الحوض' },
    ],
  },
  {
    id: 'a',
    letter: 'A',
    en: 'Airway with spinal motion restriction',
    ar: 'مجرى الهواء مع تقييد حركة العمود الفقري',
    items: [
      { en: 'Airway patent / talking', ar: 'مجرى الهواء مفتوح / يتكلم' },
      { en: 'Selective spinal motion restriction; manual in-line stabilisation during intubation', ar: 'تقييد انتقائي لحركة العمود الفقري؛ تثبيت يدوي على الخط أثناء التنبيب' },
      { en: 'Definitive airway needed?', ar: 'هل يحتاج مجرى هواء نهائياً؟' },
      { en: 'Resuscitate shock before RSI; video laryngoscopy preferred', ar: 'عالج الصدمة قبل التنبيب السريع؛ منظار الحنجرة المرئي مفضّل' },
    ],
  },
  {
    id: 'b',
    letter: 'B',
    en: 'Breathing',
    ar: 'التنفس',
    items: [
      { en: 'RR and SpO₂ recorded', ar: 'تسجيل معدل التنفس والتشبع' },
      { en: 'Chest inspected, palpated, auscultated', ar: 'فحص الصدر بالنظر والجس والسماعة' },
      { en: 'Tension pneumothorax excluded / decompressed', ar: 'استبعاد الاسترواح الضاغط / تخفيفه' },
    ],
  },
  {
    id: 'circ',
    letter: 'C',
    en: 'Circulation',
    ar: 'الدورة الدموية',
    items: [
      { en: 'HR, BP, capillary refill recorded', ar: 'تسجيل النبض والضغط وامتلاء الشعيرات' },
      { en: 'Two large-bore IV/IO access', ar: 'خطان وريديان/عظميان واسعان' },
      { en: 'Damage control resuscitation: permissive hypotension, early blood products, limit crystalloid', ar: 'إنعاش التحكم بالضرر: ضغط منخفض مقصود، ونقل دم مبكر، وتقليل المحاليل البلورية' },
      { en: 'Bloods and crossmatch sent', ar: 'إرسال التحاليل والتوافق الدموي' },
      { en: 'Bleeding sources: chest, abdomen, pelvis, long bones, external', ar: 'مصادر النزف: الصدر، البطن، الحوض، العظام الطويلة، الخارج' },
    ],
  },
  {
    id: 'd',
    letter: 'D',
    en: 'Disability',
    ar: 'الحالة العصبية',
    items: [
      { en: 'GCS / AVPU recorded', ar: 'تسجيل GCS / AVPU' },
      { en: 'Pupils checked', ar: 'فحص الحدقتين' },
      { en: 'Glucose checked', ar: 'قياس السكر' },
    ],
  },
  {
    id: 'e',
    letter: 'E',
    en: 'Exposure',
    ar: 'الكشف',
    items: [
      { en: 'Fully exposed, log roll done', ar: 'كشف كامل وتقليب جانبي' },
      { en: 'Temperature recorded, hypothermia prevented', ar: 'تسجيل الحرارة ومنع انخفاضها' },
    ],
  },
]

const ADJUNCTS = [
  { id: 'efast', en: 'eFAST', ar: 'eFAST' },
  { id: 'cxr', en: 'Chest X-ray', ar: 'أشعة الصدر' },
  { id: 'pxr', en: 'Pelvis X-ray', ar: 'أشعة الحوض' },
  { id: 'ecg', en: 'ECG', ar: 'تخطيط القلب' },
  { id: 'vbg', en: 'VBG / lactate', ar: 'غازات وريدية / لاكتات' },
]

const STATUS = {
  pending: { en: 'Pending', ar: 'معلّق', cls: 'bg-surface-high' },
  done: { en: 'Done', ar: 'تم', cls: 'bg-emerald-500/15 text-emerald-500' },
  concern: { en: 'Concern', ar: 'مقلق', cls: 'bg-red-500/15 text-red-400' },
}

export default function Trauma() {
  const { ui, lang } = useApp()
  const L = useL()
  const sw = useStopwatch()
  const [checked, setChecked] = useState({})
  const [concern, setConcern] = useState({})
  const [open, setOpen] = useState('c')
  const [adj, setAdj] = useState({})

  const statusOf = (s) => {
    if (concern[s.id]) return 'concern'
    return s.items.every((_, i) => checked[`${s.id}${i}`]) ? 'done' : 'pending'
  }

  const reset = () => {
    sw.reset()
    setChecked({})
    setConcern({})
    setAdj({})
    setOpen('c')
  }

  return (
    <Page>
      <ToolHeader
        icon={ShieldPlus}
        title={L('Trauma checklist', 'قائمة فحص الإصابات')}
        subtitle={L('Primary survey · xABCDE (ATLS 11)', 'المسح الأولي · xABCDE (ATLS 11)')}
      />
      <ClinicalNotice />

      <section className={`mb-5 flex items-center gap-3 rounded-2xl p-4 ${ui.card}`}>
        <div className="flex-1">
          <p className={`text-xs ${ui.sub}`}>{L('Since arrival', 'منذ الوصول')}</p>
          <p className="font-mono text-2xl font-semibold tabular-nums">{formatClock(sw.elapsed)}</p>
        </div>
        <button
          type="button"
          onClick={sw.running ? sw.pause : sw.start}
          className="inline-flex items-center gap-2 rounded-xl bg-primary px-4 py-3 text-sm font-medium text-on-primary hover:bg-primary/90"
        >
          {sw.running ? <Pause size={16} /> : <Play size={16} />}
          {sw.running ? L('Pause', 'إيقاف مؤقت') : sw.elapsed > 0 ? L('Resume', 'استئناف') : L('Start', 'ابدأ')}
        </button>
        <button
          type="button"
          onClick={reset}
          aria-label={L('Reset checklist', 'إعادة ضبط القائمة')}
          className={`inline-flex items-center rounded-xl px-4 py-3 ${ui.buttonSecondary}`}
        >
          <RotateCcw size={16} />
        </button>
      </section>

      <div className="space-y-2">
        {SECTIONS.map((s) => {
          const st = statusOf(s)
          const isOpen = open === s.id
          return (
            <div key={s.id} className={`rounded-2xl ${ui.card}`}>
              <button
                type="button"
                onClick={() => setOpen(isOpen ? null : s.id)}
                aria-expanded={isOpen}
                className="flex w-full items-center gap-3 p-4 text-start"
              >
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-primary/15 font-display text-lg font-bold text-primary">
                  {s.letter}
                </span>
                <span className="min-w-0 flex-1 font-medium">{lang === 'ar' ? s.ar : s.en}</span>
                <span className={`rounded-full px-2.5 py-1 text-xs font-medium ${STATUS[st].cls}`}>
                  {lang === 'ar' ? STATUS[st].ar : STATUS[st].en}
                </span>
                <ChevronDown size={18} className={`shrink-0 transition ${isOpen ? 'rotate-180' : ''}`} />
              </button>
              {isOpen && (
                <div className={`border-t px-4 pb-4 pt-2 ${ui.divider}`}>
                  <ul className="space-y-1">
                    {s.items.map((it, i) => {
                      const key = `${s.id}${i}`
                      const on = !!checked[key]
                      return (
                        <li key={key}>
                          <label className="flex cursor-pointer items-start gap-3 rounded-lg py-2">
                            <input
                              type="checkbox"
                              checked={on}
                              onChange={() => setChecked((c) => ({ ...c, [key]: !on }))}
                              className="sr-only"
                            />
                            <span
                              aria-hidden="true"
                              className={`mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-md border ${
                                on ? 'border-primary bg-primary text-on-primary' : ui.divider
                              }`}
                            >
                              {on && <Check size={14} />}
                            </span>
                            <span className={`text-sm ${on ? ui.sub : ''}`}>{lang === 'ar' ? it.ar : it.en}</span>
                          </label>
                        </li>
                      )
                    })}
                  </ul>
                  <button
                    type="button"
                    onClick={() => setConcern((c) => ({ ...c, [s.id]: !c[s.id] }))}
                    aria-pressed={!!concern[s.id]}
                    className={`mt-2 rounded-lg px-3 py-1.5 text-xs ${
                      concern[s.id] ? 'bg-red-500/15 text-red-400' : ui.buttonSecondary
                    }`}
                  >
                    {concern[s.id] ? L('Concern flagged', 'تم التعليم كمقلق') : L('Flag concern', 'علّم كمقلق')}
                  </button>
                </div>
              )}
            </div>
          )
        })}
      </div>

      <section className="mt-5">
        <p className="mb-2 font-semibold">{L('Adjuncts', 'الفحوصات المساعدة')}</p>
        <div className="flex flex-wrap gap-2">
          {ADJUNCTS.map((a) => (
            <button
              key={a.id}
              type="button"
              aria-pressed={!!adj[a.id]}
              onClick={() => setAdj((x) => ({ ...x, [a.id]: !x[a.id] }))}
              className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-sm ${
                adj[a.id] ? 'border-primary/60 bg-primary/15 text-primary' : ui.divider
              }`}
            >
              {adj[a.id] && <Check size={14} />}
              {lang === 'ar' ? a.ar : a.en}
            </button>
          ))}
        </div>
      </section>

      <p className={`mt-6 text-xs ${ui.faint}`}>
        {L('Checklist state is not saved and clears when you leave this screen.', 'حالة القائمة لا تُحفظ وتُمسح عند مغادرة الشاشة.')}
      </p>
    </Page>
  )
}
