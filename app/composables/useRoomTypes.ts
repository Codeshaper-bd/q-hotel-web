import type { RoomTypesResponse } from '#shared/types/room'

/** Every active room type in the admin's order; empty when unavailable. */
export async function useRoomTypes() {
  const { data } = await useFetch<RoomTypesResponse>('/api/room-types', {
    key: 'room-types'
  })

  return computed(() => data.value?.rooms ?? [])
}
