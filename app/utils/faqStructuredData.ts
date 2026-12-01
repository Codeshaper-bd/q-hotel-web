import type { Faq } from '#shared/types/faq'

/** FAQPage JSON-LD for rich results; no script when there are no questions. */
export function toFaqStructuredData(faqs: Faq[]) {
  if (!faqs.length) return []

  return [{
    type: 'application/ld+json' as const,
    // `<` is escaped so admin text can never close the script element
    innerHTML: JSON.stringify({
      '@context': 'https://schema.org',
      '@type': 'FAQPage',
      mainEntity: faqs.map(faq => ({
        '@type': 'Question',
        name: faq.question,
        acceptedAnswer: { '@type': 'Answer', text: faq.answer }
      }))
    }).replace(/</g, '\\u003c')
  }]
}
