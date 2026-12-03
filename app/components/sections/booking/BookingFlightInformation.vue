<template>
  <!-- Read-only recap of the guest's flight details, shared by the
       confirmation and payment-failed pages. Without `flight` it shows the
       sample values the payment-failed mock-up still uses. -->
  <div class="grid gap-x-8 gap-y-5 sm:grid-cols-2">
    <div>
      <p class="text-xs font-medium uppercase tracking-[0.06em] text-ink/50">Airline</p>
      <p class="mt-1 text-sm text-ink">{{ details.airline }}</p>
    </div>
    <div>
      <p class="text-xs font-medium uppercase tracking-[0.06em] text-ink/50">Flight Number</p>
      <p class="mt-1 text-sm text-ink">{{ details.flightNumber }}</p>
    </div>
    <div>
      <p class="text-xs font-medium uppercase tracking-[0.06em] text-ink/50">arrival date</p>
      <p class="mt-1 text-sm text-ink">{{ details.arrivalDate }}</p>
    </div>
    <div>
      <p class="text-xs font-medium uppercase tracking-[0.06em] text-ink/50">arrival time</p>
      <p class="mt-1 text-sm text-ink">{{ details.arrivalTime }}</p>
    </div>
  </div>
</template>

<script setup lang="ts">
import type { BookingFlight } from "~/types/booking";

const props = defineProps<{ flight?: BookingFlight }>();

function formatTime(value: string) {
  const [hours = 0, minutes = 0] = value.split(":").map(Number);
  const period = hours >= 12 ? "PM" : "AM";
  return `${hours % 12 || 12}:${String(minutes).padStart(2, "0")} ${period}`;
}

const details = computed(() =>
  props.flight
    ? {
        airline: props.flight.airline || '—',
        flightNumber: props.flight.flightNumber || '—',
        arrivalDate: props.flight.arrivalDate ? new Date(`${props.flight.arrivalDate}T00:00:00`).toLocaleDateString("en-US", {
          month: "short",
          day: "numeric",
          year: "numeric",
        }) : '—',
        arrivalTime: props.flight.arrivalTime ? formatTime(props.flight.arrivalTime) : '—',
      }
    : {
        airline: "Emirates",
        flightNumber: "EK 584",
        arrivalDate: "Jul 12, 2026",
        arrivalTime: "10:30 AM",
      },
);
</script>
