import { RepoBenchLogo } from '../design-system/BrandAssets'
import { strings, type Language } from '../strings'
import { legalCopy, topics, type LegalTopic } from './legalCopy'

export function Footer({ language, open }: { language: Language; open: (topic: LegalTopic) => void }) {
  return <footer className="site-footer"><div className="page-width"><RepoBenchLogo variant="full" size={23} /><nav aria-label={language === 'en' ? 'Legal and privacy' : 'නීති සහ පෞද්ගලිකත්වය'}>
    {topics.map(topic => {
      const url = new URL(window.location.href)
      url.searchParams.set('legal', topic)
      return <a key={topic} href={url.search} onClick={event => {
        if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return
        event.preventDefault()
        event.currentTarget.focus()
        open(topic)
      }}>{legalCopy[language][topic][0]}</a>
    })}
  </nav><a href="#top">{strings[language].backToTop}</a></div></footer>
}
