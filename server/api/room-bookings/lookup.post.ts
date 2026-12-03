export default defineEventHandler(async (event) => {
  const body = await readRoomBookingLookupBody(event)
  return relayRoomBooking(event, { method: 'POST', path: '/room-bookings/lookup', body: { ...body } })
})
