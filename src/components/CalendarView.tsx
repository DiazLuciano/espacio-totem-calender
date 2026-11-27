import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import FullCalendar from '@fullcalendar/react'
import dayGridPlugin from '@fullcalendar/daygrid'
import timeGridPlugin from '@fullcalendar/timegrid'
import listPlugin from '@fullcalendar/list'
import esLocale from '@fullcalendar/core/locales/es'
import type { DatesSetArg, EventContentArg, EventInput, EventMountArg } from '@fullcalendar/core'
import type { Slot } from '../types'
import {
  capitalize,
  formatMonthTitle,
  formatWeekRangeTitle,
  parseSlotDateTime,
} from '../utils/date'
import { getSlotHref } from '../utils/slots'
import { useMediaQuery } from '../hooks/useMediaQuery'
import { ChevronLeftIcon, ChevronRightIcon } from './icons'
import { SlotBlock } from './SlotBlock'

type DesktopView = 'month' | 'week'
type CalendarViewName = 'dayGridMonth' | 'timeGridWeek' | 'listMonth'

interface CalendarViewProps {
  slots: Slot[]
}

const statusLabel: Record<Slot['status'], string> = {
  free: 'Libre',
  occupied: 'Ocupado',
  maintenance: 'Mantenimiento',
}

function renderEventContent(arg: EventContentArg) {
  // `extendedProps` no está tipado por FullCalendar; el slot lo cargamos nosotros.
  const slot = arg.event.extendedProps.slot as Slot | undefined
  if (!slot) return null
  return <SlotBlock slot={slot} comfortable={arg.view.type === 'listMonth'} />
}

function buildEvents(slots: Slot[]): EventInput[] {
  // El calendario público solo muestra turnos ocupados: free y maintenance no se renderizan.
  return slots
    .filter((slot) => slot.status === 'occupied')
    .map((slot) => {
      const url = getSlotHref(slot)

      return {
        id: slot.id,
        title: `${slot.start}–${slot.end} · ${slot.activity ?? statusLabel[slot.status]}`,
        start: parseSlotDateTime(slot.date, slot.start),
        end: parseSlotDateTime(slot.date, slot.end),
        allDay: false,
        // FullCalendar envuelve el evento en un <a> cuando hay url: así el bloque
        // entero es clickeable y podemos abrirlo en una pestaña nueva sin anidar links.
        ...(url ? { url } : {}),
        extendedProps: { slot },
      }
    })
}

export function CalendarView({ slots }: CalendarViewProps) {
  const calendarRef = useRef<FullCalendar | null>(null)
  const isMobile = useMediaQuery('(max-width: 1023px)')
  const [desktopView, setDesktopView] = useState<DesktopView>('month')
  const [title, setTitle] = useState(() => formatMonthTitle(new Date()))

  const activeView: CalendarViewName = isMobile
    ? 'listMonth'
    : desktopView === 'week'
      ? 'timeGridWeek'
      : 'dayGridMonth'

  const events = useMemo(() => buildEvents(slots), [slots])

  // En mobile el calendario pasa a vista agenda (lista) y vuelve a grilla en desktop.
  useEffect(() => {
    const api = calendarRef.current?.getApi()
    if (!api || api.view.type === activeView) return
    api.changeView(activeView, api.getDate())
  }, [activeView])

  const handleDatesSet = useCallback((arg: DatesSetArg) => {
    const nextTitle =
      arg.view.type === 'timeGridWeek'
        ? formatWeekRangeTitle(arg.view.activeStart, arg.view.activeEnd)
        : arg.view.title
    setTitle(capitalize(nextTitle))
  }, [])

  const handleEventDidMount = useCallback((arg: EventMountArg) => {
    const slot = arg.event.extendedProps.slot as Slot | undefined
    if (!slot) return

    const anchor =
      arg.el instanceof HTMLAnchorElement ? arg.el : arg.el.querySelector('a')
    if (!anchor) return

    anchor.setAttribute('target', '_blank')
    anchor.setAttribute('rel', 'noopener noreferrer')
  }, [])

  const goToPrevious = () => calendarRef.current?.getApi().prev()
  const goToNext = () => calendarRef.current?.getApi().next()
  const goToToday = () => calendarRef.current?.getApi().today()

  const period = activeView === 'timeGridWeek' ? 'semana' : 'mes'

  return (
    <div className="totem-calendar">
      <div className="flex flex-col gap-4 border-b border-totem-sand/80 pb-4 lg:flex-row lg:items-end lg:justify-between">
        <div>
          <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-totem-green">
            Disponibilidad
          </p>
          <h2
            aria-live="polite"
            className="mt-0.5 font-display text-2xl leading-tight text-totem-ink sm:text-[28px]"
          >
            {title}
          </h2>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="flex items-center gap-1 rounded-full border border-totem-sand bg-white p-1 shadow-sm">
            <button
              type="button"
              onClick={goToPrevious}
              aria-label={`${capitalize(period)} anterior`}
              className="grid size-9 place-items-center rounded-full text-stone-600 transition-colors hover:bg-totem-cream hover:text-totem-ink focus-visible:ring-2 focus-visible:ring-totem-green sm:size-8"
            >
              <ChevronLeftIcon className="size-4" />
            </button>
            <button
              type="button"
              onClick={goToToday}
              className="h-9 rounded-full px-3 text-xs font-semibold text-totem-green transition-colors hover:bg-totem-green-soft focus-visible:ring-2 focus-visible:ring-totem-green sm:h-8"
            >
              Hoy
            </button>
            <button
              type="button"
              onClick={goToNext}
              aria-label={`${capitalize(period)} siguiente`}
              className="grid size-9 place-items-center rounded-full text-stone-600 transition-colors hover:bg-totem-cream hover:text-totem-ink focus-visible:ring-2 focus-visible:ring-totem-green sm:size-8"
            >
              <ChevronRightIcon className="size-4" />
            </button>
          </div>

          <div
            role="group"
            aria-label="Vista del calendario"
            className="hidden items-center gap-1 rounded-full border border-totem-sand bg-white p-1 shadow-sm lg:flex"
          >
            {(['month', 'week'] as const).map((view) => (
              <button
                key={view}
                type="button"
                onClick={() => setDesktopView(view)}
                aria-pressed={desktopView === view}
                className={`h-8 rounded-full px-3 text-xs font-medium transition-colors focus-visible:ring-2 focus-visible:ring-totem-green ${
                  desktopView === view
                    ? 'bg-totem-green text-white'
                    : 'text-stone-600 hover:bg-totem-cream hover:text-totem-ink'
                }`}
              >
                {view === 'month' ? 'Mes' : 'Semana'}
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className="pt-4">
        <FullCalendar
          ref={calendarRef}
          plugins={[dayGridPlugin, timeGridPlugin, listPlugin]}
          initialView={activeView}
          locale={esLocale}
          firstDay={1}
          headerToolbar={false}
          footerToolbar={false}
          height={activeView === 'timeGridWeek' ? 640 : 'auto'}
          events={events}
          eventContent={renderEventContent}
          eventDidMount={handleEventDidMount}
          datesSet={handleDatesSet}
          dayMaxEvents={false}
          fixedWeekCount={false}
          eventDisplay="block"
          allDaySlot={false}
          slotMinTime="07:00:00"
          slotMaxTime="23:00:00"
          scrollTime="09:00:00"
          nowIndicator
          noEventsText="No hay turnos cargados para este período"
          slotLabelFormat={{ hour: '2-digit', minute: '2-digit', hour12: false }}
          eventTimeFormat={{ hour: '2-digit', minute: '2-digit', hour12: false }}
        />
      </div>

      {isMobile ? (
        <p className="mt-3 text-center text-[11px] leading-snug text-stone-500">
          Vista de agenda · turnos agrupados por día
        </p>
      ) : null}
    </div>
  )
}
