import type { EventHallsResponse } from '#shared/types/eventHall'

/** Every active event hall in the admin's order; empty when unavailable. */
export async function useEventHalls() {
  const { data } = await useFetch<EventHallsResponse>('/api/event-halls', {
    key: 'event-halls'
  })

  return computed(() => data.value?.halls ?? [])
}
