export interface GalleryCategory {
  id: number
  slug: string
  name: string
}

export interface GalleryImage {
  id: number
  src: string
  alt: string
}

export interface GalleryCategoriesResponse {
  /** Only categories that have photos */
  categories: GalleryCategory[]
}

export interface GalleryCategoryResponse {
  /** Every photo of the category, in the admin's order */
  images: GalleryImage[]
}

export interface GalleryImagesResponse {
  images: GalleryImage[]
  page: number
  lastPage: number
}
