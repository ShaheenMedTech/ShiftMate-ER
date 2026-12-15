import React, { useState } from 'react'
import { RotateCcw, Undo2 } from 'lucide-react'
import { useApp } from '../../hooks/useApp'
import { useL } from '../../components/tools'
import { TREES } from './aclsTrees'
import { SHOW_DOSES, redactDoses } from '../../lib/doses'

const TONES = {
  crit: 'border-red-500/40 bg-red-500/10',
  ok: 'border-emerald-500/40 bg-emerald-500/10',
  '': 'border-outline-variant bg-surface',
}

// Walks one of the ACLS decision trees. Clinical text stays in English, exactly as reviewed.
export default function DecisionTree({ treeId }) {
  const { ui, lang } = useApp()
  const L = useL()
  const tree = TREES[treeId]
  const [node, setNode] = useState(tree.start)
  const [path, setPath] = useState([])
  const n = tree.nodes[node]
  const hide = '[dose per protocol]'
  const r = (t) => redactDoses(t, hide)

  const DoseChips = ({ items }) => {
    if (!items || items.length === 0) return null
    if (!SHOW_DOSES) {
      return (
        <p className="mt-3 inline-block rounded-lg bg-amber-500/15 px-3 py-1.5 text-xs text-amber-500">
          {L('Dose: per departmental protocol (hidden in the web version)', 'الجرعة: حسب بروتوكول القسم (مخفية في نسخة الويب)')}
        </p>
      )
    }
    return (
      <div className="mt-3 flex flex-wrap gap-2" dir="ltr">
        {items.map((d) => (
          <span key={d} className="rounded-lg bg-primary/15 px-3 py-1.5 font-mono text-xs text-primary">
            {d}
          </span>
        ))}
      </div>
    )
  }

  const List = ({ items }) =>
    items && items.length > 0 ? (
      <ul className="mt-2 list-disc space-y-1 ps-5 text-sm">
        {items.map((i) => (
          <li key={i}>{r(i)}</li>
        ))}
      </ul>
    ) : null

  const choose = (opt) => {
    setPath((p) => [...p, { from: node, a: opt[0] }])
    setNode(opt[1])
  }

  return (
    <section className="space-y-3" dir="ltr" lang="en">
      {lang === 'ar' && (
        <p className={`text-xs ${ui.sub}`} dir="rtl" lang="ar">
          المحتوى السريري معروض بالإنجليزية كما رُوجع.
        </p>
      )}

      <div className={`rounded-2xl p-4 ${ui.card}`}>
        <p className="font-semibold">{tree.title} — first steps</p>
        <List items={tree.intro} />
      </div>

      {path.length > 0 && (
        <p className={`text-xs ${ui.sub}`}>{path.map((p) => p.a).join(' › ')}</p>
      )}

      {n.leaf ? (
        <div className={`rounded-2xl border p-4 ${TONES[n.tone || '']}`}>
          <p className="font-semibold">{n.title}</p>
          <List items={n.items} />
          <DoseChips items={n.doses} />
        </div>
      ) : (
        <div className={`rounded-2xl p-4 ${ui.card}`}>
          <p className="font-medium">{r(n.q)}</p>
          <List items={n.items} />
          <DoseChips items={n.dose} />
          {n.note && <p className={`mt-3 text-sm ${ui.sub}`}>{r(n.note)}</p>}
          <div className="mt-4 grid gap-2 sm:grid-cols-2">
            {n.opts.map((o) => (
              <button
                key={o[0]}
                type="button"
                onClick={() => choose(o)}
                className={`rounded-xl px-4 py-3 text-start text-sm font-medium ${ui.buttonSecondary}`}
              >
                {o[0]}
              </button>
            ))}
          </div>
        </div>
      )}

      <div className="flex gap-2">
        <button
          type="button"
          disabled={path.length === 0}
          onClick={() => {
            const last = path[path.length - 1]
            setPath((p) => p.slice(0, -1))
            setNode(last.from)
          }}
          className={`inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-sm disabled:opacity-40 ${ui.buttonSecondary}`}
        >
          <Undo2 size={16} /> Back
        </button>
        <button
          type="button"
          onClick={() => {
            setNode(tree.start)
            setPath([])
          }}
          className={`inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-sm ${ui.buttonSecondary}`}
        >
          <RotateCcw size={16} /> Restart
        </button>
      </div>
    </section>
  )
}
