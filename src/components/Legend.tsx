interface LegendItem {
  label: string
  detail: string
  dotClass: string
}

const items: LegendItem[] = [
  {
    label: 'Libre',
    detail: '(consultar por WhatsApp)',
    dotClass: 'bg-emerald-500',
  },
  {
    label: 'Ocupado',
    detail: '(ver actividad)',
    dotClass: 'border border-stone-400 bg-stone-200',
  },
  {
    label: 'Mantenimiento',
    detail: '/ no disponible',
    dotClass: 'bg-amber-400',
  },
]

export function Legend() {
  return (
    <ul
      aria-label="Leyenda de colores del calendario"
      className="flex flex-wrap items-center gap-x-4 gap-y-2 text-xs text-stone-600 lg:justify-end"
    >
      {items.map((item) => (
        <li key={item.label} className="flex items-center gap-2">
          <span aria-hidden="true" className={`size-2.5 shrink-0 rounded-full ${item.dotClass}`} />
          <span>
            <span className="font-medium text-stone-700">{item.label}</span>{' '}
            <span className="text-stone-600">{item.detail}</span>
          </span>
        </li>
      ))}
    </ul>
  )
}
