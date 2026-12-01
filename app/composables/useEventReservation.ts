import type { EventBookingRequest, EventBookingResponse, EventHall } from '#shared/types/eventHall'
import type { FieldErrors } from '#shared/types/form'
import type { EventReservationDetails } from '~/types/meetings'

/**
 * Shared EventReservationModal / EventReservationSubmittedModal wiring: every
 * venue-showcase section (home, meetings & events page) opens the same pair of
 * modals, pre-selecting whichever hall's "Book Space" was clicked.
 */
export function useEventReservation(halls: () => EventHall[]) {
  const isReservationOpen = ref(false)
  const isSubmittedOpen = ref(false)
  const isSubmitting = ref(false)
  const submittedDetails = ref<EventReservationDetails>()
  const selectedHallId = ref(halls()[0]?.id ?? 0)
  const errorMessage = ref('')
  const fieldErrors = ref<FieldErrors>({})
  /** Counts accepted bookings, so the form knows when to clear itself */
  const submissionCount = ref(0)

  function clearErrors() {
    errorMessage.value = ''
    fieldErrors.value = {}
  }

  function openReservation(hall: EventHall) {
    selectedHallId.value = hall.id
    clearErrors()
    isReservationOpen.value = true
  }

  async function submitReservation(request: EventBookingRequest) {
    if (isSubmitting.value) return

    isSubmitting.value = true
    clearErrors()

    try {
      const { bookingCode } = await $fetch<EventBookingResponse>('/api/event-hall-bookings', {
        method: 'POST',
        body: request
      })

      submittedDetails.value = {
        date: request.slots.map(slot => formatReservationDate(slot.date)).join('\n'),
        time: request.slots.map(slot => `${formatReservationTime(slot.startTime)} – ${formatReservationTime(slot.endTime)}`).join('\n'),
        guests: request.slots.map(slot => `${slot.guests} Guests`).join('\n'),
        venue: halls().find(hall => hall.id === request.hallId)?.name ?? '',
        eventType: request.eventType,
        referenceId: bookingCode
      }
      submissionCount.value += 1
      isReservationOpen.value = false
      isSubmittedOpen.value = true
    } catch (error) {
      const failure = toSubmissionFailure(error)
      errorMessage.value = failure.message
      fieldErrors.value = failure.fields
    } finally {
      isSubmitting.value = false
    }
  }

  return {
    isReservationOpen,
    isSubmittedOpen,
    isSubmitting,
    submittedDetails,
    selectedHallId,
    errorMessage,
    fieldErrors,
    submissionCount,
    openReservation,
    submitReservation
  }
}
