import type { ReactNode } from 'react'

interface SectionHeadingProps {
  title: string
  action?: ReactNode
  eyebrow?: string
}

export function SectionHeading({ title, action, eyebrow }: SectionHeadingProps) {
  return (
    <div className="mb-3 flex items-end justify-between gap-3">
      <div>
        {eyebrow ? <p className="mb-1 text-[10px] font-bold uppercase tracking-[0.16em] text-ink/45">{eyebrow}</p> : null}
        <h2 className="font-display text-xl font-bold leading-tight tracking-[-0.04em] text-ink">{title}</h2>
      </div>
      {action}
    </div>
  )
}
