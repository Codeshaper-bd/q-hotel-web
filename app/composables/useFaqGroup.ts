import type { FaqGroupResponse } from '#shared/types/faq'

/** The group each page's FAQ section shows */
export type PageFaqGroup = 'overview' | 'rooms-suites' | 'dining' | 'meetings-events'

/** One group's questions in the admin's order; empty when none or unavailable. */
export async function useFaqGroup(slug: PageFaqGroup) {
  const { data } = await useFetch<FaqGroupResponse>(`/api/faq-groups/${slug}`, {
    key: `faq-group-${slug}`
  })

  return computed(() => data.value?.group.faqs ?? [])
}
