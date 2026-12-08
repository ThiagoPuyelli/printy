import { useMemo, useState } from 'react'
import { usePrintyApp } from '../../../app/use-printy-app'
import { printerRepository } from '../data/printer.repository'
import type { Printer } from '../model/printer'
import { Icon } from '../../../shared/ui/icon'
import { PrinterCard } from './printer-card'
import { SectionHeading } from '../../../shared/ui/section-heading'

type SortBy = 'cercanía' | 'precio' | 'calificación' | 'tiempo'

const sortOptions: { label: SortBy; icon: 'pin' | 'wallet' | 'star' | 'clock' }[] = [
  { label: 'cercanía', icon: 'pin' },
  { label: 'precio', icon: 'wallet' },
  { label: 'tiempo', icon: 'clock' },
  { label: 'calificación', icon: 'star' },
]

function sortPrinters(printers: Printer[], sortBy: SortBy) {
  const copy = [...printers]
  if (sortBy === 'precio') return copy.sort((a, b) => a.price - b.price)
  if (sortBy === 'tiempo') return copy.sort((a, b) => a.minutes - b.minutes)
  if (sortBy === 'calificación') return copy.sort((a, b) => b.rating - a.rating)
  return copy.sort((a, b) => a.distance - b.distance)
}

export function PrintersScreen() {
  const { navigate, selectPrinter } = usePrintyApp()
  const [query, setQuery] = useState('')
  const [sortBy, setSortBy] = useState<SortBy>('cercanía')
  const printers = useMemo(() => {
    const normalized = query.trim().toLowerCase()
    const filtered = printerRepository.list().filter((printer) => `${printer.name} ${printer.address}`.toLowerCase().includes(normalized))
    return sortPrinters(filtered, sortBy)
  }, [query, sortBy])

  return (
    <div className="space-y-5 px-4 pb-7 pt-5">
      <div>
        <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-ink/45">Gráficas / imprentas que realizan el trabajo</p>
        <h1 className="mt-1 font-display text-[28px] font-extrabold tracking-[-0.05em]">Busca imprentas</h1>
      </div>
      <label className="flex h-11 items-center gap-2 rounded-full bg-ink px-4 text-cream">
        <span className="sr-only">Buscar imprentas</span>
        <input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Nombre o dirección" className="min-w-0 flex-1 bg-transparent text-xs outline-none placeholder:text-cream/55" />
        <Icon name="search" size={16} className="text-rose" />
      </label>
      <div className="grid grid-cols-4 gap-2" aria-label="Ordenar imprentas">
        {sortOptions.map((option) => (
          <button key={option.label} type="button" onClick={() => setSortBy(option.label)} aria-pressed={sortBy === option.label} className={`flex min-h-[44px] flex-col items-center justify-center gap-1 rounded-xl text-[9px] font-semibold capitalize ${sortBy === option.label ? 'bg-rose text-ink' : 'bg-ink text-cream'}`}>
            <Icon name={option.icon} size={14} />{option.label}
          </button>
        ))}
      </div>
      <section>
        <SectionHeading title="Imprentas cerca tuyo" />
        <div className="space-y-2">
          {printers.map((printer) => <PrinterCard key={printer.id} printer={printer} onClick={() => { selectPrinter(printer.id); navigate('printer-detail') }} />)}
          {!printers.length ? <p className="rounded-2xl bg-[#eee9d3] p-4 text-sm text-ink/60">No encontramos imprentas con ese nombre.</p> : null}
        </div>
      </section>
    </div>
  )
}
