import React, { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { ArrowLeft, ArrowRight, TriangleAlert } from 'lucide-react'
import { useApp } from '../hooks/useApp'

// Shared building blocks for the clinical tool screens (ACLS, trauma, drugs).
// Tool state lives in memory only: nothing here is written to localStorage,
// so no patient information is kept after the screen is closed.

export function useL() {
  const { lang } = useApp()
  return (en, ar) => (lang === 'ar' ? ar : en)
}

export function formatClock(totalSeconds) {
  const s = Math.max(0, Math.floor(totalSeconds))
  const h = Math.floor(s / 3600)
  const m = Math.floor((s % 3600) / 60)
  const sec = s % 60
  const mmss = `${String(m).padStart(2, '0')}:${String(sec).padStart(2, '0')}`
  return h > 0 ? `${String(h).padStart(2, '0')}:${mmss}` : mmss
}

// Stopwatch that survives pause/resume. Returns elapsed seconds and controls.
export function useStopwatch() {
  const [running, setRunning] = useState(false)
  const [base, setBase] = useState(0) // seconds accumulated before current run
  const [startedAt, setStartedAt] = useState(null)
  const [, setTick] = useState(0)

  useEffect(() => {
    if (!running) return undefined
    const id = setInterval(() => setTick((n) => n + 1), 250)
    return () => clearInterval(id)
  }, [running])

  const elapsed = base + (running && startedAt ? (Date.now() - startedAt) / 1000 : 0)

  return {
    elapsed,
    running,
    start() {
      if (running) return
      setStartedAt(Date.now())
      setRunning(true)
    },
    pause() {
      if (!running) return
      setBase((b) => b + (Date.now() - startedAt) / 1000)
      setStartedAt(null)
      setRunning(false)
    },
    reset() {
      setBase(0)
      setStartedAt(null)
      setRunning(false)
    },
  }
}

export function ToolHeader({ icon: Icon, title, subtitle, back = '/tools' }) {
  const { ui, isRtl } = useApp()
  const L = useL()
  const Back = isRtl ? ArrowRight : ArrowLeft

  return (
    <header className="mb-6 flex items-center gap-3">
      {back && (
        <Link
          to={back}
          aria-label={L('Back', 'رجوع')}
          className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-full ${ui.buttonSecondary}`}
        >
          <Back size={18} />
        </Link>
      )}
      <div className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl ${ui.iconBg} text-primary`}>
        <Icon size={22} />
      </div>
      <div className="min-w-0">
        <h1 className="text-2xl font-semibold">{title}</h1>
        {subtitle && <p className={`mt-1 text-sm ${ui.sub}`}>{subtitle}</p>}
      </div>
    </header>
  )
}

export function ClinicalNotice({ children }) {
  const L = useL()
  return (
    <div
      role="note"
      className="mb-5 flex items-start gap-3 rounded-xl border border-amber-500/30 bg-amber-500/10 px-4 py-3 text-sm"
    >
      <TriangleAlert size={18} className="mt-0.5 shrink-0 text-amber-500" />
      <div>
        <p className="font-medium">
          {L(
            'Verify against local protocol before acting.',
            'تحقّق من البروتوكول المحلي قبل التطبيق.',
          )}
        </p>
        {children && <p className="mt-1 opacity-80">{children}</p>}
      </div>
    </div>
  )
}

export function Page({ children }) {
  const { ui } = useApp()
  return (
    <div className={`flex-1 overflow-y-auto ${ui.bg} ${ui.text}`}>
      <div className="mx-auto w-full max-w-3xl p-4 pb-10 md:p-8">{children}</div>
    </div>
  )
}

export function Segmented({ options, value, onChange, label }) {
  const { ui } = useApp()
  return (
    <div role="tablist" aria-label={label} className={`flex gap-1 overflow-x-auto rounded-xl p-1 ${ui.mutedBg} border ${ui.divider}`}>
      {options.map((o) => {
        const active = o.value === value
        return (
          <button
            key={o.value}
            type="button"
            role="tab"
            aria-selected={active}
            onClick={() => onChange(o.value)}
            className={`flex-1 whitespace-nowrap rounded-lg px-3 py-2 text-sm transition ${
              active ? 'bg-primary text-on-primary font-medium' : `${ui.sub} hover:bg-surface-high`
            }`}
          >
            {o.label}
          </button>
        )
      })}
    </div>
  )
}
