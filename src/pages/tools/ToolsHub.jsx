import React from 'react'
import { Link } from 'react-router-dom'
import { HeartPulse, ShieldPlus, Pill, Wrench, ChevronLeft, ChevronRight } from 'lucide-react'
import { useApp } from '../../hooks/useApp'
import { Page, ToolHeader, useL } from '../../components/tools'

export default function ToolsHub() {
  const { ui, isRtl } = useApp()
  const L = useL()
  const Chevron = isRtl ? ChevronLeft : ChevronRight

  const tools = [
    {
      to: '/tools/acls',
      icon: HeartPulse,
      title: L('ACLS algorithms', 'خوارزميات الإنعاش المتقدم'),
      sub: L('Arrest flow, resus timer and event log', 'مسار توقف القلب ومؤقّت الإنعاش وسجل الأحداث'),
    },
    {
      to: '/tools/trauma',
      icon: ShieldPlus,
      title: L('Trauma checklist', 'قائمة فحص الإصابات'),
      sub: L('xABCDE primary survey (ATLS 11) and adjuncts', 'المسح الأولي xABCDE (ATLS 11) والفحوصات المساعدة'),
    },
    {
      to: '/tools/drugs',
      icon: Pill,
      title: L('Drug doses', 'جرعات الأدوية'),
      sub: L('Weight-based calculator (values pending review)', 'حاسبة حسب الوزن (القيم بانتظار المراجعة)'),
    },
  ]

  return (
    <Page>
      <ToolHeader
        icon={Wrench}
        back={null}
        title={L('Clinical tools', 'الأدوات السريرية')}
        subtitle={L('Quick references for the resus bay', 'مراجع سريعة لغرفة الإنعاش')}
      />
      <div className="grid gap-3">
        {tools.map((t) => (
          <Link
            key={t.to}
            to={t.to}
            className={`flex items-center gap-4 rounded-2xl p-4 transition ${ui.card} ${ui.hoverCard}`}
          >
            <div className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-xl ${ui.iconBg} text-primary`}>
              <t.icon size={22} />
            </div>
            <div className="min-w-0 flex-1">
              <p className="font-semibold">{t.title}</p>
              <p className={`mt-0.5 text-sm ${ui.sub}`}>{t.sub}</p>
            </div>
            <Chevron size={18} className={ui.faint} />
          </Link>
        ))}
      </div>
      <p className={`mt-6 text-xs ${ui.faint}`}>
        {L(
          'Educational reference only. Not a medical device and not a substitute for clinical judgement or local policy.',
          'مرجع تعليمي فقط. ليس جهازاً طبياً ولا بديلاً عن التقدير السريري أو السياسات المحلية.',
        )}
      </p>
    </Page>
  )
}
