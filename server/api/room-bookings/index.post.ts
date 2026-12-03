export default defineEventHandler(async (event) => {
  const body = await readJsonBody(event)
  setResponseStatus(event, 201)
  return relayRoomBooking(event, { method: 'POST', path: '/room-bookings', body })
})
