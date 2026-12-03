import type { NearbyLocationsResponse, NearbyPlace } from '#shared/types/nearbyLocation'

function toPlace(value: unknown): NearbyPlace | null {
  if (!isRecord(value)) return null

  const name = toText(value.title)
  const { id, latitude, longitude } = value
  if (typeof id !== 'number' || !name || typeof latitude !== 'number' || typeof longitude !== 'number') return null

  return {
    id: String(id),
    name,
    description: toText(value.description) ?? '',
    distanceText: toText(value.distance_text) ?? '',
    coordinates: [latitude, longitude],
    image: toHttpUrl(value.image_url)
  }
}

/** `?home=1` lists only the places picked for the home page */
export default defineEventHandler(async (event): Promise<NearbyLocationsResponse> => {
  const isHomeOnly = getQuery(event).home === '1'

  try {
    const payload = await fetchFromBackend(event, `/nearby-locations${isHomeOnly ? '?home=1' : ''}`)
    if (!isRecord(payload) || !Array.isArray(payload.data)) {
      throw new Error('Unexpected response shape')
    }

    return { locations: payload.data.map(toPlace).filter(place => place !== null) }
  } catch (error) {
    throw toUnavailableError('Nearby locations', error)
  }
})
