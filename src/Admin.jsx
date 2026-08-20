import { useEffect, useState } from 'react'
import { ArrowLeft, LogOut, Pencil, Plus, Trash2 } from 'lucide-react'
import Logo from './components/Logo'
import PlateVisual from './components/PlateVisual'
import { formatPrice } from './data/plates'

const api = async (path, options = {}) => {
  const token = sessionStorage.getItem('houry-admin-token')
  const response = await fetch(path, { ...options, headers:{ 'Content-Type':'application/json', ...(token ? { Authorization:`Bearer ${token}` } : {}), ...options.headers } })
  const data = await response.json()
  if (!response.ok) {
    if (response.status === 401) sessionStorage.removeItem('houry-admin-token')
    throw new Error(response.status === 401 ? 'Your session expired. Please log in again.' : data.error || 'Something went wrong')
  }
  return data
}

function PlateSection({ title, plates, onStatus, onEdit, onDelete }) {
  const isSold = title === 'Sold'
  return <section className={`admin-section${isSold ? ' admin-sold-section' : ''}`} id={isSold ? 'admin-sold' : undefined}><div className="admin-section-title"><h2>{title}</h2><span>{plates.length}</span></div>{plates.length ? <div className="admin-grid">{plates.map(plate => <article className="admin-plate" key={plate.id}><PlateVisual plate={plate} compact /><div><span className={`status ${plate.status}`}>{plate.status}</span><h2>{plate.code} {plate.number}</h2><p>{formatPrice(plate.price)}</p><div className="admin-actions"><button onClick={() => onStatus(plate)}>{plate.status === 'sold' ? 'Mark available' : 'Sold'}</button><button aria-label={`Edit ${plate.number}`} onClick={() => onEdit(plate)}><Pencil size={15} /></button><button className="delete-button" aria-label={`Delete ${plate.number}`} onClick={() => onDelete(plate)}><Trash2 size={15} /></button></div></div></article>)}</div> : <p className="admin-empty">No {title.toLowerCase()} plates.</p>}</section>
}

export default function Admin() {
  const [token, setToken] = useState(() => sessionStorage.getItem('houry-admin-token'))
  const [plates, setPlates] = useState([]), [editingId, setEditingId] = useState(null)
  const [error, setError] = useState(''), [saving, setSaving] = useState(false)
  const [notice, setNotice] = useState('')
  const [form, setForm] = useState({ number:'', code:'', price:'' })
  const formOpen = editingId !== null
  const load = () => api('/api/plates').then(setPlates).catch(error => setError(error.message))

  useEffect(() => {
    if (!token) return
    load(); const events = new EventSource('/api/events'); events.addEventListener('plates', load)
    return () => events.close()
  }, [token])

  const login = async event => {
    event.preventDefault(); setError(''); const values = new FormData(event.currentTarget)
    try { const result = await api('/api/login', { method:'POST', body:JSON.stringify({ username:values.get('username'), password:values.get('password') }) }); sessionStorage.setItem('houry-admin-token', result.token); setToken(result.token) } catch (error) { setError(error.message) }
  }
  const updateStatus = async plate => {
    try { await api(`/api/plates/${plate.id}`, { method:'PATCH', body:JSON.stringify({ status:plate.status === 'sold' ? 'available' : 'sold' }) }); await load() } catch (error) { setError(error.message) }
  }
  const openAdd = () => { setEditingId('new'); setForm({ number:'', code:'', price:'' }) }
  const openEdit = plate => { setEditingId(plate.id); setForm({ number:plate.number, code:plate.code, price:String(plate.price) }) }
  const showNotice = message => { setNotice(message); window.setTimeout(() => setNotice(''), 2600) }
  const save = async event => {
    event.preventDefault(); setSaving(true); setError('')
    try { const path = editingId === 'new' ? '/api/plates' : `/api/plates/${editingId}`; const method = editingId === 'new' ? 'POST' : 'PATCH'; await api(path, { method, body:JSON.stringify(form) }); setEditingId(null); await load(); showNotice('Plate saved successfully') } catch (error) { setError(error.message) } finally { setSaving(false) }
  }
  const remove = async plate => {
    if (!window.confirm(`Delete plate ${plate.code} ${plate.number}? This cannot be undone.`)) return
    try { await api(`/api/plates/${plate.id}`, { method:'DELETE' }); await load() } catch (error) { setError(error.message) }
  }
  const logout = () => { sessionStorage.removeItem('houry-admin-token'); setToken(null) }

  if (!token) return <main className="admin-login"><form onSubmit={login}><Logo /><span className="eyebrow">Private administration</span><h1>Sign in</h1>{error && <p className="form-error">{error}</p>}<label>Username<input name="username" autoComplete="username" required /></label><label>Password<input name="password" type="password" autoComplete="current-password" required /></label><button type="submit">Login</button><a href="/"><ArrowLeft size={16} /> Return to website</a></form></main>

  const available = plates.filter(plate => plate.status === 'available'), sold = plates.filter(plate => plate.status === 'sold')
  return <main className="admin-page"><header className="admin-header"><a href="/" aria-label="HOURY home"><Logo /></a><nav className="admin-nav" aria-label="Administration navigation"><a href="/"><ArrowLeft size={15} /> Back to website</a><a href="#admin-sold">Sold Out</a><button onClick={logout}><LogOut size={16} /> Logout</button></nav></header><section className="admin-content"><div className="admin-title"><div><span className="eyebrow">Plate management</span><h1>Inventory</h1><p>{plates.length} plates · {available.length} available · {sold.length} sold</p></div><button className="add-button" onClick={openAdd}><Plus /> Add plate</button></div>{error && <p className="form-error">{error}</p>}<PlateSection title="Available" plates={available} onStatus={updateStatus} onEdit={openEdit} onDelete={remove} /><PlateSection title="Sold" plates={sold} onStatus={updateStatus} onEdit={openEdit} onDelete={remove} /></section>{notice && <div className="save-toast" role="status"><span>✓</span>{notice}</div>}{formOpen && <div className="admin-modal" role="dialog" aria-modal="true" aria-labelledby="plate-form-title"><form onSubmit={save}><div className="modal-heading"><div><span className="eyebrow">{editingId === 'new' ? 'New inventory' : 'Correct plate details'}</span><h2 id="plate-form-title">{editingId === 'new' ? 'Add plate' : 'Edit plate'}</h2></div><button type="button" onClick={() => setEditingId(null)}>Close</button></div><div className="form-row"><label>Plate code<input value={form.code} onChange={event => setForm({...form,code:event.target.value})} placeholder="B" maxLength="3" required /></label><label>Plate number<input value={form.number} onChange={event => setForm({...form,number:event.target.value})} placeholder="12 345" required /></label></div><label>Price (USD)<input value={form.price} onChange={event => setForm({...form,price:event.target.value})} type="number" min="0" step="1" required /></label><button className="save-button" disabled={saving}>{saving && <span className="save-spinner" aria-hidden="true" />}{saving ? 'Saving…' : editingId === 'new' ? 'Save plate' : 'Save changes'}</button></form></div>}</main>
}
