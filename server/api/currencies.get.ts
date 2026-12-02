import type { CurrenciesResponse, Currency } from '#shared/types/currency'

function toCurrency(value: unknown): Currency | null {
  if (!isRecord(value)) return null

  const code = toText(value.code)
  const name = toText(value.name)
  const symbol = toText(value.symbol)
  if (!code || !name || !symbol) return null

  return { code, name, symbol, isBase: value.is_base === true, flagUrl: toHttpUrl(value.flag_url) }
}

export default defineEventHandler(async (event): Promise<CurrenciesResponse> => {
  try {
    const payload = await fetchFromBackend(event, '/currencies')
    if (!isRecord(payload) || !Array.isArray(payload.data)) throw new Error('Unexpected response shape')

    return { currencies: payload.data.map(toCurrency).filter(currency => currency !== null) }
  } catch (error) {
    throw toUnavailableError('Currencies', error)
  }
})
