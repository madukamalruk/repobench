import { RepoBenchIcon } from '../design-system/BrandAssets'
import { useEffect, useRef } from 'react'
import { categories, entryTypes, platforms, statuses, verdicts } from '../data/taxonomy'
import type { useRepoFilters } from '../hooks/useRepoFilters'
import { strings, type Language } from '../strings'

type FilterBarProps = Pick<
  ReturnType<typeof useRepoFilters>,
  'language' | 'filters' | 'hasFilters' | 'setQuery' | 'setFacet' | 'clearFilters'
>

function FacetSelect<Key extends string>({ label, value, options, language, onChange }: {
  label: string
  value: Key | ''
  options: Record<Key, Record<Language, string>>
  language: Language
  onChange: (value: Key | '') => void
}) {
  return (
    <label className="facet">
      <span>{label}</span>
      <select value={value} onChange={(event) => onChange(event.target.value as Key | '')}>
        <option value="">{strings[language].all}</option>
        {(Object.keys(options) as Key[]).map((key) => (
          <option key={key} value={key}>{options[key][language]}</option>
        ))}
      </select>
    </label>
  )
}

export function FilterBar({ language, filters, hasFilters, setQuery, setFacet, clearFilters }: FilterBarProps) {
  const labels = strings[language]
  const search = useRef<HTMLInputElement>(null)
  useEffect(() => {
    function focusSearch(event: KeyboardEvent) {
      if (event.key !== '/' || event.ctrlKey || event.metaKey || event.altKey || event.isComposing || event.defaultPrevented) return
      if (document.querySelector('dialog[open]')) return
      if (event.target instanceof Element && event.target.closest('input,textarea,select,[contenteditable]:not([contenteditable="false"]),[role="textbox"]')) return
      event.preventDefault()
      search.current?.focus()
    }
    window.addEventListener('keydown', focusSearch)
    return () => window.removeEventListener('keydown', focusSearch)
  }, [])

  return (
    <section className="filter-bar" aria-label={labels.filters}>
      <div className="search-row">
        <label className="search-field">
          <RepoBenchIcon name="search" className="search-icon" />
          <span className="sr-only">{labels.search}</span>
          <input
            ref={search}
            type="search"
            aria-keyshortcuts="/"
            value={filters.query}
            placeholder={labels.searchPlaceholder}
            onChange={(event) => setQuery(event.target.value)}
          />
          <kbd aria-hidden="true">/</kbd>
        </label>
        {hasFilters && (
          <button type="button" className="secondary-button" onClick={() => {
            clearFilters()
            search.current?.focus()
          }}>{labels.clear}</button>
        )}
      </div>
      <div className="facet-grid">
        <FacetSelect label={labels.category} value={filters.cat} options={categories} language={language} onChange={(value) => setFacet('cat', value)} />
        <FacetSelect label={labels.platform} value={filters.platform} options={platforms} language={language} onChange={(value) => setFacet('platform', value)} />
        <FacetSelect label={labels.entryType} value={filters.type} options={entryTypes} language={language} onChange={(value) => setFacet('type', value)} />
        <FacetSelect label={labels.verdict} value={filters.verdict} options={verdicts} language={language} onChange={(value) => setFacet('verdict', value)} />
        <FacetSelect label={labels.status} value={filters.status} options={statuses} language={language} onChange={(value) => setFacet('status', value)} />
      </div>
    </section>
  )
}
