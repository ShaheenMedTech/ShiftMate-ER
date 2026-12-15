import React, { useState } from 'react'
import { NavLink, useLocation } from 'react-router-dom'
import {
  BarChart3,
  Clock3,
  ClipboardList,
  MoreHorizontal,
  Bell,
  Handshake,
  FileText,
  History,
  Settings,
  Wrench,
} from 'lucide-react'
import { useApp } from '../hooks/useApp'

const mainItems = [
  { path: '/', label: 'Dashboard', ar: 'الرئيسية', icon: BarChart3 },
  { path: '/shift', label: 'Shift', ar: 'المناوبة', icon: Clock3 },
  { path: '/cases', label: 'Cases', ar: 'الحالات', icon: ClipboardList },
  { path: '/tasks', label: 'Tasks', ar: 'المهام', icon: ClipboardList },
]

const moreItems = [
  { path: '/reminders', label: 'Reminders', ar: 'التذكيرات', icon: Bell },
  { path: '/tools', label: 'Tools', ar: 'الأدوات', icon: Wrench },
  { path: '/handover', label: 'Handover', ar: 'التسليم', icon: Handshake },
  { path: '/notes', label: 'Notes', ar: 'الملاحظات', icon: FileText },
  { path: '/history', label: 'History', ar: 'السجل', icon: History },
  { path: '/settings', label: 'Settings', ar: 'الإعدادات', icon: Settings },
]

function NavItem({ item, ui, lang, onClick }) {
  const Icon = item.icon

  return (
    <NavLink
      to={item.path}
      end={item.path === '/'}
      onClick={onClick}
      className={({ isActive }) =>
        `flex min-w-0 flex-col items-center justify-center gap-1 rounded-xl px-1 py-2 text-xs transition md:flex-row md:gap-2 md:px-3 md:text-sm md:justify-start ${
          isActive
            ? 'bg-primary/15 text-primary font-medium'
            : `${ui.sub} hover:bg-surface-high`
        }`
      }
    >
      <Icon size={18} />
      <span>{lang === 'ar' ? item.ar : item.label}</span>
    </NavLink>
  )
}

export default function BottomNav() {
  const { ui, lang } = useApp()
  const [moreOpen, setMoreOpen] = useState(false)

  const { pathname } = useLocation()

  // Re-evaluated on every route change, so "More" stays highlighted on its sub-pages.
  const isMoreActive = moreItems.some(
    (item) => pathname === item.path || pathname.startsWith(`${item.path}/`),
  )

  return (
    <>
      <nav
        className={`relative z-20 w-full shrink-0 border-b md:border-b-0 md:border-e ${ui.divider} ${ui.navBg} md:w-56`}
      >
        <div className="grid grid-cols-5 gap-1 p-2 md:flex md:flex-col md:gap-2 md:p-3">
          {mainItems.map((item) => (
            <NavItem
              key={item.path}
              item={item}
              ui={ui}
              lang={lang}
            />
          ))}

          <button
            type="button"
            onClick={() => setMoreOpen((value) => !value)}
            className={`flex min-w-0 flex-col items-center justify-center gap-1 rounded-xl px-1 py-2 text-xs transition md:flex-row md:gap-2 md:px-3 md:text-sm md:justify-start ${
              isMoreActive || moreOpen
                ? 'bg-primary/15 text-primary font-medium'
                : `${ui.sub} hover:bg-surface-high`
            }`}
          >
            <MoreHorizontal size={18} />
            <span>{lang === 'ar' ? 'المزيد' : 'More'}</span>
          </button>
        </div>

        {moreOpen && (
          <div
            className={`relative z-30 mx-3 mb-3 space-y-1 rounded-xl p-2 ${ui.card}`}
          >
            {moreItems.map((item) => (
              <NavItem
                key={item.path}
                item={item}
                ui={ui}
                lang={lang}
                onClick={() => setMoreOpen(false)}
              />
            ))}
          </div>
        )}
      </nav>

      {moreOpen && (
        <button
          type="button"
          aria-label={lang === 'ar' ? 'إغلاق القائمة' : 'Close menu'}
          onClick={() => setMoreOpen(false)}
          className="fixed inset-0 z-10 cursor-default"
        >
          <span className="sr-only">
            {lang === 'ar' ? 'إغلاق القائمة' : 'Close menu'}
          </span>
        </button>
      )}
    </>
  )
}
