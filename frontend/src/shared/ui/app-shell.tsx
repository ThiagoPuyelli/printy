import type { ReactNode } from 'react'
import { usePrintyApp } from '../../app/use-printy-app'
import type { MainTab } from '../../app/routes'
import { HOME_LOCATION } from '../data/catalog'
import { Icon } from './icon'

interface AppShellProps {
  children: ReactNode
}

const rootRoutes = new Set(['home', 'profile', 'assistant'])

export function AppShell({ children }: AppShellProps) {
  const { route, order, goBack, navigate } = usePrintyApp()
  const isConfirmation = route === 'order-confirmation'
  const showBack = !rootRoutes.has(route) && !isConfirmation
  const showCart = Boolean(order) && !['configure-order', 'checkout', 'order-confirmation'].includes(route)

  return (
    <div className="min-h-dvh bg-[#171a15] md:grid md:place-items-center md:px-6 md:py-8">
      <div className="relative mx-auto flex min-h-dvh w-full max-w-[440px] flex-col overflow-hidden bg-cream text-ink shadow-[0_30px_100px_rgba(0,0,0,0.35)] md:min-h-[min(900px,calc(100dvh-64px))] md:rounded-[34px] md:border md:border-white/10">
        {!isConfirmation ? (
          <header className="relative z-10 flex min-h-[76px] shrink-0 items-center gap-3 bg-ink px-4 py-3 text-cream">
            {showBack ? (
              <button type="button" onClick={goBack} aria-label="Volver" className="grid size-9 shrink-0 place-items-center rounded-full text-cream transition hover:bg-white/10">
                <Icon name="back" />
              </button>
            ) : null}
            <div className="flex min-w-0 flex-1 items-center gap-2">
              <span className="grid size-8 shrink-0 place-items-center rounded-full bg-rose text-ink"><Icon name="location" size={16} /></span>
              <div className="min-w-0 leading-tight">
                <p className="truncate text-xs font-semibold">{HOME_LOCATION}</p>
                <p className="text-[10px] text-cream/55">Facultad</p>
              </div>
            </div>
            {showCart ? (
              <button type="button" onClick={() => navigate('checkout')} aria-label="Ir al pago" className="grid size-9 shrink-0 place-items-center rounded-full bg-rose text-ink transition hover:scale-105">
                <Icon name="bag" size={17} />
              </button>
            ) : (
              <span className="grid size-9 shrink-0 place-items-center rounded-full bg-rose text-ink"><Icon name="bag" size={17} /></span>
            )}
          </header>
        ) : null}

        <main className={`min-h-0 flex-1 overflow-y-auto ${isConfirmation ? '' : 'pb-28'}`}>
          {children}
        </main>

        <BottomNavigation />
      </div>
    </div>
  )
}

function BottomNavigation() {
  const { activeTab, goToTab } = usePrintyApp()
  const tabs: { name: MainTab; label: string; icon: 'home' | 'bot' | 'user' }[] = [
    { name: 'home', label: 'Inicio', icon: 'home' },
    { name: 'assistant', label: 'Asistente', icon: 'bot' },
    { name: 'profile', label: 'Perfil', icon: 'user' },
  ]

  return (
    <nav aria-label="Navegación principal" className="absolute bottom-4 left-4 right-4 z-30 flex h-[58px] items-center justify-between rounded-full bg-rose px-5 shadow-[0_10px_26px_rgba(0,0,0,.22)]">
      {tabs.map((tab) => {
        const isBot = tab.name === 'assistant'
        const selected = activeTab === tab.name
        return (
          <button
            key={tab.name}
            type="button"
            aria-label={tab.label}
            aria-current={selected ? 'page' : undefined}
            onClick={() => goToTab(tab.name)}
            className={`grid size-11 place-items-center rounded-full transition ${isBot ? '-mt-6 size-[58px] border-[5px] border-cream bg-olive text-cream shadow-md' : selected ? 'bg-black/10 text-ink' : 'text-cream hover:bg-black/10'}`}
          >
            <Icon name={tab.icon} size={isBot ? 23 : 21} />
          </button>
        )
      })}
    </nav>
  )
}
