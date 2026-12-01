import type { RestaurantsResponse } from '#shared/types/restaurant'

/** Every active restaurant in the admin's order; empty when unavailable. */
export async function useRestaurants() {
  const { data } = await useFetch<RestaurantsResponse>('/api/restaurants', {
    key: 'restaurants'
  })

  return computed(() => data.value?.restaurants ?? [])
}
