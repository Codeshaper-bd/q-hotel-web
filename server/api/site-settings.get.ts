import type { SiteSettings, SiteSettingsResponse, SiteSocialLink } from '#shared/types/siteSettings'

function toSocialLink(value: unknown): SiteSocialLink | null {
  if (!isRecord(value)) return null

  const platform = toText(value.platform)
  const url = toHttpUrl(value.url)
  return platform && url ? { platform, url, label: toText(value.label) ?? platform } : null
}

function toSiteSettings(payload: unknown): SiteSettings | null {
  if (!isRecord(payload) || !isRecord(payload.data)) return null

  const branding = isRecord(payload.data.branding) ? payload.data.branding : {}
  const contact = isRecord(payload.data.contact) ? payload.data.contact : {}

  const location = isRecord(payload.data.location) ? payload.data.location : {}

  return {
    siteName: toText(payload.data.site_name),
    branding: {
      logoLight: toHttpUrl(branding.logo_light),
      logoDark: toHttpUrl(branding.logo_dark)
    },
    contact: {
      phonePrimary: toText(contact.phone_primary),
      email: toText(contact.email),
      directionsUrl: toHttpUrl(location.directions_url),
      address: toText(contact.address)
    },
    socialLinks: Array.isArray(payload.data.social_links)
      ? payload.data.social_links.map(toSocialLink).filter(link => link !== null)
      : []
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
