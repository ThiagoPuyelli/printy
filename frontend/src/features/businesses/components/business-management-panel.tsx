import { useCallback, useEffect, useState, type FormEvent } from 'react'
import { useAuth } from '../../auth/model/use-auth'
import { errorMessage } from '../../../shared/api/http'
import { businessApi } from '../data/business-api'
import type { Branch, Manager, MyBusiness } from '../model/business'

const inputClass = 'mt-1 w-full rounded-xl border border-ink/10 bg-cream px-3 py-2.5 text-sm text-ink placeholder:text-ink/35'

export function BusinessManagementPanel() {
  const { token } = useAuth()
  const [items, setItems] = useState<MyBusiness[]>([])
  const [selectedId, setSelectedId] = useState('')
  const [branches, setBranches] = useState<Branch[]>([])
  const [managers, setManagers] = useState<Manager[]>([])
  const [branchAssignments, setBranchAssignments] = useState<Record<string, string[]>>({})
  const [newBranchIds, setNewBranchIds] = useState<string[]>([])
  const [newBusiness, setNewBusiness] = useState({ name: '', description: '', email: '', phone: '' })
  const [newBranch, setNewBranch] = useState({ name: '', address: '', city: '', province: '', phone: '' })
  const [managerEmail, setManagerEmail] = useState('')
  const [businessEdit, setBusinessEdit] = useState({ name: '', description: '', email: '', phone: '' })
  const [editingBranch, setEditingBranch] = useState<Branch | null>(null)
  const [loading, setLoading] = useState(true)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')

  const loadBusinesses = useCallback(async () => {
    if (!token) return
    const result = await businessApi.list(token)
    setItems(result)
    setSelectedId((current) => result.some((item) => item.business.id === current) ? current : result[0]?.business.id ?? '')
  }, [token])

  const loadDetails = useCallback(async (businessId: string) => {
    if (!token || !businessId) return
    const [branchResult, managerResult] = await Promise.all([
      businessApi.branches(token, businessId),
      businessApi.managers(token, businessId).catch(() => ({ items: [] as Manager[] })),
    ])
    setBranches(branchResult)
    setManagers(managerResult.items)
    setBranchAssignments(Object.fromEntries(managerResult.items.map((manager) => [manager.user.id, manager.branch_ids])))
    const business = items.find((item) => item.business.id === businessId)?.business
    if (business) setBusinessEdit({ name: business.name, description: business.description ?? '', email: business.email ?? '', phone: business.phone ?? '' })
  }, [token, items])

  useEffect(() => {
    let active = true
    loadBusinesses().catch((requestError) => { if (active) setError(errorMessage(requestError)) }).finally(() => { if (active) setLoading(false) })
    return () => { active = false }
  }, [loadBusinesses])

  useEffect(() => {
    loadDetails(selectedId).catch((requestError) => setError(errorMessage(requestError)))
  }, [loadDetails, selectedId])

  const selected = items.find((item) => item.business.id === selectedId)
  const isOwner = selected?.relationship === 'owner'

  async function perform(action: () => Promise<void>, message: string) {
    setBusy(true)
    setError('')
    setNotice('')
    try {
      await action()
      setNotice(message)
    } catch (requestError) {
      setError(errorMessage(requestError))
    } finally {
      setBusy(false)
    }
  }

  async function createBusiness(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!token) return
    await perform(async () => {
      const created = await businessApi.create(token, { ...newBusiness, description: newBusiness.description || undefined, email: newBusiness.email || undefined, phone: newBusiness.phone || undefined })
      await loadBusinesses()
      setSelectedId(created.id)
      setNewBusiness({ name: '', description: '', email: '', phone: '' })
    }, 'Imprenta creada.')
  }

  async function saveBusiness(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!token || !selectedId) return
    await perform(async () => {
      await businessApi.update(token, selectedId, { ...businessEdit, description: businessEdit.description || undefined, email: businessEdit.email || undefined, phone: businessEdit.phone || undefined })
      await loadBusinesses()
      await loadDetails(selectedId)
    }, 'Datos de la imprenta actualizados.')
  }

  async function createBranch(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!token || !selectedId) return
    await perform(async () => {
      const branch = await businessApi.createBranch(token, selectedId, { ...newBranch, province: newBranch.province || undefined, phone: newBranch.phone || undefined })
      setBranches((current) => [...current, branch])
      setNewBranch({ name: '', address: '', city: '', province: '', phone: '' })
    }, 'Sucursal agregada.')
  }

  async function saveBranch(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!token || !selectedId || !editingBranch) return
    await perform(async () => {
      const updated = await businessApi.updateBranch(token, selectedId, editingBranch.id, { name: editingBranch.name, address: editingBranch.address, city: editingBranch.city, province: editingBranch.province ?? undefined, phone: editingBranch.phone ?? undefined })
      setBranches((current) => current.map((branch) => branch.id === updated.id ? updated : branch))
      setEditingBranch(null)
    }, 'Sucursal actualizada.')
  }

  async function deactivateBranch(branch: Branch) {
    if (!token || !selectedId || !window.confirm(`¿Desactivar la sucursal ${branch.name}?`)) return
    await perform(async () => {
      await businessApi.deactivateBranch(token, selectedId, branch.id)
      setBranches((current) => current.filter((item) => item.id !== branch.id))
    }, 'Sucursal desactivada.')
  }

  async function addManager(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!token || !selectedId) return
    await perform(async () => {
      const manager = await businessApi.addManager(token, selectedId, managerEmail, newBranchIds)
      setManagers((current) => [...current, manager])
      setBranchAssignments((current) => ({ ...current, [manager.user.id]: manager.branch_ids }))
      setManagerEmail('')
      setNewBranchIds([])
    }, 'Encargado vinculado a la imprenta.')
  }

  async function saveManager(manager: Manager) {
    if (!token || !selectedId) return
    const branch_ids = branchAssignments[manager.user.id] ?? []
    await perform(async () => {
      await businessApi.updateManager(token, selectedId, manager.user.id, branch_ids)
      setManagers((current) => current.map((item) => item.user.id === manager.user.id ? { ...item, branch_ids } : item))
    }, 'Sucursales asignadas actualizadas.')
  }

  async function removeManager(manager: Manager) {
    if (!token || !selectedId || !window.confirm(`¿Quitar a ${manager.user.full_name} de la imprenta?`)) return
    await perform(async () => {
      await businessApi.removeManager(token, selectedId, manager.user.id)
      setManagers((current) => current.filter((item) => item.user.id !== manager.user.id))
    }, 'Encargado desvinculado.')
  }

  function toggleBranch(list: string[], setList: (value: string[]) => void, id: string) {
    setList(list.includes(id) ? list.filter((item) => item !== id) : [...list, id])
  }

  return (
    <section className="space-y-4">
      <div className="flex items-end justify-between gap-3"><div><p className="text-[10px] font-bold uppercase tracking-[.18em] text-forest">Espacio de trabajo</p><h2 className="mt-1 text-xl font-extrabold">Mis imprentas</h2></div><span className="rounded-full bg-olive/25 px-3 py-1 text-[10px] font-semibold">{items.length} {items.length === 1 ? 'imprenta' : 'imprentas'}</span></div>
      {error ? <p role="alert" className="rounded-xl bg-red-100 p-3 text-xs text-red-900">{error}</p> : null}
      {notice ? <p role="status" className="rounded-xl bg-olive/25 p-3 text-xs text-forest">{notice}</p> : null}
      {loading ? <p className="rounded-2xl bg-white/60 p-4 text-sm text-ink/60">Cargando imprentas…</p> : null}

      {items.length ? <label className="block text-xs font-semibold">Imprenta<select value={selectedId} onChange={(event) => setSelectedId(event.target.value)} className={inputClass}>{items.map(({ business, relationship }) => <option key={business.id} value={business.id}>{business.name} · {relationship === 'owner' ? 'Dueño' : 'Encargado'}</option>)}</select></label> : <div className="rounded-2xl bg-white/55 p-4 text-sm text-ink/60">Todavía no tenés imprentas vinculadas. Creá una para empezar.</div>}

      {!items.length || !selectedId ? <form onSubmit={createBusiness} className="space-y-3 rounded-[24px] bg-[#eee9d3] p-4">
        <h3 className="font-bold">Crear imprenta</h3>
        <TextField label="Nombre de la imprenta" value={newBusiness.name} onChange={(name) => setNewBusiness({ ...newBusiness, name })} required minLength={2} />
        <TextField label="Descripción (opcional)" value={newBusiness.description} onChange={(description) => setNewBusiness({ ...newBusiness, description })} />
        <div className="grid grid-cols-2 gap-2"><TextField label="Email" type="email" value={newBusiness.email} onChange={(email) => setNewBusiness({ ...newBusiness, email })} /><TextField label="Teléfono" value={newBusiness.phone} onChange={(phone) => setNewBusiness({ ...newBusiness, phone })} /></div>
        <button disabled={busy} className="w-full rounded-xl bg-forest px-4 py-3 text-sm font-bold text-cream disabled:opacity-50">Crear imprenta</button>
      </form> : null}

      {selected && isOwner ? <form onSubmit={saveBusiness} className="space-y-3 rounded-[24px] bg-ink p-4 text-cream">
        <h3 className="font-bold">Datos de la imprenta</h3>
        <TextField label="Nombre" value={businessEdit.name} onChange={(name) => setBusinessEdit({ ...businessEdit, name })} required minLength={2} />
        <TextField label="Descripción" value={businessEdit.description} onChange={(description) => setBusinessEdit({ ...businessEdit, description })} />
        <div className="grid grid-cols-2 gap-2"><TextField label="Email" type="email" value={businessEdit.email} onChange={(email) => setBusinessEdit({ ...businessEdit, email })} /><TextField label="Teléfono" value={businessEdit.phone} onChange={(phone) => setBusinessEdit({ ...businessEdit, phone })} /></div>
        <button disabled={busy} className="rounded-xl bg-rose px-4 py-2.5 text-xs font-bold text-ink">Guardar cambios</button>
      </form> : null}

      {selectedId ? <>
        <div className="space-y-2"><h3 className="px-1 font-bold">Sucursales</h3>
          {branches.map((branch) => <article key={branch.id} className="rounded-2xl bg-white/70 p-3">
            {editingBranch?.id === branch.id ? <form onSubmit={saveBranch} className="space-y-2">
              <TextField label="Nombre" value={editingBranch.name} onChange={(name) => setEditingBranch({ ...editingBranch, name })} required minLength={2} />
              <TextField label="Dirección" value={editingBranch.address} onChange={(address) => setEditingBranch({ ...editingBranch, address })} required minLength={3} />
              <TextField label="Ciudad" value={editingBranch.city} onChange={(city) => setEditingBranch({ ...editingBranch, city })} required minLength={2} />
              <div className="grid grid-cols-2 gap-2"><TextField label="Provincia" value={editingBranch.province ?? ''} onChange={(province) => setEditingBranch({ ...editingBranch, province })} /><TextField label="Teléfono" value={editingBranch.phone ?? ''} onChange={(phone) => setEditingBranch({ ...editingBranch, phone })} /></div>
              <div className="flex gap-2"><button className="rounded-xl bg-forest px-3 py-2 text-xs font-bold text-cream">Guardar</button><button type="button" onClick={() => setEditingBranch(null)} className="text-xs underline">Cancelar</button></div>
            </form> : <div className="flex items-start justify-between gap-3"><div><p className="text-sm font-bold">{branch.name}</p><p className="mt-1 text-xs text-ink/60">{branch.address}, {branch.city}{branch.province ? `, ${branch.province}` : ''}</p>{branch.phone ? <p className="mt-1 text-[10px] text-ink/50">{branch.phone}</p> : null}</div>{isOwner ? <div className="flex shrink-0 gap-2"><button type="button" onClick={() => setEditingBranch(branch)} className="text-xs font-semibold text-forest underline">Editar</button><button type="button" onClick={() => void deactivateBranch(branch)} className="text-xs font-semibold text-red-brand underline">Desactivar</button></div> : null}</div>}
          </article>)}
          {!branches.length ? <p className="rounded-2xl bg-white/50 p-3 text-xs text-ink/55">No hay sucursales para mostrar.</p> : null}
        </div>

        {isOwner ? <form onSubmit={createBranch} className="space-y-3 rounded-[24px] bg-[#eee9d3] p-4">
          <h3 className="font-bold">Agregar sucursal</h3>
          <TextField label="Nombre" value={newBranch.name} onChange={(name) => setNewBranch({ ...newBranch, name })} required minLength={2} />
          <TextField label="Dirección" value={newBranch.address} onChange={(address) => setNewBranch({ ...newBranch, address })} required minLength={3} />
          <div className="grid grid-cols-2 gap-2"><TextField label="Ciudad" value={newBranch.city} onChange={(city) => setNewBranch({ ...newBranch, city })} required minLength={2} /><TextField label="Provincia" value={newBranch.province} onChange={(province) => setNewBranch({ ...newBranch, province })} /></div>
          <TextField label="Teléfono" value={newBranch.phone} onChange={(phone) => setNewBranch({ ...newBranch, phone })} />
          <button disabled={busy} className="w-full rounded-xl bg-forest px-4 py-3 text-sm font-bold text-cream disabled:opacity-50">Agregar sucursal</button>
        </form> : null}

        {isOwner ? <>
          <form onSubmit={addManager} className="space-y-3 rounded-[24px] bg-ink p-4 text-cream">
            <div><h3 className="font-bold">Vincular encargado</h3><p className="mt-1 text-[11px] text-cream/55">Tiene que estar registrado en Printy. Elegí a qué sucursales accede.</p></div>
            <TextField label="Email de la cuenta" type="email" value={managerEmail} onChange={setManagerEmail} required />
            <BranchChecks branches={branches} selected={newBranchIds} onToggle={(id) => toggleBranch(newBranchIds, setNewBranchIds, id)} />
            <button disabled={busy || !newBranchIds.length} className="w-full rounded-xl bg-rose px-4 py-3 text-sm font-bold text-ink disabled:opacity-50">Vincular encargado</button>
          </form>
          <div className="space-y-2"><h3 className="px-1 font-bold">Encargados</h3>
            {!managers.length ? <p className="rounded-2xl bg-white/50 p-3 text-xs text-ink/55">Todavía no hay encargados vinculados.</p> : null}
            {managers.map((manager) => <article key={manager.user.id} className="space-y-3 rounded-2xl bg-white/70 p-3"><div className="flex items-center justify-between gap-2"><div><p className="text-sm font-bold">{manager.user.full_name}</p><p className="text-xs text-ink/55">{manager.user.email}</p></div><button type="button" onClick={() => void removeManager(manager)} className="text-xs text-red-brand underline">Quitar</button></div>
              <BranchChecks branches={branches} selected={branchAssignments[manager.user.id] ?? []} onToggle={(id) => setBranchAssignments((current) => ({ ...current, [manager.user.id]: current[manager.user.id]?.includes(id) ? current[manager.user.id].filter((value) => value !== id) : [...(current[manager.user.id] ?? []), id] }))} />
              <button type="button" disabled={busy || !(branchAssignments[manager.user.id]?.length)} onClick={() => void saveManager(manager)} className="rounded-xl bg-forest px-3 py-2 text-xs font-bold text-cream disabled:opacity-50">Guardar sucursales</button>
            </article>)}
          </div>
        </> : null}
      </> : null}
    </section>
  )
}

function BranchChecks({ branches, selected, onToggle }: { branches: Branch[]; selected: string[]; onToggle: (id: string) => void }) {
  if (!branches.length) return <p className="text-xs text-ink/50">Primero agregá una sucursal.</p>
  return <fieldset className="space-y-2"><legend className="mb-2 text-[11px] font-semibold opacity-75">Sucursales asignadas</legend>{branches.map((branch) => <label key={branch.id} className="flex items-center gap-2 text-xs"><input type="checkbox" checked={selected.includes(branch.id)} onChange={() => onToggle(branch.id)} className="accent-forest" />{branch.name} · {branch.city}</label>)}</fieldset>
}

function TextField({ label, value, onChange, type = 'text', ...props }: { label: string; value: string; onChange: (value: string) => void; type?: string; required?: boolean; minLength?: number }) {
  return <label className="block text-xs font-medium opacity-75">{label}<input type={type} value={value} onChange={(event) => onChange(event.target.value)} {...props} className={inputClass} /></label>
}
