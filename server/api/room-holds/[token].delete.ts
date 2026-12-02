export default defineEventHandler(async (event) => {
  await relayRoomBooking(event, { method: 'DELETE', path: `/room-holds/${readHoldToken(event)}` })
  setResponseStatus(event, 204)
  return null
})
