import slotsFile from '../../content/slots.json'
import { SLOT_STATUSES, type Slot, type SlotStatus } from '../types'
import { buildWhatsAppLink } from './whatsapp'

const DATE_PATTERN = /^\d{4}-\d{2}-\d{2}$/
const TIME_PATTERN = /^([01]\d|2[0-3]):[0-5]\d$/

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value)
}

function isSlotStatus(value: string): value is SlotStatus {
  return (SLOT_STATUSES as readonly string[]).includes(value)
}

function cleanText(value: unknown): string | undefined {
  if (typeof value !== 'string') return undefined
  const trimmed = value.trim()
  return trimmed === '' ? undefined : trimmed
}

/** Solo aceptamos links http(s) para evitar URLs peligrosas en los href. */
function cleanLink(value: unknown): string | undefined {
  const text = cleanText(value)
  if (!text) return undefined

  try {
    const url = new URL(text)
    if (url.protocol !== 'https:' && url.protocol !== 'http:') return undefined
    return url.toString()
  } catch {
    return undefined
  }
}

/**
 * Valida y normaliza el contenido de slots.json.
 * Los turnos inválidos se descartan con un aviso en consola para no romper el sitio.
 */
export function parseSlots(input: unknown): Slot[] {
  const rawSlots: unknown[] =
    isRecord(input) && Array.isArray(input.slots) ? input.slots : []

  const slots: Slot[] = []

  rawSlots.forEach((raw, index) => {
    if (!isRecord(raw)) {
      console.warn(`[slots] Se ignoró el turno #${index + 1}: no es un objeto válido.`)
      return
    }

    const date = cleanText(raw.date) ?? ''
    const start = cleanText(raw.start) ?? ''
    const end = cleanText(raw.end) ?? ''
    const status = cleanText(raw.status) ?? ''

    if (
      !DATE_PATTERN.test(date) ||
      !TIME_PATTERN.test(start) ||
      !TIME_PATTERN.test(end) ||
      !isSlotStatus(status)
    ) {
      console.warn(`[slots] Se ignoró el turno #${index + 1}: fecha, hora o estado inválidos.`, raw)
      return
    }

    if (end <= start) {
      console.warn(`[slots] Se ignoró el turno #${index + 1}: la hora de fin debe ser mayor.`, raw)
      return
    }

    slots.push({
      id: `${date}-${start}-${index}`,
      date,
      start,
      end,
      status,
      activity: cleanText(raw.activity),
      activityLink: cleanLink(raw.activityLink),
      note: cleanText(raw.note),
    })
  })

  return slots.sort(
    (a, b) => `${a.date} ${a.start}`.localeCompare(`${b.date} ${b.start}`),
  )
}

/** Carga los turnos del JSON que Decap CMS edita en el repositorio. */
export function loadSlots(): Slot[] {
  return parseSlots(slotsFile)
}

/** URL a la que lleva un turno, si tiene una acción asociada. */
export function getSlotHref(slot: Slot): string | undefined {
  if (slot.status === 'free') {
    return buildWhatsAppLink(slot.date, slot.start, slot.end)
  }
  if (slot.status === 'occupied') {
    return slot.activityLink
  }
  return undefined
}
