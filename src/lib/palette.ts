import type { RepoEntry } from '../data/schema'
import { emptyFilters, facetOptions, filterRepos, searchableText, type FacetKey, type RepoFilters } from './filters'

const keyAliases: Record<string, FacetKey> = {
  verdict: 'verdict',
  v: 'verdict',
  cat: 'cat',
  category: 'cat',
  platform: 'platform',
  on: 'platform',
  type: 'type',
  status: 'status',
  is: 'status',
}

const valueAliases: Partial<Record<FacetKey, Record<string, string>>> = {
  platform: { ag: 'antigravity', cc: 'claude-code', claude: 'claude-code', cx: 'codex' },
}

export type PaletteQuery = {
  /** Free text left after valid tokens are removed. */
  text: string
  filters: RepoFilters
  /** Canonical form of each recognised token, e.g. platform:codex. */
  tokens: string[]
}

export function parsePaletteQuery(input: string): PaletteQuery {
  const filters: RepoFilters = { ...emptyFilters, cat: [], platform: [], type: [], verdict: [], status: [] }
  const tokens: string[] = []
  const words: string[] = []

  for (const word of input.trim().split(/\s+/).filter(Boolean)) {
    const match = /^([a-z]+):([a-z0-9-]+)$/i.exec(word)
    const key = match && keyAliases[match[1].toLowerCase()]
    const raw = match?.[2].toLowerCase() ?? ''
    const value = key ? (valueAliases[key]?.[raw] ?? raw) : ''
    if (key && Object.hasOwn(facetOptions[key], value)) {
      const list = filters[key] as string[]
      if (!list.includes(value)) list.push(value)
      tokens.push(`${key}:${value}`)
    } else {
      words.push(word)
    }
  }

  const text = words.join(' ')
  return { text, filters: { ...filters, query: text }, tokens }
}

function rank(repo: RepoEntry, text: string) {
  const needle = text.toLowerCase()
  const name = repo.name.toLowerCase()
  if (!needle) return 0
  if (name.startsWith(needle) || repo.id.startsWith(needle)) return 0
  if (name.includes(needle) || repo.id.includes(needle)) return 1
  if (repo.tags.some((tag) => tag.includes(needle))) return 2
  return searchableText(repo).includes(needle) ? 3 : 4
}

export function searchEntries(repos: RepoEntry[], query: PaletteQuery) {
  return filterRepos(repos, query.filters)
    .map((repo) => ({ repo, score: rank(repo, query.text) }))
    .sort((a, b) => a.score - b.score || b.repo.stars - a.repo.stars)
    .map(({ repo }) => repo)
}
