import type { SiteSettingsResponse } from '#shared/types/siteSettings'

/**
 * The website's general settings, fetched during server rendering and shared
 * by every caller. Null while loading or when unavailable.
 */
export function useSiteSettings() {
  const { data } = useFetch<SiteSettingsResponse>('/api/site-settings', {
    key: 'site-settings'
  })

  return computed(() => data.value?.settings ?? null)
}
