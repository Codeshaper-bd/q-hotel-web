<!--
  A loading ring: a faint full circle with a bright arc turning on it. Takes
  the text colour; size it with a class. Decorative, so the caller supplies
  the wording for screen readers.
-->
<template>
  <svg class="animate-spin" viewBox="0 0 24 24" fill="none" aria-hidden="true">
    <circle class="opacity-25" cx="12" cy="12" r="9" stroke="currentColor" stroke-width="2.5" />
    <path d="M12 3a9 9 0 0 1 9 9" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" />
  </svg>
</template>
