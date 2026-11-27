import { useMemo } from 'react'
import { CalendarView } from './components/CalendarView'
import { WhatsAppIcon } from './components/icons'
import { BUSINESS_NAME, WHATSAPP_DISPLAY } from './config'
import { loadSlots } from './utils/slots'
import { buildWhatsAppLink } from './utils/whatsapp'

export default function App() {
  const slots = useMemo(loadSlots, [])
  const whatsappHref = buildWhatsAppLink()

  return (
    <div className="flex min-h-screen flex-col bg-totem-cream">
      <header className="relative overflow-hidden bg-totem-ink text-white">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-20 -top-24 size-64 rounded-full bg-totem-orange/20 blur-3xl"
        />
        <div className="relative mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-4 px-4 py-5 sm:px-6 sm:py-7">
          <div className="flex items-center gap-4">
            <img
              src="/brand/logo-totem.png"
              alt="Espacio Totem"
              width={208}
              height={204}
              className="h-20 w-auto sm:h-24"
            />
            <div className="hidden sm:block">
              <p className="text-[10px] font-semibold uppercase tracking-[0.24em] text-totem-orange">
                Calendario de disponibilidad
              </p>
              <p className="mt-1 max-w-xs text-sm leading-snug text-white/60">
                Espacio para actividades de bajo impacto · Buenos Aires
              </p>
            </div>
          </div>

          <h1 className="sr-only">{BUSINESS_NAME} · Calendario de disponibilidad</h1>

          <a
            href={whatsappHref}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={`Escribinos por WhatsApp al ${WHATSAPP_DISPLAY}`}
            className="group inline-flex w-fit items-center gap-2.5 rounded-full border border-white/15 bg-white/5 px-3.5 py-2 text-xs font-medium text-white transition-colors hover:border-transparent hover:bg-[#25D366] hover:text-totem-ink sm:text-sm"
          >
            <WhatsAppIcon className="size-5 shrink-0 text-[#25D366] transition-colors group-hover:text-totem-ink" />
            <span className="tabular-nums">{WHATSAPP_DISPLAY}</span>
          </a>
        </div>
      </header>

      <main className="mx-auto w-full max-w-6xl flex-1 px-4 pb-12 pt-6 sm:px-6">
        <div className="rounded-2xl border border-totem-sand bg-white p-3 shadow-[0_1px_2px_rgba(46,42,36,0.04),0_18px_40px_-24px_rgba(46,42,36,0.25)] sm:p-5">
          <CalendarView slots={slots} />
        </div>
      </main>

      <footer className="mt-auto bg-totem-ink py-6 text-center">
        <img
          src="/brand/logo-totem-blanco.png"
          alt=""
          width={120}
          height={118}
          className="mx-auto h-10 w-auto opacity-90"
        />
        <p className="mt-2 text-xs text-white/55">
          {BUSINESS_NAME} · Calendario actualizado por el espacio
        </p>
      </footer>
    </div>
  )
}
