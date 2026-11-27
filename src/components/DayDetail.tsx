import type { Slot } from '../types'
import { formatDayHeading } from '../utils/date'
import { ExternalLinkIcon } from './icons'

interface DayDetailProps {
  /** Día seleccionado en formato YYYY-MM-DD, o null si todavía no eligió uno. */
  date: string | null
  /** Todos los turnos; el componente filtra los del día seleccionado. */
  slots: Slot[]
}

const dotClass: Record<Slot['status'], string> = {
  free: 'bg-emerald-500',
  occupied: 'bg-stone-400',
  maintenance: 'bg-amber-400',
}

const rowTone: Record<Slot['status'], string> = {
  free: 'text-emerald-900',
  occupied: 'text-stone-800',
  maintenance: 'text-amber-900',
}

/**
 * Detalle de un día para mobile: la grilla mensual muestra solo la hora de
 * inicio, y acá se lee el turno completo con la actividad y su link.
 */
export function DayDetail({ date, slots }: DayDetailProps) {
  if (!date) {
    return (
      <div className="mt-3 rounded-xl border border-dashed border-totem-sand bg-white/70 px-4 py-5 text-center text-xs text-stone-500">
        Tocá un día del calendario para ver sus horarios.
      </div>
    )
  }

  const daySlots = slots.filter((slot) => slot.date === date)

  return (
    <section
      aria-live="polite"
      aria-label={`Turnos del ${formatDayHeading(date)}`}
      className="mt-3 rounded-xl border border-totem-sand bg-white/80 p-3"
    >
      <h3 className="mb-2 px-1 font-display text-sm text-totem-ink">{formatDayHeading(date)}</h3>

      {daySlots.length === 0 ? (
        <p className="px-1 pb-1 text-xs text-stone-500">Sin turnos cargados para este día.</p>
      ) : (
        <ul className="flex flex-col">
          {daySlots.map((slot) => (
            <li
              key={slot.id}
              className="flex items-center justify-between gap-3 rounded-lg px-1.5 py-2 odd:bg-totem-cream/70"
            >
              <span className="flex min-w-0 items-center gap-2">
                <span
                  aria-hidden="true"
                  className={`size-2 shrink-0 rounded-full ${dotClass[slot.status]}`}
                />
                <span className={`text-xs font-semibold tabular-nums ${rowTone[slot.status]}`}>
                  {slot.start}–{slot.end}
                </span>
              </span>

              {slot.status === 'occupied' ? (
                slot.activityLink ? (
                  <a
                    href={slot.activityLink}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex min-w-0 items-center gap-1 text-right text-xs font-medium text-stone-900 underline decoration-stone-300 underline-offset-2 hover:text-totem-orange-ink"
                  >
                    <span className="truncate">{slot.activity ?? 'Ocupado'}</span>
                    <ExternalLinkIcon className="size-3 shrink-0" />
                  </a>
                ) : (
                  <span className="min-w-0 truncate text-right text-xs font-medium text-stone-800">
                    {slot.activity ?? 'Ocupado'}
                  </span>
                )
              ) : (
                <span className={`text-xs ${rowTone[slot.status]}`}>
                  {slot.status === 'free' ? 'Libre' : 'Mantenimiento'}
                  {slot.note ? ` · ${slot.note}` : ''}
                </span>
              )}
            </li>
          ))}
        </ul>
      )}
    </section>
  )
}
