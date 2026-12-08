import { useState } from 'react'
import { usePrintyApp } from '../../../app/use-printy-app'
import { printerRepository } from '../../catalog/data/printer.repository'
import { formatCurrency } from '../../../shared/lib/format-currency'
import { Button } from '../../../shared/ui/button'
import { Icon } from '../../../shared/ui/icon'
import { SectionHeading } from '../../../shared/ui/section-heading'
import { calculateOrderTotals } from '../../orders/model/order-pricing'

const payments = [
  { name: 'Mercado Pago', detail: 'Billetera virtual', icon: 'MP' },
  { name: 'Tarjeta de crédito', detail: '•••• 0956 · •••• 9865', icon: 'VISA' },
  { name: 'Tarjeta de débito', detail: '•••• 0956 · •••• 9865', icon: 'MC' },
]

export function CheckoutScreen() {
  const { order, updateOrder, applyCoupon, placeOrder, navigate } = usePrintyApp()
  const [couponInput, setCouponInput] = useState('')
  if (!order) return null

  const totals = calculateOrderTotals(order)
  const printer = order.printerId ? printerRepository.findById(order.printerId) : null

  return (
    <div className="space-y-5 px-4 pb-7 pt-5">
      <div><p className="text-[10px] font-bold uppercase tracking-[0.16em] text-ink/45">Último paso</p><h1 className="mt-1 font-display text-[28px] font-extrabold tracking-[-0.05em]">Revisá tu pedido</h1></div>

      <section>
        <SectionHeading title="Método de pago" />
        <div className="space-y-2">
          {payments.map((payment) => {
            const selected = order.paymentMethod === payment.name
            return (
              <button key={payment.name} type="button" onClick={() => updateOrder({ paymentMethod: payment.name })} aria-pressed={selected} className={`flex w-full items-center gap-3 rounded-2xl px-3 py-3 text-left ${selected ? 'bg-rose' : 'bg-[#eee9d3]'}`}>
                <span className="grid size-10 shrink-0 place-items-center rounded-lg bg-cream text-[10px] font-extrabold text-forest">{payment.icon}</span>
                <span className="min-w-0 flex-1"><span className="block text-xs font-bold">{payment.name}</span><span className="mt-0.5 block text-[10px] text-ink/55">{payment.detail}</span></span>
                <span className={`grid size-[18px] place-items-center rounded-full border ${selected ? 'border-forest bg-forest text-cream' : 'border-ink/35'}`}>{selected ? <Icon name="check" size={12} /> : null}</span>
              </button>
            )
          })}
        </div>
      </section>

      <section>
        <SectionHeading title="Código de promoción" />
        <div className="flex gap-2">
          <label className="flex h-11 min-w-0 flex-1 items-center rounded-xl bg-rose/65 px-3">
            <span className="sr-only">Código de promoción</span>
            <input value={couponInput} onChange={(event) => setCouponInput(event.target.value)} placeholder={order.couponCode || 'Ingresá tu código'} className="w-full bg-transparent text-xs outline-none placeholder:text-ink/45" />
          </label>
          <Button variant="secondary" className="min-h-11 rounded-xl px-4 py-2 text-xs" disabled={!couponInput.trim()} onClick={() => { applyCoupon(couponInput); setCouponInput('') }}>
            Aplicar
          </Button>
        </div>
        {order.couponCode ? <p className="mt-2 text-[10px] font-semibold text-forest">{order.couponCode} aplicado · {formatCurrency(order.couponDiscount)}</p> : null}
      </section>

      <section className="rounded-[24px] bg-ink p-4 text-cream">
        <div className="mb-4 flex items-start justify-between gap-3">
          <div><p className="text-[10px] font-bold uppercase tracking-wider text-olive">Resumen</p><h2 className="mt-1 text-base font-bold">{order.title}</h2><p className="mt-1 text-[10px] leading-relaxed text-cream/60">{order.format} · {order.paper} · {order.color} · {order.finishing}</p><p className="mt-2 text-[10px] text-cream/60">{printer?.name ?? 'Imprenta seleccionada'}{printer ? ` · ${printer.address}` : ''}</p></div>
          <button type="button" onClick={() => navigate('configure-order')} className="shrink-0 text-[10px] font-bold text-rose">Editar</button>
        </div>
        <div className="space-y-2 border-t border-white/10 pt-4 text-xs">
          <LineItem label={`Productos (${order.copies})`} amount={totals.products} />
          {totals.promotion > 0 ? <LineItem label="Promoción · segunda unidad" amount={-totals.promotion} accent /> : null}
          {totals.coupon > 0 ? <LineItem label="Código promocional" amount={-totals.coupon} accent /> : null}
          <LineItem label={order.delivery === 'delivery' ? 'Envío' : 'Retiro en el local'} amount={totals.shipping} />
          <LineItem label="Tarifa" amount={totals.serviceFee} />
        </div>
        <div className="mt-4 flex items-center justify-between border-t border-white/10 pt-4">
          <span className="text-sm font-bold">Subtotal</span>
          <span className="rounded-full bg-olive px-3 py-1 text-sm font-extrabold text-ink">{formatCurrency(totals.total)}</span>
        </div>
      </section>

      <p className="text-center text-[10px] leading-relaxed text-ink/45">La selección del medio de pago y la confirmación se simulan localmente en esta prueba de concepto.</p>
      <Button fullWidth disabled={!order.uploadedFiles.length || !order.printerId} onClick={placeOrder}>Pagar {formatCurrency(totals.total)}<Icon name="arrow" size={16} /></Button>
    </div>
  )
}

function LineItem({ label, amount, accent = false }: { label: string; amount: number; accent?: boolean }) {
  return <div className={`flex items-center justify-between gap-3 ${accent ? 'text-olive' : 'text-cream/75'}`}><span>{label}</span><span className="font-semibold">{amount < 0 ? `−${formatCurrency(Math.abs(amount))}` : formatCurrency(amount)}</span></div>
}
