import type { ButtonHTMLAttributes, ReactNode } from 'react'

type ButtonVariant = 'primary' | 'secondary' | 'dark' | 'outline' | 'soft'

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant
  children: ReactNode
  fullWidth?: boolean
}

const variants: Record<ButtonVariant, string> = {
  primary: 'bg-rose text-ink hover:bg-[#e5a694]',
  secondary: 'bg-olive text-ink hover:bg-[#a0b474]',
  dark: 'bg-forest text-cream hover:bg-[#0c4937]',
  outline: 'border border-ink/15 bg-transparent text-ink hover:bg-black/5',
  soft: 'bg-[#eee9d3] text-ink hover:bg-[#e5dfc6]',
}

export function Button({ variant = 'primary', fullWidth = false, className = '', children, ...props }: ButtonProps) {
  return (
    <button
      className={`inline-flex min-h-12 items-center justify-center gap-2 rounded-2xl px-5 py-3 text-sm font-semibold transition-colors disabled:cursor-not-allowed disabled:opacity-45 ${variants[variant]} ${fullWidth ? 'w-full' : ''} ${className}`}
      {...props}
    >
      {children}
    </button>
  )
}
