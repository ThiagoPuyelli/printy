import { useState, type FormEvent } from 'react'
import { useAuth } from '../model/use-auth'
import { errorMessage } from '../../../shared/api/http'

export function AccountAccessCard() {
  const { user, loading, login, register, logout } = useAuth()
  const [mode, setMode] = useState<'login' | 'register'>('login')
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [phone, setPhone] = useState('')
  const [password, setPassword] = useState('')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setBusy(true)
    setError('')
    try {
      if (mode === 'register') await register({ email, full_name: name, password, phone: phone || undefined })
      else await login(email, password)
      setPassword('')
    } catch (requestError) {
      setError(errorMessage(requestError))
    } finally {
      setBusy(false)
    }
  }

  if (loading) return <section className="rounded-[24px] bg-ink p-5 text-sm text-cream/70">Cargando tu cuenta…</section>
  if (user) return (
    <section className="rounded-[24px] bg-ink p-5 text-cream">
      <div className="flex items-center gap-3">
        <span className="grid size-12 place-items-center rounded-2xl bg-rose text-lg font-bold text-ink">{user.full_name.slice(0, 1).toUpperCase()}</span>
        <div className="min-w-0 flex-1"><p className="truncate font-bold">{user.full_name}</p><p className="truncate text-xs text-cream/60">{user.email}</p></div>
        <button type="button" onClick={logout} className="text-xs font-semibold text-rose underline underline-offset-4">Salir</button>
      </div>
    </section>
  )

  return (
    <section className="rounded-[24px] bg-ink p-5 text-cream">
      <div className="mb-4"><p className="text-[10px] font-bold uppercase tracking-[.18em] text-olive">Cuenta Printy</p><h2 className="mt-1 text-lg font-bold">{mode === 'login' ? 'Ingresá a tu cuenta' : 'Creá tu cuenta'}</h2></div>
      <form onSubmit={submit} className="space-y-3">
        {mode === 'register' ? <>
          <Field label="Nombre y apellido" value={name} onChange={setName} required autoComplete="name" />
          <Field label="Teléfono (opcional)" value={phone} onChange={setPhone} autoComplete="tel" />
        </> : null}
        <Field label="Correo electrónico" type="email" value={email} onChange={setEmail} required autoComplete="email" />
        <Field label="Contraseña" type="password" value={password} onChange={setPassword} required minLength={8} autoComplete={mode === 'login' ? 'current-password' : 'new-password'} />
        {error ? <p role="alert" className="rounded-xl bg-red-950/60 px-3 py-2 text-xs text-rose">{error}</p> : null}
        <button disabled={busy} className="w-full rounded-2xl bg-rose px-4 py-3 text-sm font-bold text-ink disabled:opacity-60">{busy ? 'Un momento…' : mode === 'login' ? 'Iniciar sesión' : 'Registrarme'}</button>
      </form>
      <button type="button" onClick={() => { setError(''); setMode(mode === 'login' ? 'register' : 'login') }} className="mt-3 text-xs text-cream/65 underline underline-offset-4">
        {mode === 'login' ? '¿Todavía no tenés cuenta? Registrate' : 'Ya tengo una cuenta'}
      </button>
    </section>
  )
}

function Field({ label, value, onChange, type = 'text', ...props }: { label: string; value: string; onChange: (value: string) => void; type?: string; required?: boolean; minLength?: number; autoComplete?: string }) {
  return <label className="block text-xs text-cream/70">{label}<input type={type} value={value} onChange={(event) => onChange(event.target.value)} {...props} className="mt-1.5 w-full rounded-xl border border-white/10 bg-white/5 px-3 py-2.5 text-sm text-cream placeholder:text-cream/30" /></label>
}
