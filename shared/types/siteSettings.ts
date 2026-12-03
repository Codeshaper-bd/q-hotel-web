export interface SiteBranding {
  /** For dark backgrounds */
  logoLight: string | null
  /** For light backgrounds */
  logoDark: string | null
}

export interface SiteContact {
  phonePrimary: string | null
  email: string | null
  directionsUrl: string | null
  address: string | null
}

export interface SiteSocialLink {
  platform: string
  label: string
  url: string
}

export interface SiteSettings {
  siteName: string | null
  branding: SiteBranding
  contact: SiteContact
  socialLinks: SiteSocialLink[]
}

export interface SiteSettingsResponse {
  settings: SiteSettings | null
}
