export interface HeroImage {
  url: string
  width: number | null
  height: number | null
}

/** Admin-managed title, subtitle and background of a page hero. */
export interface HeroSectionContent {
  title: string
  subtitle: string | null
  /** Null until an image is uploaded */
  image: HeroImage | null
}

export interface HeroSectionResponse {
  /** Null when the hero is switched off; the page keeps its own fallback */
  hero: HeroSectionContent | null
}
