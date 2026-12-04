import { useEffect, useLayoutEffect, useState } from 'react'
import { strings, type Language } from '../strings'
import { RepoBenchIcon } from '../design-system/BrandAssets'

type Theme = 'light' | 'dark'
const systemTheme = () => window.matchMedia?.('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'

export function ThemeToggle({ language }: { language: Language }) {
  const [preference, setPreference] = useState<Theme | null>(() => {
    try {
      const value = localStorage.getItem('repobench-theme')
      return value === 'light' || value === 'dark' ? value : null
    } catch { return null }
  })
  const [system, setSystem] = useState(systemTheme)
  const theme = preference ?? system
  useEffect(() => {
    const media = window.matchMedia?.('(prefers-color-scheme: dark)')
    const sync = () => setSystem(systemTheme())
    sync()
    media?.addEventListener('change', sync)
    return () => media?.removeEventListener('change', sync)
  }, [])
  useLayoutEffect(() => { document.documentElement.dataset.theme = theme }, [theme])
  return <button type="button" className="icon-button bordered theme-switch" aria-label={strings[language].darkMode} aria-pressed={theme === 'dark'} onClick={() => {
    const next = theme === 'dark' ? 'light' : 'dark'
    setPreference(next)
    try { localStorage.setItem('repobench-theme', next) } catch { /* Session preference still applies. */ }
  }}><RepoBenchIcon name={theme === 'dark' ? 'moon' : 'sun'} size={17} /></button>
}
