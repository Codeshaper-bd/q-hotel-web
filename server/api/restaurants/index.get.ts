import type { RestaurantsResponse } from '#shared/types/restaurant'

export default defineEventHandler(async (event): Promise<RestaurantsResponse> => {
  try {
    const payload = await fetchFromBackend(event, '/restaurants')
    if (!isRecord(payload) || !Array.isArray(payload.data)) {
      throw new Error('Unexpected response shape')
    }

    return { restaurants: payload.data.map(toRestaurant).filter(restaurant => restaurant !== null) }
  } catch (error) {
    throw toUnavailableError('Restaurants', error)
  }
})
