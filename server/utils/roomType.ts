import type { Room, RoomAvailability, RoomFeatureGroup, RoomImage } from '#shared/types/room'

const CURRENCY_CODE = /^[A-Z]{3}$/

/** The currency the visitor picked (USD, the base currency, when none or invalid) */
export function toCurrencyCode(value: unknown): string {
  const code = String(Array.isArray(value) ? value[0] : value ?? '').toUpperCase()
  return CURRENCY_CODE.test(code) ? code : 'USD'
}

const PLACEHOLDER_IMAGE_SRC = '/images/rooms/room-slider-1.png'

function toList(value: unknown): unknown[] {
  return Array.isArray(value) ? value : []
}

function toRoomImage(value: unknown, roomName: string): RoomImage | null {
  if (!isRecord(value)) return null

  const src = toHttpUrl(value.url)
  return src ? { src, alt: toText(value.alt) ?? roomName } : null
}

function toFeatureGroup(value: unknown): RoomFeatureGroup | null {
  if (!isRecord(value)) return null

  const title = toText(value.title)
  if (!title) return null

  return {
    title,
    icon: toHttpUrl(value.icon),
    items: toList(value.items).map(toText).filter(item => item !== null)
  }
}

function toAvailability(value: unknown): RoomAvailability | null {
  if (!isRecord(value) || typeof value.nights !== 'number' || typeof value.free_rooms !== 'number') return null

  const total = isRecord(value.stay_total) && typeof value.stay_total.amount === 'number'
    ? value.stay_total.amount
    : null

  return { nights: value.nights, freeRooms: value.free_rooms, stayTotal: total }
}

/** Returns null for a room that lacks what a card and checkout need. */
export function toRoom(value: unknown): Room | null {
  if (!isRecord(value) || !isRecord(value.nightly_rate)) return null

  const slug = toText(value.slug)
  const name = toText(value.name)
  const { amount, currency } = value.nightly_rate
  if (typeof value.id !== 'number' || !slug || !name || typeof amount !== 'number' || typeof currency !== 'string') return null

  const images = toList(value.images)
    .map(image => toRoomImage(image, name))
    .filter(image => image !== null)

  return {
    id: slug,
    typeId: value.id,
    tabLabel: name,
    name,
    description: toText(value.short_description) ?? '',
    overview: toText(value.overview),
    nightlyRate: amount,
    currency,
    areaSqFt: typeof value.size_sqft === 'number' ? value.size_sqft : null,
    maxOccupancy: typeof value.max_occupancy === 'number' ? value.max_occupancy : 1,
    bedType: toText(value.bed_type),
    images: images.length ? images : [{ src: PLACEHOLDER_IMAGE_SRC, alt: name }],
    featureGroups: toList(value.feature_groups)
      .map(toFeatureGroup)
      .filter(group => group !== null),
    availability: toAvailability(value.availability)
  }
}
