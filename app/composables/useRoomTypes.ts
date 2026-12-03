import type { RoomTypesResponse } from '#shared/types/room'
import type { BookingSearchQuery } from '~/types/booking'

/**
 * Every active room type in the admin's order; empty when unavailable.
 * Given a search (reactive), only the types the party fits in and that have
 * enough rooms free for the dates are listed, and refetches when it changes.
 */
export async function useRoomTypes(search?: MaybeRefOrGetter<BookingSearchQuery | undefined>) {
  const { code: currency } = useCurrency()
  const query = computed(() => {
    const stay = toValue(search)
    return stay
      ? {
          currency: currency.value,
          checkIn: stay.checkIn,
          checkOut: stay.checkOut,
          rooms: stay.rooms,
          adults: stay.adults,
          children: stay.children
        }
      : { currency: currency.value }
  })

  const { data } = await useFetch<RoomTypesResponse>('/api/room-types', {
    // Per search, so a filtered list is never reused for the plain one
    key: () => `room-types:${JSON.stringify(query.value)}`,
    query,
    watch: [query]
  })

  return computed(() => data.value?.rooms ?? [])
}
