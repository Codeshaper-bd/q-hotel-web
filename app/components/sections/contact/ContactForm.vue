<template>
  <!--
    Request Information form. Plain, semantic fields with native validation;
    the message is sent to the hotel's dashboard (see useContactForm).
  -->
  <form ref="formRef" class="bg-[#fdfbf7] p-7 sm:p-10" aria-labelledby="contact-form-title" :aria-busy="status === 'submitting'" @submit.prevent="submit">
    <h2 id="contact-form-title" class="section-title">
      Request Information
    </h2>

    <div class="mt-8 grid gap-x-8 gap-y-6 sm:grid-cols-2">
      <div>
        <label :class="labelClass" for="contact-name">Name<span class="text-[#FF0000]" aria-hidden="true"> *</span></label>
        <input id="contact-name" v-model.trim="form.name" name="name" :class="inputClass" type="text" maxlength="150" autocomplete="name" placeholder="Your name" required>
        <p v-if="fieldErrors.name" role="alert" :class="errorClass">{{ fieldErrors.name }}</p>
      </div>
      <div>
        <label :class="labelClass" for="contact-email">Email Address<span class="text-[#FF0000]" aria-hidden="true"> *</span></label>
        <input id="contact-email" v-model.trim="form.email" name="email" :class="inputClass" type="email" maxlength="190" autocomplete="email" placeholder="Your email address" required>
        <p v-if="fieldErrors.email" role="alert" :class="errorClass">{{ fieldErrors.email }}</p>
      </div>
      <div>
        <label :class="labelClass" for="contact-country">Country / Region</label>
        <BaseSelect id="contact-country" v-model="countryValue" name="countryId" :options="countryOptions" search-label="Search country" />
        <p v-if="fieldErrors.countryId" role="alert" :class="errorClass">{{ fieldErrors.countryId }}</p>
      </div>
      <div>
        <label :class="labelClass" for="contact-phone">Phone Number<span class="text-[#FF0000]" aria-hidden="true"> *</span></label>
        <div class="flex">
          <div class="flex shrink-0 border border-r-0 border-ink/40 bg-white">
            <BaseSelect v-model="phoneCountry" variant="inline" name="phoneCountry" :options="phoneCodeOptions" label="Phone country code" search-label="Search country or code" />
          </div>
          <input id="contact-phone" v-model.trim="form.phone" name="phone" class="h-[52px] w-full min-w-0 border border-ink/40 bg-transparent px-4 text-base text-ink focus-visible:relative focus-visible:z-10 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-ocean" type="tel" maxlength="30" autocomplete="tel" placeholder="1712345678" required>
        </div>
        <p v-if="fieldErrors.phone" role="alert" :class="errorClass">{{ fieldErrors.phone }}</p>
      </div>
    </div>

    <div class="mt-6">
      <label :class="labelClass" for="contact-message">Message<span class="text-[#FF0000]" aria-hidden="true"> *</span></label>
      <textarea
        id="contact-message"
        v-model.trim="form.message"
        name="message"
        rows="5"
        placeholder="Write your message..."
        :class="[inputClass, 'h-auto resize-y py-3.5']"
        minlength="10"
        maxlength="5000"
        required
      />
      <p v-if="fieldErrors.message" role="alert" :class="errorClass">{{ fieldErrors.message }}</p>
    </div>

    <div class="mt-6 flex items-start gap-3">
      <input id="contact-terms" v-model="form.acceptedTerms" type="checkbox" required class="m-0 h-5 w-5 shrink-0 border-ink/40 text-champagne focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ocean">
      <label for="contact-terms" class="pt-[3px] text-sm leading-5 text-ink">
        I have read and accept the
        <NuxtLink to="/terms" class="underline underline-offset-2 hover:text-copper">Terms and Conditions</NuxtLink>
        and
        <NuxtLink to="/hotel-policy" class="underline underline-offset-2 hover:text-copper">Hotel Policy</NuxtLink>.
        <span class="text-[#FF0000]" aria-hidden="true"> *</span>
      </label>
    </div>

    <p class="mt-6 text-xs leading-5 text-ink/55">
      Your details are used only to respond to this enquiry and are never shared with third parties.
    </p>

    <!-- Fixed-height slot: messages appearing or clearing never move the button -->
    <div class="mt-4 min-h-[3.75rem]">
      <p v-if="status === 'error'" role="alert" class="text-sm font-medium text-[#B3261E]">
        {{ errorMessage }}
      </p>
    </div>

    <BaseArrowCta variant="gold" :disabled="status === 'submitting'" @click="handleSubmitClick">
      {{ status === 'submitting' ? 'Sending…' : 'Submit Message' }}
      <template v-if="status === 'submitting'" #icon>
        <svg class="h-5 w-5 animate-spin" viewBox="0 0 24 24" fill="none" aria-hidden="true">
          <circle cx="12" cy="12" r="9" stroke="currentColor" stroke-width="2.5" class="opacity-25" />
          <path d="M21 12a9 9 0 0 0-9-9" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" />
        </svg>
      </template>
    </BaseArrowCta>
  </form>

  <BaseSuccessDialog
    v-model="isSentOpen"
    title="Message Delivered"
    description="Thank you for reaching out. Your message has been received and our team will get back to you shortly."
  />
</template>

<script setup lang="ts">
import BaseSuccessDialog from '~/components/base/BaseSuccessDialog.vue'

const labelClass = 'mb-2.5 block text-xs font-medium uppercase tracking-[0.06em] text-ink/60'
const inputClass = 'h-[52px] w-full border border-ink/40 bg-transparent px-4 text-base text-ink placeholder:text-ink/45 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-ocean'
const errorClass = 'mt-2 text-sm font-medium text-[#B3261E]'

const {
  form,
  countries,
  countryId,
  phoneCodes,
  phoneCountry,
  status,
  errorMessage,
  fieldErrors,
  submit
} = useContactForm()

// BaseSelect works with strings; empty means "not specified"
const countryValue = computed({
  get: () => String(countryId.value ?? ''),
  set: (value: string) => {
    countryId.value = value ? Number(value) : null
  }
})
const countryOptions = computed(() => [
  { value: '', label: 'Not specified' },
  ...countries.value.map(country => ({ value: String(country.id), label: country.name }))
])
const phoneCodeOptions = computed(() => phoneCodes.value.map(code => ({
  value: code.name,
  label: `${code.name} (${code.callingCode})`,
  display: code.callingCode
})))

// The confirmation is a dialog, opened each time a message goes through
const isSentOpen = ref(false)
watch(status, (value) => {
  if (value === 'success') isSentOpen.value = true
})

const formRef = ref<HTMLFormElement | null>(null)

/** BaseArrowCta renders a plain button, so native validation is triggered
 *  through requestSubmit instead of a type="submit" click */
function handleSubmitClick() {
  formRef.value?.requestSubmit()
}
</script>
