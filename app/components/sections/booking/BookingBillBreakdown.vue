<template>
  <div>
    <dl class="space-y-3 text-sm">
      <div v-for="(line, index) in lines" :key="index" class="flex items-start justify-between gap-4">
        <dt class="text-ink/70">{{ line.label }}</dt>
        <dd class="shrink-0 text-right text-ink">{{ line.description ?? `${line.discount ? '−' : ''}${money(line.price)}` }}</dd>
      </div>
    </dl>
    <p v-if="bill.fees_may_apply" class="mt-4 text-sm text-copper">Some requested extras have fees that the hotel will confirm separately.</p>
    <dl class="mt-5 space-y-4 border-t border-line pt-5">
      <div class="flex items-center justify-between gap-4 text-xl font-semibold text-ink">
        <dt>Booking Total</dt><dd>{{ money(bill.total) }}</dd>
      </div>
      <template v-if="payment">
        <div class="flex items-center justify-between gap-4 text-sm text-ink/70">
          <dt>Amount Paid</dt><dd>{{ money(payment.paid) }}</dd>
        </div>
        <div class="flex items-center justify-between gap-4 text-xl font-semibold text-ink">
          <dt>Amount Due</dt><dd>{{ money(payment.due) }}</dd>
        </div>
      </template>
    </dl>
    <p class="mt-3 text-xs text-muted">All amounts in {{ bill.total.currency }}.</p>
  </div>
</template>

<script setup lang="ts">
import type { BackendPrice, RoomBookingBill, RoomBookingCreated } from '#shared/types/roomBooking'
const props = defineProps<{ bill: RoomBookingBill; payment?: RoomBookingCreated['payment'] }>()
const { format } = useCurrencyState()
const lines = computed(() => bookingBillLines(props.bill))
const money = (price: BackendPrice) => format(price.amount, { code: price.currency })
</script>
