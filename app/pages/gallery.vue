<template>
  <div>
    <PageBanner
      title="A Glimpse of Q Hotel Dhaka"
      description="Explore the beauty of Q Hotel Dhaka through our gallery. From elegant rooms and world-class dining to exceptional facilities and memorable moments."
      image="/images/gallery/hero.jpg"
      :breadcrumb="[
        { label: 'Home', to: '/' },
        { label: 'Gallery' },
      ]"
      title-class="max-w-[840px] font-semibold"
      description-class="max-w-[840px] text-balance"
      is-full-screen
    />
    <GalleryFeaturedHighlights />
    <GalleryAllGallery />
    <GalleryNewsletterSection />
  </div>
</template>

<script setup lang="ts">
useSeoMetaData({
  title: 'Gallery',
  description: 'A glimpse of Q Hotel Dhaka - browse photos of our elegant rooms, world-class dining, exceptional facilities, and memorable guest moments.',
  path: '/gallery'
})
</script>
