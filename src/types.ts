export const SLOT_STATUSES = ['free', 'occupied', 'maintenance'] as const

export type SlotStatus = (typeof SLOT_STATUSES)[number]

/** Turno ya validado y normalizado, listo para usar en la UI. */
export interface Slot {
  id: string
  /** Fecha en formato YYYY-MM-DD. */
  date: string
  /** Hora de inicio en formato HH:mm (24 h). */
  start: string
  /** Hora de fin en formato HH:mm (24 h). */
  end: string
  status: SlotStatus
  activity?: string
  activityLink?: string
  note?: string
}

/** Forma "cruda" de un turno tal como lo escribe Decap CMS en slots.json. */
export interface RawSlot {
  date?: string
  start?: string
  end?: string
  status?: string
  activity?: string
  activityLink?: string
  note?: string
}
