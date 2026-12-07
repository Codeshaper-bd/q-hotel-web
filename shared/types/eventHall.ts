export interface EventHallImage {
  src: string
  alt: string
}

export interface EventHallEquipmentGroup {
  title: string
  items: string[]
}

/** A seating layout the hall can be set up in */
export interface EventHallSetup {
  title: string
  description: string
  icon: string | null
}

/** Meetings & events venue, normalized from the event halls API. */
export interface EventHall {
  id: number
  slug: string
  name: string
  /** Plain text; paragraphs are separated by newlines */
  description: string
  phone: string | null
  /** Never empty: a placeholder stands in when none is uploaded */
  images: EventHallImage[]
  seatingStyle: string | null
  capacity: number | null
  /** Display label, e.g. "268 sqm" */
  size: string | null
  idealFor: string[]
  equipment: EventHallEquipmentGroup[]
  setups: EventHallSetup[]
}

export interface EventHallsResponse {
  halls: EventHall[]
}

export interface EventHallResponse {
  hall: EventHall
}

export interface EventBookingSlot {
  /** ISO date (YYYY-MM-DD) */
  date: string
  /** Optional 24-hour "HH:MM" */
  startTime?: string
  endTime?: string
  guests: number
}

export interface EventBookingRequest {
  hallId: number
  slots: EventBookingSlot[]
  eventType: string
  name: string
  phone?: string
  email: string
  note: string
}

export interface EventBookingResponse {
  /** The booking number as shown to guests, e.g. "EVT-00042" */
  bookingCode: string
}
