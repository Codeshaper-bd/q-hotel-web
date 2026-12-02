export default defineEventHandler(event =>
  relayRoomBooking(event, { method: 'GET', path: `/room-holds/${readHoldToken(event)}` })
)
