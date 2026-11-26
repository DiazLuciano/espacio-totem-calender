import type { ReactNode } from 'react'
import type { Slot } from '../types'
import { formatLongDate } from '../utils/date'
import { getSlotHref } from '../utils/slots'
import { ExternalLinkIcon, WhatsAppIcon } from './icons'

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

  if (slot.status === 'free') {
    return (
      <SlotWrapper
        slot={slot}
        href={href}
        className={`${blockClass} group border-emerald-600 bg-totem-green-soft text-emerald-950 transition-colors hover:bg-[#DCEAD8] ${
          hasHref ? 'cursor-pointer' : ''
        }`}
      >
        <span className="flex flex-wrap items-baseline gap-x-1 font-semibold tabular-nums">
          <time dateTime={`${slot.date}T${slot.start}`}>{timeRange}</time>
          <span className="font-normal text-emerald-700">· Libre</span>
        </span>
        <span
          className={`inline-flex items-center gap-0.5 font-semibold text-emerald-800 transition-colors group-hover:text-emerald-950 ${metaClass}`}
        >
          <WhatsAppIcon className={comfortable ? 'size-3.5 shrink-0' : 'size-3 shrink-0'} />
          Consultar por WhatsApp
        </span>
        {linkHint}
      </SlotWrapper>
    )
  }

  if (slot.status === 'maintenance') {
    return (
      <SlotWrapper
        slot={slot}
        className={`${blockClass} cursor-default border-amber-400 bg-totem-amber-soft text-amber-950`}
      >
        <span className="flex flex-wrap items-baseline gap-x-1 font-semibold tabular-nums">
          <time dateTime={`${slot.date}T${slot.start}`}>{timeRange}</time>
          <span className="font-normal text-amber-800">· Mantenimiento</span>
        </span>
        {slot.note ? (
          <span className={`line-clamp-1 text-amber-900 ${metaClass}`}>{slot.note}</span>
        ) : null}
      </SlotWrapper>
    )
  }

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
