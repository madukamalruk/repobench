import { EditorialHero } from '../design-system/EditorialHero'
import { strings, type Language } from '../strings'

export function IndexHero({ language }: { language: Language }) {
  const labels = strings[language]

  return (
    <EditorialHero
      eyebrow={labels.heroEyebrow}
      title={labels.heroTitle}
      emphasis={labels.heroEmphasis}
      description={labels.heroDescription}
      action={labels.browse}
      href="#catalog-heading"
    />
  )
}
