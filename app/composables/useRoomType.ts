import type { RoomTypeResponse } from '#shared/types/room'

/** One room type by slug; null when unknown or unavailable. */
export async function useRoomType(slug: string) {
  const { data } = await useFetch<RoomTypeResponse>(`/api/room-types/${encodeURIComponent(slug)}`, {
    key: `room-type-${slug}`,
    // An empty slug has no room to ask for
    immediate: slug !== ''
  })

  return computed(() => data.value?.room ?? null)
}
