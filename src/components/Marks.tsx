import type { RepoEntry, Verdict } from '../data/schema'
import { platforms, verdicts } from '../data/taxonomy'
import { stackPlatformShort, stackPlatforms } from '../lib/setup'
import { strings, type Language } from '../strings'

/** Verdict glyphs: filled, half, ring, cross. Shape carries the meaning, not hue alone. */
export function VerdictGlyph({ verdict }: { verdict: Verdict }) {
  return (
    <svg className="verdict-glyph" width="10" height="10" viewBox="0 0 10 10" aria-hidden="true" focusable="false">
      {verdict === 'install' && <circle cx="5" cy="5" r="4.2" fill="currentColor" />}
      {verdict === 'conditional' && <><circle cx="5" cy="5" r="4" fill="none" stroke="currentColor" strokeWidth="1.4" /><path d="M5 1a4 4 0 0 1 0 8Z" fill="currentColor" /></>}
      {verdict === 'reference' && <circle cx="5" cy="5" r="3.8" fill="none" stroke="currentColor" strokeWidth="1.5" />}
      {verdict === 'skip' && <path d="M2 2l6 6M8 2 2 8" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />}
    </svg>
  )
}

export function VerdictBadge({ verdict, language }: { verdict: Verdict; language: Language }) {
  return (
    <span
      className="verdict-badge"
      data-verdict={verdict}
      lang="en"
      title={language === 'si' ? verdicts[verdict].meaning : undefined}
    >
      <VerdictGlyph verdict={verdict} />{verdicts[verdict][language]}
    </span>
  )
}

/** AG / CC / CX marks: filled means the entry lists that platform. */
export function FitMarks({ repo, language }: { repo: RepoEntry; language: Language }) {
  const supported = stackPlatforms.filter((platform) => repo.platforms.includes(platform))
  const label = supported.length
    ? strings[language].fitLabel(supported.map((platform) => platforms[platform][language]).join(', '))
    : strings[language].fitNone
  return (
    <span className="fit-marks" role="img" aria-label={label}>
      {stackPlatforms.map((platform) => (
        <span key={platform} className="fit-mark" data-on={repo.platforms.includes(platform)} aria-hidden="true">
          {stackPlatformShort[platform]}
        </span>
      ))}
    </span>
  )
}

export function repoSlug(repo: RepoEntry) {
  try {
    const url = new URL(repo.repoUrl)
    if (url.hostname !== 'github.com') return repo.id
    return url.pathname.split('/').filter(Boolean).slice(0, 2).join('/') || repo.id
  } catch {
    return repo.id
  }
}

export const compactStars = new Intl.NumberFormat('en', { notation: 'compact', maximumFractionDigits: 1 })

/** Opens a detail view after moving focus to the trigger, so closing can restore it. */
export function openFrom(onOpen: (id: string) => void, id: string) {
  return (event: { currentTarget: HTMLElement }) => {
    event.currentTarget.focus()
    onOpen(id)
  }
}
