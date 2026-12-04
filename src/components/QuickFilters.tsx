import { repos } from '../data'
import { categories, verdicts } from '../data/taxonomy'
import type { Category, Verdict } from '../data/schema'
import type { useRepoFilters } from '../hooks/useRepoFilters'
import { strings } from '../strings'

const verdictCounts = (Object.keys(verdicts) as Verdict[]).map(key => ({
  key, count: repos.filter(repo => repo.verdict === key).length,
}))
const topCategories = (Object.keys(categories) as Category[]).map(key => ({
  key, count: repos.filter(repo => repo.category === key).length,
})).sort((a, b) => b.count - a.count).slice(0, 3)

export function QuickFilters({ filters, language, setFacet }: Pick<ReturnType<typeof useRepoFilters>, 'filters' | 'language' | 'setFacet'>) {
  return <div className="quick-filters" id="verdict-filters" role="group" tabIndex={-1} aria-label={strings[language].quickFilters}>
    {verdictCounts.map(({ key, count }) => <button className="rb-story-pill" key={key} type="button" data-verdict={key} aria-pressed={filters.verdict === key} onClick={() => setFacet('verdict', filters.verdict === key ? '' : key)}>
      <span className="verdict-dot" aria-hidden="true" />{verdicts[key][language]} <b>{count}</b>
    </button>)}
    {topCategories.map(({ key, count }) => <button className="rb-story-pill" key={key} type="button" aria-pressed={filters.cat === key} onClick={() => setFacet('cat', filters.cat === key ? '' : key)}>
      {categories[key][language]} <b>{count}</b>
    </button>)}
  </div>
}
