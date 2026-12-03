export default defineEventHandler(async event =>
  relayRoomBooking(event, { method: 'POST', path: '/room-bookings/quote', body: await readJsonBody(event) })
)
