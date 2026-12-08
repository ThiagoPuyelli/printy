import { usePrintyApp } from '../../../app/use-printy-app'
import { FORMAT_GROUPS } from '../../../shared/data/catalog'
import { Icon } from '../../../shared/ui/icon'
import { createOrderDraft } from '../../orders/model/create-order-draft'

const swatches = ['bg-[#e3d7bb] text-[#c2826b]', 'bg-red-brand text-white', 'bg-olive text-forest', 'bg-[#d69382] text-white', 'bg-[#b87683] text-white', 'bg-[#8ea666] text-white', 'bg-[#d8c7a4] text-[#39322a]', 'bg-[#bf344b] text-white', 'bg-[#b77c7d] text-white']

export function FormatsScreen() {
  const { beginOrder } = usePrintyApp()

  return (
    <div className="space-y-6 px-4 pb-7 pt-5">
      <div>
        <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-ink/45">Formatos, tamaños y materiales</p>
        <h1 className="mt-1 font-display text-[28px] font-extrabold leading-tight tracking-[-0.05em]">¿Qué querés imprimir?</h1>
      </div>
      {FORMAT_GROUPS.map((group) => (
        <section key={group.title}>
          <h2 className="mb-3 text-sm font-bold text-forest">{group.title}</h2>
          <div className="grid grid-cols-3 gap-3">
            {group.formats.map((format, index) => {
              const isA4 = format === 'A4'
              const cardClass = `flex min-h-[108px] flex-col items-center justify-center gap-2 rounded-[20px] px-2 py-3 text-center ${swatches[index % swatches.length]}`
              const content = <>
                <span className="grid size-11 place-items-center rounded-xl bg-cream/90 shadow-sm">
                  {format === 'A4' ? <Icon name="file" size={22} className="text-red-brand" /> : format === 'Taza' ? <span className="text-xl">☕</span> : format === 'Remera' ? <span className="text-xl">♧</span> : <Icon name="printer" size={22} />}
                </span>
                <span className="text-[11px] font-bold">{format}</span>
                {isA4 ? <span className="text-[9px] font-medium opacity-70">210 × 297 mm</span> : null}
              </>
              return isA4 ? (
                <button
                  key={format}
                  type="button"
                  aria-label="Configurar impresión A4"
                  onClick={() => beginOrder(createOrderDraft({
                    flow: 'format',
                    format: 'A4',
                    title: 'Impresión A4 anillada',
                    productName: 'A4 · Papel obra · Blanco y negro · Anillado',
                    pages: 20,
                    paper: 'Papel obra',
                    color: 'Blanco y negro',
                    sides: 'Doble faz',
                    finishing: 'Anillado',
                  }))}
                  className={`${cardClass} ring-2 ring-forest ring-offset-2 ring-offset-cream transition hover:-translate-y-0.5`}
                >{content}</button>
              ) : (
                <div key={format} aria-label={`${format}, formato de referencia`} className={cardClass}>{content}</div>
              )
            })}
          </div>
        </section>
      ))}
    </div>
  )
}
