import type { Restaurant, RestaurantFeature, RestaurantImage } from '#shared/types/restaurant'

const PLACEHOLDER_IMAGE_SRC = '/images/dining/all-day-dining.jpg'
const TIME_OF_DAY_PATTERN = /^([01]\d|2[0-3]):[0-5]\d$/

function toTimeOfDay(value: unknown): string | null {
  return typeof value === 'string' && TIME_OF_DAY_PATTERN.test(value) ? value : null
}

function toRestaurantImages(value: unknown, restaurantName: string): RestaurantImage[] {
  const urls = (Array.isArray(value) ? value : [])
    .map(image => (isRecord(image) ? toHttpUrl(image.url) : null))
    .filter(url => url !== null)

  if (!urls.length) return [{ src: PLACEHOLDER_IMAGE_SRC, alt: restaurantName }]

  return urls.map((src, index) => ({
    src,
    alt: index === 0 ? `${restaurantName} at Q Hotel Dhaka` : `${restaurantName}, photo ${index + 1}`
  }))
}

function toFeature(value: unknown): RestaurantFeature | null {
  if (!isRecord(value)) return null

  const title = toText(value.title)
  if (!title) return null

  const items = Array.isArray(value.items) ? value.items : []
  return {
    title,
    icon: toHttpUrl(value.icon),
    items: items.map(toText).filter(item => item !== null)
  }
}

/** Returns null for a restaurant that cannot be shown or booked. */
export function toRestaurant(value: unknown): Restaurant | null {
  if (!isRecord(value) || typeof value.id !== 'number') return null

  const slug = toText(value.slug)
  const name = toText(value.name)
  if (!slug || !name) return null

  const opensAt = toText(value.opening_time_formatted)
  const closesAt = toText(value.closing_time_formatted)
  const features = Array.isArray(value.features) ? value.features : []

  return {
    id: value.id,
    slug,
    name,
    tagline: toText(value.tagline),
    introTitle: toText(value.intro_title),
    description: toText(value.description) ?? '',
    images: toRestaurantImages(value.images, name),
    phone: toText(value.phone),
    email: toText(value.email),
    openingTime: toTimeOfDay(value.opening_time),
    closingTime: toTimeOfDay(value.closing_time),
    openingHours: opensAt && closesAt ? `${opensAt} to ${closesAt}` : null,
    dressCode: toText(value.dress_code),
    features: features.map(toFeature).filter(feature => feature !== null),
    isReservationRecommended: value.reservation_recommended === true
  }
}
