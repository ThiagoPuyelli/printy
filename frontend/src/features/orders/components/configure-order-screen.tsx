import { usePrintyApp } from '../../../app/use-printy-app'
import { printerRepository } from '../../catalog/data/printer.repository'
import { formatCurrency } from '../../../shared/lib/format-currency'
import { Button } from '../../../shared/ui/button'
import { Icon } from '../../../shared/ui/icon'
import { PrinterCard } from '../../catalog/components/printer-card'
import { SectionHeading } from '../../../shared/ui/section-heading'

function QuantityControl({ value, onChange, label }: { value: number; onChange: (value: number) => void; label: string }) {
  return (
    <div className="flex h-10 items-center justify-between rounded-xl bg-rose/75 px-3 text-xs">
      <span className="font-semibold">{label}</span>
      <div className="flex items-center gap-3 rounded-full bg-cream px-2 py-1">
        <button type="button" aria-label={`Restar ${label.toLowerCase()}`} onClick={() => onChange(Math.max(1, value - 1))} className="grid size-5 place-items-center rounded-full bg-ink text-cream"><Icon name="minus" size={12} /></button>
        <span className="min-w-5 text-center font-bold">{value}</span>
        <button type="button" aria-label={`Sumar ${label.toLowerCase()}`} onClick={() => onChange(value + 1)} className="grid size-5 place-items-center rounded-full bg-ink text-cream"><Icon name="plus" size={12} /></button>
      </div>
    </div>
  )
}

function FilePicker() {
  const { order, addFiles, removeFile } = usePrintyApp()
  if (!order) return null
  const multiple = order.flow === 'promo'

  return (
    <section>
      <SectionHeading title="Subir archivos" />
      <label htmlFor="print-files" className="flex min-h-[104px] cursor-pointer flex-col items-center justify-center rounded-[22px] border border-dashed border-forest/35 bg-[#eee9d3] px-4 text-center transition hover:border-forest hover:bg-[#e9e3cf]">
        <span className="mb-2 grid size-9 place-items-center rounded-full bg-rose text-ink"><Icon name="upload" size={18} /></span>
        <span className="text-xs font-bold">Elegir {multiple ? 'uno o más archivos' : 'un archivo'}</span>
      </label>
      <input id="print-files" type="file" accept={order.flow === 'assistant' ? '.pdf' : undefined} multiple={multiple} onChange={(event) => { if (event.currentTarget.files) addFiles(event.currentTarget.files); event.currentTarget.value = '' }} className="sr-only" />
      {order.uploadedFiles.length ? (
        <ul className="mt-2 space-y-2">
          {order.uploadedFiles.map((file, index) => (
            <li key={`${file.name}-${file.lastModified}-${index}`} className="flex items-center gap-2 rounded-xl bg-ink px-3 py-2 text-cream">
              <Icon name="file" size={16} className="shrink-0 text-olive" />
              <span className="min-w-0 flex-1 truncate text-[11px]">{file.name}</span>
              <button type="button" aria-label={`Quitar ${file.name}`} onClick={() => removeFile(index)} className="grid size-7 place-items-center rounded-full hover:bg-white/10"><Icon name="trash" size={14} /></button>
            </li>
          ))}
        </ul>
      ) : null}
    </section>
  )
}

function Specifications() {
  const { order, updateOrder } = usePrintyApp()
  if (!order) return null
  const isPromo = order.flow === 'promo'
  const isRepeat = order.flow === 'repeat'

  return (
    <section>
      <SectionHeading title="Detalles de impresión" />
      <div className="space-y-4">
        <QuantityControl label="Cantidad" value={order.copies} onChange={(copies) => updateOrder({ copies })} />
        <label className="block text-xs font-semibold">
          ¿Cuántas páginas?
          <input type="number" min={1} value={order.pages} onChange={(event) => updateOrder({ pages: Math.max(1, Number(event.target.value) || 1) })} className="mt-2 h-10 w-full rounded-xl bg-rose/75 px-3 text-xs outline-none ring-forest/30 focus:ring-2" />
        </label>
        <label className="block text-xs font-semibold">
          Papel
          <select value={order.paper} onChange={(event) => updateOrder({ paper: event.target.value })} className="mt-2 h-11 w-full rounded-xl bg-rose/75 px-3 text-xs outline-none ring-forest/30 focus:ring-2">
            <option>Papel obra</option><option>Papel mate</option>
          </select>
        </label>
        <label className="block text-xs font-semibold">
          Perfil de color
          <select value={order.color} onChange={(event) => updateOrder({ color: event.target.value })} className="mt-2 h-11 w-full rounded-xl bg-rose/75 px-3 text-xs outline-none ring-forest/30 focus:ring-2">
            <option>Blanco y negro</option><option>Color</option>
          </select>
        </label>
        <label className="block text-xs font-semibold">
          Faz
          <select value={order.sides} onChange={(event) => updateOrder({ sides: event.target.value })} className="mt-2 h-11 w-full rounded-xl bg-rose/75 px-3 text-xs outline-none ring-forest/30 focus:ring-2">
            <option>Simple faz</option><option>Doble faz</option>
          </select>
        </label>
        <label className="block text-xs font-semibold">
          Terminaciones
          <select value={order.finishing} onChange={(event) => updateOrder({ finishing: event.target.value })} className="mt-2 h-11 w-full rounded-xl bg-rose/75 px-3 text-xs outline-none ring-forest/30 focus:ring-2">
            <option>Sin terminación</option><option>Anillado</option>
          </select>
        </label>
        {!isPromo && !isRepeat ? <p className="rounded-xl bg-[#eee9d3] px-3 py-2 text-[10px] leading-relaxed text-ink/60">A4 · 210 × 297 milímetros</p> : null}
        {isPromo ? (
          <div className="rounded-2xl bg-ink p-4 text-cream">
            <p className="text-[10px] font-bold uppercase tracking-wider text-olive">Promoción aplicada</p>
            <p className="mt-1 text-xs">50% en la segunda unidad · A3 y A4 doble faz</p>
          </div>
        ) : null}
        {isRepeat ? (
          <div className="rounded-2xl bg-[#eee9d3] p-3 text-xs leading-relaxed text-ink/70">
            <p className="font-bold text-ink">Configuración guardada</p>
            <p className="mt-1">{order.format} · {order.paper} · {order.color} · {order.sides}</p>
          </div>
        ) : null}
      </div>
    </section>
  )
}

export function ConfigureOrderScreen() {
  const { order, updateOrder, navigate } = usePrintyApp()
  if (!order) return null

  if (order.phase === 'choose-printer') {
    return (
      <div className="space-y-5 px-4 pb-7 pt-5">
        <div><p className="text-[10px] font-bold uppercase tracking-[0.16em] text-ink/45">{order.format} · {order.pages} páginas</p><h1 className="mt-1 font-display text-[27px] font-extrabold tracking-[-0.05em]">Elegí una imprenta</h1></div>
        <div className="rounded-2xl bg-ink p-4 text-cream"><p className="text-xs font-bold">Tu configuración</p><p className="mt-1 text-[10px] text-cream/65">{order.paper} · {order.color} · {order.finishing}</p></div>
        <div className="space-y-2">
          {printerRepository.list().map((printer) => <PrinterCard key={printer.id} printer={printer} onClick={() => { updateOrder({ printerId: printer.id, unitPrice: printer.price, phase: 'edit' }); navigate('checkout') }} />)}
        </div>
      </div>
    )
  }

  const printer = order.printerId ? printerRepository.findById(order.printerId) : null
  const canContinue = order.uploadedFiles.length > 0
  const continueLabel = order.flow === 'format' ? 'Seleccionar imprenta' : 'Continuar al pago'

  return (
    <div className="space-y-5 px-4 pb-7 pt-5">
      <div>
        <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-ink/45">{order.flow === 'promo' ? 'Promoción seleccionada' : order.flow === 'repeat' ? 'Repetir pedido' : order.flow === 'assistant' ? 'Impresión asistida' : 'Formato seleccionado'}</p>
        <h1 className="mt-1 font-display text-[27px] font-extrabold leading-tight tracking-[-0.05em]">{order.title}</h1>
      </div>

      <div className="flex items-center gap-3 rounded-[22px] bg-ink p-4 text-cream">
        <span className="grid size-12 shrink-0 place-items-center rounded-xl bg-rose text-red-brand"><Icon name="file" size={22} /></span>
        <div className="min-w-0 flex-1"><p className="text-sm font-bold">{order.format}</p><p className="mt-1 text-[10px] text-cream/65">{order.productName}</p></div>
        {order.printerId ? <span className="rounded-lg bg-olive px-2 py-1 text-[10px] font-bold text-ink">{formatCurrency(order.unitPrice)}</span> : null}
      </div>

      <FilePicker />
      <Specifications />

      {order.flow === 'promo' ? (
        <section>
          <SectionHeading title="Entrega" />
          <div className="grid grid-cols-2 gap-2">
            <button type="button" onClick={() => updateOrder({ delivery: 'delivery' })} aria-pressed={order.delivery === 'delivery'} className={`flex items-center justify-center gap-2 rounded-xl py-3 text-xs font-semibold ${order.delivery === 'delivery' ? 'bg-olive text-ink' : 'bg-ink text-cream'}`}><Icon name="delivery" size={16} />Delivery</button>
            <button type="button" onClick={() => updateOrder({ delivery: 'pickup' })} aria-pressed={order.delivery === 'pickup'} className={`flex items-center justify-center gap-2 rounded-xl py-3 text-xs font-semibold ${order.delivery === 'pickup' ? 'bg-olive text-ink' : 'bg-ink text-cream'}`}><Icon name="store" size={16} />Retiro en local</button>
          </div>
        </section>
      ) : null}

      {printer ? <div className="flex items-center justify-between rounded-2xl bg-[#eee9d3] px-4 py-3 text-xs"><span className="text-ink/60">Imprenta</span><span className="font-bold">{printer.name} · {printer.address}</span></div> : null}

      <Button fullWidth disabled={!canContinue} onClick={() => {
        if (order.flow === 'format' && !order.printerId) updateOrder({ phase: 'choose-printer' })
        else navigate('checkout')
      }}>
        {continueLabel}<Icon name="arrow" size={16} />
      </Button>
      {!canContinue ? <p className="-mt-3 text-center text-[10px] text-ink/45">Subí un archivo para continuar.</p> : null}
    </div>
  )
}
