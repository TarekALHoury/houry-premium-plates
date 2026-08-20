import { useEffect, useState } from 'react'
import { ArrowLeft, LogOut, Pencil, Plus, Trash2 } from 'lucide-react'
import { onAuthStateChanged, signInWithEmailAndPassword, signOut } from 'firebase/auth'
import { addDoc, collection, deleteDoc, doc, getDocs, onSnapshot, serverTimestamp, updateDoc, writeBatch } from 'firebase/firestore'
import Logo from './components/Logo'
import PlateVisual from './components/PlateVisual'
import { formatPrice, plates as starterPlates } from './data/plates'
import { adminUid, auth, db } from './firebase'

function PlateSection({ title, plates, onStatus, onEdit, onDelete }) {
  const isSold = title === 'Sold'
  return <section className={`admin-section${isSold ? ' admin-sold-section' : ''}`} id={isSold ? 'admin-sold' : undefined}><div className="admin-section-title"><h2>{title}</h2><span>{plates.length}</span></div>{plates.length ? <div className="admin-grid">{plates.map(plate => <article className="admin-plate" key={plate.id}><PlateVisual plate={plate} compact /><div><span className={`status ${plate.status}`}>{plate.status}</span><h2>{plate.code} {plate.number}</h2><p>{formatPrice(plate.price)}</p><div className="admin-actions"><button onClick={() => onStatus(plate)}>{plate.status === 'sold' ? 'Mark available' : 'Sold'}</button><button aria-label={`Edit ${plate.number}`} onClick={() => onEdit(plate)}><Pencil size={15} /></button><button className="delete-button" aria-label={`Delete ${plate.number}`} onClick={() => onDelete(plate)}><Trash2 size={15} /></button></div></div></article>)}</div> : <p className="admin-empty">No {title.toLowerCase()} plates.</p>}</section>
}

const cleanPlate = form => {
  const number = form.number.trim()
  return { code:form.code.trim().toUpperCase(), number, price:Number(form.price), digits:number.replace(/\D/g, '').length }
}

export default function Admin() {
  const [user, setUser] = useState(undefined)
  const [plates, setPlates] = useState([]), [editingId, setEditingId] = useState(null)
  const [error, setError] = useState(''), [saving, setSaving] = useState(false)
  const [notice, setNotice] = useState('')
  const [form, setForm] = useState({ number:'', code:'', price:'' })
  const formOpen = editingId !== null

  useEffect(() => onAuthStateChanged(auth, currentUser => {
    if (currentUser && currentUser.uid !== adminUid) {
      signOut(auth); setError('This account is not authorized to manage HOURY plates.'); setUser(null); return
    }
    setUser(currentUser)
  }), [])

  useEffect(() => {
    if (!user) return
    let seeded = false
    const seedStarterPlates = async () => {
      const snapshot = await getDocs(collection(db, 'plates'))
      if (!snapshot.empty || seeded) return
      seeded = true
      const batch = writeBatch(db)
      starterPlates.forEach((plate, index) => {
        const plateRef = doc(collection(db, 'plates'))
        const { id, ...data } = plate
        void id
        batch.set(plateRef, { ...data, createdAt:new Date(Date.now() + index) })
      })
      await batch.commit()
    }
    seedStarterPlates().catch(err => setError(err.message))
    return onSnapshot(collection(db, 'plates'), snapshot => {
      const next = snapshot.docs.map(item => ({ id:item.id, ...item.data() }))
      next.sort((a, b) => (a.createdAt?.toMillis?.() || 0) - (b.createdAt?.toMillis?.() || 0))
      setPlates(next)
    }, err => setError(err.message))
  }, [user])

  const login = async event => {
    event.preventDefault(); setError(''); setSaving(true)
    const values = new FormData(event.currentTarget)
    try {
      const credential = await signInWithEmailAndPassword(auth, values.get('email'), values.get('password'))
      if (credential.user.uid !== adminUid) { await signOut(auth); throw new Error('This account is not authorized.') }
    } catch (err) { setError(err.code?.startsWith('auth/') ? 'Incorrect email or password.' : err.message) } finally { setSaving(false) }
  }
  const updateStatus = async plate => {
    try { await updateDoc(doc(db, 'plates', plate.id), { status:plate.status === 'sold' ? 'available' : 'sold', updatedAt:serverTimestamp() }) } catch (err) { setError(err.message) }
  }
  const openAdd = () => { setEditingId('new'); setForm({ number:'', code:'', price:'' }) }
  const openEdit = plate => { setEditingId(plate.id); setForm({ number:plate.number, code:plate.code, price:String(plate.price) }) }
  const showNotice = message => { setNotice(message); window.setTimeout(() => setNotice(''), 2600) }
  const save = async event => {
    event.preventDefault(); setSaving(true); setError('')
    try {
      const data = cleanPlate(form)
      if (editingId === 'new') await addDoc(collection(db, 'plates'), { ...data, status:'available', featured:false, category:'', createdAt:serverTimestamp() })
      else await updateDoc(doc(db, 'plates', editingId), { ...data, updatedAt:serverTimestamp() })
      setEditingId(null); showNotice('Plate saved successfully')
    } catch (err) { setError(err.message) } finally { setSaving(false) }
  }
  const remove = async plate => {
    if (!window.confirm(`Delete plate ${plate.code} ${plate.number}? This cannot be undone.`)) return
    try { await deleteDoc(doc(db, 'plates', plate.id)); showNotice('Plate deleted successfully') } catch (err) { setError(err.message) }
  }
  const logout = () => signOut(auth)

  if (user === undefined) return <main className="admin-login"><div className="admin-auth-loading"><span className="save-spinner" /> Loading…</div></main>
  if (!user) return <main className="admin-login"><form onSubmit={login}><Logo /><span className="eyebrow">Private administration</span><h1>Sign in</h1>{error && <p className="form-error">{error}</p>}<label>Email<input name="email" type="email" autoComplete="username" defaultValue="tarek.el.houry@gmail.com" required /></label><label>Password<input name="password" type="password" autoComplete="current-password" required /></label><button type="submit" disabled={saving}>{saving && <span className="save-spinner" aria-hidden="true" />}{saving ? 'Signing in…' : 'Login'}</button><a href="/"><ArrowLeft size={16} /> Return to website</a></form></main>

  const available = plates.filter(plate => plate.status === 'available'), sold = plates.filter(plate => plate.status === 'sold')
  return <main className="admin-page"><header className="admin-header"><a href="/" aria-label="HOURY home"><Logo /></a><nav className="admin-nav" aria-label="Administration navigation"><a href="/"><ArrowLeft size={15} /> Back to website</a><a href="#admin-sold">Sold Out</a><button onClick={logout}><LogOut size={16} /> Logout</button></nav></header><section className="admin-content"><div className="admin-title"><div><span className="eyebrow">Plate management</span><h1>Inventory</h1><p>{plates.length} plates · {available.length} available · {sold.length} sold</p></div><button className="add-button" onClick={openAdd}><Plus /> Add plate</button></div>{error && <p className="form-error">{error}</p>}<PlateSection title="Available" plates={available} onStatus={updateStatus} onEdit={openEdit} onDelete={remove} /><PlateSection title="Sold" plates={sold} onStatus={updateStatus} onEdit={openEdit} onDelete={remove} /></section>{notice && <div className="save-toast" role="status"><span>✓</span>{notice}</div>}{formOpen && <div className="admin-modal" role="dialog" aria-modal="true" aria-labelledby="plate-form-title"><form onSubmit={save}><div className="modal-heading"><div><span className="eyebrow">{editingId === 'new' ? 'New inventory' : 'Correct plate details'}</span><h2 id="plate-form-title">{editingId === 'new' ? 'Add plate' : 'Edit plate'}</h2></div><button type="button" onClick={() => setEditingId(null)}>Close</button></div><div className="form-row"><label>Plate code<input value={form.code} onChange={event => setForm({...form,code:event.target.value})} placeholder="B" maxLength="3" required /></label><label>Plate number<input value={form.number} onChange={event => setForm({...form,number:event.target.value})} placeholder="12 345" required /></label></div><label>Price (USD)<input value={form.price} onChange={event => setForm({...form,price:event.target.value})} type="number" min="0" step="1" required /></label><button className="save-button" disabled={saving}>{saving && <span className="save-spinner" aria-hidden="true" />}{saving ? 'Saving…' : editingId === 'new' ? 'Save plate' : 'Save changes'}</button></form></div>}</main>
}
