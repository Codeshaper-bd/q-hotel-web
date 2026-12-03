import type { ContactMessageResponse, CountriesResponse } from '#shared/types/contact'
import type { FieldErrors } from '#shared/types/form'
import { phoneCountryCodes } from '~/utils/contactOptions'

const DEFAULT_COUNTRY = 'Bangladesh'

type ContactFormStatus = 'idle' | 'submitting' | 'success' | 'error'

function createFields() {
  return {
    name: '',
    email: '',
    /** Undefined until the visitor picks; null is "not specified" */
    countryId: undefined as number | null | undefined,
    /** Country whose calling code the visitor picked; empty follows the country */
    phoneCountry: '',
    phone: '',
    message: '',
    acceptedTerms: false
  }
}

/** State and submission of the "Request Information" form. */
export function useContactForm() {
  const { data } = useFetch<CountriesResponse>('/api/countries', { key: 'countries' })

  const form = reactive(createFields())
  const status = ref<ContactFormStatus>('idle')
  const errorMessage = ref('')
  const fieldErrors = ref<FieldErrors>({})

  const countries = computed(() => data.value?.countries ?? [])

  const countryId = computed({
    get: () => form.countryId !== undefined
      ? form.countryId
      : countries.value.find(country => country.name === DEFAULT_COUNTRY)?.id ?? null,
    set: (value: number | null) => {
      form.countryId = value
      form.phoneCountry = ''
    }
  })

  /** The built-in codes keep the phone field usable if countries cannot load */
  const phoneCodes = computed(() => countries.value.length
    ? countries.value.map(({ name, callingCode }) => ({ name, callingCode }))
    : phoneCountryCodes.map(({ name, dial }) => ({ name, callingCode: dial })))

  const phoneCountry = computed({
    get: () => form.phoneCountry
      || countries.value.find(country => country.id === countryId.value)?.name
      || DEFAULT_COUNTRY,
    set: (value: string) => {
      form.phoneCountry = value
    }
  })

  /** One value with the calling code first, as the backend expects */
  function toFullPhoneNumber(): string {
    // Brackets and dots are common when typing but not accepted
    const typed = form.phone.replace(/[().]/g, ' ').replace(/\s+/g, ' ').trim()
    if (!typed || typed.startsWith('+')) return typed

    const code = phoneCodes.value.find(entry => entry.name === phoneCountry.value)?.callingCode
    return code ? `${code} ${typed}` : typed
  }

  async function submit() {
    if (status.value === 'submitting') return

    status.value = 'submitting'
    errorMessage.value = ''
    fieldErrors.value = {}

    try {
      await $fetch<ContactMessageResponse>('/api/contact-messages', {
        method: 'POST',
        body: {
          name: form.name,
          email: form.email,
          countryId: countryId.value,
          phone: toFullPhoneNumber(),
          message: form.message
        }
      })
      Object.assign(form, createFields())
      status.value = 'success'
    } catch (error) {
      const failure = toSubmissionFailure(error)
      errorMessage.value = failure.message
      fieldErrors.value = failure.fields
      status.value = 'error'
    }
  }

  return {
    form,
    countries,
    countryId,
    phoneCodes,
    phoneCountry,
    status,
    errorMessage,
    fieldErrors,
    submit
  }
}
