import type { Category, EntryType, Platform, RepoEntry, Status, Verdict } from '../data/schema'
import { categories, entryTypes, platforms, statuses, verdicts } from '../data/taxonomy'

export const facetOptions = { cat: categories, platform: platforms, type: entryTypes, verdict: verdicts, status: statuses }
export type FacetKey = keyof typeof facetOptions

export type RepoFilters = {
  query: string
  cat: Category[]
  platform: Platform[]
  type: EntryType[]
  verdict: Verdict[]
  status: Status[]
}

export const facetKeys = Object.keys(facetOptions) as FacetKey[]

export const emptyFilters: RepoFilters = { query: '', cat: [], platform: [], type: [], verdict: [], status: [] }

export type SortKey = 'verdict' | 'stars' | 'name'
export const sortKeys: SortKey[] = ['verdict', 'stars', 'name']

export const verdictOrder: Record<Verdict, number> = { install: 0, conditional: 1, reference: 2, skip: 3 }

function readList<Key extends string>(params: URLSearchParams, key: string, options: Record<Key, unknown>): Key[] {
  const values = (params.get(key) ?? '').split(',').filter((value): value is Key => Object.hasOwn(options, value))
  return [...new Set(values)]
}

export function readFilters(params: URLSearchParams): RepoFilters {
  return {
    query: params.get('q') ?? '',
    cat: readList(params, 'cat', categories),
    platform: readList(params, 'platform', platforms),
    type: readList(params, 'type', entryTypes),
    verdict: readList(params, 'verdict', verdicts),
    status: readList(params, 'status', statuses),
  }
}

/** URL parameter values for the filters; empty strings mean "remove the parameter". */
export function writeFilters(filters: RepoFilters): Record<string, string> {
  return {
    q: filters.query,
    ...Object.fromEntries(facetKeys.map((key) => [key, filters[key].join(',')])),
  }
}

export function hasFilters(filters: RepoFilters) {
  return Boolean(filters.query.trim()) || facetKeys.some((key) => filters[key].length > 0)
}

function normalize(text: string) {
  return text.normalize('NFC').toLowerCase()
}

export function searchableText(repo: RepoEntry) {
  const { en, si } = repo.bilingual
  return normalize([repo.name, repo.id, en.tagline, si.tagline, ...en.capabilities, ...si.capabilities, ...repo.tags].join(' '))
}

export function matchesQuery(repo: RepoEntry, query: string) {
  const terms = normalize(query).trim().split(/\s+/).filter(Boolean)
  if (terms.length === 0) return true
  const searchable = searchableText(repo)
  return terms.every((term) => searchable.includes(term))
}

function inList<T>(list: T[], value: T) {
  return list.length === 0 || list.includes(value)
}

export function filterRepos(repos: RepoEntry[], filters: RepoFilters) {
  return repos.filter((repo) =>
    inList(filters.cat, repo.category)
    && (filters.platform.length === 0 || filters.platform.some((platform) => repo.platforms.includes(platform)))
    && inList(filters.type, repo.entryType)
    && inList(filters.verdict, repo.verdict)
    && inList(filters.status, repo.status)
    && matchesQuery(repo, filters.query))
}

export function sortRepos(repos: RepoEntry[], sortBy: SortKey) {
  return [...repos].sort((a, b) => {
    if (sortBy === 'stars') return b.stars - a.stars || a.name.localeCompare(b.name)
    if (sortBy === 'name') return a.name.localeCompare(b.name)
    return verdictOrder[a.verdict] - verdictOrder[b.verdict] || b.stars - a.stars
  })
}
