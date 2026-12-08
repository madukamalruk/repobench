import { useEffect, useRef, useState } from 'react'
import { CommandPalette } from './components/CommandPalette'
import { CompareView } from './components/CompareView'
import { Footer } from './components/Footer'
import { Header } from './components/Header'
import { LegalModal } from './components/LegalModal'
import { LibraryView } from './components/LibraryView'
import { RadarView } from './components/RadarView'
import { RepoDetail } from './components/RepoDetail'
import { SetupView } from './components/SetupView'
import { repos } from './data'
import { useAppState } from './hooks/useAppState'
import { filterRepos, sortRepos } from './lib/filters'
import { strings } from './strings'

function isEditing(target: EventTarget | null) {
  return target instanceof Element && Boolean(target.closest('input,textarea,select,[contenteditable]:not([contenteditable="false"])'))
}

export function App() {
  const base = useAppState()
  const { language, tab, filters, sort, repoId, setLanguage } = base
  const labels = strings[language]
  const heading = useRef<HTMLHeadingElement>(null)
  const search = useRef<HTMLInputElement>(null)
  const [paletteOpen, setPaletteOpen] = useState(false)
  const [notice, setNotice] = useState('')

  const state = {
    ...base,
    toggleCompare(id: string) {
      const replaced = base.toggleCompare(id)
      setNotice(replaced ? labels.compareReplaced(replaced) : '')
      return replaced
    },
  }

  const results = sortRepos(filterRepos(repos, filters), sort)
  const selected = repos.find((repo) => repo.id === repoId)
  const dialogOpen = paletteOpen || Boolean(selected) || Boolean(base.legal)

  useEffect(() => {
    function onKeyDown(event: KeyboardEvent) {
      if (event.defaultPrevented || dialogOpen) return
      const commandK = (event.ctrlKey || event.metaKey) && !event.altKey && event.key.toLowerCase() === 'k'
      const slash = event.key === '/' && !event.ctrlKey && !event.metaKey && !event.altKey && !isEditing(event.target)
      if (!commandK && !slash) return
      event.preventDefault()
      if (slash && tab === 'library' && search.current) search.current.focus()
      else setPaletteOpen(true)
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [dialogOpen, tab])

  /** J and K walk the list the reader came from; a filtered-out deep link walks the whole catalog. */
  function step(delta: 1 | -1) {
    if (!selected) return
    const list = results.some((repo) => repo.id === selected.id) ? results : sortRepos(repos, sort)
    const index = list.findIndex((repo) => repo.id === selected.id)
    base.showRepo(list[(index + delta + list.length) % list.length].id)
  }

  return (
    <>
      <a className="skip-link" href="#content">{labels.skipToContent}</a>
      <Header state={state} onOpenPalette={() => setPaletteOpen(true)} />
      {tab === 'setup' && <SetupView state={state} heading={heading} />}
      {tab === 'library' && <LibraryView state={state} results={results} heading={heading} search={search} notice={notice} />}
      {tab === 'compare' && <CompareView state={state} heading={heading} />}
      {tab === 'radar' && <RadarView state={state} heading={heading} />}
      <Footer language={language} open={state.openLegal} />

      {paletteOpen && <CommandPalette state={state} onClose={() => setPaletteOpen(false)} />}
      {base.legal && (
        <LegalModal topic={base.legal} language={language} onLanguageChange={setLanguage} onClose={base.closeLegal} fallbackFocus={heading} />
      )}
      {selected && !base.legal && (
        <RepoDetail
          repo={selected}
          language={language}
          onLanguageChange={setLanguage}
          onClose={base.closeRepo}
          fallbackFocus={heading}
          onOpen={base.showRepo}
          onStep={step}
          inCompare={base.compare.includes(selected.id)}
          onToggleCompare={state.toggleCompare}
        />
      )}
    </>
  )
}
