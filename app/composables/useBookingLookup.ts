import type { RoomBookingCreated, RoomBookingLookup } from '#shared/types/roomBooking'

/** A fresh lookup on each visit/query change; credentials stay in POST bodies for API calls. */
export function useBookingLookup() {
  const route = useRoute()
  const confirmation = ref<RoomBookingCreated | null>(null)
  const loading = ref(true)
  const lookupError = ref('')
  const downloadingInvoice = ref(false)
  const invoiceError = ref('')
  let lookupController: AbortController | undefined
  let invoiceController: AbortController | undefined
  let stopWatching: (() => void) | undefined
  let requestId = 0
  const credentials = computed<RoomBookingLookup | null>(() => {
    const code = route.query.booking_code
    const email = route.query.email
    const currency = route.query.currency
    if (typeof code !== 'string' || !code.trim() || typeof email !== 'string' || !email.trim()) return null
    return { booking_code: code.trim(), email: email.trim(), ...(typeof currency === 'string' && currency ? { currency } : {}) }
  })

  function errorMessage(error: unknown, fallback: string): string {
    const status = (error as { statusCode?: number })?.statusCode
    if (status === 404) return 'No booking matches this booking code and email. Please check your booking link.'
    if (status === 422) return 'Please check the booking code, email and currency in your booking link.'
    if (status === 429) return 'Too many requests. Please wait a minute and try again.'
    return fallback
  }

  async function load() {
    const currentRequest = ++requestId
    lookupController?.abort()
    invoiceController?.abort()
    const body = credentials.value
    confirmation.value = null
    invoiceError.value = ''
    lookupError.value = ''
    loading.value = false
    if (!body) return
    lookupController = new AbortController()
    loading.value = true
    try {
      const result = await $fetch<RoomBookingCreated>('/api/room-bookings/lookup', {
        method: 'POST', body, signal: lookupController.signal, timeout: 15000, retry: 0,
      })
      if (currentRequest === requestId) confirmation.value = result
    } catch (error) {
      if (currentRequest === requestId) lookupError.value = errorMessage(error, 'We could not load your booking. Please try again.')
    } finally {
      if (currentRequest === requestId) loading.value = false
    }
  }

  async function downloadInvoice() {
    const booking = confirmation.value
    if (!booking || downloadingInvoice.value) return
    const currentRequest = requestId
    invoiceController = new AbortController()
    downloadingInvoice.value = true
    invoiceError.value = ''
    try {
      const pdf = await $fetch<Blob>('/api/room-bookings/invoice', {
        method: 'POST',
        body: { booking_code: booking.booking_code, email: booking.guest.email, currency: booking.bill.total.currency },
        responseType: 'blob', signal: invoiceController.signal, timeout: 35000, retry: 0,
      })
      if (currentRequest !== requestId) return
      if (!pdf.type.toLowerCase().startsWith('application/pdf') || !pdf.size) throw new Error('Invalid invoice')
      const url = URL.createObjectURL(pdf)
      const link = document.createElement('a')
      link.href = url
      link.download = `Invoice-${booking.booking_code.replace(/[^a-zA-Z0-9_-]/g, '')}.pdf`
      try {
        document.body.append(link)
        link.click()
      } finally {
        link.remove()
        // Give the browser time to begin reading the blob before releasing it.
        setTimeout(() => URL.revokeObjectURL(url), 1000)
      }
    } catch (error) {
      if (currentRequest === requestId) invoiceError.value = errorMessage(error, 'We could not download your invoice. Please try again.')
    } finally {
      downloadingInvoice.value = false
    }
  }

  onMounted(() => { stopWatching = watch(credentials, load, { immediate: true }) })
  onBeforeUnmount(() => {
    requestId++
    stopWatching?.()
    lookupController?.abort()
    invoiceController?.abort()
  })
  return { confirmation, loading, lookupError, credentials, load, downloadingInvoice, invoiceError, downloadInvoice }
}
