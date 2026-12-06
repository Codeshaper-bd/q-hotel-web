<template>
  <div>
    <PageBanner
      title="Savor Every Moment"
      description="From international favorites to local delicacies, our restaurants and lounges offer exceptional dining experiences in elegant settings."
      image="/images/dining/dining-hero.png"
      :breadcrumb="[
        { label: 'Home', to: '/' },
        { label: 'Dining' },
      ]"
      title-class="font-bold text-white"
      description-class="max-w-[700px] text-balance"
      is-full-screen
    >
    </PageBanner>
    <DiningVenues :restaurants="restaurants" />
    <FaqSection :faqs="faqs" />
  </div>
</template>

<script setup lang="ts">
useSeoMetaData({
  title: 'Dining',
  description: 'From international favorites to local delicacies, Q Hotel Dhaka restaurants and lounges offer exceptional dining experiences in elegant settings.',
  path: '/dining',
})

const [restaurants, faqs] = await Promise.all([
  useRestaurants(),
  useFaqGroup('dining')
])
</script>