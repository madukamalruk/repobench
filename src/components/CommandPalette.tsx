import { useEffect, useId, useRef, useState, type KeyboardEvent } from 'react'
import { repos } from '../data'
import type { RepoEntry } from '../data/schema'
import { RepoBenchIcon } from '../design-system/BrandAssets'
import { tabs, type AppState, type Tab } from '../hooks/useAppState'
import { parsePaletteQuery, searchEntries } from '../lib/palette'
import { strings } from '../strings'
import { VerdictGlyph } from './Marks'

type Option =
  | { kind: 'apply'; count: number }
  | { kind: 'entry'; repo: RepoEntry }
  | { kind: 'tab'; tab: Tab }

const entryLimit = 8

export function CommandPalette({ state, onClose }: { state: AppState; onClose: () => void }) {
  const { language } = state
  const labels = strings[language]
  const dialog = useRef<HTMLDialogElement>(null)
  const [input, setInput] = useState('')
  const [active, setActive] = useState(0)
  const baseId = useId()

  useEffect(() => {
    const element = dialog.current!
    const previous = document.activeElement
    element.showModal()
    return () => {
      element.close()
      if (previous instanceof HTMLElement && previous.isConnected) previous.focus()
    }
  }, [])

  const query = parsePaletteQuery(input)
  const matches = searchEntries(repos, query)
  const needle = query.text.toLowerCase()
  const options: Option[] = [
    ...(query.tokens.length ? [{ kind: 'apply', count: matches.length } as const] : []),
    ...matches.slice(0, entryLimit).map((repo) => ({ kind: 'entry', repo }) as const),
    ...(query.tokens.length ? [] : tabs.filter((tab) => labels[tab].toLowerCase().includes(needle)).map((tab) => ({ kind: 'tab', tab }) as const)),
  ]
  const current = Math.min(active, options.length - 1)
  const optionId = (index: number) => `${baseId}-option-${index}`

  function choose(option: Option | undefined) {
    if (!option) return
    onClose()
    if (option.kind === 'apply') state.showInLibrary(query.filters)
    else if (option.kind === 'entry') state.openRepo(option.repo.id)
    else state.setTab(option.tab)
  }

  function onKeyDown(event: KeyboardEvent<HTMLInputElement>) {
    if (!options.length) return
    if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
      event.preventDefault()
      const delta = event.key === 'ArrowDown' ? 1 : -1
      setActive((current + delta + options.length) % options.length)
    } else if (event.key === 'Home' || event.key === 'End') {
      event.preventDefault()
      setActive(event.key === 'Home' ? 0 : options.length - 1)
    } else if (event.key === 'Enter') {
      event.preventDefault()
      choose(options[current])
    }
  }

  function renderOption(option: Option, index: number) {
    const props = {
      id: optionId(index),
      role: 'option',
      'aria-selected': index === current,
      className: 'palette-option',
      onMouseMove: () => setActive(index),
      onClick: () => choose(option),
    }
    if (option.kind === 'apply') {
      return <li key="apply" {...props}><RepoBenchIcon name="search" size={16} /><span>{labels.paletteApply(option.count)}</span><span className="mono-note">{query.tokens.join(' ')}</span></li>
    }
    if (option.kind === 'entry') {
      const { repo } = option
      return (
        <li key={repo.id} {...props}>
          <VerdictGlyph verdict={repo.verdict} />
          <span className="palette-name">{repo.name}</span>
          <span className="palette-tagline">{repo.bilingual[language].tagline}</span>
        </li>
      )
    }
    return <li key={option.tab} {...props}><RepoBenchIcon name="arrowUpRight" size={16} /><span>{labels[option.tab]}</span></li>
  }

  const groups = [
    { label: labels.paletteEntries, items: options.map((option, index) => ({ option, index })).filter(({ option }) => option.kind !== 'tab') },
    { label: labels.paletteActions, items: options.map((option, index) => ({ option, index })).filter(({ option }) => option.kind === 'tab') },
  ].filter(({ items }) => items.length)

  return (
    <dialog ref={dialog} className="palette" aria-labelledby={`${baseId}-title`}
      onCancel={(event) => { event.preventDefault(); onClose() }}
      onClick={(event) => { if (event.target === event.currentTarget) onClose() }}>
      <div className="palette-surface">
        <h2 id={`${baseId}-title`} className="sr-only">{labels.paletteTitle}</h2>
        <div className="palette-field">
          <RepoBenchIcon name="search" size={18} />
          <input autoFocus role="combobox" aria-expanded="true" aria-controls={`${baseId}-list`} aria-autocomplete="list"
            aria-activedescendant={options.length ? optionId(current) : undefined} aria-label={labels.paletteInput}
            placeholder={labels.paletteInput} value={input} spellCheck={false}
            onChange={(event) => { setInput(event.target.value); setActive(0) }} onKeyDown={onKeyDown} />
          <button type="button" className="icon-button" aria-label={labels.closePalette} onClick={onClose}>
            <kbd aria-hidden="true">Esc</kbd>
          </button>
        </div>
        <div id={`${baseId}-list`} role="listbox" aria-label={labels.paletteTitle} className="palette-list">
          {groups.map(({ label, items }) => (
            <ul key={label} role="group" aria-label={label}>
              <li role="presentation" className="palette-group-label" aria-hidden="true">{label}</li>
              {items.map(({ option, index }) => renderOption(option, index))}
            </ul>
          ))}
          {options.length === 0 && <p className="palette-empty">{labels.paletteEmpty}</p>}
        </div>
        <p className="palette-hint mono-note">{labels.paletteHint}</p>
      </div>
    </dialog>
  )
}
