import type {
  GalleryCategoriesResponse,
  GalleryCategoryResponse,
  GalleryImage,
  GalleryImagesResponse
} from '#shared/types/gallery'

/** Photos revealed per "Load More" within a category */
const CATEGORY_STEP = 8

/**
 * The gallery grid: "All" pages through every photo from the API, while a
 * category loads its own photos once and reveals them in steps.
 */
export function useGallery() {
  const categoriesRequest = useFetch<GalleryCategoriesResponse>('/api/gallery-categories', {
    key: 'gallery-categories'
  })
  // The first page renders on the server, so the photos are in the HTML
  const firstPageRequest = useFetch<GalleryImagesResponse>('/api/gallery-images', {
    key: 'gallery-images'
  })

  /** Null is the "All" tab */
  const activeSlug = ref<string | null>(null)
  const laterPages = shallowRef<GalleryImagesResponse[]>([])
  const categoryImages = shallowRef<Record<string, GalleryImage[]>>({})
  const categoryVisibleCount = ref(CATEGORY_STEP)
  const pendingKeys = ref<string[]>([])
  const failedKey = ref<string | null>(null)

  const activeKey = computed(() => activeSlug.value ?? 'all')

  const allImages = computed(() => [
    ...(firstPageRequest.data.value?.images ?? []),
    ...laterPages.value.flatMap(response => response.images)
  ])

  const images = computed(() => {
    if (activeSlug.value === null) return allImages.value
    return (categoryImages.value[activeSlug.value] ?? []).slice(0, categoryVisibleCount.value)
  })

  const hasMore = computed(() => {
    if (activeSlug.value !== null) {
      return categoryVisibleCount.value < (categoryImages.value[activeSlug.value]?.length ?? 0)
    }
    const latest = laterPages.value.at(-1) ?? firstPageRequest.data.value
    return !!latest && latest.page < latest.lastPage
  })

  const isLoading = computed(() =>
    pendingKeys.value.includes(activeKey.value)
    || (activeSlug.value === null && firstPageRequest.status.value === 'pending')
  )

  const hasError = computed(() =>
    failedKey.value === activeKey.value
    || (activeSlug.value === null && !!firstPageRequest.error.value)
  )

  /** Runs one request per tab at a time and records whether it failed */
  async function load(key: string, request: () => Promise<void>) {
    if (pendingKeys.value.includes(key)) return

    pendingKeys.value = [...pendingKeys.value, key]
    if (failedKey.value === key) failedKey.value = null

    try {
      await request()
    } catch {
      failedKey.value = key
    } finally {
      pendingKeys.value = pendingKeys.value.filter(pending => pending !== key)
    }
  }

  function loadCategory(slug: string) {
    return load(slug, async () => {
      const response = await $fetch<GalleryCategoryResponse>(`/api/gallery-categories/${encodeURIComponent(slug)}`)
      categoryImages.value = { ...categoryImages.value, [slug]: response.images }
    })
  }

  function selectCategory(slug: string | null) {
    activeSlug.value = slug
    categoryVisibleCount.value = CATEGORY_STEP
    failedKey.value = null
    if (slug !== null && !categoryImages.value[slug]) loadCategory(slug)
  }

  function showMore() {
    if (activeSlug.value !== null) {
      categoryVisibleCount.value += CATEGORY_STEP
      return
    }

    const nextPage = (laterPages.value.at(-1)?.page ?? 1) + 1
    load('all', async () => {
      const response = await $fetch<GalleryImagesResponse>('/api/gallery-images', {
        query: { page: nextPage }
      })
      laterPages.value = [...laterPages.value, response]
    })
  }

  function retry() {
    if (activeSlug.value !== null) {
      loadCategory(activeSlug.value)
    } else if (firstPageRequest.error.value) {
      firstPageRequest.refresh()
      categoriesRequest.refresh()
    } else {
      showMore()
    }
  }

  return {
    categories: computed(() => categoriesRequest.data.value?.categories ?? []),
    activeSlug,
    images,
    hasMore,
    isLoading,
    hasError,
    selectCategory,
    showMore,
    retry
  }
}
