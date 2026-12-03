/**
 * Pages are first rendered in USD, so cached or shared HTML never carries one
 * visitor's currency. Once the app is running in the browser the visitor's
 * choice (kept in a cookie) takes over.
 */
export default defineNuxtPlugin((nuxtApp) => {
  const ready = useState('currency-ready', () => false)
  nuxtApp.hook('app:mounted', () => {
    ready.value = true
  })
})
