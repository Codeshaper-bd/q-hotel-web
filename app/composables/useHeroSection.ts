import type { HeroSectionResponse } from '#shared/types/hero'

/**
 * The admin-managed hero for a page, fetched during server rendering so the
 * headline is in the HTML. Null when switched off or unavailable.
 */
export async function useHeroSection(key: string) {
  const { data } = await useFetch<HeroSectionResponse>(`/api/hero-sections/${key}`, {
    key: `hero-section-${key}`
  })

  return computed(() => data.value?.hero ?? null)
}
