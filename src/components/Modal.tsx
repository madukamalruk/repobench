import { useEffect, useRef, type ReactNode, type RefObject } from 'react'
import { RepoBenchIcon } from '../design-system/BrandAssets'
import { LanguageToggle } from './Header'
import { strings, type Language } from '../strings'

export function Modal({ title, language, onLanguageChange, onClose, fallbackFocus, children }: {
  title: string
  language: Language
  onLanguageChange: (language: Language) => void
  onClose: () => void
  fallbackFocus: RefObject<HTMLElement | null>
  children: ReactNode
}) {
  const dialog = useRef<HTMLDialogElement>(null)
  const heading = useRef<HTMLHeadingElement>(null)
  const closing = useRef(false)
  useEffect(() => {
    const element = dialog.current!
    const previous = document.activeElement
    element.showModal()
    heading.current?.focus()
    return () => {
      element.close()
      if (previous instanceof HTMLElement && previous.isConnected && previous !== document.body) previous.focus()
      else fallbackFocus.current?.focus()
    }
  }, [fallbackFocus])
  function dismiss() {
    const element = dialog.current!
    if (closing.current) return
    closing.current = true
    element.dataset.closing = 'true'
    const exit = element.getAnimations?.().find((animation) =>
      'animationName' in animation && animation.animationName === 'rb-modal-out'
    )
    if (!exit) {
      onClose()
      return
    }
    const finish = () => { if (element.isConnected) onClose() }
    void exit.finished.then(finish, finish)
  }
  return <dialog ref={dialog} className="repo-dialog rb-modal-backdrop rb-modal-panel" aria-modal="true" aria-labelledby="dialog-title"
    onCancel={event => { event.preventDefault(); dismiss() }}
    onClick={event => { if (event.target === event.currentTarget) dismiss() }}>
    <div className="dialog-content">
      <div className="dialog-controls">
        <LanguageToggle language={language} onLanguageChange={onLanguageChange} />
        <button type="button" className="secondary-button close-button" aria-label={strings[language].close} onClick={dismiss}>
          <RepoBenchIcon name="close" size={20} />
        </button>
      </div>
      <h2 className="dialog-title" id="dialog-title" ref={heading} tabIndex={-1}>{title}</h2>
      {children}
    </div>
  </dialog>
}
