/** The message shown in the website's top bar. */
export interface Announcement {
  id: number
  message: string
  /** Changes when the text is edited, so a dismissed bar can return */
  updatedAt: string | null
}

export interface AnnouncementResponse {
  /** Null when no announcement is active */
  announcement: Announcement | null
}
