import type { RepoEntry } from '../data/schema'
import { RepoBenchIcon } from '../design-system/BrandAssets'
import type { Language } from '../strings'
import { RepoMetadata, VerdictBadge } from './RepoMetadata'

export function RepoCard({ repo, language, onOpen }: {
  repo: RepoEntry
  language: Language
  onOpen: (id: string) => void
}) {
  const url = new URL(repo.repoUrl)
  const slug = url.hostname === 'github.com' ? url.pathname.split('/').filter(Boolean).slice(0, 2).join('/') : repo.id

  return (
    <article className="repo-card rb-card-enter rb-card-interactive">
      <div className="card-top">
        <span className="card-type-icon"><RepoBenchIcon name={repo.entryType} size={18} /></span>
        <VerdictBadge verdict={repo.verdict} language={language} />
      </div>
      <div className="card-identity">
        <h3>
          <button type="button" className="card-button" aria-haspopup="dialog" onClick={(event) => {
            event.currentTarget.focus()
            onOpen(repo.id)
          }}>{repo.name}</button>
        </h3>
        <div className="card-slug">{slug || repo.id}</div>
      </div>
      <p className="card-tagline">{repo.bilingual[language].tagline}</p>
      <div className="card-footer">
        <RepoMetadata repo={repo} language={language} />
        <RepoBenchIcon name="arrowUpRight" className="card-arrow" size={19} />
      </div>
    </article>
  )
}
