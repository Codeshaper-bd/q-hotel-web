import type { Room } from '#shared/types/room'
import type { FieldErrors } from '#shared/types/form'
import type { RoomBookingCreated, RoomBookingQuote, RoomHold } from '#shared/types/roomBooking'

const HOLD_TOKEN_KEY = 'q-hotel-room-hold'

export interface BookingStay {
  checkIn: string
  checkOut: string
  rooms: number
  adults: number
  children: number
}

export type HoldStatus = 'idle' | 'holding' | 'held' | 'unavailable' | 'expired' | 'error'

interface SavedHold {
  token: string
  stay: { roomTypeId: number, checkIn: string, checkOut: string, rooms: number, adults: number, children: number }
}

function statusOf(error: unknown): number | undefined {
  const status = (error as { statusCode?: number } | null)?.statusCode
  return typeof status === 'number' ? status : undefined
}

function messageOf(error: unknown, fallback: string): string {
  const failure = error as { statusMessage?: string, data?: { statusMessage?: string } } | null
  return failure?.data?.statusMessage || failure?.statusMessage || fallback
}

/**
 * Checkout against the room booking API: the rooms are held while the guest
 * fills the form (with a server-timed countdown), the bill is quoted by the
 * server whenever the extras change, and the booking is sent with the hold.
 */
export function useRoomBooking(room: Ref<Room | null>, stay: Ref<BookingStay>) {
  const { code: currency } = useCurrency()
  const hold = ref<RoomHold | null>(null)
  const holdStatus = ref<HoldStatus>('idle')
  const holdMessage = ref('')
  const secondsLeft = ref(0)
  const quote = ref<RoomBookingQuote | null>(null)
  const quoteMessage = ref('')
  /** Extra ids ticked for each booked room, Room 1 first */
  const extrasByRoom = ref<number[][]>([])

  let expiresAtMs = 0
  let timer: ReturnType<typeof setInterval> | undefined
  let quoteRun = 0

  function stopTimer() {
    clearInterval(timer)
    timer = undefined
  }

  function startTimer(seconds: number) {
    stopTimer()
    expiresAtMs = Date.now() + seconds * 1000
    secondsLeft.value = seconds
    timer = setInterval(() => {
      secondsLeft.value = Math.max(0, Math.ceil((expiresAtMs - Date.now()) / 1000))
      if (secondsLeft.value === 0) {
        stopTimer()
        holdStatus.value = 'expired'
        holdMessage.value = 'Your held rooms have been released because the time ran out. Please search again.'
      }
    }, 1000)
  }

  function currentStay(): SavedHold['stay'] {
    return {
      roomTypeId: room.value?.typeId ?? 0,
      checkIn: stay.value.checkIn,
      checkOut: stay.value.checkOut,
      rooms: stay.value.rooms,
      adults: stay.value.adults,
      children: stay.value.children
    }
  }

  /** The token and the search it was held for, kept for a refresh of this tab */
  function readSaved(): SavedHold | null {
    try {
      const saved = JSON.parse(sessionStorage.getItem(HOLD_TOKEN_KEY) ?? 'null') as SavedHold | null
      return saved && typeof saved.token === 'string' && saved.stay ? saved : null
    } catch {
      return null
    }
  }

  function remember(token: string | null) {
    try {
      if (token) sessionStorage.setItem(HOLD_TOKEN_KEY, JSON.stringify({ token, stay: currentStay() } satisfies SavedHold))
      else sessionStorage.removeItem(HOLD_TOKEN_KEY)
    } catch {
      // Storage may be blocked; the active hold and submission still work.
    }
  }

  function holdFailed(error: unknown) {
    const status = statusOf(error)
    holdStatus.value = status === 409 || status === 422 ? 'unavailable' : 'error'
    holdMessage.value = status === 409
      ? 'Sorry, these rooms were just taken. Please search again for other dates or rooms.'
      : status === 422
        ? messageOf(error, 'This room cannot be booked for the selected stay. Please search again.')
        : status === 429
          ? 'Too many attempts. Please wait a minute and try again.'
          : 'We could not hold your rooms right now. Please try again.'
  }

  function adopt(held: RoomHold) {
    hold.value = held
    remember(held.hold_token)
    holdStatus.value = 'held'
    startTimer(held.expires_in)
  }

  /**
   * Holds the rooms as the page opens. After a refresh the hold from this tab
   * is picked up again (with its time left) instead of making a new one; a
   * hold for a different search is handed over as `replace_token`.
   */
  async function startHold() {
    if (!room.value) return

    holdStatus.value = 'holding'
    holdMessage.value = ''
    const saved = readSaved()
    const wanted = currentStay()
    const sameSearch = !!saved && JSON.stringify(saved.stay) === JSON.stringify(wanted)

    try {
      if (saved && sameSearch) {
        try {
          adopt(await $fetch<RoomHold>(`/api/room-holds/${encodeURIComponent(saved.token)}`))
          await refreshQuote()
          return
        } catch (error) {
          // 404 or 410: the hold is over, so take a fresh one below
          if (![404, 410].includes(statusOf(error) ?? 0)) throw error
          remember(null)
        }
      }

      adopt(await $fetch<RoomHold>('/api/room-holds', {
        method: 'POST',
        body: {
          room_type_id: wanted.roomTypeId,
          check_in: wanted.checkIn,
          check_out: wanted.checkOut,
          rooms_count: wanted.rooms,
          adults: wanted.adults,
          children: wanted.children,
          replace_token: saved && !sameSearch ? saved.token : undefined
        }
      }))
      await refreshQuote()
    } catch (error) {
      holdFailed(error)
    }
  }

  function roomsPayload() {
    return Array.from({ length: stay.value.rooms }, (_, index) => ({ extras: [...(extrasByRoom.value[index] ?? [])] }))
  }

  /** The server's bill for the current stay and extras; nothing is saved. */
  async function refreshQuote() {
    if (!room.value) return

    const run = ++quoteRun
    try {
      const result = await $fetch<RoomBookingQuote>('/api/room-bookings/quote', {
        method: 'POST',
        body: {
          room_type_id: room.value.typeId,
          check_in: stay.value.checkIn,
          check_out: stay.value.checkOut,
          rooms_count: stay.value.rooms,
          adults: stay.value.adults,
          children: stay.value.children,
          rooms: roomsPayload(),
          hold_token: hold.value?.hold_token,
          currency: currency.value
        }
      })
      if (run !== quoteRun) return
      quote.value = result
      quoteMessage.value = result.available ? '' : 'There are not enough free rooms for these dates.'
    } catch (error) {
      if (run !== quoteRun) return
      quoteMessage.value = messageOf(error, 'We could not work out the price. Please try again.')
    }
  }

  // A new currency means a new bill
  watch(currency, () => {
    if (holdStatus.value === 'held') void refreshQuote()
  })

  // Re-quoted shortly after the last tick, so a few quick changes cost one call
  let quoteTimer: ReturnType<typeof setTimeout> | undefined
  watch(extrasByRoom, () => {
    clearTimeout(quoteTimer)
    quoteTimer = setTimeout(() => {
      if (holdStatus.value === 'held') void refreshQuote()
    }, 300)
  }, { deep: true })

  /** Lets the rooms go; also runs while the page closes, hence keepalive. */
  function release() {
    stopTimer()
    clearTimeout(quoteTimer)
    const token = hold.value?.hold_token
    remember(null)
    if (!token) return

    hold.value = null
    void fetch(`/api/room-holds/${encodeURIComponent(token)}`, { method: 'DELETE', keepalive: true }).catch(() => {})
  }

  const isSubmitting = ref(false)
  const submitMessage = ref('')
  const submitErrors = ref<FieldErrors>({})

  /** Sends the booking; resolves with the saved booking, or null after setting the message. */
  async function submit(details: Record<string, unknown>): Promise<RoomBookingCreated | null> {
    if (!room.value || !hold.value || isSubmitting.value) return null

    isSubmitting.value = true
    submitMessage.value = ''
    submitErrors.value = {}
    try {
      const created = await $fetch<RoomBookingCreated>('/api/room-bookings', {
        method: 'POST',
        body: {
          room_type_id: room.value.typeId,
          check_in: stay.value.checkIn,
          check_out: stay.value.checkOut,
          rooms_count: stay.value.rooms,
          adults: stay.value.adults,
          children: stay.value.children,
          rooms: roomsPayload(),
          hold_token: hold.value.hold_token,
          currency: currency.value,
          ...details
        }
      })
      // The booking keeps the rooms itself now: nothing is left to release
      stopTimer()
      hold.value = null
      remember(null)
      return created
    } catch (error) {
      const status = statusOf(error)
      if (status === 410) {
        holdStatus.value = 'expired'
        holdMessage.value = 'Your held rooms have been released because the time ran out. Please search again.'
      } else if (status === 422) {
        submitErrors.value = (error as { data?: { data?: { errors?: FieldErrors } } }).data?.data?.errors ?? {}
        submitMessage.value = 'Please check the highlighted details and try again.'
      } else if (status === 429) {
        submitMessage.value = 'Too many attempts. Please wait a minute and try again.'
      } else {
        submitMessage.value = 'We could not send your booking request. Please try again or call us.'
      }
      return null
    } finally {
      isSubmitting.value = false
    }
  }

  onMounted(() => {
    void startHold()
  })
  // Leaving the page (back, a link, Search again) lets the rooms go at once.
  // A refresh or a closed tab cannot be told apart in the browser, so there
  // the hold is kept: a refresh picks it up again, and otherwise it ends by
  // itself when the time runs out.
  onBeforeUnmount(release)

  return {
    hold,
    holdStatus,
    holdMessage,
    secondsLeft,
    quote,
    quoteMessage,
    extrasByRoom,
    isSubmitting,
    submitMessage,
    submitErrors,
    submit,
    release
  }
}
