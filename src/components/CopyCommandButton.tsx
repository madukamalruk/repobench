import { useState } from 'react'
import { strings, type Language } from '../strings'

export function CopyCommandButton({ command, language }: { command: string; language: Language }) {
  const [feedback, setFeedback] = useState<'idle' | 'copied' | 'error'>('idle')
  const [copyCount, setCopyCount] = useState(0)
  const labels = strings[language]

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
        {feedback === 'copied' ? <span className="rb-copy-pop" key={copyCount}>{labels.copied}</span> : labels.copy}
      </button>
      <span role="status" className={feedback === 'error' ? 'copy-error' : 'sr-only'}>
        {feedback === 'copied' && labels.copied}
        {feedback === 'error' && labels.copyError}
      </span>
    </div>
  )
}
