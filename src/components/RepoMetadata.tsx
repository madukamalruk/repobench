import type { RepoEntry, Verdict } from '../data/schema'
import { categories, entryTypes, platforms, statuses, verdicts } from '../data/taxonomy'
import { RepoBenchIcon } from '../design-system/BrandAssets'
import { strings, type Language } from '../strings'

const numberFormat = new Intl.NumberFormat('en')

export function VerdictBadge({ verdict, language }: { verdict: Verdict; language: Language }) {
  return <span className="verdict-badge" data-verdict={verdict}><span className="verdict-dot" aria-hidden="true" />{verdicts[verdict][language]}</span>
}

export function RepoMetadata({ repo, language }: { repo: RepoEntry; language: Language }) {
  const labels = strings[language]
  const category = categories[repo.category]

  return (
    <>
      <div className="repo-metadata">
        <span className="metadata-chip"><RepoBenchIcon name="star" size={13} /><span className="sr-only">{labels.stars} </span>{numberFormat.format(repo.stars)}</span>
        <span className="metadata-chip"><span className="sr-only">{labels.license} </span>{repo.license}</span>
        <span className="metadata-chip">{entryTypes[repo.entryType][language]}</span>
        <span className="metadata-chip category-chip">
          {category[language]}
        </span>
        <span className="metadata-chip status-chip">{statuses[repo.status][language]}</span>
      </div>
      <ul className="platform-list" aria-label={labels.platform}>
        {repo.platforms.map((platform) => (
          <li className="platform-chip" key={platform}>{platforms[platform][language]}</li>
        ))}
      </ul>
    </>
  )
}
