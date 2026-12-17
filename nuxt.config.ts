// Server-only; override with NUXT_API_BASE_URL
const apiBaseUrl = process.env.NUXT_API_BASE_URL || 'http://127.0.0.1:8000/api/v1'

// Only the serif comes from Google; the body face is self-hosted
const fontStylesheet = 'https://fonts.googleapis.com/css2?family=Cormorant+Garamond:wght@400;500;600;700&display=swap'

export default defineNuxtConfig({
  compatibilityDate: '2025-05-15',
  devtools: { enabled: true },
  modules: ['@nuxtjs/tailwindcss', '@nuxt/image'],
  css: ['~/assets/css/main.css'],
  components: [
    // backup-home holds a pre-redesign snapshot of the home sections, kept
    // for reference only. Excluded so its files never shadow the live
    // same-named components under sections/home during auto-import.
    { path: '~/components', pathPrefix: false, ignore: ['**/sections/backup-home/**'] }
  ],
  app: {
    head: {
      htmlAttrs: {
        lang: 'en'
      },
      meta: [
        { name: 'viewport', content: 'width=device-width, initial-scale=1' },
        { name: 'theme-color', content: '#0d1117' }
      ],
      link: [
        { rel: 'icon', type: 'image/svg+xml', href: '/favicon.svg' },
        { rel: 'preconnect', href: 'https://fonts.googleapis.com' },
        { rel: 'preconnect', href: 'https://fonts.gstatic.com', crossorigin: 'anonymous' },
        // Loaded without blocking the first paint: it applies once downloaded
        { rel: 'stylesheet', href: fontStylesheet, media: 'print', onload: "this.media='all'" }
      ],
      noscript: [{ innerHTML: `<link rel="stylesheet" href="${fontStylesheet}">` }]
    },
    pageTransition: {
      name: 'page',
      mode: 'out-in'
    }
  },
  image: {
    // Lets uploaded media be resized and converted. Add further media hosts
    // with NUXT_IMAGE_DOMAINS
    domains: [
      new URL(apiBaseUrl).host,
      'images.unsplash.com',
      'cdn.prod.website-files.com',
      'static.wixstatic.com',
      'images.ctfassets.net'
    ],
    format: ['avif', 'webp'],
    screens: {
      xs: 320,
      sm: 640,
      md: 768,
      lg: 1024,
      xl: 1280,
      xxl: 1536
    }
  },
  routeRules: {
    // Homepage content and branding come from the backend; do not let an
    // edge-cached SSR snapshot keep an outdated logo after admin updates.
    '/': { headers: { 'Cache-Control': 'no-store, max-age=0, must-revalidate' } },
    '/booking-confirmed': { headers: { 'Cache-Control': 'private, no-store', 'Referrer-Policy': 'no-referrer' } },
    '/api/room-bookings/lookup': { headers: { 'Cache-Control': 'private, no-store' } },
    '/api/room-bookings/invoice': { headers: { 'Cache-Control': 'private, no-store' } }
  },
  vite: {
    // MapLibre spawns its web worker relative to its own module URL; Vite's
    // dependency pre-bundling moves the module and breaks that path.
    optimizeDeps: { exclude: ['maplibre-gl'] }
  },
  typescript: {
    strict: true
    // Type-checking runs separately via `pnpm typecheck`. Running it again
    // inside `nuxt build` (typeCheck: true) reads the auto-generated
    // `#imports` declarations, which broke on Vercel when a restored build
    // cache served stale types for newly added composables/utils.
  },
  runtimeConfig: {
    apiBaseUrl,
    public: {
      siteUrl: process.env.NUXT_PUBLIC_SITE_URL || 'https://example.com',
      siteName: 'Q Hotel'
    }
  }
})
