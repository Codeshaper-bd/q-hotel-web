/** A geographic point, as [latitude, longitude] */
export type LatLngTuple = [number, number]

/** A landmark near the hotel, shown beside the location map */
export interface NearbyAttraction {
  id: string
  name: string
  description: string
  /** e.g. "5 mi / 8 km from the hotel" */
  distanceText: string
  /** Pin position on the location map */
  coordinates: LatLngTuple
  /** Landscape card image for the landmark */
  image: string
}

/** The hotel itself: the map's anchor and its highlighted card */
export interface HotelLocation {
  name: string
  address: string
  coordinates: LatLngTuple
  /** Deep link to the hotel's Google Maps place page */
  directionsUrl: string
  /** Static airport-to-hotel route shown on the location map */
  airportRoute?: {
    originName: string
    distanceText: string
    coordinates: LatLngTuple[]
  }
}
