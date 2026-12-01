import type { FaqGroupsResponse } from '#shared/types/faq'

/** Every group that has questions, for the FAQs page; empty when unavailable. */
export async function useFaqGroups() {
  const { data } = await useFetch<FaqGroupsResponse>('/api/faq-groups', {
    key: 'faq-groups'
  })

  return computed(() => data.value?.groups ?? [])
}
