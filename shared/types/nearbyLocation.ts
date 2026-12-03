export interface NearbyPlace {
  id: string
  name: string
  description: string
  /** Admin-written, e.g. "5 mi / 8 km from the hotel" */
  distanceText: string
  /** [latitude, longitude] */
  coordinates: [number, number]
  image: string | null
}

export interface NearbyLocationsResponse {
  locations: NearbyPlace[]
}
