import React, { useEffect, useState } from 'react'
import { Smartphone, Download, Check } from 'lucide-react'
import { useApp } from '../hooks/useApp'
import { promptPwaInstall } from '../pwa-install'

const isTauri = () => typeof window !== 'undefined' && '__TAURI_INTERNALS__' in window
const isStandalone = () =>
  window.matchMedia?.('(display-mode: standalone)').matches || window.navigator.standalone === true
const isIos = () => /iphone|ipad|ipod/i.test(window.navigator.userAgent)

// "Install on your phone" card for the web build. Hidden in the desktop app.
export default function InstallApp() {
  const { ui, lang } = useApp()
  const L = (en, ar) => (lang === 'ar' ? ar : en)
  const [canPrompt, setCanPrompt] = useState(() => !!window.__deferredInstallPrompt)
  const [installed, setInstalled] = useState(() => isStandalone())

  useEffect(() => {
    const onPrompt = () => setCanPrompt(true)
    const onInstalled = () => setInstalled(true)
    window.addEventListener('beforeinstallprompt', onPrompt)
    window.addEventListener('appinstalled', onInstalled)
    return () => {
      window.removeEventListener('beforeinstallprompt', onPrompt)
      window.removeEventListener('appinstalled', onInstalled)
    }
  }, [])

  if (isTauri()) return null

  return (
    <section className={`rounded-2xl p-6 ${ui.card}`}>
      <div className="mb-4 flex items-center gap-3">
        <div className={`flex h-10 w-10 items-center justify-center rounded-xl ${ui.iconBg} text-primary`}>
          <Smartphone size={20} />
        </div>
        <div>
          <h2 className="text-base font-semibold">{L('Install on your phone', 'التثبيت على الجوال')}</h2>
          <p className={`text-sm ${ui.sub}`}>
            {L('Works offline after the first open. Doses are not shown in this version.', 'يعمل دون إنترنت بعد أول فتح. الجرعات لا تظهر في هذه النسخة.')}
          </p>
        </div>
      </div>

      {installed ? (
        <p className="inline-flex items-center gap-2 text-sm text-primary">
          <Check size={16} /> {L('Installed', 'مثبّت')}
        </p>
      ) : canPrompt ? (
        <button
          type="button"
          onClick={async () => {
            const ok = await promptPwaInstall()
            setCanPrompt(false)
            if (ok) setInstalled(true)
          }}
          className="inline-flex items-center gap-2 rounded-xl bg-primary px-4 py-3 text-sm font-medium text-on-primary hover:bg-primary/90"
        >
          <Download size={16} /> {L('Install app', 'تثبيت التطبيق')}
        </button>
      ) : (
        <p className={`text-sm ${ui.sub}`}>
          {isIos()
            ? L('In Safari: Share → Add to Home Screen.', 'في Safari: مشاركة ← إضافة إلى الشاشة الرئيسية.')
            : L('In Chrome: menu ⋮ → Install app (or Add to Home screen).', 'في Chrome: القائمة ⋮ ← تثبيت التطبيق (أو إضافة إلى الشاشة الرئيسية).')}
        </p>
      )}
    </section>
  )
}
