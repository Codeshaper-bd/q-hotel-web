/** The backend's request body built from known fields only; null when invalid. */
export function toBackendContactMessage(body: unknown): Record<string, unknown> | null {
  if (!isRecord(body)) return null

  const name = toLimitedText(body.name, 150)
  const email = toLimitedText(body.email, 190)
  const message = toLimitedText(body.message, 5000)
  const phone = toText(body.phone)
  const countryId = body.countryId ?? null

  if (
    !name || !email || !message
    || (phone && phone.length > 40)
    || (countryId !== null && !Number.isInteger(countryId))
  ) return null

  return { name, email, country_id: countryId, phone, message }
}
