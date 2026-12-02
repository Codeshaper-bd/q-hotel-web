import type { RoomTypeResponse } from '#shared/types/room'

/** One room type by slug, priced in the visitor's currency; null when unknown or unavailable. */
export async function useRoomType(slug: string) {
  const { code: currency } = useCurrency()
  const { data } = await useFetch<RoomTypeResponse>(`/api/room-types/${encodeURIComponent(slug)}`, {
    key: () => `room-type-${slug}-${currency.value}`,
    query: computed(() => ({ currency: currency.value })),
    // An empty slug has no room to ask for
    immediate: slug !== ''
  })

  return computed(() => data.value?.room ?? null)
}
