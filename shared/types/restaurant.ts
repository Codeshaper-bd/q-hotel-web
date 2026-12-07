export interface RestaurantImage {
  src: string
  alt: string
}

/** A titled list shown on the dining page, e.g. "Cuisine" */
export interface RestaurantFeature {
  title: string
  icon: string | null
  items: string[]
}

/** Dining outlet, normalized from the restaurants API. */
export interface Restaurant {
  id: number
  slug: string
  name: string
  tagline: string | null
  introTitle: string | null
  description: string
  /** Never empty: a placeholder stands in when none is uploaded */
  images: RestaurantImage[]
  phone: string | null
  email: string | null
  /** 24-hour "HH:MM" */
  openingTime: string | null
  closingTime: string | null
  /** Display label, e.g. "06:00 AM to 11:00 PM" */
  openingHours: string | null
  dressCode: string | null
  features: RestaurantFeature[]
  isReservationRecommended: boolean
}

export interface RestaurantsResponse {
  restaurants: Restaurant[]
}

export interface RestaurantResponse {
  restaurant: Restaurant
}

export interface TableReservationRequest {
  restaurantId: number
  /** ISO date (YYYY-MM-DD) */
  date: string
  /** Optional 24-hour "HH:MM" */
  startTime?: string
  endTime?: string
  guests: number
  name: string
  phone?: string
  email: string
  note: string
}

export interface TableReservationResponse {
  /** The reservation number as shown to guests, e.g. "RSV-00042" */
  reservationCode: string
}
