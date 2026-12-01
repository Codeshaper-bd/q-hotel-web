import type { CountriesResponse, Country } from '#shared/types/contact'

function toCountry(value: unknown): Country | null {
  if (!isRecord(value) || typeof value.id !== 'number') return null

  const name = toText(value.name)
  const callingCode = toText(value.calling_code)
  return name && callingCode ? { id: value.id, name, callingCode } : null
}

export default defineEventHandler(async (event): Promise<CountriesResponse> => {
  try {
    const payload = await fetchFromBackend(event, '/countries')
    if (!isRecord(payload) || !Array.isArray(payload.data)) {
      throw new Error('Unexpected response shape')
    }

    return { countries: payload.data.map(toCountry).filter(country => country !== null) }
  } catch (error) {
    throw toUnavailableError('Countries', error)
  }
})
