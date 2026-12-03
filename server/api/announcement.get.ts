import type { Announcement, AnnouncementResponse } from '#shared/types/announcement'

/** Returns null for anything that is not a displayable announcement. */
function toAnnouncement(payload: unknown): Announcement | null {
  if (!isRecord(payload) || !isRecord(payload.data)) return null

  const { id, message, updated_at: updatedAt } = payload.data
  if (typeof id !== 'number' || typeof message !== 'string' || !message.trim()) return null

  return {
    id,
    message: message.trim(),
    updatedAt: typeof updatedAt === 'string' ? updatedAt : null
  }
}

export default defineEventHandler(async (event): Promise<AnnouncementResponse> => {
  try {
    const payload = await fetchFromBackend(event, '/announcement')
    return { announcement: toAnnouncement(payload) }
  } catch (error) {
    throw toUnavailableError('Announcement', error)
  }
})
