import { useState, type RefObject } from 'react'
import { repos as catalog } from '../data'
import type { Category, EntryType, Platform, RepoEntry, Status, Verdict } from '../data/schema'
import { categories, entryTypes, platforms, statuses, verdicts } from '../data/taxonomy'
import { RepoBenchIcon } from '../design-system/BrandAssets'
import { views, type AppState } from '../hooks/useAppState'
import { sortKeys, verdictOrder, type FacetKey, type SortKey } from '../lib/filters'
import { stackPlatforms } from '../lib/setup'
import { strings, type Language } from '../strings'
import { BucketsView, CardsView, MatrixView } from './LibraryViews'
import { VerdictGlyph } from './Marks'

const otherPlatforms = (Object.keys(platforms) as Platform[]).filter((platform) => !(stackPlatforms as readonly Platform[]).includes(platform))

function countBy<K extends string>(key: (repo: RepoEntry) => K | K[], value: K) {
  return catalog.filter((repo) => {
    const field = key(repo)
    return Array.isArray(field) ? field.includes(value) : field === value
  }).length
}

const facetCounts = {
  cat: (value: Category) => countBy((repo) => repo.category, value),
  platform: (value: Platform) => countBy((repo) => repo.platforms, value),
  type: (value: EntryType) => countBy((repo) => repo.entryType, value),
  verdict: (value: Verdict) => countBy((repo) => repo.verdict, value),
  status: (value: Status) => countBy((repo) => repo.status, value),
}

function Pills<Key extends FacetKey>({ facet, label, values, state }: {
  facet: Key
  label: string
  values: string[]
  state: AppState
}) {
  const { language, filters, toggleFacet } = state
  const options = { cat: categories, platform: platforms, type: entryTypes, verdict: verdicts, status: statuses }[facet] as Record<string, Record<Language, string>>
  const selected = filters[facet] as string[]
  const count = facetCounts[facet] as (value: string) => number
  return (
    <div className="pill-group" role="group" aria-label={label}>
      <span className="pill-label" aria-hidden="true">{label}</span>
      {values.map((value) => (
        <button key={value} type="button" className="pill" data-verdict={facet === 'verdict' ? value : undefined}
          aria-pressed={selected.includes(value)} onClick={() => toggleFacet(facet, value as never)}>
          {facet === 'verdict' && <VerdictGlyph verdict={value as Verdict} />}
          {options[value][language]}{' '}<span className="pill-count">{count(value)}</span>
        </button>
      ))}
    </div>
  )
}

export function LibraryView({ state, results, heading, search, notice }: {
  state: AppState
  results: RepoEntry[]
  heading: RefObject<HTMLHeadingElement | null>
  search: RefObject<HTMLInputElement | null>
  notice: string
}) {
  const { language, filters, view, sort, compare, hasFilters } = state
  const labels = strings[language]
  const moreActive = filters.cat.length + filters.type.length + filters.status.filter((s) => s !== 'active').length
    + filters.platform.filter((p) => otherPlatforms.includes(p)).length
  const [moreOpen, setMoreOpen] = useState(moreActive > 0)
  const viewProps = { repos: results, language, onOpen: state.openRepo }

  return (
    <main id="content" className="page-width library">
      <div className="page-title">
        <h1 ref={heading} tabIndex={-1}>{labels.libraryTitle}</h1>
        <p className="mono-note" role="status">{labels.results(results.length, catalog.length)}</p>
      </div>

      <div className="toolbar">
        <label className="search-field">
          <RepoBenchIcon name="search" size={16} className="search-icon" />
          <span className="sr-only">{labels.search}</span>
          <input ref={search} type="search" aria-keyshortcuts="/" value={filters.query} placeholder={labels.searchPlaceholder}
            onChange={(event) => state.setQuery(event.target.value)} />
          <kbd aria-hidden="true">/</kbd>
        </label>
        <div className="segmented" role="group" aria-label={labels.view}>
          {views.map((option) => (
            <button key={option} type="button" aria-pressed={view === option} onClick={() => state.setView(option)}>{labels.views[option]}</button>
          ))}
        </div>
        <label className="sort-field">
          <span>{labels.sort}</span>
          <select value={sort} onChange={(event) => state.setSort(event.target.value as SortKey)}>
            {sortKeys.map((key) => <option key={key} value={key}>{labels.sorts[key]}</option>)}
          </select>
        </label>
      </div>

      <div className="filters">
        <Pills facet="verdict" label={labels.verdict} values={(Object.keys(verdicts) as Verdict[]).sort((a, b) => verdictOrder[a] - verdictOrder[b])} state={state} />
        <Pills facet="platform" label={labels.platform} values={[...stackPlatforms]} state={state} />
        <button type="button" className="pill" aria-pressed={filters.status.includes('active')} onClick={() => state.toggleFacet('status', 'active')}>
          {labels.inMySetup}{' '}<span className="pill-count">{facetCounts.status('active')}</span>
        </button>
        <button type="button" className="pill pill-more" aria-expanded={moreOpen} aria-controls="more-filters" onClick={() => setMoreOpen(!moreOpen)}>
          {labels.moreFilters}{moreActive > 0 && <> <span className="pill-count">{moreActive}</span></>}
        </button>
        {hasFilters && (
          <button type="button" className="text-button" onClick={() => { state.clearFilters(); search.current?.focus() }}>{labels.clear}</button>
        )}
      </div>
      <div id="more-filters" className="more-filters" hidden={!moreOpen}>
        <Pills facet="platform" label={labels.otherPlatforms} values={otherPlatforms} state={state} />
        <Pills facet="cat" label={labels.category} values={Object.keys(categories)} state={state} />
        <Pills facet="type" label={labels.entryType} values={Object.keys(entryTypes)} state={state} />
        <Pills facet="status" label={labels.status} values={Object.keys(statuses)} state={state} />
      </div>

      <div className="results" data-view={view}>
        {results.length === 0
          ? <p className="empty-state"><RepoBenchIcon name="search" size={22} />{labels.empty}</p>
          : view === 'buckets' ? <BucketsView {...viewProps} />
          : view === 'cards' ? <CardsView {...viewProps} />
          : <MatrixView {...viewProps} sort={sort} compare={compare} onToggleCompare={state.toggleCompare} />}
      </div>

      {compare.length > 0 && <CompareTray state={state} notice={notice} />}
    </main>
  )
}

function CompareTray({ state, notice }: { state: AppState; notice: string }) {
  const { language, compare } = state
  const labels = strings[language]
  return (
    <section className="compare-tray" aria-label={labels.compare}>
      <span className="mono-strong">{labels.selected(compare.length)}</span>
      {compare.map((id) => (
        <span key={id} className="tray-chip">
          {id}
          <button type="button" className="icon-button" aria-label={labels.removeFromCompare(id)} onClick={() => state.toggleCompare(id)}>
            <RepoBenchIcon name="close" size={12} />
          </button>
        </span>
      ))}
      <button type="button" className="primary-button" disabled={compare.length < 2} onClick={state.openCompare}>{labels.compareSideBySide}</button>
      <button type="button" className="text-button" onClick={state.clearCompare}>{labels.clearCompare}</button>
      <p className="tray-notice" role="status">{notice}</p>
    </section>
  )
}
