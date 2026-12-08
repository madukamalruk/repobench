import { useState, type RefObject } from 'react'
import { repos } from '../data'
import type { Domain } from '../data/schema'
import { domains, platforms } from '../data/taxonomy'
import type { AppState } from '../hooks/useAppState'
import { emptyFilters } from '../lib/filters'
import { activeStack, conditionalActive, domainCoverage, overlapPairs, platformCoverage, readyToAdopt, stackPlatforms, tokenBudgetSummary } from '../lib/setup'
import { strings } from '../strings'
import { CopyCommandButton } from './CopyCommandButton'
import { openFrom, VerdictBadge, VerdictGlyph } from './Marks'

const active = activeStack(repos)
const coverage = domainCoverage(repos)
const meters = platformCoverage(repos)
const pairs = overlapPairs(repos)
const conditional = conditionalActive(repos)
const adopt = readyToAdopt(repos)
const budget = tokenBudgetSummary(repos)
const firstGap = coverage.find((row) => row.platforms.some(({ count }) => count < row.tools.length))?.domain ?? ''

function percent(count: number, total: number) {
  return `${total ? Math.round((count / total) * 100) : 0}%`
}

export function SetupView({ state, heading }: { state: AppState; heading: RefObject<HTMLHeadingElement | null> }) {
  const { language, openRepo, showInLibrary } = state
  const labels = strings[language]
  const [open, setOpen] = useState<Domain | ''>(firstGap)
  const domainCount = coverage.filter((row) => row.tools.length > 0).length

  return (
    <main id="content" className="page-width setup">
      <section className="setup-intro">
        <div>
          <p className="eyebrow">{labels.setupEyebrow}</p>
          <h1 ref={heading} tabIndex={-1}>{labels.setupTitle}</h1>
          <p className="lede">{labels.setupIntro(active.length, domainCount)}</p>
        </div>
        <section aria-label={labels.platformCoverage}>
          <dl className="meters">
            {meters.map(({ platform, count, total }) => (
              <div key={platform} className="meter reveal">
                <dt>{platforms[platform][language]}</dt>
                <dd className="meter-count"><b>{count}</b><span>/{total}</span></dd>
                <dd className="bar" aria-hidden="true"><span style={{ inlineSize: percent(count, total) }} /></dd>
              </div>
            ))}
          </dl>
        </section>
      </section>

      <div className="setup-grid">
        <section className="panel coverage" aria-labelledby="coverage-heading">
          <div className="panel-head">
            <h2 id="coverage-heading">{labels.coverageTitle}</h2>
            <span className="mono-note">{labels.coverageHint}</span>
          </div>
          <div className="coverage-row coverage-columns" aria-hidden="true">
            <span>{labels.colDomain}</span><span>{labels.colActiveTools}</span>
            {stackPlatforms.map((platform) => <span key={platform}>{platforms[platform][language]}</span>)}
          </div>
          {coverage.map((row) => {
            const isOpen = open === row.domain
            const panelId = `domain-${row.domain}`
            return (
              <div key={row.domain} className="coverage-item">
                <div className="coverage-row">
                  <button type="button" className="domain-toggle" aria-expanded={isOpen} aria-controls={panelId} onClick={() => setOpen(isOpen ? '' : row.domain)}>
                    <svg className="chevron" width="14" height="14" viewBox="0 0 24 24" aria-hidden="true"><path d="m9 6 6 6-6 6" /></svg>
                    <span>
                      <span className="domain-name">{domains[row.domain][language]}</span>
                      <span className="mono-note">{labels.activeCount(row.tools.length)}</span>
                    </span>
                  </button>
                  <div className="chip-row">
                    {row.tools.map((tool) => (
                      <button key={tool.id} type="button" className="id-chip" aria-haspopup="dialog" onClick={openFrom(openRepo, tool.id)}>{tool.id}</button>
                    ))}
                  </div>
                  {row.platforms.map(({ platform, count }) => (
                    <div key={platform} className="coverage-cell">
                      <span className="sr-only">{platforms[platform][language]} </span>
                      {count === 0 && row.tools.length > 0
                        ? <span className="gap-chip">{`${count}/${row.tools.length} ${labels.gap}`}</span>
                        : <>
                            <span className="mono-strong">{`${count}/${row.tools.length}`}</span>
                            <span className="bar" aria-hidden="true"><span style={{ inlineSize: percent(count, row.tools.length) }} /></span>
                          </>}
                    </div>
                  ))}
                </div>
                <div id={panelId} className="domain-detail" hidden={!isOpen}>
                  {stackPlatforms.every((platform) => row.missing[platform].length === 0)
                    ? <p>{labels.coveredEverywhere}</p>
                    : stackPlatforms.filter((platform) => row.missing[platform].length > 0).map((platform) => (
                        <div key={platform} className="missing">
                          <p>{labels.missingOn(platforms[platform][language], row.missing[platform].length, row.tools.length)}</p>
                          {row.missing[platform].length < row.tools.length && (
                            <div className="chip-row">
                              {row.missing[platform].map((tool) => <span key={tool.id} className="id-chip" data-gap="true">{tool.id}</span>)}
                            </div>
                          )}
                        </div>
                      ))}
                </div>
              </div>
            )
          })}
          <div className="panel-foot">
            <button type="button" className="text-button" onClick={() => showInLibrary({ ...emptyFilters, status: ['active'] })}>{labels.openInLibrary}</button>
          </div>
        </section>

        <aside className="setup-aside">
          <section className="panel" aria-labelledby="overlap-heading">
            <div className="panel-head">
              <h2 id="overlap-heading">{labels.overlapWatch}</h2>
              <span className="mono-note">{labels.pairs(pairs.length)}</span>
            </div>
            <ul className="overlap-list">
              {pairs.map(({ a, b, kind, note }) => (
                <li key={`${a.id}-${b.id}`}>
                  <div className="overlap-pair">
                    <span>
                      <button type="button" className="id-link" aria-haspopup="dialog" onClick={openFrom(openRepo, a.id)}>{a.id}</button>
                      {' / '}
                      <button type="button" className="id-link" aria-haspopup="dialog" onClick={openFrom(openRepo, b.id)}>{b.id}</button>
                    </span>
                    <span className="kind-tag">{labels.overlapKinds[kind]}</span>
                  </div>
                  <p>{note[language]}</p>
                </li>
              ))}
            </ul>
          </section>

          <section className="panel" aria-labelledby="conditional-heading">
            <div className="panel-head">
              <h2 id="conditional-heading">{labels.conditionalTitle}</h2>
              <span className="mono-note">{conditional.length}</span>
            </div>
            <p className="panel-note">{labels.conditionalNote}</p>
            <div className="chip-row">
              {conditional.map((tool) => (
                <button key={tool.id} type="button" className="id-chip" data-verdict="conditional" aria-haspopup="dialog" onClick={openFrom(openRepo, tool.id)}>
                  <VerdictGlyph verdict="conditional" />{tool.id}
                </button>
              ))}
            </div>
          </section>

          <section className="panel" aria-labelledby="adopt-heading">
            <div className="panel-head">
              <h2 id="adopt-heading">{labels.adoptTitle}</h2>
              <span className="mono-note">{adopt.length}</span>
            </div>
            {adopt.length === 0 && <p className="panel-note">{labels.noneReady}</p>}
            {adopt.map((tool) => (
              <div key={tool.id} className="adopt">
                <div className="adopt-head">
                  <button type="button" className="adopt-name" aria-haspopup="dialog" onClick={openFrom(openRepo, tool.id)}>{tool.name}</button>
                  <VerdictBadge verdict={tool.verdict} language={language} />
                </div>
                <p className="panel-note">{labels.adoptNote}</p>
                {tool.install[0] && (
                  <div className="command-line">
                    <code>{tool.install[0].commands[0]}</code>
                    <CopyCommandButton command={tool.install[0].commands.join('\n')} language={language} />
                  </div>
                )}
              </div>
            ))}
          </section>

          <section className="panel" aria-labelledby="budget-heading">
            <div className="panel-head">
              <h2 id="budget-heading">{labels.tokenBudgetTitle}</h2>
              <span className="mono-note">{active.length}</span>
            </div>
            <p className="panel-note">{labels.tokenBudgetNote}</p>
            <dl className="budget-list">
              <div><dt>{labels.tokenCosts['on-demand']}</dt><dd>{budget.activeOnDemand}</dd></div>
              <div><dt>{labels.tokenCosts.zero}</dt><dd>{budget.activeZero}</dd></div>
              <div><dt>{labels.tokenCosts['always-on']}</dt><dd>{budget.activeAlwaysOn}</dd></div>
              <div><dt>{labels.skippedBloatLabel}</dt><dd>{budget.skippedBloat}</dd></div>
            </dl>
          </section>
        </aside>
      </div>
    </main>
  )
}
