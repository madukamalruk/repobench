import type { ComponentProps } from 'react'
import { ExternalLink } from './ExternalLink'
import { legalCopy, type LegalTopic } from './legalCopy'
import { Modal } from './Modal'

export function LegalModal({ topic, ...props }: Omit<ComponentProps<typeof Modal>, 'title' | 'children'> & { topic: LegalTopic }) {
  const copy = legalCopy[props.language]
  const [title, ...paragraphs] = copy[topic]
  return <Modal {...props} title={title}><div className="legal-body detail-links">
    {paragraphs.map(text => <p key={text}>{text}</p>)}
    {topic === 'ip' && <ExternalLink url="https://github.com/madukamalruk/repobench/issues/new">{copy.request}</ExternalLink>}
  </div></Modal>
}
