import type { RepoEntry } from '../data/schema'
import type { Language } from '../strings'
import { RepoMetadata, VerdictBadge } from './RepoMetadata'

export function RepoCard({ repo, language, onOpen }: {
  repo: RepoEntry
  language: Language
  onOpen: (id: string) => void
}) {
  return (
    <article className="repo-card">
      <div className="card-top">
        <h3>
          <button type="button" className="card-button" onClick={(event) => {
            event.currentTarget.focus()
            onOpen(repo.id)
          }}>{repo.name}</button>
        </h3>
        <VerdictBadge verdict={repo.verdict} language={language} />
      </div>
      <p className="card-tagline">{repo.bilingual[language].tagline}</p>
      <RepoMetadata repo={repo} language={language} />
      <span className="card-arrow" aria-hidden="true">→</span>
    </article>
  )
}
