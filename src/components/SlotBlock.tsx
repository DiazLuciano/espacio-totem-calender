import type { Slot } from '../types'
import { getSlotHref } from '../utils/slots'
import { ExternalLinkIcon } from './icons'

interface SlotBlockProps {
  slot: Slot
  /**
   * Versión mínima para la grilla mensual en mobile: solo la hora de inicio,
   * porque la celda mide ~45 px y el detalle completo se ve al tocar el día.
   */
  compact?: boolean
}

/*
 * FullCalendar envuelve el evento en un <a> cuando el turno tiene link, así que
 * el bloque NO debe incluir links propios (serían <a> anidados).
 */
const baseClass = 'flex h-full flex-col rounded-md border-l-[3px] text-left leading-tight'

const statusTone: Record<Slot['status'], string> = {
  free: 'border-emerald-600 bg-totem-green-soft text-emerald-950',
  occupied: 'border-stone-400 bg-stone-100 text-stone-800',
  maintenance: 'border-amber-400 bg-totem-amber-soft text-amber-950',
}

const statusLabel: Record<Slot['status'], string> = {
  free: 'Libre',
  occupied: 'Ocupado',
  maintenance: 'Mantenimiento',
}

const compactTone: Record<Slot['status'], string> = {
  free: 'bg-emerald-100 text-emerald-900',
  occupied: 'bg-stone-200/90 text-stone-700',
  maintenance: 'bg-amber-100 text-amber-900',
}

export function SlotBlock({ slot, compact = false }: SlotBlockProps) {
  const timeRange = `${slot.start}–${slot.end}`
  const href = getSlotHref(slot)
  const hasHref = Boolean(href)
  const activity = slot.activity ?? 'Ocupado'

  if (compact) {
    return (
      <span
        title={`${timeRange} · ${activity}${slot.note ? ` · ${slot.note}` : ''}`}
        className={`block truncate rounded-[3px] px-0.5 text-[8px] font-semibold leading-[13px] tabular-nums min-[360px]:px-1 min-[360px]:text-[9px] min-[360px]:leading-[14px] ${compactTone[slot.status]}`}
      >
        {slot.start}
      </span>
    )
  }

  return (
    <div
      title={slot.note}
      className={`${baseClass} gap-0.5 px-1 py-1 text-[11px] ${statusTone[slot.status]} ${
        hasHref ? 'cursor-pointer hover:brightness-[0.97]' : 'cursor-default'
      }`}
    >
      <span className="flex flex-wrap items-baseline gap-x-1 font-medium tabular-nums">
        <time dateTime={`${slot.date}T${slot.start}`}>{timeRange}</time>
        <span aria-hidden="true" className="opacity-50">
          ·
        </span>
        {slot.status === 'occupied' ? (
          slot.activityLink ? (
            <span className="inline-flex items-center gap-0.5 rounded-sm font-semibold underline decoration-current/40 underline-offset-2">
              {activity}
              <ExternalLinkIcon className="size-2.5 shrink-0" />
            </span>
          ) : (
            <span className="font-semibold">{activity}</span>
          )
        ) : (
          <span className="font-normal opacity-80">{statusLabel[slot.status]}</span>
        )}
      </span>
      {slot.note ? (
        <span className="line-clamp-1 text-[10px] opacity-70">{slot.note}</span>
      ) : null}
      {hasHref ? (
        <span className="sr-only">Abre el perfil de la actividad en una nueva pestaña.</span>
      ) : null}
    </div>
  )
}
