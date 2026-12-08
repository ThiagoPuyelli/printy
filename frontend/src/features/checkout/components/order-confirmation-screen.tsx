import { usePrintyApp } from '../../../app/use-printy-app'
import { printerRepository } from '../../catalog/data/printer.repository'
import { formatCurrency } from '../../../shared/lib/format-currency'
import { Button } from '../../../shared/ui/button'
import { Icon } from '../../../shared/ui/icon'

export function OrderConfirmationScreen() {
  const { lastOrder, goToTab } = usePrintyApp()
  const printer = lastOrder ? printerRepository.findById(lastOrder.printerId) : null

  return (
    <div className="relative flex min-h-[calc(100dvh-58px)] flex-col items-center justify-center overflow-hidden bg-ink px-6 pb-28 pt-8 text-cream md:min-h-[min(842px,calc(100dvh-122px))]">
      <div aria-hidden="true" className="absolute -left-24 -top-24 size-64 rounded-full bg-red-brand/30 blur-3xl" />
      <div aria-hidden="true" className="absolute -bottom-20 -right-24 size-64 rounded-full bg-olive/25 blur-3xl" />
      <div className="relative w-full rounded-[28px] bg-cream px-6 py-7 text-center text-ink shadow-2xl">
        <span className="mx-auto grid size-14 place-items-center rounded-full bg-olive text-forest"><Icon name="check" size={28} /></span>
        <p className="mt-4 text-[10px] font-bold uppercase tracking-[0.17em] text-forest">Pedido confirmado</p>
        <h1 className="mt-2 font-display text-[25px] font-extrabold tracking-[-0.04em]">¡Listo! Ya estamos preparando tu pedido.</h1>
        <p className="mt-3 text-xs leading-relaxed text-ink/65">{printer?.name ?? 'Tu imprenta'} está preparando {lastOrder?.title.toLowerCase() ?? 'tu impresión'}.</p>
        <div className="my-5 rounded-2xl bg-[#eee9d3] p-4">
          <p className="text-[10px] font-semibold text-ink/55">Va a estar listo en aproximadamente:</p>
          <p className="mt-1 font-display text-2xl font-extrabold text-red-brand">{lastOrder?.etaMinutes ?? 35} min</p>
          <div className="mt-3 flex items-center justify-between border-t border-ink/10 pt-3 text-[10px]"><span className="text-ink/55">Pedido {lastOrder?.id}</span><span className="font-bold">{formatCurrency(lastOrder?.total ?? 0)}</span></div>
        </div>
        <Button fullWidth variant="secondary" onClick={() => goToTab('home')}>Volver al inicio<Icon name="home" size={15} /></Button>
      </div>
      <p className="relative mt-6 text-center text-[10px] text-cream/45">Printy · impresión on demand</p>
    </div>
  )
}
