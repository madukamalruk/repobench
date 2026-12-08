import { useState } from 'react'
import { strings, type Language } from '../strings'

export function CopyCommandButton({
  command,
  language,
  idleLabel,
  copiedLabel,
}: {
  command: string
  language: Language
  idleLabel?: string
  copiedLabel?: string
}) {
  const [feedback, setFeedback] = useState<'idle' | 'copied' | 'error'>('idle')
  const [copyCount, setCopyCount] = useState(0)
  const labels = strings[language]
  const idleText = idleLabel ?? labels.copy
  const copiedText = copiedLabel ?? labels.copied

  async function copy() {
    try {
      await navigator.clipboard.writeText(command)
      setFeedback('copied')
      setCopyCount((count) => count + 1)
    } catch {
      setFeedback('error')
    }
  }

  return (
    <div className="copy-controls">
      <button className="secondary-button copy-button" type="button" onClick={copy}>
        {feedback === 'copied' ? <span className="rb-copy-pop" key={copyCount}>{copiedText}</span> : idleText}
      </button>
      <span role="status" className={feedback === 'error' ? 'copy-error' : 'sr-only'}>
        {feedback === 'copied' && copiedText}
        {feedback === 'error' && labels.copyError}
      </span>
    </div>
  )
}
