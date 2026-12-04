import { type RefObject } from 'react'
import type { RepoEntry } from '../data/schema'
import { platforms, verdicts } from '../data/taxonomy'
import { strings, type Language } from '../strings'
import { CopyCommandButton } from './CopyCommandButton'
import { Modal } from './Modal'
import { ExternalLink } from './ExternalLink'
import { RepoMetadata } from './RepoMetadata'

export function RepoDetailModal({ repo, language, onLanguageChange, onClose, fallbackFocus }: {
  repo: RepoEntry
  language: Language
  onLanguageChange: (language: Language) => void
  onClose: () => void
  fallbackFocus: RefObject<HTMLElement | null>
}) {
  const labels = strings[language]
  const content = repo.bilingual[language]
  const sections = [
    { label: labels.capabilities, items: content.capabilities },
    { label: labels.bestFor, items: content.bestFor },
    { label: labels.watchOutFor, items: content.watchOutFor },
  ]

  return (
    <Modal title={repo.name} language={language} onLanguageChange={onLanguageChange} onClose={onClose} fallbackFocus={fallbackFocus}>
        <header className="dialog-header">
          <p className="dialog-tagline">{content.tagline}</p>
          <RepoMetadata repo={repo} language={language} />
          <dl className="detail-facts">
            <div><dt>{labels.version}</dt><dd>{repo.version}</dd></div>
            <div><dt>{labels.addedAt}</dt><dd><time dateTime={repo.addedAt}>{repo.addedAt}</time></dd></div>
            <div><dt>{labels.tags}</dt><dd>{repo.tags.join(', ')}</dd></div>
          </dl>
          <div className="detail-links">
            <ExternalLink url={repo.repoUrl}>
              {labels.repository} <span aria-hidden="true">↗</span>
            </ExternalLink>
            {repo.sourceDiscovered !== repo.repoUrl && (
              <ExternalLink url={repo.sourceDiscovered}>
                {labels.source} <span aria-hidden="true">↗</span>
              </ExternalLink>
            )}
          </div>
        </header>
        <section className="verdict-callout" data-verdict={repo.verdict}>
          <h3>{verdicts[repo.verdict][language]}</h3>
          <p>{content.verdictReason}</p>
        </section>
        <section className="detail-section">
          <h3>{labels.overview}</h3>
          <p>{content.overview}</p>
        </section>
        {sections.map(({ label, items }) => (
          <section className="detail-section" key={label}>
            <h3>{label}</h3>
            <ul>{items.map((item) => <li key={item}>{item}</li>)}</ul>
          </section>
        ))}
        {repo.install.length > 0 && (
          <section className="detail-section">
            <h3>{labels.install}</h3>
            {repo.install.map((block, index) => {
              const command = block.commands.join('\n')
              return (
                <div className="command-block" key={`${block.platform}-${index}`}>
                  <div className="command-header">
                    <h4>{platforms[block.platform][language]}</h4>
                    <CopyCommandButton command={command} language={language} />
                  </div>
                  <p>{block.notes[language]}</p>
                  <pre><code>{command}</code></pre>
                </div>
              )
            })}
          </section>
        )}
    </Modal>
  )
}
