import { useState } from 'react'
import { repos as catalog } from '../data'
import type { Category, RepoEntry, Verdict } from '../data/schema'
import { categories, statuses, verdicts } from '../data/taxonomy'
import { verdictOrder, type SortKey } from '../lib/filters'
import { overlapsFor } from '../lib/setup'
import { strings, type Language } from '../strings'
import { compactStars, FitMarks, openFrom, repoSlug, VerdictBadge } from './Marks'

type ViewProps = {
  repos: RepoEntry[]
  language: Language
  onOpen: (id: string) => void
}

type MatrixProps = ViewProps & {
  sort: SortKey
  compare: string[]
  onToggleCompare: (id: string) => void
}

const verdictKeys = (Object.keys(verdicts) as Verdict[]).sort((a, b) => verdictOrder[a] - verdictOrder[b])

export function overlapSummary(repo: RepoEntry, language: Language) {
  const labels = strings[language]
  const links = overlapsFor(catalog, repo.id)
  if (links.length === 0) return labels.noOverlap
  return links.map(({ other, kind }) => `${labels.overlapKinds[kind]}: ${other.id}`).join(', ')
}

export function MatrixView({ repos, language, onOpen, sort, compare, onToggleCompare }: MatrixProps) {
  const labels = strings[language]
  const groups = sort === 'verdict'
    ? verdictKeys.map((verdict) => ({ verdict, rows: repos.filter((repo) => repo.verdict === verdict) })).filter(({ rows }) => rows.length)
    : [{ verdict: undefined, rows: repos }]

  return (
    <div className="table-frame">
      <table className="matrix">
        <thead>
          <tr>
            <th scope="col" className="col-check"><span className="sr-only">{labels.colCompare}</span></th>
            <th scope="col">{labels.colRepo}</th>
            <th scope="col">{labels.colStarsLicense}</th>
            <th scope="col">{labels.colActual}</th>
            <th scope="col">{labels.colVerdictFit}</th>
            <th scope="col">{labels.colSetup}</th>
          </tr>
        </thead>
        {groups.map(({ verdict, rows }) => (
          <tbody key={verdict ?? 'all'}>
            {verdict && (
              <tr className="group-row">
                <th scope="rowgroup" colSpan={6}>{verdicts[verdict][language]} <span className="mono-note">{rows.length}</span></th>
              </tr>
            )}
            {rows.map((repo) => {
              const overlap = overlapSummary(repo, language)
              return (
                <tr key={repo.id} className="matrix-row">
                  <td className="col-check">
                    <input type="checkbox" checked={compare.includes(repo.id)} aria-label={labels.selectForCompare(repo.name)} onChange={() => onToggleCompare(repo.id)} />
                  </td>
                  <th scope="row" className="col-repo">
                    <button type="button" className="row-trigger" aria-haspopup="dialog" onClick={openFrom(onOpen, repo.id)}>{repo.name}</button>
                    <span className="slug">{repoSlug(repo)}</span>
                  </th>
                  <td className="col-stars"><b>{compactStars.format(repo.stars)}</b><span> / {repo.license}</span></td>
                  <td className="col-tagline">{repo.bilingual[language].tagline}</td>
                  <td className="col-verdict">
                    <VerdictBadge verdict={repo.verdict} language={language} />
                    <FitMarks repo={repo} language={language} />
                  </td>
                  <td className="col-setup">
                    <span className="setup-status" data-active={repo.status === 'active'}>
                      {repo.status === 'active' ? labels.inMySetup : statuses[repo.status][language]}
                    </span>
                    <span className="overlap-note" data-none={overlap === labels.noOverlap}>{overlap}</span>
                  </td>
                </tr>
              )
            })}
          </tbody>
        ))}
      </table>
    </div>
  )
}

function Distribution({ rows, language }: { rows: RepoEntry[]; language: Language }) {
  const parts = verdictKeys.map((verdict) => ({ verdict, count: rows.filter((repo) => repo.verdict === verdict).length })).filter(({ count }) => count)
  return (
    <span className="distribution" role="img" aria-label={parts.map(({ verdict, count }) => `${verdicts[verdict][language]} ${count}`).join(', ')}>
      {parts.map(({ verdict, count }) => <span key={verdict} data-verdict={verdict} style={{ flexGrow: count }} />)}
    </span>
  )
}

export function BucketsView({ repos, language, onOpen }: ViewProps) {
  const labels = strings[language]
  const [collapsed, setCollapsed] = useState<Category[]>([])
  const buckets = (Object.keys(categories) as Category[])
    .map((category) => ({ category, rows: repos.filter((repo) => repo.category === category) }))
    .filter(({ rows }) => rows.length)

  return (
    <div className="buckets">
      {buckets.map(({ category, rows }) => {
        const isOpen = !collapsed.includes(category)
        const total = catalog.filter((repo) => repo.category === category).length
        return (
          <section key={category} className="panel bucket" aria-labelledby={`bucket-${category}`}>
            <h2 id={`bucket-${category}`}>
              <button type="button" className="bucket-toggle" aria-expanded={isOpen} aria-controls={`bucket-list-${category}`}
                onClick={() => setCollapsed(isOpen ? [...collapsed, category] : collapsed.filter((item) => item !== category))}>
                <svg className="chevron" width="14" height="14" viewBox="0 0 24 24" aria-hidden="true"><path d="m9 6 6 6-6 6" /></svg>
                {categories[category][language]} <span className="mono-note">{labels.bucketShare(rows.length, total)}</span>
              </button>
            </h2>
            <Distribution rows={rows} language={language} />
            <ul id={`bucket-list-${category}`} className="bucket-list" hidden={!isOpen}>
              {rows.map((repo) => (
                <li key={repo.id}>
                  <button type="button" className="row-trigger" aria-haspopup="dialog" onClick={openFrom(onOpen, repo.id)}>{repo.name}</button>
                  <span className="bucket-tagline">{repo.bilingual[language].tagline}</span>
                  <VerdictBadge verdict={repo.verdict} language={language} />
                </li>
              ))}
            </ul>
          </section>
        )
      })}
    </div>
  )
}

export function CardsView({ repos, language, onOpen }: ViewProps) {
  return (
    <div className="card-grid">
      {repos.map((repo) => (
        <article key={repo.id} className="repo-card">
          <div className="card-top">
            <VerdictBadge verdict={repo.verdict} language={language} />
            <FitMarks repo={repo} language={language} />
          </div>
          <h2 className="card-title">
            <button type="button" className="row-trigger card-trigger" aria-haspopup="dialog" onClick={openFrom(onOpen, repo.id)}>{repo.name}</button>
          </h2>
          <span className="slug">{repoSlug(repo)}</span>
          <p className="card-tagline">{repo.bilingual[language].tagline}</p>
          <p className="card-meta mono-note">{compactStars.format(repo.stars)} / {repo.license}</p>
        </article>
      ))}
    </div>
  )
}
