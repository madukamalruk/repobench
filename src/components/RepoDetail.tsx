import type { KeyboardEvent, RefObject } from 'react'
import { repos } from '../data'
import type { RepoEntry } from '../data/schema'
import { categories, entryTypes, platforms, statuses } from '../data/taxonomy'
import { RepoBenchIcon } from '../design-system/BrandAssets'
import { overlapsFor, tokenCostOf } from '../lib/setup'
import { strings, type Language } from '../strings'
import { CopyCommandButton } from './CopyCommandButton'
import { ExternalLink } from './ExternalLink'
import { compactStars, FitMarks, openFrom, repoSlug, VerdictBadge } from './Marks'
import { Modal } from './Modal'

const numberFormat = new Intl.NumberFormat('en')

function isEditing(target: EventTarget) {
  return target instanceof Element && Boolean(target.closest('input,textarea,select,[contenteditable]:not([contenteditable="false"])'))
}

export function RepoDetail({ repo, language, onLanguageChange, onClose, fallbackFocus, onOpen, onStep, inCompare, onToggleCompare }: {
  repo: RepoEntry
  language: Language
  onLanguageChange: (language: Language) => void
  onClose: () => void
  fallbackFocus: RefObject<HTMLElement | null>
  onOpen: (id: string) => void
  onStep: (delta: 1 | -1) => void
  inCompare: boolean
  onToggleCompare: (id: string) => void
}) {
  const labels = strings[language]
  const content = repo.bilingual[language]
  const overlaps = overlapsFor(repos, repo.id)
  const tokenCost = tokenCostOf(repo)
  const lists = [
    { label: labels.capabilities, items: content.capabilities },
    { label: labels.bestFor, items: content.bestFor },
    { label: labels.watchOutFor, items: content.watchOutFor },
  ]

  function step(event: KeyboardEvent<HTMLDialogElement>) {
    if (event.ctrlKey || event.metaKey || event.altKey || isEditing(event.target)) return
    const key = event.key.toLowerCase()
    if (key !== 'j' && key !== 'k') return
    event.preventDefault()
    onStep(key === 'j' ? 1 : -1)
  }

  const actions = (
    <>
      <button type="button" className="icon-button bordered" aria-label={labels.previousEntry} aria-keyshortcuts="K" onClick={() => onStep(-1)}>
        <RepoBenchIcon name="arrowDown" size={16} className="flip" />
      </button>
      <button type="button" className="icon-button bordered" aria-label={labels.nextEntry} aria-keyshortcuts="J" onClick={() => onStep(1)}>
        <RepoBenchIcon name="arrowDown" size={16} />
      </button>
      <button type="button" className="secondary-button" aria-pressed={inCompare} onClick={() => onToggleCompare(repo.id)}>
        {labels.addToCompare}
      </button>
    </>
  )

  return (
    <Modal variant="drawer" title={repo.name} language={language} onLanguageChange={onLanguageChange} onClose={onClose}
      fallbackFocus={fallbackFocus} focusKey={repo.id} onKeyDown={step} actions={actions}>
      <p className="slug">{repoSlug(repo)}</p>
      <p className="detail-tagline">{content.tagline}</p>
      <div className="detail-marks">
        <VerdictBadge verdict={repo.verdict} language={language} />
        <FitMarks repo={repo} language={language} />
        <span className="token-chip" data-cost={tokenCost}>{labels.tokenCosts[tokenCost]}</span>
        <span className="mono-note">{compactStars.format(repo.stars)} / {repo.license}</span>
      </div>

      <section className="verdict-callout" data-verdict={repo.verdict} aria-labelledby="detail-why">
        <h3 id="detail-why">{labels.why}</h3>
        <p>{content.verdictReason}</p>
      </section>

      <section className="detail-section" aria-labelledby="detail-overview">
        <h3 id="detail-overview">{labels.overview}</h3>
        <p>{content.overview}</p>
      </section>

      {lists.map(({ label, items }, index) => (
        <section className="detail-section" key={label} aria-labelledby={`detail-list-${index}`}>
          <h3 id={`detail-list-${index}`}>{label}</h3>
          <ul>{items.map((item) => <li key={item}>{item}</li>)}</ul>
        </section>
      ))}

      <section className="detail-section" aria-labelledby="detail-overlap">
        <h3 id="detail-overlap">{labels.setupOverlap}</h3>
        {overlaps.length === 0
          ? <p className="muted">{labels.noOverlap}</p>
          : <ul className="overlap-list">
              {overlaps.map(({ other, kind, note }) => (
                <li key={other.id}>
                  <div className="overlap-pair">
                    <button type="button" className="id-link" onClick={openFrom(onOpen, other.id)}>{other.id}</button>
                    <span className="kind-tag">{labels.overlapKinds[kind]}</span>
                  </div>
                  <p>{note[language]}</p>
                </li>
              ))}
            </ul>}
      </section>

      {repo.install.length > 0 && (
        <section className="detail-section" aria-labelledby="detail-install">
          <h3 id="detail-install">{labels.install}</h3>
          {repo.install.map((block, index) => {
            const command = block.commands.join('\n')
            return (
              <div className="command-block" key={`${block.platform}-${index}`}>
                <div className="command-head">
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

      <dl className="detail-facts">
        <div><dt>{labels.stars}</dt><dd>{numberFormat.format(repo.stars)}</dd></div>
        <div><dt>{labels.license}</dt><dd>{repo.license}</dd></div>
        <div><dt>{labels.entryType}</dt><dd>{entryTypes[repo.entryType][language]}</dd></div>
        <div><dt>{labels.category}</dt><dd>{categories[repo.category][language]}</dd></div>
        <div><dt>{labels.status}</dt><dd>{statuses[repo.status][language]}</dd></div>
        <div><dt>{labels.version}</dt><dd>{repo.version}</dd></div>
        <div><dt>{labels.addedAt}</dt><dd><time dateTime={repo.addedAt}>{repo.addedAt}</time></dd></div>
        <div><dt>{labels.tags}</dt><dd>{repo.tags.join(', ')}</dd></div>
      </dl>

      <div className="detail-links">
        <ExternalLink url={repo.repoUrl}>{labels.repository} <span aria-hidden="true">↗</span></ExternalLink>
        {repo.sourceDiscovered !== repo.repoUrl && (
          <ExternalLink url={repo.sourceDiscovered}>{labels.source} <span aria-hidden="true">↗</span></ExternalLink>
        )}
      </div>
      <p className="mono-note step-hint">{labels.stepHint}</p>
    </Modal>
  )
}
