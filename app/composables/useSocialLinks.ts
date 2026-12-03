/** Brand glyphs by platform; Instagram is drawn from shapes in the template */
const SOCIAL_ICON_PATHS: Record<string, string> = {
  facebook: "M13.5 21v-8h2.7l.4-3.1h-3.1V7.9c0-.9.25-1.5 1.55-1.5h1.65V3.6c-.29-.04-1.27-.13-2.41-.13-2.39 0-4.03 1.46-4.03 4.14v2.31H7.5V13h2.76v8h3.24z",
  linkedin: "M6.94 5a1.94 1.94 0 11-3.88 0 1.94 1.94 0 013.88 0zM3.4 8.3h3.1V19H3.4V8.3zm5.3 0h2.97v1.47h.04c.41-.78 1.42-1.6 2.93-1.6 3.13 0 3.71 2.06 3.71 4.74V19h-3.1v-4.76c0-1.14-.02-2.6-1.58-2.6-1.58 0-1.83 1.24-1.83 2.52V19H8.7V8.3z",
  youtube: "M21.6 7.9s-.19-1.36-.78-1.96c-.75-.79-1.58-.79-1.96-.83C16.14 4.9 12 4.9 12 4.9h-.01s-4.13 0-6.85.21c-.38.04-1.21.04-1.96.83-.59.6-.78 1.96-.78 1.96s-.2 1.6-.2 3.2v1.5c0 1.6.2 3.2.2 3.2s.19 1.36.78 1.96c.75.79 1.74.76 2.18.85 1.58.15 6.64.2 6.64.2s4.14-.01 6.86-.21c.38-.05 1.21-.05 1.96-.84.59-.6.78-1.96.78-1.96s.2-1.6.2-3.2v-1.5c0-1.6-.2-3.2-.2-3.2zM9.9 14.6V9.3l5.3 2.66-5.3 2.64z",
};
/** A plain link glyph for a platform without its own icon */
const LINK_ICON_PATH = "M10 14a4 4 0 005.66 0l3-3a4 4 0 00-5.66-5.66l-1 1M14 10a4 4 0 00-5.66 0l-3 3a4 4 0 005.66 5.66l1-1";

/** Always shown; one without a link in the settings points at `#` */
const PLATFORMS = [
  { platform: 'facebook', label: 'Facebook' },
  { platform: 'instagram', label: 'Instagram' },
  { platform: 'linkedin', label: 'LinkedIn' },
  { platform: 'youtube', label: 'YouTube' },
]

/** The hotel's social accounts from the site settings, each with its icon */
export const useSocialLinks = () => {
  const settings = useSiteSettings()

  return computed(() => {
    const saved = settings.value?.socialLinks ?? []
    // Any further platform the admin adds follows the standard four
    const extras = saved.filter(link => !PLATFORMS.some(item => item.platform === link.platform))
    const standard = PLATFORMS.map(item => ({
      ...item,
      url: saved.find(link => link.platform === item.platform)?.url ?? '#',
    }))

    return [...standard, ...extras].map(link => ({
      ...link,
      isInstagram: link.platform === 'instagram',
      isFilled: link.platform in SOCIAL_ICON_PATHS,
      path: SOCIAL_ICON_PATHS[link.platform] ?? LINK_ICON_PATH,
    }))
  })
}
