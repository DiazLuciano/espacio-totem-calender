import { useCallback, useEffect, useMemo, useRef, useState, type MouseEvent } from 'react'
import FullCalendar from '@fullcalendar/react'
import dayGridPlugin from '@fullcalendar/daygrid'
import timeGridPlugin from '@fullcalendar/timegrid'
import esLocale from '@fullcalendar/core/locales/es'
import type {
  DatesSetArg,
  EventContentArg,
  EventInput,
  EventMountArg,
} from '@fullcalendar/core'
import type { Slot } from '../types'
import {
  capitalize,
  formatMonthTitle,
  formatWeekRangeTitle,
  parseSlotDate,
  parseSlotDateTime,
} from '../utils/date'
import { getSlotHref } from '../utils/slots'
import { useMediaQuery } from '../hooks/useMediaQuery'
import { ChevronLeftIcon, ChevronRightIcon } from './icons'
import { SlotBlock } from './SlotBlock'
import { DayDetail } from './DayDetail'

type DesktopView = 'month' | 'week'
type CalendarViewName = 'dayGridMonth' | 'timeGridWeek'

interface CalendarViewProps {
  slots: Slot[]
}

const statusLabel: Record<Slot['status'], string> = {
  free: 'Libre',
  occupied: 'Ocupado',
  maintenance: 'Mantenimiento',
}

function buildEvents(slots: Slot[]): EventInput[] {
  return slots.map((slot) => {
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
  const calendarWrapRef = useRef<HTMLDivElement | null>(null)
  const detailRef = useRef<HTMLDivElement | null>(null)
  const isMobile = useMediaQuery('(max-width: 1023px)')
  const [desktopView, setDesktopView] = useState<DesktopView>('month')
  const [selectedDate, setSelectedDate] = useState<string | null>(null)
  const [title, setTitle] = useState(() => formatMonthTitle(new Date()))

  // En mobile la grilla mensual completa reemplaza a la vista agenda: se ven
  // todos los días del mes y el detalle de horarios aparece al tocar un día.
  const activeView: CalendarViewName = isMobile
    ? 'dayGridMonth'
    : desktopView === 'week'
      ? 'timeGridWeek'
      : 'dayGridMonth'

  const events = useMemo(() => buildEvents(slots), [slots])

  // En mobile el calendario cambia de vista y vuelve a grilla en desktop.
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

    // Si el día elegido quedó fuera del período visible, se limpia el detalle.
    setSelectedDate((current) => {
      if (!current) return current
      const day = parseSlotDate(current)
      return day >= arg.view.activeStart && day < arg.view.activeEnd ? current : null
    })
  }, [])

  const handleDateClick = useCallback((event: MouseEvent<HTMLDivElement>) => {
    if (!isMobile) return
    const cell = (event.target as HTMLElement).closest<HTMLElement>('.fc-daygrid-day')
    const date = cell?.dataset.date
    if (date) setSelectedDate(date)
  }, [isMobile])

  // FullCalendar no expone un hook de selección sin el plugin interaction:
  // marcamos la celda elegida directamente en el DOM.
  useEffect(() => {
    const root = calendarWrapRef.current
    if (!root) return

    root.querySelectorAll('.totem-day-selected').forEach((el) => {
      el.classList.remove('totem-day-selected')
    })
    if (!selectedDate) return

    root
      .querySelector(`.fc-daygrid-day[data-date="${selectedDate}"]`)
      ?.classList.add('totem-day-selected')
  }, [selectedDate, title])

  // Al tocar un día, el detalle queda debajo de la grilla: lo acercamos.
  useEffect(() => {
    if (!isMobile || !selectedDate) return
    detailRef.current?.scrollIntoView({ behavior: 'smooth', block: 'nearest' })
  }, [isMobile, selectedDate])

  const renderEventContent = useCallback(
    (arg: EventContentArg) => {
      // `extendedProps` no está tipado por FullCalendar; el slot lo cargamos nosotros.
      const slot = arg.event.extendedProps.slot as Slot | undefined
      if (!slot) return null
      return (
        <SlotBlock slot={slot} compact={isMobile && arg.view.type === 'dayGridMonth'} />
      )
    },
    [isMobile],
  )

  const handleEventDidMount = useCallback((arg: EventMountArg) => {
    const slot = arg.event.extendedProps.slot as Slot | undefined
    if (!slot) return

    const anchor = arg.el instanceof HTMLAnchorElement ? arg.el : arg.el.querySelector('a')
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
          <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-totem-orange-ink">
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
              className="grid size-9 place-items-center rounded-full text-stone-600 transition-colors hover:bg-totem-cream hover:text-totem-ink focus-visible:ring-2 focus-visible:ring-totem-orange sm:size-8"
            >
              <ChevronLeftIcon className="size-4" />
            </button>
            <button
              type="button"
              onClick={goToToday}
              className="h-9 rounded-full px-3 text-xs font-semibold text-totem-orange-ink transition-colors hover:bg-totem-cream focus-visible:ring-2 focus-visible:ring-totem-orange sm:h-8"
            >
              Hoy
            </button>
            <button
              type="button"
              onClick={goToNext}
              aria-label={`${capitalize(period)} siguiente`}
              className="grid size-9 place-items-center rounded-full text-stone-600 transition-colors hover:bg-totem-cream hover:text-totem-ink focus-visible:ring-2 focus-visible:ring-totem-orange sm:size-8"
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
                className={`h-8 rounded-full px-3 text-xs font-medium transition-colors focus-visible:ring-2 focus-visible:ring-totem-orange ${
                  desktopView === view
                    ? 'bg-totem-ink text-white'
                    : 'text-stone-600 hover:bg-totem-cream hover:text-totem-ink'
                }`}
              >
                {view === 'month' ? 'Mes' : 'Semana'}
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className="pt-4" ref={calendarWrapRef} onClick={handleDateClick}>
        <FullCalendar
          ref={calendarRef}
          plugins={[dayGridPlugin, timeGridPlugin]}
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
        <div ref={detailRef}>
          <DayDetail date={selectedDate} slots={slots} />
        </div>
      ) : null}
    </div>
  )
}
