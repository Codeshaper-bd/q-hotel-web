import type { Faq, FaqGroup } from '#shared/types/faq'

function toFaq(value: unknown): Faq | null {
  if (!isRecord(value) || typeof value.id !== 'number') return null

  const question = toText(value.question)
  const answer = toText(value.answer)
  return question && answer ? { id: value.id, question, answer } : null
}

export function toFaqGroup(value: unknown): FaqGroup | null {
  if (!isRecord(value) || !Array.isArray(value.faqs)) return null

  const slug = toText(value.slug)
  const name = toText(value.name)
  if (!slug || !name) return null

  return { slug, name, faqs: value.faqs.map(toFaq).filter(faq => faq !== null) }
}
