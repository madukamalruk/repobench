import { useRef } from 'react'
import { ComparisonTable } from './components/ComparisonTable'
import { IndexHero } from './components/IndexHero'
import { Footer } from './components/Footer'
import { LegalModal } from './components/LegalModal'
import { QuickFilters } from './components/QuickFilters'
import { FilterBar } from './components/FilterBar'
import { Header } from './components/Header'
import { RepoCard } from './components/RepoCard'
import { RepoDetailModal } from './components/RepoDetailModal'
import { StatsStrip } from './components/StatsStrip'
import { repos } from './data'
import { RepoBenchIcon } from './design-system/BrandAssets'
import { filterRepos, useRepoFilters } from './hooks/useRepoFilters'
import { strings } from './strings'

export function App() {
  const state = useRepoFilters()
  const { language, filters, repoId, setLanguage, openRepo, closeRepo } = state
  const labels = strings[language]
  const heading = useRef<HTMLHeadingElement>(null)
  const results = filterRepos(repos, filters)
  const selected = repos.find((repo) => repo.id === repoId)

  return (
    <>
      <a className="skip-link" href="#catalog-heading">{labels.skipToCatalog}</a>
      <Header language={language} onLanguageChange={setLanguage} />
      <main className="page-width catalog-main">
        <IndexHero language={language} />
        <StatsStrip repos={repos} language={language} />
        <section className="catalog" aria-labelledby="catalog-heading">
          <div className="catalog-heading">
            <h2 id="catalog-heading" ref={heading} tabIndex={-1}>{labels.catalog}</h2>
            <div className="catalog-heading-meta">
              <p className="result-count" role="status">{labels.results(results.length, repos.length)}</p>
              <a className="jump-table-link" href="#comparison-matrix">{labels.jumpToTable}</a>
            </div>
          </div>
          <QuickFilters {...state} />
          <FilterBar {...state} />
          {results.length ? (
            <div className="repo-grid">
              {results.map((repo) => <RepoCard key={repo.id} repo={repo} language={language} onOpen={openRepo} />)}
            </div>
          ) : <p className="empty-state"><RepoBenchIcon name="search" size={25} />{labels.empty}</p>}
        </section>
        <ComparisonTable repos={results} language={language} onOpen={openRepo} />
      </main>
      <Footer language={language} open={state.openLegal} />
      {state.legal && <LegalModal topic={state.legal} language={language} onLanguageChange={setLanguage} onClose={state.closeLegal} fallbackFocus={heading} />}
      {selected && !state.legal && (
        <RepoDetailModal
          key={selected.id}
          repo={selected}
          language={language}
          onLanguageChange={setLanguage}
          onClose={closeRepo}
          fallbackFocus={heading}
        />
      )}
    </>
  )
}
