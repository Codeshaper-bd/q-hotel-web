import type { SiteSettings, SiteSettingsResponse } from '#shared/types/siteSettings'

function toSiteSettings(payload: unknown): SiteSettings | null {
  if (!isRecord(payload) || !isRecord(payload.data)) return null

  const branding = isRecord(payload.data.branding) ? payload.data.branding : {}
  const contact = isRecord(payload.data.contact) ? payload.data.contact : {}

  return {
    siteName: toText(payload.data.site_name),
    branding: {
      logoLight: toHttpUrl(branding.logo_light),
      logoDark: toHttpUrl(branding.logo_dark)
    },
    contact: {
      phonePrimary: toText(contact.phone_primary)
    }
  }
}

export default defineEventHandler(async (event): Promise<SiteSettingsResponse> => {
  try {
    const payload = await fetchFromBackend(event, '/site-settings')
    return { settings: toSiteSettings(payload) }
  } catch (error) {
    throw toUnavailableError('Site settings', error)
  }
})
