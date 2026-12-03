/** A single photograph of a room (src + meaningful alt) */
export interface RoomImage {
  src: string
  alt: string
}

/** A titled list of amenities, e.g. "Beds and Bedding" */
export interface RoomFeatureGroup {
  title: string
  /** Icon URL shown beside the title; null when none was uploaded */
  icon: string | null
  items: string[]
}

/** What a dated search found for this room type */
export interface RoomAvailability {
  nights: number
  /** Rooms of this type free for the whole stay */
  freeRooms: number
  /** Total for the stay and the rooms asked for, in the requested currency */
  stayTotal: number | null
}

/** Room/suite domain model, normalized from the room types API. */
export interface Room {
  /** The room type's slug, as used in booking links */
  id: string
  /** The backend's numeric id, which holds and bookings are made with */
  typeId: number
  /** Short label for filters/tabs */
  tabLabel: string
  name: string
  description: string
  overview: string | null
  /** Nightly rate in `currency` */
  nightlyRate: number
  /** Code of the currency the amounts are in, e.g. "USD" */
  currency: string
  areaSqFt: number | null
  maxOccupancy: number
  bedType: string | null
  /** Never empty: a placeholder stands in when none is uploaded */
  images: RoomImage[]
  featureGroups: RoomFeatureGroup[]
  /** Present only for a dated search */
  availability: RoomAvailability | null
}

export interface RoomTypesResponse {
  rooms: Room[]
}

export interface RoomTypeResponse {
  room: Room
}
