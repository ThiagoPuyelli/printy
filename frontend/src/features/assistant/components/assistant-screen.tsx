import { useState } from 'react'
import { usePrintyApp } from '../../../app/use-printy-app'
import { printerRepository } from '../../catalog/data/printer.repository'
import { Icon } from '../../../shared/ui/icon'
import { PrinterCard } from '../../catalog/components/printer-card'
import { createOrderDraft } from '../../orders/model/create-order-draft'

type Speaker = 'bot' | 'user'
type ChatMessage = { speaker: Speaker; text: string }
type ChatStep = 'start' | 'format' | 'paper' | 'color' | 'file' | 'printers'

const openingMessage = 'Hola, soy PrintyBot. ¿Cómo te puedo ayudar hoy?'

export function AssistantScreen() {
  const { beginOrder } = usePrintyApp()
  const [step, setStep] = useState<ChatStep>('start')
  const [messages, setMessages] = useState<ChatMessage[]>([{ speaker: 'bot', text: openingMessage }])
  const [format, setFormat] = useState<'A3' | 'A4'>('A3')
  const [paper, setPaper] = useState('Papel obra')
  const [color, setColor] = useState('Blanco y negro')
  const [file, setFile] = useState<File | null>(null)

  const choose = (answer: string, response: string, next: ChatStep) => {
    setMessages((current) => [...current, { speaker: 'user', text: answer }, { speaker: 'bot', text: response }])
    setStep(next)
  }

  const handleFile = (selected: File | undefined) => {
    if (!selected) return
    setFile(selected)
    setMessages((current) => [...current, { speaker: 'user', text: selected.name }, { speaker: 'bot', text: 'Archivo listo. Estoy buscando una imprenta cercana con esta configuración.' }])
    setStep('printers')
  }

  const selectPrinter = (printerId: string) => {
    const printer = printerRepository.findById(printerId)
    if (!printer || !file) return
    beginOrder(createOrderDraft({
      flow: 'assistant',
      format,
      title: `Impresión asistida ${format}`,
      productName: `${format} · ${paper} · ${color}`,
      printer,
      paper,
      color,
      sides: 'Simple faz',
      finishing: 'Sin terminación',
      files: [file],
    }), 'assistant')
  }

  return (
    <div className="flex min-h-full flex-col px-4 pb-7 pt-4">
      <div className="mb-4 flex items-center gap-3">
        <span className="grid size-12 place-items-center rounded-2xl bg-rose text-ink"><Icon name="bot" size={24} /></span>
        <div><h1 className="font-display text-xl font-extrabold tracking-tight">PrintyBot</h1><p className="text-[10px] text-ink/50">Asistente de impresión</p></div>
        <span className="ml-auto flex items-center gap-1 rounded-full bg-olive/30 px-2.5 py-1 text-[9px] font-semibold text-forest"><span className="size-1.5 rounded-full bg-forest" /> Disponible</span>
      </div>

      <section aria-label="Conversación con PrintyBot" className="flex-1 space-y-3 rounded-[26px] bg-ink p-4 text-cream">
        {messages.map((message, index) => (
          <div key={`${message.speaker}-${index}`} className={`flex ${message.speaker === 'user' ? 'justify-end' : 'justify-start'}`}>
            <p className={`max-w-[86%] rounded-2xl px-3.5 py-3 text-xs leading-relaxed ${message.speaker === 'bot' ? 'rounded-bl-md bg-[#30312c] text-cream' : 'rounded-br-md bg-rose text-ink'}`}>{message.text}</p>
          </div>
        ))}

        {step === 'start' ? <div className="space-y-2 pl-1"><p className="text-[10px] text-cream/50">Elegí una opción para empezar</p><QuickReply onClick={() => choose('Imprimir un archivo', '¡Dale! ¿Qué tamaño necesitás?', 'format')}>Imprimir un archivo</QuickReply></div> : null}
        {step === 'format' ? <div className="space-y-2 pl-1"><p className="text-[10px] text-cream/50">Formato</p><QuickReply onClick={() => { setFormat('A3'); choose('A3', '¿Qué tipo de papel preferís?', 'paper') }}>A3</QuickReply></div> : null}
        {step === 'paper' ? <div className="space-y-2 pl-1"><p className="text-[10px] text-cream/50">Tipo de papel</p><QuickReply onClick={() => { setPaper('Papel obra'); choose('Papel obra', '¿La impresión va en blanco y negro o color?', 'color') }}>Papel obra</QuickReply><QuickReply onClick={() => { setPaper('Papel mate'); choose('Papel mate', '¿La impresión va en blanco y negro o color?', 'color') }}>Papel mate</QuickReply></div> : null}
        {step === 'color' ? <div className="space-y-2 pl-1"><p className="text-[10px] text-cream/50">Perfil de color</p><QuickReply onClick={() => { setColor('Blanco y negro'); choose('Blanco y negro', 'Subí el archivo que querés imprimir y te recomiendo una imprenta.', 'file') }}>Blanco y negro</QuickReply><QuickReply onClick={() => { setColor('Color'); choose('Color', 'Subí el archivo que querés imprimir y te recomiendo una imprenta.', 'file') }}>Color</QuickReply></div> : null}
        {step === 'file' ? (
          <label htmlFor="bot-file" className="ml-1 flex cursor-pointer items-center justify-center gap-2 rounded-2xl border border-dashed border-cream/30 bg-[#30312c] px-4 py-4 text-xs font-semibold text-cream hover:border-olive">
            <Icon name="upload" size={16} className="text-olive" /> Subir archivo
            <input id="bot-file" type="file" accept=".pdf,.jpg,.jpeg,.png,.svg" onChange={(event) => handleFile(event.currentTarget.files?.[0])} className="sr-only" />
          </label>
        ) : null}
        {step === 'printers' ? (
          <div className="space-y-2 pl-1">
            <p className="text-[10px] leading-relaxed text-cream/55">Estas imprentas cercanas realizan el trabajo. Elegí una para revisar el pedido.</p>
            <p className="pt-1 text-[9px] font-bold uppercase tracking-wider text-olive">Recomendada por cercanía</p>
            {printerRepository.list().slice(0, 2).map((printer) => <PrinterCard key={printer.id} printer={printer} compact onClick={() => selectPrinter(printer.id)} />)}
          </div>
        ) : null}
      </section>

      <p className="mt-3 px-1 text-center text-[9px] text-ink/40">PrintyBot te guía para elegir. La recomendación se basa en las imprentas disponibles en esta demo.</p>
    </div>
  )
}

function QuickReply({ children, onClick }: { children: string; onClick: () => void }) {
  return <button type="button" onClick={onClick} className="flex w-full items-center justify-between rounded-xl bg-forest px-3.5 py-3 text-left text-[11px] font-semibold text-cream transition hover:bg-[#0c4937]">{children}<Icon name="arrow" size={14} /></button>
}
