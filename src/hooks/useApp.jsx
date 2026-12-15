import React, {
  createContext,
  useContext,
  useEffect,
  useState,
  useCallback,
} from 'react'
import { translate } from '../i18n'

const AppCtx = createContext(null)

const DARK_UI = {
  bg: 'bg-canvas',
  text: 'text-on-surface',
  sub: 'text-on-surface-variant',
  faint: 'text-on-surface-variant/70',

  card: 'bg-surface border border-outline-variant',
  cardSolid: 'bg-surface border border-outline-variant',

  input:
    'bg-surface-low border border-outline-variant text-on-surface placeholder-on-surface-variant/60 focus:border-primary',

  divider: 'border-outline-variant',

  hoverCard: 'hover:bg-surface-high',

  navBg: 'bg-surface-low border-outline-variant',

  iconBg: 'bg-surface-high',
  iconBgHover: 'hover:bg-surface-highest',

  buttonSecondary:
    'bg-surface border border-outline-variant text-on-surface hover:bg-surface-high',

  buttonGhost: 'text-on-surface-variant hover:text-on-surface hover:bg-surface-high',

  mutedBg: 'bg-surface-low',
  selectedBg: 'bg-primary/15',
  selectedBorder: 'border-primary/50',

  overlay: 'bg-black/60',

  modal: 'bg-surface-low border border-outline-variant',
}

const LIGHT_UI = {
  bg: 'bg-canvas',
  text: 'text-on-surface',
  sub: 'text-on-surface-variant',
  faint: 'text-on-surface-variant/70',

  card: 'bg-surface border border-outline-variant shadow-sm',
  cardSolid: 'bg-surface border border-outline-variant',

  input:
    'bg-surface-low border border-outline-variant text-on-surface placeholder-on-surface-variant/60 focus:border-primary',

  divider: 'border-outline-variant',

  hoverCard: 'hover:bg-surface-high',

  navBg: 'bg-surface-low border-outline-variant',

  iconBg: 'bg-surface-high',
  iconBgHover: 'hover:bg-surface-highest',

  buttonSecondary:
    'bg-surface border border-outline-variant text-on-surface hover:bg-surface-high',

  buttonGhost: 'text-on-surface-variant hover:text-on-surface hover:bg-surface-high',

  mutedBg: 'bg-surface-low',
  selectedBg: 'bg-primary/15',
  selectedBorder: 'border-primary/50',

  overlay: 'bg-slate-900/40',

  modal: 'bg-surface-low border border-outline-variant shadow-xl',
}

export function AppProvider({ children }) {
  const [lang, setLangState] = useState(
    () => localStorage.getItem('sme_lang') || 'en',
  )

  const [dark, setDarkState] = useState(
    () => (localStorage.getItem('sme_theme') || 'dark') === 'dark',
  )

  useEffect(() => {
    document.documentElement.dir = lang === 'ar' ? 'rtl' : 'ltr'
    document.documentElement.lang = lang
  }, [lang])

  useEffect(() => {
    document.documentElement.dataset.theme = dark ? 'dark' : 'light'
    document.documentElement.classList.toggle('dark', dark)
    document.documentElement.classList.toggle('light', !dark)
  }, [dark])

  const setLang = useCallback((value) => {
    setLangState(value)
    localStorage.setItem('sme_lang', value)
  }, [])

  const setDark = useCallback((value) => {
    setDarkState(value)
    localStorage.setItem('sme_theme', value ? 'dark' : 'light')
  }, [])

  const t = useCallback(
    (key) => translate(lang, key),
    [lang],
  )

  const ui = dark ? DARK_UI : LIGHT_UI

  return (
    <AppCtx.Provider
      value={{
        lang,
        setLang,
        dark,
        setDark,
        t,
        ui,
        isRtl: lang === 'ar',
      }}
    >
      {children}
    </AppCtx.Provider>
  )
}

export function useApp() {
  const ctx = useContext(AppCtx)

  if (!ctx) {
    throw new Error('useApp must be used within AppProvider')
  }

  return ctx
}
