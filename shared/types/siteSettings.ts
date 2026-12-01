export interface SiteBranding {
  /** For dark backgrounds */
  logoLight: string | null
  /** For light backgrounds */
  logoDark: string | null
}

export interface SiteSettings {
  siteName: string | null
  branding: SiteBranding
}

export interface SiteSettingsResponse {
  settings: SiteSettings | null
}
