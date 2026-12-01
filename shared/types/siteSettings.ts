export interface SiteBranding {
  /** For dark backgrounds */
  logoLight: string | null
  /** For light backgrounds */
  logoDark: string | null
}

export interface SiteContact {
  phonePrimary: string | null
}

export interface SiteSettings {
  siteName: string | null
  branding: SiteBranding
  contact: SiteContact
}

export interface SiteSettingsResponse {
  settings: SiteSettings | null
}
