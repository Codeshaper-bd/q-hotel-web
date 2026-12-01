/**
 * Refetches a record each time it becomes active (e.g. its details popup
 * opens). The record already at hand shows until the answer arrives, and stays
 * if the request fails.
 */
export function useLatestDetails<T extends { id: string | number }>(
  record: () => T | undefined,
  isActive: () => boolean,
  load: (record: T) => Promise<T>
) {
  const latest = shallowRef<T>()

  watch([isActive, () => record()?.id], async ([active]) => {
    const current = record()
    if (!active || !current) return

    try {
      latest.value = await load(current)
    } catch {
      latest.value = undefined
    }
  })

  // An answer for a previously opened record never replaces the current one
  return computed(() => {
    const current = record()
    return current && latest.value?.id === current.id ? latest.value : current
  })
}
