const longDateFormatter = new Intl.DateTimeFormat('es-AR', {
  day: 'numeric',
  month: 'long',
  year: 'numeric',
})

/** Convierte "2026-11-25" a un Date local (sin corrimientos de zona horaria). */
export function parseSlotDate(date: string): Date {
  const [year, month, day] = date.split('-').map(Number)
  return new Date(year, month - 1, day)
}

/** Combina fecha y hora ("2026-11-25" + "14:00") en un Date local. */
export function parseSlotDateTime(date: string, time: string): Date {
  const [year, month, day] = date.split('-').map(Number)
  const [hours, minutes] = time.split(':').map(Number)
  return new Date(year, month - 1, day, hours, minutes, 0, 0)
}

/** "2026-11-25" → "25 de noviembre de 2026". */
export function formatLongDate(date: string): string {
  return longDateFormatter.format(parseSlotDate(date))
}

/** "2026-11-25" → "Miércoles 25 de noviembre". */
export function formatDayHeading(date: string): string {
  const value = parseSlotDate(date)
  const weekday = new Intl.DateTimeFormat('es-AR', { weekday: 'long' }).format(value)
  const dayMonth = new Intl.DateTimeFormat('es-AR', {
    day: 'numeric',
    month: 'long',
  }).format(value)

  return capitalize(`${weekday} ${dayMonth}`)
}

/** Fecha de hoy en formato YYYY-MM-DD, sin corrimientos de zona horaria. */
export function todayISO(): string {
  const now = new Date()
  const month = String(now.getMonth() + 1).padStart(2, '0')
  const day = String(now.getDate()).padStart(2, '0')
  return `${now.getFullYear()}-${month}-${day}`
}

/** Título legible para el encabezado del calendario. */
export function formatMonthTitle(date: Date): string {
  return capitalize(
    new Intl.DateTimeFormat('es-AR', { month: 'long', year: 'numeric' }).format(date),
  )
}

/**
 * Rango de la semana visible, con el fin exclusivo que usa FullCalendar.
 * Ej.: "23 – 29 de noviembre de 2026" o "30 de noviembre – 6 de diciembre de 2026".
 */
export function formatWeekRangeTitle(start: Date, endExclusive: Date): string {
  const end = new Date(endExclusive)
  end.setDate(end.getDate() - 1)

  const sameMonth =
    start.getMonth() === end.getMonth() && start.getFullYear() === end.getFullYear()

  const startText = new Intl.DateTimeFormat('es-AR', {
    day: 'numeric',
    ...(sameMonth ? {} : { month: 'long' }),
  }).format(start)

  const endText = new Intl.DateTimeFormat('es-AR', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  }).format(end)

  return `${startText} – ${endText}`
}

export function capitalize(text: string): string {
  return text.charAt(0).toUpperCase() + text.slice(1)
}
