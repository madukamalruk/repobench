import type { RepoEntry } from '../data/schema'
import { strings, type Language } from '../strings'

export function StatsStrip({ repos, language }: { repos: RepoEntry[]; language: Language }) {
  const labels = strings[language]
  const stats = [
    { label: labels.total, count: repos.length },
    {
      label: labels.recommended,
      count: repos.filter(({ verdict }) => verdict === 'install' || verdict === 'conditional').length,
    },
    { label: labels.skipped, count: repos.filter(({ verdict }) => verdict === 'skip').length },
    { label: labels.used, count: repos.filter(({ status }) => status === 'active' || status === 'tried').length },
  ]

  return (
    <section aria-label={labels.summary}>
      <dl className="stats-strip">
        {stats.map(({ label, count }) => (
          <div key={label} className="stat">
            <dt>{label}</dt>
            <dd>{count}</dd>
          </div>
        ))}
      </dl>
    </section>
  )
}
