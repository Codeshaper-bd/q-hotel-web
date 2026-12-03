import type { ImageAsset } from './media'

/** Only the archived sections/backup-home snapshot still uses this shape;
 *  live code uses #shared/types/restaurant. */
export interface DiningVenue {
  id: string
  tagLine: string
  name: string
  description: string
  poster: ImageAsset
}

/** Preformatted confirmation summary shown by ReservationSubmittedModal */
export interface ReservationDetails {
  date: string
  time: string
  guests: string | number
  restaurant: string
  referenceId: string
}
