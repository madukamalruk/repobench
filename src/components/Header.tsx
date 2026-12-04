import { strings, type Language } from '../strings'
import { ThemeToggle } from './ThemeToggle'
import { RepoBenchLogo } from '../design-system/BrandAssets'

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
  const labels = strings[language]

  return (
    <header className="site-header" id="top">
      <div className="page-width header-inner">
        <a className="brand" href="#top"><RepoBenchLogo size={30} variant="full" /></a>
        <nav className="header-nav">
          <a href="#catalog-heading">{labels.catalog}</a>
          <a href="#verdict-filters">{labels.verdict}</a>
        </nav>
        <div className="header-controls">
          <LanguageToggle language={language} onLanguageChange={onLanguageChange} />
          <ThemeToggle language={language} />
        </div>
      </div>
    </header>
  )
}
