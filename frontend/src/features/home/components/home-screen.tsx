import { useEffect, useState } from 'react'
import { usePrintyApp } from '../../../app/use-printy-app'
import { publicPrinterApi } from '../../catalog/data/public-printer-api'
import type { PublicPrinter } from '../../catalog/model/printer'
import { errorMessage } from '../../../shared/api/http'
import { Icon } from '../../../shared/ui/icon'
import { SectionHeading } from '../../../shared/ui/section-heading'

export function HomeScreen() {
  const { navigate } = usePrintyApp()
  const [query, setQuery] = useState('')
  const [printers, setPrinters] = useState<PublicPrinter[]>([])
  const [loadingPrinters, setLoadingPrinters] = useState(true)
  const [printerError, setPrinterError] = useState('')

  useEffect(() => {
    let active = true
    publicPrinterApi.list().then((result) => {
      if (active) setPrinters(result)
    }).catch((error: unknown) => {
      if (active) setPrinterError(errorMessage(error))
    }).finally(() => {
      if (active) setLoadingPrinters(false)
    })
    return () => { active = false }
  }, [])

  const normalizedQuery = query.trim().toLowerCase()
  const visiblePrinters = normalizedQuery
    ? printers.filter((printer) => `${printer.name} ${printer.description ?? ''} ${printer.branches.map((branch) => `${branch.address} ${branch.city} ${branch.province ?? ''}`).join(' ')}`.toLowerCase().includes(normalizedQuery))
    : printers.slice(0, 2)

  return (
    <div className="space-y-6 px-4 pb-7 pt-4">
      <label className="flex h-11 items-center gap-2 rounded-full bg-ink px-4 text-cream">
        <span className="sr-only">Buscar imprentas</span>
        <input
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          placeholder="Buscar imprentas"
          className="min-w-0 flex-1 bg-transparent text-xs outline-none placeholder:text-cream/55"
        />
        <Icon name="search" size={16} className="text-rose" />
      </label>

      <section aria-label="Empezar a imprimir" className="grid grid-cols-2 gap-3">
        <button type="button" onClick={() => navigate('printers')} className="group flex min-h-[118px] flex-col justify-between rounded-[24px] bg-olive p-4 text-left text-ink transition hover:-translate-y-0.5">
          <span className="grid size-9 place-items-center rounded-full bg-ink/10"><Icon name="store" size={19} /></span>
          <span><span className="block text-lg font-extrabold tracking-tight">Imprentas</span><span className="text-[11px] text-ink/65">Cerca tuyo</span></span>
        </button>
        <button type="button" onClick={() => navigate('formats')} className="group flex min-h-[118px] flex-col justify-between rounded-[24px] bg-red-brand p-4 text-left text-cream transition hover:-translate-y-0.5">
          <span className="grid size-9 place-items-center rounded-full bg-white/10"><Icon name="grid" size={18} /></span>
          <span><span className="block text-lg font-extrabold tracking-tight">Formatos</span><span className="text-[11px] text-cream/65">Elegí qué imprimir</span></span>
        </button>
      </section>

      <section>
        <SectionHeading title="Imprentas cerca tuyo" action={<button type="button" onClick={() => navigate('printers')} className="text-xs font-bold text-forest">Ver todas</button>} />
        <div className="space-y-2">
          {loadingPrinters ? <p className="rounded-2xl bg-[#eee9d3] p-4 text-sm text-ink/60">Buscando imprentas…</p> : null}
          {printerError ? <p role="alert" className="rounded-2xl bg-red-100 p-4 text-sm text-red-900">No pudimos cargar las imprentas. {printerError}</p> : null}
          {!loadingPrinters && !printerError ? visiblePrinters.map((printer) => <PublicPrinterCard key={printer.id} printer={printer} />) : null}
          {!loadingPrinters && !printerError && !visiblePrinters.length ? <p className="rounded-2xl bg-[#eee9d3] p-4 text-sm text-ink/60">{query ? 'No encontramos imprentas con esa búsqueda.' : 'Todavía no hay imprentas registradas.'}</p> : null}
        </div>
      </section>

      <section className="rounded-[25px] bg-ink p-4 text-cream">
        <div className="mb-3 flex items-center gap-2">
          <span className="grid size-8 place-items-center rounded-full bg-olive text-forest"><Icon name="spark" size={17} /></span>
          <p className="text-xs font-semibold text-cream/75">Una mano para elegir</p>
        </div>
        <h2 className="font-display text-[19px] font-bold leading-tight">¿Sabés qué formato querés?</h2>
        <p className="mt-1 text-xs leading-relaxed text-cream/60">Podés empezar por una medida o pedirle ayuda a PrintyBot.</p>
        <button type="button" onClick={() => navigate('assistant')} className="mt-4 inline-flex items-center gap-2 rounded-full bg-rose px-4 py-2.5 text-xs font-bold text-ink">
          Consultar al bot <Icon name="arrow" size={14} />
        </button>
      </section>
    </div>
  )
}

function PublicPrinterCard({ printer }: { printer: PublicPrinter }) {
  return (
    <article className="rounded-2xl bg-ink px-3 py-3 text-cream">
      <div className="flex items-start gap-3">
        <span className="grid size-11 shrink-0 place-items-center rounded-full bg-olive text-[10px] font-extrabold text-ink">IMP</span>
        <div className="min-w-0 flex-1">
          <h3 className="truncate text-sm font-semibold">{printer.name}</h3>
          {printer.description ? <p className="mt-1 text-[11px] leading-relaxed text-cream/65">{printer.description}</p> : null}
          {printer.branches.length ? <div className="mt-2 space-y-1">
            {printer.branches.slice(0, 2).map((branch) => <p key={branch.id} className="flex items-start gap-1 text-[10px] text-cream/75"><Icon name="pin" size={12} className="mt-0.5 shrink-0 text-rose" /><span>{branch.name}: {branch.address}, {branch.city}{branch.province ? `, ${branch.province}` : ''}</span></p>)}
            {printer.branches.length > 2 ? <p className="text-[10px] text-cream/55">y {printer.branches.length - 2} sucursales más</p> : null}
          </div> : <p className="mt-2 text-[10px] text-cream/50">Sin sucursales publicadas</p>}
          {printer.email || printer.phone ? <p className="mt-2 text-[10px] text-olive">{[printer.email, printer.phone].filter(Boolean).join(' · ')}</p> : null}
        </div>
        <span className="shrink-0 rounded-lg bg-olive/20 px-2 py-1 text-[10px] font-semibold text-olive">{printer.branches.length} suc. </span>
      </div>
    </article>
  )
}
