import { useState } from 'react'
import type { RepoEntry, Verdict } from '../data/schema'
import { verdicts } from '../data/taxonomy'
import { strings, type Language } from '../strings'

type SortKey = 'stars-desc' | 'stars-asc' | 'verdict' | 'name'

const verdictOrder: Record<Verdict, number> = {
  install: 0,
  conditional: 1,
  reference: 2,
  skip: 3,
}

const compactStars = new Intl.NumberFormat('en', { notation: 'compact', maximumFractionDigits: 1 })

function formatRepoSlug(repoUrl: string, fallbackName: string): string {
  try {
    const parsed = new URL(repoUrl)
    return parsed.pathname.replace(/^\/+/, '').replace(/\/+$/, '') || fallbackName
  } catch {
    return fallbackName
  }
}

function getSetupOverlap(repo: RepoEntry, language: Language): string {
  const custom = repo.bilingual[language].overlap
  if (custom) return custom

  if (language === 'en') {
    if (repo.verdict === 'install' && repo.status === 'active') {
      return 'No overlap — core active part of the current setup.'
    }
    if (repo.verdict === 'install') {
      return 'No direct conflict — clean addition when this workflow is needed.'
    }
    if (repo.verdict === 'conditional') {
      return 'Partial overlap / heavy footprint — use only in isolated or on-demand mode.'
    }
    if (repo.verdict === 'reference') {
      return 'Reference only — keep as study/pattern source without installing into agent config.'
    }
    return 'Overlaps existing tools or adds workflow bloat — intentionally skipped.'
  }

  if (repo.verdict === 'install' && repo.status === 'active') {
    return 'Overlap නැහැ — දැනට setup එකේ active භාවිතා වෙන core tool එකක්.'
  }
  if (repo.verdict === 'install') {
    return 'Conflict එකක් නැහැ — අවශ්‍ය වෙලාවට කෙලින්ම setup එකට add කරගන්න පුළුවන්.'
  }
  if (repo.verdict === 'conditional') {
    return 'සමහර කොටස් overlap හෝ බර වැඩියි — isolated / on-demand විදිහට විතරක් භාවිතා කරන්න.'
  }
  if (repo.verdict === 'reference') {
    return 'Reference එකක් විතරයි — setup එකට install නොකර ideas/patterns ගන්න තියාගන්න.'
  }
  return 'දැනට තියෙන tools එක්ක duplicate වෙනවා හෝ workflow එකට bloat එකක් — skip කරලා තියෙන්නේ.'
}

function sortRepos(repos: RepoEntry[], sortBy: SortKey): RepoEntry[] {
  return [...repos].sort((a, b) => {
    if (sortBy === 'stars-desc') return b.stars - a.stars || a.name.localeCompare(b.name)
    if (sortBy === 'stars-asc') return a.stars - b.stars || a.name.localeCompare(b.name)
    if (sortBy === 'verdict') {
      return verdictOrder[a.verdict] - verdictOrder[b.verdict] || b.stars - a.stars
    }
    return a.name.localeCompare(b.name)
  })
}

export function ComparisonTable({
  repos,
  language,
  onOpen,
}: {
  repos: RepoEntry[]
  language: Language
  onOpen: (id: string, trigger?: HTMLElement | null) => void
}) {
  const [sortBy, setSortBy] = useState<SortKey>('stars-desc')
  const labels = strings[language]
  const sorted = sortRepos(repos, sortBy)

  const counts = {
    install: repos.filter((r) => r.verdict === 'install').length,
    conditional: repos.filter((r) => r.verdict === 'conditional').length,
    reference: repos.filter((r) => r.verdict === 'reference').length,
    skip: repos.filter((r) => r.verdict === 'skip').length,
  }

  return (
    <section id="comparison-matrix" className="comparison-section" aria-labelledby="comparison-heading">
      <div className="comparison-header">
        <div>
          <h2 id="comparison-heading">{labels.comparisonTitle}</h2>
          <p className="comparison-subtitle">{labels.comparisonSubtitle}</p>
        </div>
        <label className="facet comparison-sort">
          <span>{labels.sortBy}</span>
          <select value={sortBy} onChange={(e) => setSortBy(e.target.value as SortKey)}>
            <option value="stars-desc">{labels.sortStarsDesc}</option>
            <option value="stars-asc">{labels.sortStarsAsc}</option>
            <option value="verdict">{labels.sortVerdict}</option>
            <option value="name">{labels.sortName}</option>
          </select>
        </label>
      </div>

      <div className="comparison-summary" aria-label={labels.summary}>
        <span className="verdict-badge" data-verdict="install">{verdicts.install[language]}: {counts.install}</span>
        <span className="verdict-badge" data-verdict="conditional">{verdicts.conditional[language]}: {counts.conditional}</span>
        <span className="verdict-badge" data-verdict="reference">{verdicts.reference[language]}: {counts.reference}</span>
        <span className="verdict-badge" data-verdict="skip">{verdicts.skip[language]}: {counts.skip}</span>
      </div>

      {sorted.length === 0 ? (
        <p className="empty-state">{labels.empty}</p>
      ) : (
        <div className="comparison-scroll">
          <table className="comparison-table">
            <thead>
              <tr>
                <th scope="col">{labels.colRepo}</th>
                <th scope="col">{labels.colStarsLicense}</th>
                <th scope="col">{labels.colActual}</th>
                <th scope="col">{labels.colVerdict}</th>
                <th scope="col">{labels.colOverview}</th>
                <th scope="col">{labels.colOverlap}</th>
              </tr>
            </thead>
            <tbody>
              {sorted.map((repo) => {
                const copy = repo.bilingual[language]
                const slug = formatRepoSlug(repo.repoUrl, repo.name)
                return (
                  <tr key={repo.id}>
                    <th scope="row" className="col-repo">
                      <button
                        type="button"
                        className="table-repo-button"
                        onClick={(e) => onOpen(repo.id, e.currentTarget)}
                      >
                        <span className="table-repo-name">{repo.name}</span>
                        <span className="card-slug">{slug}</span>
                      </button>
                    </th>
                    <td className="col-stars">
                      <span className="table-stars">★{compactStars.format(repo.stars)}</span>
                      <span className="table-license"> · {repo.license}</span>
                    </td>
                    <td className="col-actual">{copy.tagline}</td>
                    <td className="col-verdict">
                      <span className="verdict-badge" data-verdict={repo.verdict}>
                        {verdicts[repo.verdict][language]}
                      </span>
                      <p className="table-cell-note">{copy.verdictReason}</p>
                    </td>
                    <td className="col-overview">{copy.overview}</td>
                    <td className="col-overlap">{getSetupOverlap(repo, language)}</td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
      )}
    </section>
  )
}
