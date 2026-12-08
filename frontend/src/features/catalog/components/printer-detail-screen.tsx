import { useState } from 'react'
import { usePrintyApp } from '../../../app/use-printy-app'
import { printerRepository } from '../data/printer.repository'
import { Icon } from '../../../shared/ui/icon'
import { createOrderDraft } from '../../orders/model/create-order-draft'

export function PrinterDetailScreen() {
  const { selectedPrinterId, beginOrder } = usePrintyApp()
  const printer = printerRepository.findById(selectedPrinterId)
  const [delivery, setDelivery] = useState<'delivery' | 'pickup'>('delivery')
  if (!printer) return null

  const startPromotion = () => {
    const draft = createOrderDraft({
      flow: 'promo',
      format: 'A3',
      title: 'Promoción A3 en Imprimer',
      productName: 'Impresión A3 · Doble faz · 50% en la segunda unidad',
      printer,
      price: printer.price,
      copies: 2,
      pages: 1,
      paper: 'Papel obra',
      sides: 'Doble faz',
      finishing: 'Sin terminación',
    })
    draft.delivery = delivery
    beginOrder(draft)
  }

  return (
    <div className="space-y-5 px-4 pb-7 pt-4">
      <section className="rounded-[28px] bg-ink px-5 pb-5 pt-4 text-cream">
        <div className="flex items-start justify-between">
          <span className={`grid size-16 place-items-center rounded-full text-xs font-extrabold ${printer.color === 'sun' ? 'bg-[#f3c32d] text-ink' : 'bg-olive text-forest'}`}>{printer.logo}</span>
          <span className="rounded-full bg-cream/10 px-3 py-1 text-[10px]">08:00 a 18:00 hs.</span>
        </div>
        <h1 className="mt-4 font-display text-2xl font-bold tracking-tight">{printer.name} <span className="font-normal text-cream/65">- {printer.address}</span></h1>
        <div className="mt-3 flex flex-wrap gap-3 text-[11px] text-cream/70">
          <span className="flex items-center gap-1"><Icon name="clock" size={14} />{printer.minutes} min</span>
          <span className="flex items-center gap-1"><Icon name="pin" size={14} />{printer.distance.toFixed(1)} km</span>
          <span className="flex items-center gap-1 text-olive"><Icon name="star" size={14} />{printer.rating}</span>
        </div>
      </section>

      {printer.id === 'imprimer' ? (
        <>
          <div className="flex rounded-full bg-ink p-1 text-cream">
            <button type="button" onClick={() => setDelivery('delivery')} aria-pressed={delivery === 'delivery'} className={`flex-1 rounded-full py-2.5 text-xs font-semibold ${delivery === 'delivery' ? 'bg-rose text-ink' : 'text-cream/65'}`}>Delivery</button>
            <button type="button" onClick={() => setDelivery('pickup')} aria-pressed={delivery === 'pickup'} className={`flex-1 rounded-full py-2.5 text-xs font-semibold ${delivery === 'pickup' ? 'bg-rose text-ink' : 'text-cream/65'}`}>Retiro en el local</button>
          </div>
          <button type="button" onClick={startPromotion} className="flex w-full items-center justify-between gap-3 overflow-hidden rounded-2xl bg-ink p-4 text-left text-cream">
            <span><span className="block text-[10px] font-bold uppercase tracking-wider text-olive">Promoción · Papelería</span><span className="mt-1 block text-sm font-bold leading-snug">50% OFF en la segunda unidad</span><span className="mt-1 block text-[11px] text-cream/65">A3 y A4 doble faz</span><span className="mt-3 inline-flex items-center gap-1 text-[10px] font-semibold text-rose">Agregar promoción <Icon name="arrow" size={13} /></span></span>
            <span className="grid size-[62px] shrink-0 place-items-center rounded-full bg-[#f3c32d] text-xs font-extrabold text-ink">A3<br />A4</span>
          </button>
        </>
      ) : null}

      <section className="rounded-2xl bg-[#eee9d3] p-4">
        <div className="flex items-center justify-between gap-3">
          <div><p className="text-sm font-bold">Papelería</p><p className="mt-1 text-xs text-ink/55">Formatos disponibles</p></div>
          <span className="grid size-12 place-items-center rounded-xl bg-rose text-ink"><Icon name="file" /></span>
        </div>
        <p className="mt-3 text-xs font-medium text-ink/70">A3 · A4 · Ploteos</p>
      </section>
    </div>
  )
}
