import type { FieldErrors } from '#shared/types/form'
import type { Restaurant, TableReservationRequest, TableReservationResponse } from '#shared/types/restaurant'
import type { ReservationDetails } from '~/types/dining'

/**
 * Wiring for RestaurantReservationModal / ReservationSubmittedModal: one pair
 * of modals serves every restaurant's "Book a Table".
 */
export function useTableReservation() {
  const isReservationOpen = ref(false)
  const isSubmittedOpen = ref(false)
  const isSubmitting = ref(false)
  const selectedRestaurant = ref<Restaurant>()
  const submittedDetails = ref<ReservationDetails>()
  const errorMessage = ref('')
  const fieldErrors = ref<FieldErrors>({})
  /** Counts accepted reservations, so the form knows when to clear itself */
  const submissionCount = ref(0)

  function clearErrors() {
    errorMessage.value = ''
    fieldErrors.value = {}
  }

  function openReservation(restaurant: Restaurant) {
    selectedRestaurant.value = restaurant
    clearErrors()
    isReservationOpen.value = true
  }

  async function submitReservation(request: TableReservationRequest) {
    if (isSubmitting.value) return

    isSubmitting.value = true
    clearErrors()

    try {
      const { reservationCode } = await $fetch<TableReservationResponse>('/api/restaurant-reservations', {
        method: 'POST',
        body: request
      })

      submittedDetails.value = {
        date: formatReservationDate(request.date),
        time: `${formatReservationTime(request.startTime)} – ${formatReservationTime(request.endTime)}`,
        guests: `${request.guests} ${request.guests === 1 ? 'Guest' : 'Guests'}`,
        restaurant: selectedRestaurant.value?.name ?? '',
        referenceId: reservationCode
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
    selectedRestaurant,
    submittedDetails,
    errorMessage,
    fieldErrors,
    submissionCount,
    openReservation,
    submitReservation
  }
}
