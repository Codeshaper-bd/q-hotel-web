import type { GalleryImagesResponse } from '#shared/types/gallery'

/** Photos per "Load More" step */
const PAGE_SIZE = 8

export default defineEventHandler(async (event): Promise<GalleryImagesResponse> => {
  const requestedPage = Number(getQuery(event).page ?? 1)
  const page = Number.isInteger(requestedPage) && requestedPage > 0 ? requestedPage : 1

  try {
    const payload = await fetchFromBackend(event, `/gallery-images?per_page=${PAGE_SIZE}&page=${page}`)
    if (!isRecord(payload) || !Array.isArray(payload.data) || !isRecord(payload.meta)) {
      throw new Error('Unexpected response shape')
    }

    const lastPage = payload.meta.last_page
    return {
      images: toGalleryImages(payload.data),
      page,
      lastPage: typeof lastPage === 'number' ? lastPage : page
    }
  } catch (error) {
    throw toUnavailableError('Gallery images', error)
  }
})
