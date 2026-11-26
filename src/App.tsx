import { useMemo } from 'react'
import { CalendarView } from './components/CalendarView'
import { Legend } from './components/Legend'
import { TotemMark } from './components/icons'
import { BUSINESS_NAME } from './config'
import { loadSlots } from './utils/slots'

export default function App() {
  const slots = useMemo(loadSlots, [])

  return (
    <div className="relative min-h-screen overflow-x-hidden">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 h-72 bg-[radial-gradient(60%_100%_at_50%_0%,#E8F0E2_0%,rgba(247,243,234,0)_72%)]"
      />

      <header className="relative mx-auto max-w-6xl px-4 pb-6 pt-10 sm:px-6 sm:pb-8 sm:pt-14">
        <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
          <div className="flex items-center gap-3.5">
            <span className="grid size-11 shrink-0 place-items-center rounded-2xl bg-totem-green text-totem-cream shadow-sm">
              <TotemMark className="size-6" />
            </span>
            <div>
              <p className="text-[10px] font-semibold uppercase tracking-[0.22em] text-totem-green">
                Calendario de disponibilidad
              </p>
              <h1 className="font-display text-3xl leading-tight text-totem-ink sm:text-4xl">
                {BUSINESS_NAME}
              </h1>
            </div>
          </div>

          <Legend />
        </div>
      </header>

      <main className="relative mx-auto max-w-6xl px-4 pb-16 sm:px-6">
        <div className="rounded-2xl border border-totem-sand bg-white p-3 shadow-[0_1px_2px_rgba(46,42,36,0.04),0_18px_40px_-24px_rgba(46,42,36,0.25)] sm:p-5">
          <CalendarView slots={slots} />
        </div>

        <div className="mt-6 rounded-2xl border border-totem-sand/70 bg-white/60 px-4 py-4 sm:px-5">
          <p className="text-sm leading-relaxed text-stone-600">
            Los turnos en gris están ocupados por emprendedores. Hacé clic en la actividad
            para conocer su perfil. Los turnos verdes están libres: escribinos por WhatsApp
            para reservar. La reserva se confirma cuando te respondemos.
          </p>
        </div>
      </main>

      <footer className="relative border-t border-totem-sand/70 py-6 text-center text-xs text-stone-600">
        <p>
          {BUSINESS_NAME} · Calendario actualizado por el espacio
        </p>
      </footer>
    </div>
  )
}
