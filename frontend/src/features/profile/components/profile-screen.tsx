import { useState } from 'react'
import { usePrintyApp } from '../../../app/use-printy-app'
import { printerRepository } from '../../catalog/data/printer.repository'
import { formatCurrency } from '../../../shared/lib/format-currency'
import { Button } from '../../../shared/ui/button'
import { Icon } from '../../../shared/ui/icon'
import { SectionHeading } from '../../../shared/ui/section-heading'
import { createOrderDraft } from '../../orders/model/create-order-draft'
import { AccountAccessCard } from '../../auth/components/account-access-card'
import { useAuth } from '../../auth/model/use-auth'
import { BusinessManagementPanel } from '../../businesses/components/business-management-panel'

type ProfileSection = 'Mis formatos' | 'Historial'

const SAVED_FORMATS = [
  { title: 'Foto tira montaje', subtitle: '10 × 15 cm · Papel mate · Framboard', meta: 'Impresión 4 unidades', icon: '▤' },
  { title: 'Lámina A3', subtitle: 'A3 · Papel mate · Blanco y negro', meta: 'Impresión simple', icon: '▱' },
  { title: 'Sticker troquelado', subtitle: '10 × 10 cm · Papel adhesivo brillante', meta: 'Sin terminación', icon: '✦' },
]

export function ProfileScreen() {
  const { beginOrder, placedOrders } = usePrintyApp()
  const { user } = useAuth()
  const [section, setSection] = useState<ProfileSection>('Mis formatos')

  const repeatOrder = () => beginOrder(createOrderDraft({
    flow: 'repeat',
    format: 'A3',
    title: 'Lámina A3',
    productName: 'A3 · Papel mate · Blanco y negro',
    printer: printerRepository.findById('imprimer'),
    price: 8000,
    copies: 1,
    pages: 1,
    paper: 'Papel mate',
    color: 'Blanco y negro',
    sides: 'Simple faz',
    finishing: 'Sin terminación',
  }), 'profile')

  const repeatPlacedOrder = (order: typeof placedOrders[number]) => {
    const saved = order.repeatSettings
    const draft = createOrderDraft({
      flow: saved.flow,
      format: saved.format,
      title: order.title,
      productName: saved.productName,
      printer: printerRepository.findById(saved.printerId ?? 'imprimer'),
      price: saved.unitPrice,
      copies: saved.copies,
      pages: saved.pages,
      paper: saved.paper,
      color: saved.color,
      sides: saved.sides,
      finishing: saved.finishing,
    })
    draft.delivery = saved.delivery
    beginOrder(draft, 'profile')
  }

  return (
    <div className="space-y-5 px-4 pb-7 pt-4">
      <AccountAccessCard />
      {user ? <BusinessManagementPanel /> : null}
      <section className="rounded-[28px] bg-ink p-5 text-cream">
        <div className="flex items-center gap-4">
          <span className="grid size-[68px] shrink-0 place-items-center rounded-[23px] bg-[#d89586] text-2xl font-extrabold text-ink">{user?.full_name.slice(0, 2).toUpperCase() ?? 'P'}</span>
          <div className="min-w-0 flex-1">
            <h1 className="font-display text-2xl font-bold tracking-tight">{user?.full_name ?? 'Tu perfil'}</h1>
            <p className="mt-0.5 truncate text-xs text-cream/60">{user?.email ?? 'Iniciá sesión para administrar tu cuenta'}</p>
            <p className="mt-2 inline-flex items-center gap-1 text-[10px] text-olive"><Icon name="spark" size={12} /> Cuenta {user?.role === 'administrator' ? 'administradora' : 'Printy'}</p>
          </div>
        </div>
        <div className="mt-5 flex items-center gap-6 border-t border-white/10 pt-4 text-xs">
          <span><strong className="text-base">23</strong><span className="ml-1 text-cream/55">seguidores</span></span>
          <span><strong className="text-base">300</strong><span className="ml-1 text-cream/55">seguidos</span></span>
        </div>
      </section>

      <div className="flex rounded-full bg-ink p-1 text-cream">
        {(['Mis formatos', 'Historial'] as ProfileSection[]).map((item) => (
          <button key={item} type="button" onClick={() => setSection(item)} aria-pressed={section === item} className={`flex-1 rounded-full py-2.5 text-xs font-semibold transition ${section === item ? 'bg-rose text-ink' : 'text-cream/65'}`}>{item}</button>
        ))}
      </div>

      <section>
        <SectionHeading title={section} action={<span className="text-[10px] text-ink/45">{section === 'Historial' ? `${placedOrders.length + 1} pedidos` : 'Tus plantillas'}</span>} />
        {section === 'Mis formatos' ? (
          <div className="space-y-2">
            {SAVED_FORMATS.map((format) => (
              <article key={format.title} className="flex items-center gap-3 rounded-2xl bg-ink p-3 text-cream">
                <span className="grid size-12 shrink-0 place-items-center rounded-xl bg-cream text-xl font-bold text-red-brand">{format.icon}</span>
                <div className="min-w-0 flex-1">
                  <h3 className="truncate text-xs font-bold">{format.title}</h3>
                  <p className="mt-1 text-[10px] text-cream/65">{format.subtitle}</p>
                  <p className="mt-1 text-[9px] text-cream/45">{format.meta}</p>
                </div>
              </article>
            ))}
          </div>
        ) : (
          <div className="space-y-3">
            <article className="rounded-[22px] bg-ink p-4 text-cream">
              <div className="flex items-start gap-3">
                <span className="grid size-12 shrink-0 place-items-center rounded-xl bg-[#d89586] text-red-brand"><Icon name="file" size={22} /></span>
                <div className="min-w-0 flex-1">
                  <div className="flex items-start justify-between gap-2"><h3 className="text-sm font-bold">Lámina A3</h3><span className="text-[10px] text-cream/50">Anterior</span></div>
                  <p className="mt-1 text-[10px] text-cream/60">Imprimer · Lima 597</p>
                  <p className="mt-2 text-[10px] leading-relaxed text-cream/70">Papel mate · Blanco y negro · 1 página</p>
                  <p className="mt-2 text-xs font-bold text-olive">{formatCurrency(8000)}</p>
                </div>
              </div>
              <Button fullWidth variant="secondary" className="mt-4 min-h-10 py-2 text-xs" onClick={repeatOrder}><Icon name="replay" size={15} />Repetir pedido</Button>
            </article>
            {placedOrders.map((order) => (
              <article key={order.id} className="rounded-2xl bg-[#eee9d3] p-4">
                <div className="flex items-center gap-3">
                  <span className="grid size-10 place-items-center rounded-xl bg-cream text-forest"><Icon name="check" size={18} /></span>
                  <div className="min-w-0 flex-1"><p className="truncate text-xs font-bold">{order.title}</p><p className="mt-1 text-[10px] text-ink/55">{order.id} · {order.createdAt}</p></div>
                  <span className="text-xs font-bold">{formatCurrency(order.total)}</span>
                </div>
                <Button fullWidth variant="outline" className="mt-3 min-h-10 py-2 text-xs" onClick={() => repeatPlacedOrder(order)}><Icon name="replay" size={14} />Repetir pedido</Button>
              </article>
            ))}
          </div>
        )}
      </section>
    </div>
  )
}
