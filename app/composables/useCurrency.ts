import type { CurrenciesResponse, Currency } from '#shared/types/currency'

const BASE_CODE = 'USD'

/**
 * The website currency switcher: the currencies from the API, the visitor's
 * choice (remembered in a cookie) and a formatter for amounts the API sends
 * already converted. Until the app has started in the browser the code is
 * always USD (see plugins/currency.client.ts).
 */
export function useCurrency() {
  // Loads the list once; every later call reuses it
  useFetch<CurrenciesResponse>('/api/currencies', { key: 'currencies' })
  return useCurrencyState()
}

/**
 * The same state without starting a request, so it is safe to call while a
 * component renders (formatMoney does). Needs useCurrency to have run once.
 */
export function useCurrencyState() {
  const { data } = useNuxtData<CurrenciesResponse>('currencies')
  const currencies = computed<Currency[]>(() => data.value?.currencies ?? [])

  const saved = useCookie<string>('q-hotel-currency', { default: () => BASE_CODE, maxAge: 60 * 60 * 24 * 365, sameSite: 'lax' })
  const ready = useState('currency-ready', () => false)
  /** Set by pages whose amounts are fixed in one currency (a confirmed booking) */
  const pinned = useState<string | null>('currency-pinned', () => null)

  /** What the visitor picked, once known to be an active currency */
  const choice = computed(() => {
    const known = currencies.value.some(currency => currency.code === saved.value)
    return known || !currencies.value.length ? saved.value : BASE_CODE
  })
  const code = computed(() => pinned.value ?? (ready.value ? choice.value : BASE_CODE))
  const current = computed(() => currencies.value.find(currency => currency.code === code.value))

  function select(newCode: string) {
    saved.value = newCode
  }

  /** The flag uploaded for the currency in the admin; null shows a placeholder */
  function flagFor(currency: Currency): string | null {
    return currency.flagUrl
  }

  /** "$96.75"; `whole` drops ".00" for rates such as "$75" */
  function format(amount: number, options: { whole?: boolean, code?: string } = {}): string {
    const target = options.code ?? code.value
    const symbol = currencies.value.find(currency => currency.code === target)?.symbol ?? (target === BASE_CODE ? '$' : `${target} `)
    const digits = amount.toLocaleString('en-US', {
      minimumFractionDigits: options.whole ? 0 : 2,
      maximumFractionDigits: 2
    })
    return `${symbol}${digits}`
  }

  return { currencies, code, current, select, flagFor, format }
}
