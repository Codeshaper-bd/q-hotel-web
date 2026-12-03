import type { RestaurantResponse } from '#shared/types/restaurant'

const RESTAURANT_SLUG_PATTERN = /^[a-z0-9-]+$/

export default defineEventHandler(async (event): Promise<RestaurantResponse> => {
  const slug = getRouterParam(event, 'slug')
  if (!slug || !RESTAURANT_SLUG_PATTERN.test(slug)) {
    throw createError({ statusCode: 404, statusMessage: 'Restaurant not found' })
  }

  try {
    const payload = await fetchFromBackend(event, `/restaurants/${slug}`)
    const restaurant = isRecord(payload) ? toRestaurant(payload.data) : null
    if (!restaurant) {
      throw new Error('Unexpected response shape')
    }

    return { restaurant }
  } catch (error) {
    if (isRecord(error) && error.statusCode === 404) {
      throw createError({ statusCode: 404, statusMessage: 'Restaurant not found' })
    }
    throw toUnavailableError('Restaurant', error)
  }
})
