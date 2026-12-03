export interface Country {
  id: number
  name: string
  /** With its plus sign, e.g. "+880" */
  callingCode: string
}

export interface CountriesResponse {
  countries: Country[]
}

export interface ContactMessageRequest {
  name: string
  email: string
  countryId: number | null
  /** Calling code first, e.g. "+880 1712345678" */
  phone: string
  message: string
}

export interface ContactMessageResponse {
  isReceived: true
}
