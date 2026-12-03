import { strings, type Language } from '../strings'

type LanguageProps = {
  language: Language
  onLanguageChange: (language: Language) => void
}

export function LanguageToggle({ language, onLanguageChange }: LanguageProps) {
  return (
    <div className="language-toggle" role="group" aria-label={strings[language].language}>
      <button type="button" lang="en" aria-pressed={language === 'en'} onClick={() => onLanguageChange('en')}>
        EN
      </button>
      <button type="button" lang="si" aria-pressed={language === 'si'} onClick={() => onLanguageChange('si')}>
        සිංහල + EN
      </button>
    </div>
  )
}

export function Header({ language, onLanguageChange }: LanguageProps) {
  return (
    <header className="site-header">
      <div className="page-width header-inner">
        <div className="brand">
          <h1 lang="en"><span className="brand-mark" aria-hidden="true">R<span>/</span></span>RepoBench</h1>
          <p>{strings[language].subtitle}</p>
        </div>
        <LanguageToggle language={language} onLanguageChange={onLanguageChange} />
      </div>
    </header>
  )
}
