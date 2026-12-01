import type { HeroImage, HeroSectionContent, HeroSectionResponse } from '#shared/types/hero'

const HERO_KEY_PATTERN = /^[a-z0-9-]+$/

function toText(value: unknown): string | null {
  return typeof value === 'string' && value.trim() ? value.trim() : null
}

function toHeroImage(value: unknown): HeroImage | null {
  if (!isRecord(value) || typeof value.url !== 'string' || !/^https?:\/\//.test(value.url)) return null

  return {
    url: value.url,
    width: typeof value.width === 'number' ? value.width : null,
    height: typeof value.height === 'number' ? value.height : null
  }
}

/** Returns null for anything that cannot fill a hero. */
function toHeroSection(payload: unknown): HeroSectionContent | null {
  if (!isRecord(payload) || !isRecord(payload.data)) return null

  const title = toText(payload.data.title)
  if (!title) return null

  return {
    title,
    subtitle: toText(payload.data.subtitle),
    image: toHeroImage(payload.data.image)
  }
}

export default defineEventHandler(async (event): Promise<HeroSectionResponse> => {
  const key = getRouterParam(event, 'key')
  if (!key || !HERO_KEY_PATTERN.test(key)) {
    throw createError({ statusCode: 400, statusMessage: 'Invalid hero key' })
  }

  try {
    const payload = await fetchFromBackend(event, `/hero-sections/${key}`)
    return { hero: toHeroSection(payload) }
  } catch (error) {
    if (isRecord(error) && error.statusCode === 404) {
      throw createError({ statusCode: 404, statusMessage: 'Hero section not found' })
    }
    throw toUnavailableError('Hero section', error)
  }
})
