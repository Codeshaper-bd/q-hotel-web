import type { GalleryCategoryResponse } from '#shared/types/gallery'

const CATEGORY_SLUG_PATTERN = /^[a-z0-9-]+$/

export default defineEventHandler(async (event): Promise<GalleryCategoryResponse> => {
  const slug = getRouterParam(event, 'slug')
  if (!slug || !CATEGORY_SLUG_PATTERN.test(slug)) {
    throw createError({ statusCode: 404, statusMessage: 'Gallery category not found' })
  }

  try {
    const payload = await fetchFromBackend(event, `/gallery-categories/${slug}`)
    if (!isRecord(payload) || !isRecord(payload.data) || !Array.isArray(payload.data.images)) {
      throw new Error('Unexpected response shape')
    }

    return { images: toGalleryImages(payload.data.images) }
  } catch (error) {
    if (isRecord(error) && error.statusCode === 404) {
      throw createError({ statusCode: 404, statusMessage: 'Gallery category not found' })
    }
    throw toUnavailableError('Gallery category', error)
  }
})
