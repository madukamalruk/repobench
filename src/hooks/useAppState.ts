import { useEffect, useState } from 'react'
import { flushSync } from 'react-dom'
import { repos } from '../data'
import { topics, type LegalTopic } from '../components/legalCopy'
import { emptyFilters, hasFilters, readFilters, sortKeys, writeFilters, type FacetKey, type RepoFilters, type SortKey } from '../lib/filters'
import type { Language } from '../strings'

export type Tab = 'setup' | 'library' | 'compare' | 'radar'
export type View = 'matrix' | 'buckets' | 'cards'

export const tabs: Tab[] = ['setup', 'library', 'compare', 'radar']
export const views: View[] = ['matrix', 'buckets', 'cards']

const languageKey = 'repobench-language'
const knownIds = new Set(repos.map((repo) => repo.id))

function storedLanguage(): Language {
  try {
    return localStorage.getItem(languageKey) === 'si' ? 'si' : 'en'
  } catch {
    return 'en'
  }
}

function pick<T extends string>(value: string | null, options: readonly T[]): T | undefined {
  return options.find((option) => option === value)
}

function readLocation() {
  const params = new URLSearchParams(window.location.search)
  const filters = readFilters(params)
  const explicitTab = pick(params.get('tab'), tabs)
  return {
    language: pick(params.get('lang'), ['en', 'si'] as const) ?? storedLanguage(),
    // Older links carry only filter parameters; they still land in the Library.
    tab: explicitTab ?? (hasFilters(filters) ? 'library' : 'setup'),
    explicitTab: Boolean(explicitTab),
    view: pick(params.get('view'), views) ?? 'matrix',
    sort: pick(params.get('sort'), sortKeys) ?? 'verdict',
    repoId: params.get('repo'),
    legal: topics.find((topic) => topic === params.get('legal')),
    compare: [...new Set((params.get('compare') ?? '').split(',').filter((id) => knownIds.has(id)))].slice(0, 2),
    filters,
  }
}

export type AppLocation = ReturnType<typeof readLocation>

function prefersMotion() {
  return !window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
}

/** Runs a state change inside a native View Transition when the browser offers one. */
function transition(update: () => void) {
  if (typeof document.startViewTransition === 'function' && prefersMotion()) {
    document.startViewTransition(() => flushSync(update))
  } else {
    update()
  }
}

export function useAppState() {
  const [location, setLocation] = useState(readLocation)

  useEffect(() => {
    const sync = () => setLocation(readLocation())
    window.addEventListener('popstate', sync)
    return () => window.removeEventListener('popstate', sync)
  }, [])

  useEffect(() => {
    document.documentElement.lang = location.language
    try {
      localStorage.setItem(languageKey, location.language)
    } catch {
      // The URL still carries the preference if storage is unavailable.
    }
  }, [location.language])

  function updateParams(updates: Record<string, string>, options: { push?: boolean; animate?: boolean } = {}) {
    const url = new URL(window.location.href)
    for (const [key, value] of Object.entries(updates)) {
      if (value) url.searchParams.set(key, value)
      else url.searchParams.delete(key)
    }
    if (url.href === window.location.href) return
    const apply = () => {
      if (options.push) window.history.pushState(null, '', url)
      else window.history.replaceState(window.history.state, '', url)
      setLocation(readLocation())
    }
    if (options.animate) transition(apply)
    else apply()
  }

  /** Keeps an implicit Library tab when the filters that implied it are cleared. */
  function libraryTab(): Record<string, string> {
    return location.tab === 'library' && !location.explicitTab ? { tab: 'library' } : {}
  }

  function setFilters(filters: RepoFilters) {
    updateParams({ ...libraryTab(), ...writeFilters(filters) })
  }

  function toggleFacet<Key extends FacetKey>(key: Key, value: RepoFilters[Key][number]) {
    const list = location.filters[key] as string[]
    const next = list.includes(value) ? list.filter((item) => item !== value) : [...list, value]
    setFilters({ ...location.filters, [key]: next })
  }

  /** Adds an entry to the two-slot comparison; returns the id it pushed out, if any. */
  function toggleCompare(id: string): string | undefined {
    const current = location.compare
    if (current.includes(id)) {
      updateParams({ compare: current.filter((item) => item !== id).join(',') })
      return undefined
    }
    const replaced = current.length >= 2 ? current[0] : undefined
    updateParams({ compare: [...current.slice(current.length >= 2 ? 1 : 0), id].join(',') })
    return replaced
  }

  return {
    ...location,
    hasFilters: hasFilters(location.filters),
    setLanguage: (lang: Language) => updateParams({ lang }),
    setTab: (tab: Tab) => updateParams({ tab: tab === 'setup' ? '' : tab, repo: '' }, { push: true, animate: true }),
    setView: (view: View) => updateParams({ view: view === 'matrix' ? '' : view }, { animate: true }),
    setSort: (sort: SortKey) => updateParams({ sort: sort === 'verdict' ? '' : sort }, { animate: true }),
    setQuery: (query: string) => setFilters({ ...location.filters, query }),
    toggleFacet,
    setFilters,
    clearFilters: () => setFilters(emptyFilters),
    /** Replaces every filter and switches to the Library, e.g. from the command palette. */
    showInLibrary: (filters: RepoFilters) =>
      updateParams({ tab: 'library', repo: '', ...writeFilters(filters) }, { push: true, animate: true }),
    openRepo: (id: string) => updateParams({ repo: id, lang: location.language }, { push: true }),
    /** Steps the open drawer to another entry without adding a history entry. */
    showRepo: (id: string) => updateParams({ repo: id }),
    closeRepo: () => updateParams({ repo: '' }),
    openLegal: (topic: LegalTopic) => updateParams({ legal: topic }, { push: true }),
    closeLegal: () => updateParams({ legal: '' }),
    toggleCompare,
    setCompare: (ids: string[]) => updateParams({ compare: ids.filter(Boolean).join(',') }),
    clearCompare: () => updateParams({ compare: '' }),
    openCompare: () => updateParams({ tab: 'compare', repo: '' }, { push: true, animate: true }),
  }
}

export type AppState = ReturnType<typeof useAppState>
