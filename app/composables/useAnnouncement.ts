import type { AnnouncementResponse } from '#shared/types/announcement'

/**
 * The active top-bar announcement, or null while loading, when none is active,
 * or when the request fails (the bar simply stays hidden).
 *
 * Fetched in the browser only: dismissal lives in sessionStorage, so a
 * server-rendered bar would flash for visitors who already closed it.
 */
export function useAnnouncement() {
  const { data } = useFetch<AnnouncementResponse>('/api/announcement', {
    key: 'announcement',
    server: false,
    lazy: true
  })

  return computed(() => data.value?.announcement ?? null)
}
