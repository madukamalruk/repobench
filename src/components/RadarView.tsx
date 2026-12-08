import { useState, type RefObject } from 'react'
import { radarFeed, type RadarCandidate } from '../data/radar'
import { RepoBenchIcon } from '../design-system/BrandAssets'
import type { AppState } from '../hooks/useAppState'
import { strings } from '../strings'
import { CopyCommandButton } from './CopyCommandButton'
import { ExternalLink } from './ExternalLink'
import { compactStars } from './Marks'

function groupByDate(candidates: RadarCandidate[]): Array<{ date: string; items: RadarCandidate[] }> {
  const map = new Map<string, RadarCandidate[]>()
  for (const candidate of candidates) {
    const bucket = map.get(candidate.discoveredDate) ?? []
    bucket.push(candidate)
    map.set(candidate.discoveredDate, bucket)
  }
  return [...map.entries()]
    .sort(([a], [b]) => b.localeCompare(a))
    .map(([date, items]) => ({ date, items }))
}

export function RadarView({ state, heading }: { state: AppState; heading: RefObject<HTMLHeadingElement | null> }) {
  const { language } = state
  const labels = strings[language]
  const [query, setQuery] = useState('')
  const [topic, setTopic] = useState('')
  const [cleanOnly, setCleanOnly] = useState(false)
  const [selectedDate, setSelectedDate] = useState<string>('all')

  const allGroups = groupByDate(radarFeed.candidates)
  const latestDate = allGroups[0]?.date ?? ''

  const needle = query.trim().toLowerCase()
  const filtered = radarFeed.candidates.filter((candidate) => {
    if (selectedDate !== 'all' && candidate.discoveredDate !== selectedDate) return false
    if (topic && !candidate.topics.includes(topic)) return false
    if (cleanOnly && (candidate.flags.includes('no-license') || candidate.flags.includes('thin-description'))) return false
    if (!needle) return true
    return (
      candidate.id.toLowerCase().includes(needle)
      || candidate.description.toLowerCase().includes(needle)
      || candidate.topics.some((t) => t.toLowerCase().includes(needle))
    )
  })

  const visibleGroups = groupByDate(filtered)
  const scanDate = radarFeed.generatedAt.slice(0, 10)

  return (
    <main id="content" className="page-width">
      <div className="page-title">
        <div>
          <p className="eyebrow">{labels.radarEyebrow}</p>
          <h1 ref={heading} tabIndex={-1}>{labels.radarTitle}</h1>
        </div>
        <div className="radar-header-meta">
          <span className="mono-note">{labels.radarUpdated(scanDate)}</span>
          <span className="mono-note" role="status">{labels.radarCount(filtered.length, radarFeed.candidates.length)}</span>
        </div>
        <p className="lede">{labels.radarIntro}</p>
      </div>

      <div className="toolbar">
        <label className="search-field">
          <RepoBenchIcon name="search" size={16} className="search-icon" />
          <span className="sr-only">{labels.search}</span>
          <input
            type="search"
            value={query}
            placeholder={labels.radarSearchPlaceholder}
            onChange={(event) => setQuery(event.target.value)}
          />
        </label>
        <label className="sort-field">
          <span>{labels.radarTopic}</span>
          <select value={topic} onChange={(event) => setTopic(event.target.value)}>
            <option value="">{labels.radarAllTopics}</option>
            {radarFeed.settings.topics.map((item) => (
              <option key={item} value={item}>{item}</option>
            ))}
          </select>
        </label>
        <label className="check-field">
          <input type="checkbox" checked={cleanOnly} onChange={(event) => setCleanOnly(event.target.checked)} />
          {labels.radarCleanOnly}
        </label>
      </div>

      {allGroups.length > 0 && (
        <div className="filters radar-dates" role="group" aria-label={labels.radarTitle}>
          <button
            type="button"
            className="pill"
            aria-pressed={selectedDate === 'all'}
            onClick={() => setSelectedDate('all')}
          >
            {labels.radarAllDays} <span className="pill-count">{radarFeed.candidates.length}</span>
          </button>
          {allGroups.map(({ date, items }) => (
            <button
              key={date}
              type="button"
              className="pill"
              aria-pressed={selectedDate === date}
              onClick={() => setSelectedDate(selectedDate === date ? 'all' : date)}
            >
              {date === latestDate ? `${labels.radarLatestDay} · ${date}` : date}{' '}
              <span className="pill-count">{items.length}</span>
            </button>
          ))}
        </div>
      )}

      {visibleGroups.length === 0 ? (
        <p className="empty-state"><RepoBenchIcon name="search" size={20} />{labels.radarEmpty}</p>
      ) : (
        <div className="radar-groups">
          {visibleGroups.map(({ date, items }) => (
            <section key={date} className="radar-day-group" aria-labelledby={`radar-day-${date}`}>
              <div className="radar-day-head">
                <h2 id={`radar-day-${date}`} className="radar-day-title">
                  {date === latestDate ? `${labels.radarLatestDay} · ${date}` : date}
                </h2>
                <span className="mono-note">{labels.radarDayCount(items.length)}</span>
              </div>
              <div className="radar-grid">
                {items.map((candidate) => {
                  const auditPrompt = `Analyze ${candidate.id} (${candidate.url}) against my RepoBench setup using repobench-log, check token cost & overlap, and tell me whether to install or skip.`
                  return (
                    <article key={candidate.id} className="radar-card">
                      <div className="radar-card-head">
                        <h3 className="radar-title">
                          <ExternalLink url={candidate.url}>{candidate.id}</ExternalLink>
                        </h3>
                        <span className="radar-stats">
                          <RepoBenchIcon name="star" size={13} />
                          {compactStars.format(candidate.stars)}
                          <span className="radar-vel">{labels.radarPerDay(candidate.starsPerDay)}</span>
                        </span>
                      </div>

                      <div className="radar-badges">
                        <span className="kind-tag">{candidate.license ?? labels.radarFlags['no-license']}</span>
                        {candidate.flags.map((flag) => (
                          <span key={flag} className="flag-tag" data-flag={flag}>{labels.radarFlags[flag]}</span>
                        ))}
                      </div>

                      <p className="radar-desc">{candidate.description || labels.radarNoDescription}</p>

                      {candidate.topics.length > 0 && (
                        <div className="chip-row">
                          {candidate.topics.slice(0, 5).map((item) => (
                            <button
                              key={item}
                              type="button"
                              className="id-chip"
                              aria-pressed={topic === item}
                              onClick={() => setTopic(topic === item ? '' : item)}
                            >
                              {item}
                            </button>
                          ))}
                        </div>
                      )}

                      <div className="radar-actions">
                        <span className="radar-link">
                          <ExternalLink url={candidate.url}>
                            {labels.repository}
                            <RepoBenchIcon name="arrowUpRight" size={14} />
                          </ExternalLink>
                        </span>
                        <CopyCommandButton
                          command={auditPrompt}
                          language={language}
                          idleLabel={labels.radarAuditPrompt}
                          copiedLabel={labels.radarPromptCopied}
                        />
                      </div>
                    </article>
                  )
                })}
              </div>
            </section>
          ))}
        </div>
      )}
    </main>
  )
}
