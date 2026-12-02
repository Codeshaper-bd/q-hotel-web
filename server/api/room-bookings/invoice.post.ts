export default defineEventHandler(async (event) => {
  const body = await readRoomBookingLookupBody(event)
  const { apiBaseUrl } = useRuntimeConfig(event)
  const visitorIp = getRequestIP(event, { xForwardedFor: true })
  try {
    const response = await $fetch.raw<ArrayBuffer>('/room-bookings/invoice', {
      baseURL: apiBaseUrl,
      method: 'POST',
      body,
      headers: { Accept: 'application/json, application/pdf', ...(visitorIp ? { 'X-Forwarded-For': visitorIp } : {}) },
      responseType: 'arrayBuffer',
      timeout: 30000,
      retry: 0,
    })
    const pdf = response._data ? Buffer.from(response._data) : null
    if (!response.headers.get('content-type')?.toLowerCase().startsWith('application/pdf') || !pdf || pdf.subarray(0, 5).toString() !== '%PDF-') {
      throw new Error('Unexpected invoice response')
    }
    const code = body.booking_code.replace(/[^a-zA-Z0-9_-]/g, '')
    setResponseHeader(event, 'Content-Type', 'application/pdf')
    setResponseHeader(event, 'Content-Disposition', `attachment; filename="Invoice-${code}.pdf"`)
    return send(event, pdf)
  } catch (error) {
    const status = isRecord(error) && typeof error.statusCode === 'number' ? error.statusCode : 502
    const messages: Record<number, string> = {
      404: 'No booking matches that booking code and email.',
      422: 'Please check your booking details.',
      429: 'Too many requests. Please wait a minute and try again.',
    }
    throw createError({ statusCode: messages[status] ? status : 502, statusMessage: messages[status] ?? 'Invoice service unavailable. Please try again.' })
  }
})
