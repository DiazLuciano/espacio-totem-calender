import type { ReactNode } from 'react'
import type { Slot } from '../types'
import { formatLongDate } from '../utils/date'
import { getSlotHref } from '../utils/slots'
import { ExternalLinkIcon } from './icons'

interface SlotBlockProps {
  slot: Slot
  /** En la vista agenda (mobile/tablet) hay más espacio, así que agrandamos el texto. */
  comfortable?: boolean
}

/*
 * En las vistas mes/semana FullCalendar ya envuelve cada evento en un <a>,
 * así que el bloque NO debe incluir links (serían <a> anidados).
 * En la vista agenda (lista) el <a> lo agregamos acá.
 */
const baseClass = 'flex h-full flex-col rounded-md border-l-[3px] text-left leading-tight'

interface SlotWrapperProps {
  slot: Slot
  href?: string
  className: string
  children: ReactNode
}

function SlotWrapper({ slot, href, className, children }: SlotWrapperProps) {
  if (href) {
    return (
      <a
        href={href}
        target="_blank"
        rel="noopener noreferrer"
        title={slot.note}
        className={className}
      >
        {children}
      </a>
    )
  }

  return (
    <div title={slot.note} className={className}>
      {children}
    </div>
  )
}

/**
 * Bloque de un turno ocupado. CalendarView filtra los turnos antes de armar
 * los eventos, así que este componente solo recibe slots con status "occupied".
 */
export function SlotBlock({ slot, comfortable = false }: SlotBlockProps) {
  const timeRange = `${slot.start}–${slot.end}`
  const blockClass = comfortable
    ? `${baseClass} gap-1 px-2 py-1.5 text-xs`
    : `${baseClass} gap-0.5 px-1 py-1 text-[11px]`
  const metaClass = comfortable ? 'text-[11px]' : 'text-[10px]'
  const hasHref = Boolean(getSlotHref(slot))
  const href = comfortable ? getSlotHref(slot) : undefined
  // Texto extra para lectores de pantalla: el nombre accesible incluye el texto
  // visible del bloque y este contexto adicional.
  const linkHint = hasHref ? (
    <span className="sr-only">{formatLongDate(slot.date)}. Abre en una nueva pestaña.</span>
  ) : null

  const activity = slot.activity ?? 'Ocupado'

  return (
    <SlotWrapper
      slot={slot}
      href={href}
      className={`${blockClass} border-stone-400 bg-stone-100 text-stone-800 transition-colors ${
        hasHref ? 'group cursor-pointer hover:bg-stone-200/70' : 'cursor-default'
      }`}
    >
      <span className="flex flex-wrap items-baseline gap-x-1 font-medium tabular-nums">
        <time dateTime={`${slot.date}T${slot.start}`}>{timeRange}</time>
        <span aria-hidden="true" className="text-stone-400">
          ·
        </span>
        {slot.activityLink ? (
          <span className="inline-flex items-center gap-0.5 rounded-sm font-semibold text-stone-900 underline decoration-stone-400/60 underline-offset-2 group-hover:text-totem-green group-hover:decoration-totem-green/50">
            {activity}
            <ExternalLinkIcon className={comfortable ? 'size-3 shrink-0' : 'size-2.5 shrink-0'} />
          </span>
        ) : (
          <span className="font-semibold text-stone-700">{activity}</span>
        )}
      </span>
      {slot.note ? (
        <span className={`line-clamp-1 text-stone-600 ${metaClass}`}>{slot.note}</span>
      ) : null}
      {linkHint}
    </SlotWrapper>
  )
}
