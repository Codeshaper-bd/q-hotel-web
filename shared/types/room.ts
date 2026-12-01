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

/** Room/suite domain model, normalized from the room types API. */
export interface Room {
  /** The room type's slug, as used in booking links */
  id: string
  /** Short label for filters/tabs */
  tabLabel: string
  name: string
  description: string
  overview: string | null
  /** Display-only nightly rate; live availability arrives with the PMS integration */
  nightlyRateUsd: number
  areaSqFt: number | null
  maxOccupancy: number
  bedType: string | null
  /** Never empty: a placeholder stands in when none is uploaded */
  images: RoomImage[]
  featureGroups: RoomFeatureGroup[]
}

export interface RoomTypesResponse {
  rooms: Room[]
}

export interface RoomTypeResponse {
  room: Room
}
