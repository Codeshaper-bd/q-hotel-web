import type { GalleryCategory, GalleryImage } from '#shared/types/gallery'

const FALLBACK_ALT = 'Q Hotel Dhaka gallery photo'

/** Returns null for an entry without a photo to show. */
export function toGalleryImage(value: unknown): GalleryImage | null {
  if (!isRecord(value) || typeof value.id !== 'number' || !isRecord(value.image)) return null

  const src = toHttpUrl(value.image.url)
  if (!src) return null

  return { id: value.id, src, alt: toText(value.alt_text) ?? toText(value.title) ?? FALLBACK_ALT }
}

export function toGalleryImages(value: unknown[]): GalleryImage[] {
  return value.map(toGalleryImage).filter(image => image !== null)
}

/** Returns null for a category with nothing to show. */
export function toGalleryCategory(value: unknown): GalleryCategory | null {
  if (!isRecord(value) || typeof value.id !== 'number' || value.images_count === 0) return null

  const slug = toText(value.slug)
  const name = toText(value.name)
  return slug && name ? { id: value.id, slug, name } : null
}
