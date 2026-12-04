import { useEffect, useRef, type KeyboardEvent, type ReactNode, type RefObject } from 'react'
import { RepoBenchIcon } from '../design-system/BrandAssets'
import { LanguageToggle } from './Header'
import { strings, type Language } from '../strings'

export function Modal({ title, language, onLanguageChange, onClose, fallbackFocus, children, variant = 'center', focusKey, onKeyDown, actions }: {
  title: string
  language: Language
  onLanguageChange: (language: Language) => void
  onClose: () => void
  fallbackFocus: RefObject<HTMLElement | null>
  children: ReactNode
  /** center: a reading dialog. drawer: slides from the side, a bottom sheet on small screens. */
  variant?: 'center' | 'drawer'
  /** Changing this moves focus back to the title, e.g. when the drawer steps to another entry. */
  focusKey?: string
  onKeyDown?: (event: KeyboardEvent<HTMLDialogElement>) => void
  actions?: ReactNode
}) {
  const dialog = useRef<HTMLDialogElement>(null)
  const heading = useRef<HTMLHeadingElement>(null)
  const closing = useRef(false)

  useEffect(() => {
    const element = dialog.current!
    const previous = document.activeElement
    element.showModal()
    return () => {
      element.close()
      if (previous instanceof HTMLElement && previous.isConnected && previous !== document.body) previous.focus()
      else fallbackFocus.current?.focus()
    }
  }, [fallbackFocus])

  useEffect(() => {
    heading.current?.focus()
    dialog.current?.querySelector('.dialog-body')?.scrollTo?.({ top: 0 })
  }, [focusKey])

  function dismiss() {
    const element = dialog.current!
    if (closing.current) return
    closing.current = true
    element.dataset.closing = 'true'
    const exit = element.getAnimations?.().find((animation) => 'animationName' in animation && String(animation.animationName).startsWith('rb-out'))
    if (!exit) {
      onClose()
      return
    }
    const finish = () => { if (element.isConnected) onClose() }
    void exit.finished.then(finish, finish)
  }

  return (
    <dialog ref={dialog} className="dialog" data-variant={variant} aria-modal="true" aria-labelledby="dialog-title"
      onCancel={(event) => { event.preventDefault(); dismiss() }}
      onClick={(event) => { if (event.target === event.currentTarget) dismiss() }}
      onKeyDown={onKeyDown}>
      <div className="dialog-surface">
        <div className="dialog-bar">
          {actions}
          <span className="dialog-bar-spacer" />
          <LanguageToggle language={language} onLanguageChange={onLanguageChange} />
          <button type="button" className="icon-button bordered" aria-label={strings[language].close} onClick={dismiss}>
            <RepoBenchIcon name="close" size={18} />
          </button>
        </div>
        <div className="dialog-body">
          <h2 className="dialog-title" id="dialog-title" ref={heading} tabIndex={-1}>{title}</h2>
          {children}
        </div>
      </div>
    </dialog>
  )
}
