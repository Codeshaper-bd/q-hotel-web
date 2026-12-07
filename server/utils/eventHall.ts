import type { EventHall, EventHallEquipmentGroup, EventHallImage, EventHallSetup } from '#shared/types/eventHall'

const PLACEHOLDER_IMAGE_SRC = '/images/meetings/conference-and-banquet.jpg'

const HTML_ENTITIES: Record<string, string> = {
  '&amp;': '&',
  '&lt;': '<',
  '&gt;': '>',
  '&quot;': '"',
  '&#39;': '\'',
  '&nbsp;': ' '
}

/** The admin editor's HTML as plain paragraphs, so no markup reaches the page. */
function toPlainText(value: unknown): string {
  if (typeof value !== 'string') return ''

  return value
    .replace(/<\/(p|li|h[1-6]|div)>|<br\s*\/?>/gi, '\n')
    .replace(/<[^>]*>/g, '')
    .replace(/&(amp|lt|gt|quot|#39|nbsp);/g, entity => HTML_ENTITIES[entity] ?? entity)
    .split('\n')
    .map(line => line.trim())
    .filter(Boolean)
    .join('\n')
}

function toTextList(value: unknown): string[] {
  return Array.isArray(value) ? value.map(toText).filter(item => item !== null) : []
}

function toHallImages(value: unknown, hallName: string): EventHallImage[] {
  const urls = (Array.isArray(value) ? value : [])
    .map(image => (isRecord(image) ? toHttpUrl(image.url) : null))
    .filter(url => url !== null)

  if (!urls.length) return [{ src: PLACEHOLDER_IMAGE_SRC, alt: hallName }]

  return urls.map((src, index) => ({
    src,
    alt: index === 0 ? hallName : `${hallName}, photo ${index + 1}`
  }))
}

function toEquipmentGroup(value: unknown): EventHallEquipmentGroup | null {
  if (!isRecord(value)) return null

  const title = toText(value.title)
  return title ? { title, items: toTextList(value.items) } : null
}

function toSetup(value: unknown): EventHallSetup | null {
  if (!isRecord(value)) return null

  const title = toText(value.title)
  if (!title) return null

  return { title, description: toText(value.description) ?? '', icon: toHttpUrl(value.icon) }
}

/** Returns null for a hall that cannot be shown or booked. */
export function toEventHall(value: unknown): EventHall | null {
  if (!isRecord(value) || typeof value.id !== 'number') return null

  const slug = toText(value.slug)
  const name = toText(value.name)
  if (!slug || !name) return null

  const equipment = Array.isArray(value.equipment_and_services) ? value.equipment_and_services : []
  const setups = Array.isArray(value.room_setup_examples) ? value.room_setup_examples : []

  return {
    id: value.id,
    slug,
    name,
    description: toPlainText(value.description),
    phone: toText(value.phone),
    images: toHallImages(value.images, name),
    seatingStyle: toText(value.seating_style),
    capacity: typeof value.capacity === 'number' ? value.capacity : null,
    size: toText(value.size),
    idealFor: toTextList(value.ideal_for),
    equipment: equipment.map(toEquipmentGroup).filter(group => group !== null),
    setups: setups.map(toSetup).filter(setup => setup !== null)
  }
}
