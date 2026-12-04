import { useEffect, useState } from 'react'
import type { RepoEntry } from '../data/schema'
import { categories, entryTypes, platforms, statuses, verdicts } from '../data/taxonomy'
import { topics, type LegalTopic } from '../components/legalCopy'
import type { Language } from '../strings'

const languageKey = 'repobench-language'
const facetOptions = { cat: categories, platform: platforms, type: entryTypes, verdict: verdicts, status: statuses }

function readFacet<Key extends string>(params: URLSearchParams, key: string, options: Record<Key, unknown>): Key | '' {
  const value = params.get(key)
  return value && Object.hasOwn(options, value) ? (value as Key) : ''
}

function storedLanguage(): Language {
  try {
    return localStorage.getItem(languageKey) === 'si' ? 'si' : 'en'
  } catch {
    return 'en'
  }
}

function readLocation() {
  const params = new URLSearchParams(window.location.search)
  const lang = params.get('lang')
  const language: Language = lang === 'en' || lang === 'si' ? lang : storedLanguage()

  return {
    language,
    repoId: params.get('repo'),
    legal: topics.find(topic => topic === params.get('legal')),
    query: params.get('q') ?? '',
    cat: readFacet(params, 'cat', facetOptions.cat),
    platform: readFacet(params, 'platform', facetOptions.platform),
    type: readFacet(params, 'type', facetOptions.type),
    verdict: readFacet(params, 'verdict', facetOptions.verdict),
    status: readFacet(params, 'status', facetOptions.status),
  }
}

export type RepoFilters = Omit<ReturnType<typeof readLocation>, 'language' | 'repoId' | 'legal'>
type FilterParam = keyof typeof facetOptions

function normalize(text: string) {
  return text.normalize('NFC').toLowerCase()
}

export function filterRepos(repos: RepoEntry[], filters: RepoFilters) {
  const terms = normalize(filters.query).trim().split(/\s+/).filter(Boolean)

  return repos.filter((repo) => {
    if (filters.cat && repo.category !== filters.cat) return false
    if (filters.platform && !repo.platforms.includes(filters.platform)) return false
    if (filters.type && repo.entryType !== filters.type) return false
    if (filters.verdict && repo.verdict !== filters.verdict) return false
    if (filters.status && repo.status !== filters.status) return false
    if (terms.length === 0) return true

    const { en, si } = repo.bilingual
    const searchable = normalize([
      repo.name, en.tagline, si.tagline, ...en.capabilities, ...si.capabilities, ...repo.tags,
    ].join(' '))

    return terms.every((term) => searchable.includes(term))
  })
}

export function useRepoFilters() {
  const [{ language, repoId, legal, ...filters }, setLocation] = useState(readLocation)

  useEffect(() => {
    function syncLocation() {
      setLocation(readLocation())
    }

    window.addEventListener('popstate', syncLocation)
    return () => window.removeEventListener('popstate', syncLocation)
  }, [])

  useEffect(() => {
    document.documentElement.lang = language
    try {
      localStorage.setItem(languageKey, language)
    } catch {
      // The URL still carries the preference if storage is unavailable.
    }
  }, [language])

  function updateParams(updates: Record<string, string>, push = false) {
    const url = new URL(window.location.href)
    for (const [key, value] of Object.entries(updates)) {
      if (value) url.searchParams.set(key, value)
      else url.searchParams.delete(key)
    }

    if (url.href === window.location.href) return
    if (push) window.history.pushState(null, '', url)
    else window.history.replaceState(window.history.state, '', url)
    setLocation(readLocation())
  }

  return {
    language,
    repoId,
    legal,
    openLegal: (topic: LegalTopic) => updateParams({ legal: topic }, true),
    closeLegal: () => updateParams({ legal: '' }),
    filters,
    hasFilters: Object.values(filters).some(Boolean),
    setQuery: (query: string) => updateParams({ q: query }),
    setFacet: <Key extends FilterParam>(key: Key, value: RepoFilters[Key]) => updateParams({ [key]: value }),
    setLanguage: (lang: Language) => updateParams({ lang }),
    clearFilters: () => updateParams({ q: '', cat: '', platform: '', type: '', verdict: '', status: '' }),
    openRepo: (id: string) => updateParams({ repo: id, lang: language }, true),
    closeRepo: () => updateParams({ repo: '' }),
  }
}
