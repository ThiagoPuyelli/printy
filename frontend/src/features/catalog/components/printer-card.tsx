import type { Printer } from '../model/printer'
import { formatCurrency } from '../../../shared/lib/format-currency'
import { Icon } from '../../../shared/ui/icon'

interface PrinterCardProps {
  printer: Printer
  onClick: () => void
  compact?: boolean
}

const logoColors: Record<Printer['color'], string> = {
  sun: 'bg-[#f3c32d] text-[#191609]',
  blue: 'bg-[#207cc1] text-white',
  leaf: 'bg-[#8ca465] text-white',
  coral: 'bg-[#db927e] text-white',
}

export function PrinterCard({ printer, onClick, compact = false }: PrinterCardProps) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`group flex w-full items-center gap-3 rounded-2xl bg-ink px-3 py-3 text-left text-cream transition-transform active:scale-[0.985] ${compact ? 'min-h-[72px]' : 'min-h-[88px]'}`}
    >
      <span className={`grid size-11 shrink-0 place-items-center rounded-full text-[9px] font-extrabold leading-none ${logoColors[printer.color]}`}>{printer.logo}</span>
      <span className="min-w-0 flex-1">
        <span className="flex items-center justify-between gap-2">
          <span className="truncate text-sm font-semibold">{printer.name} <span className="font-normal text-cream/65">- {printer.address}</span></span>
          <span className="shrink-0 rounded-lg bg-olive px-2 py-1 text-[11px] font-bold text-ink">{formatCurrency(printer.price)}</span>
        </span>
        <span className="mt-2 flex items-center gap-3 text-[10px] text-cream/70">
          <span className="flex items-center gap-1"><Icon name="clock" size={12} />{printer.minutes} min</span>
          <span className="flex items-center gap-1"><Icon name="pin" size={12} />{printer.distance.toFixed(1)} km</span>
          <span className="ml-auto flex items-center gap-1 text-olive"><Icon name="star" size={12} />{printer.rating.toFixed(1)}</span>
        </span>
      </span>
      {!compact ? <Icon name="chevron" size={17} className="shrink-0 text-cream/55" /> : null}
    </button>
  )
}
