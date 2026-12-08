import type { MouseEvent } from 'react'
import { repos } from '../data'
import { radarFeed } from '../data/radar'
import { RepoBenchIcon, RepoBenchLogo } from '../design-system/BrandAssets'
import type { AppState, Tab } from '../hooks/useAppState'
import { strings, type Language } from '../strings'
import { ThemeToggle } from './ThemeToggle'

type LanguageProps = {
  language: Language
  onLanguageChange: (language: Language) => void
}

export function LanguageToggle({ language, onLanguageChange }: LanguageProps) {
  return (
    <div className="segmented" role="group" aria-label={strings[language].language}>
      <button type="button" lang="en" aria-pressed={language === 'en'} onClick={() => onLanguageChange('en')}>EN</button>
      <button type="button" lang="si" aria-pressed={language === 'si'} onClick={() => onLanguageChange('si')}>සිංහල + EN</button>
    </div>
  )
}

/** A same-page link that keeps working with modifier clicks and middle clicks. */
export function TabLink({ tab, current, onNavigate, children }: {
  tab: Tab
  current: Tab
  onNavigate: (tab: Tab) => void
  children: React.ReactNode
}) {
  const url = new URL(window.location.href)
  if (tab === 'setup') url.searchParams.delete('tab')
  else url.searchParams.set('tab', tab)
  url.searchParams.delete('repo')
  function navigate(event: MouseEvent<HTMLAnchorElement>) {
    if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey || event.button !== 0) return
    event.preventDefault()
    onNavigate(tab)
  }
  return (
    <a className="tab-link" href={url.search || url.pathname} aria-current={tab === current ? 'page' : undefined} onClick={navigate}>
      {children}
    </a>
  )
}

export function Header({ state, onOpenPalette }: { state: AppState; onOpenPalette: () => void }) {
  const { language, tab, setTab, setLanguage, compare } = state
  const labels = strings[language]
  return (
    <header className="site-header" id="top">
      <div className="page-width header-inner">
        <a className="brand" href="#top" aria-label="RepoBench"><RepoBenchLogo size={26} variant="full" /></a>
        <nav className="primary-nav" aria-label={labels.primaryNav}>
          <TabLink tab="setup" current={tab} onNavigate={setTab}>{labels.setup}</TabLink>
          <TabLink tab="library" current={tab} onNavigate={setTab}>
            {labels.library}<span className="tab-count" aria-hidden="true">{repos.length}</span>
          </TabLink>
          <TabLink tab="compare" current={tab} onNavigate={setTab}>
            {labels.compare}{compare.length > 0 && <span className="tab-badge" aria-hidden="true">{compare.length}</span>}
          </TabLink>
          <TabLink tab="radar" current={tab} onNavigate={setTab}>
            {labels.radar}<span className="tab-count" aria-hidden="true">{radarFeed.count}</span>
          </TabLink>
        </nav>
        <button type="button" className="palette-trigger" aria-label={labels.searchOrJumpAria} aria-keyshortcuts="Control+K" onClick={onOpenPalette}>
          <RepoBenchIcon name="search" size={16} />
          <span className="palette-trigger-text">{labels.searchOrJump}</span>
          <kbd>Ctrl K</kbd>
        </button>
        <div className="header-controls">
          <LanguageToggle language={language} onLanguageChange={setLanguage} />
          <ThemeToggle language={language} />
        </div>
      </div>
    </header>
  )
}
