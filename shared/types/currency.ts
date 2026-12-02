export interface Currency {
  code: string
  name: string
  symbol: string
  isBase: boolean
  /** Null when no flag was uploaded for the currency */
  flagUrl: string | null
}

export interface CurrenciesResponse {
  currencies: Currency[]
}
