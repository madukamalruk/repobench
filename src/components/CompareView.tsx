import { useState, type RefObject } from 'react'
import { repos } from '../data'
import type { AppState } from '../hooks/useAppState'
import { compareMarkdown, compareRows } from '../lib/compare'
import { strings } from '../strings'
import { FitMarks, openFrom, repoSlug, VerdictBadge } from './Marks'

const byName = [...repos].sort((a, b) => a.name.localeCompare(b.name))

export function CompareView({ state, heading }: { state: AppState; heading: RefObject<HTMLHeadingElement | null> }) {
  const { language, compare, setCompare, openRepo } = state
  const labels = strings[language]
  const [onlyDiff, setOnlyDiff] = useState(false)
  const [copyStatus, setCopyStatus] = useState('')
  const [idA = '', idB = ''] = compare
  const a = repos.find((repo) => repo.id === idA)
  const b = repos.find((repo) => repo.id === idB)
  const rows = a && b ? compareRows(repos, a, b, language) : []
  const shown = onlyDiff ? rows.filter((row) => row.differs) : rows

  function choose(slot: 0 | 1, id: string) {
    const next = [idA, idB]
    next[slot] = id
    if (next[0] && next[0] === next[1]) next[slot === 0 ? 1 : 0] = ''
    setCompare(next)
  }

  async function copy() {
    if (!a || !b) return
    try {
      await navigator.clipboard.writeText(compareMarkdown(shown, a, b))
      setCopyStatus(labels.markdownCopied)
    } catch {
      setCopyStatus(labels.copyError)
    }
  }

  return (
    <main id="content" className="page-width compare">
      <div className="page-title">
        <h1 ref={heading} tabIndex={-1}>{labels.compareTitle}</h1>
        <p className="lede">{labels.compareIntro}</p>
      </div>

      <div className="toolbar compare-toolbar">
        {([0, 1] as const).map((slot) => (
          <label key={slot} className="sort-field">
            <span>{slot === 0 ? labels.entryA : labels.entryB}</span>
            <select value={slot === 0 ? idA : idB} onChange={(event) => choose(slot, event.target.value)}>
              <option value="">{labels.chooseEntry}</option>
              {byName.map((repo) => <option key={repo.id} value={repo.id}>{repo.name}</option>)}
            </select>
          </label>
        ))}
        <button type="button" className="secondary-button" disabled={!a || !b} onClick={() => setCompare([idB, idA])}>{labels.swap}</button>
        <label className="check-field">
          <input type="checkbox" checked={onlyDiff} onChange={(event) => setOnlyDiff(event.target.checked)} />
          {labels.onlyDifferences}
        </label>
        <button type="button" className="secondary-button" disabled={!a || !b} onClick={copy}>{labels.copyMarkdown}</button>
        <span className="mono-note" role="status">{copyStatus}</span>
      </div>

      {a && b ? (
        <div className="table-frame">
          <table className="compare-table">
            <colgroup><col className="compare-label" /><col /><col /></colgroup>
            <thead>
              <tr>
                <th scope="col" />
                {[a, b].map((repo) => (
                  <th key={repo.id} scope="col">
                    <button type="button" className="row-trigger" aria-haspopup="dialog" onClick={openFrom(openRepo, repo.id)}>{repo.name}</button>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              <tr className="compare-marks">
                <td />
                {[a, b].map((repo) => (
                  <td key={repo.id}>
                    <span className="slug">{repoSlug(repo)}</span>
                    <span className="compare-mark-row"><VerdictBadge verdict={repo.verdict} language={language} /><FitMarks repo={repo} language={language} /></span>
                  </td>
                ))}
              </tr>
              {shown.map((row) => (
                <tr key={row.key} data-differs={row.differs}>
                  <th scope="row">
                    {row.label}
                    {row.differs && <span className="differs-tag">{labels.differs}</span>}
                  </th>
                  <td>{row.a}</td>
                  <td>{row.b}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : <p className="empty-state">{labels.comparePick}</p>}
    </main>
  )
}
