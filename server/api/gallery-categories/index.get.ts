import type { GalleryCategoriesResponse } from '#shared/types/gallery'

export default defineEventHandler(async (event): Promise<GalleryCategoriesResponse> => {
  try {
    const payload = await fetchFromBackend(event, '/gallery-categories')
    if (!isRecord(payload) || !Array.isArray(payload.data)) {
      throw new Error('Unexpected response shape')
    }

    return { categories: payload.data.map(toGalleryCategory).filter(category => category !== null) }
  } catch (error) {
    throw toUnavailableError('Gallery categories', error)
  }
})
