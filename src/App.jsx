import { useEffect, useMemo, useRef, useState } from 'react'
import { ArrowLeft, ArrowRight, ArrowUpRight, MapPin, MessageCircle } from 'lucide-react'
import Navbar from './components/Navbar'
import Loader from './components/Loader'
import Hero from './components/Hero'
import Filters from './components/Filters'
import PlateCard from './components/PlateCard'
import Logo from './components/Logo'
import { plates as fallbackPlates } from './data/plates'
import { collection, onSnapshot, query, orderBy } from 'firebase/firestore'
import { db } from './firebase'

export default function App() {
  const [loading, setLoading] = useState(true), [leaving, setLeaving] = useState(false)
  const [theme, setTheme] = useState(() => localStorage.getItem('houry-theme') || 'dark')
  const [menuOpen, setMenuOpen] = useState(false)
  const [activeSection, setActiveSection] = useState('')
  const [filter, setFilter] = useState('All'), [sort, setSort] = useState('featured')
  const [plates, setPlates] = useState(fallbackPlates)
  const soldTrack = useRef(null)
  const navigationTarget = useRef(null)

  useEffect(() => { document.documentElement.dataset.theme = theme; localStorage.setItem('houry-theme', theme) }, [theme])
  useEffect(() => {
    const closeMenu = event => event.key === 'Escape' && setMenuOpen(false)
    window.addEventListener('keydown', closeMenu)
    return () => window.removeEventListener('keydown', closeMenu)
  }, [])
  useEffect(() => { const a = setTimeout(() => setLeaving(true), 1100); const b = setTimeout(() => setLoading(false), 1550); return () => { clearTimeout(a); clearTimeout(b) } }, [])
  useEffect(() => {
    const platesQuery = query(collection(db, 'plates'), orderBy('createdAt', 'asc'))
    return onSnapshot(platesQuery, snapshot => {
      if (!snapshot.empty) setPlates(snapshot.docs.map(item => ({ id:item.id, ...item.data() })))
    }, () => setPlates(fallbackPlates))
  }, [])
  useEffect(() => {
    const sectionIds = ['top', 'collection', 'sold', 'about', 'location', 'contact']
    const updateActiveSection = () => {
      if (navigationTarget.current) {
        const target = document.getElementById(navigationTarget.current)
        if (target && Math.abs(target.offsetTop - window.scrollY) > 160) return
        navigationTarget.current = null
      }
      const marker = window.scrollY + 140
      const current = sectionIds.reduce((active, id) => {
        const section = document.getElementById(id)
        return section && section.offsetTop <= marker ? id : active
      }, 'top')
      setActiveSection(current)
    }
    updateActiveSection()
    window.addEventListener('scroll', updateActiveSection, { passive: true })
    window.addEventListener('resize', updateActiveSection)
    return () => { window.removeEventListener('scroll', updateActiveSection); window.removeEventListener('resize', updateActiveSection) }
  }, [])

  const available = useMemo(() => plates.filter(p => p.status === 'available').filter(p => filter === 'All' || p.digits === Number(filter[0])).sort((a,b) => sort === 'low' ? a.price-b.price : sort === 'high' ? b.price-a.price : Number(b.featured)-Number(a.featured)), [filter, sort, plates])
  const sold = plates.filter(p => p.status === 'sold')
  const activateNavigation = section => { navigationTarget.current = section; setActiveSection(section) }

  return <>
    {loading && <Loader leaving={leaving} />}
    <Navbar theme={theme} toggleTheme={() => setTheme(theme === 'dark' ? 'light' : 'dark')} menuOpen={menuOpen} setMenuOpen={setMenuOpen} activeSection={activeSection} setActiveSection={activateNavigation} />
    <main>
      <Hero />
      <section className="collection section" id="collection">
        <div className="section-heading"><div><span className="eyebrow">The collection</span><h2>Available plates</h2></div><p>Each number is individually sourced and authenticated, ready to become part of your story.</p></div>
        <Filters filter={filter} setFilter={setFilter} sort={sort} setSort={setSort} />
        {available.length ? <div className="plate-grid">{available.map((p,i) => <PlateCard key={p.id} plate={p} index={i} />)}</div> : <div className="empty-state"><h3>No plates found</h3><p>Try broadening your filters.</p><button onClick={() => setFilter('All')}>Reset filter</button></div>}
      </section>
      <section className="sold-section section" id="sold">
        <div className="section-heading sold-heading"><div><span className="eyebrow">Recently acquired</span><h2>Sold out</h2></div><div className="sold-controls"><button onClick={() => soldTrack.current?.scrollBy({ left: -360, behavior: 'smooth' })} aria-label="Previous sold plates"><ArrowLeft /></button><button onClick={() => soldTrack.current?.scrollBy({ left: 360, behavior: 'smooth' })} aria-label="Next sold plates"><ArrowRight /></button></div></div>
        <div className="sold-track" ref={soldTrack}>{sold.map((p,i) => <PlateCard key={p.id} plate={p} index={i} />)}</div>
      </section>
      <section className="manifesto section" id="about"><span className="eyebrow">The HOURY standard</span><blockquote>“We don't simply source plates.<br />We curate <em>identities.</em>”</blockquote><p>Discreet service, verified provenance, and a collection built one exceptional number at a time.</p></section>
      <section className="location-section section" id="location">
        <div className="location-copy"><span className="eyebrow">Visit HOURY</span><h2>Find us</h2><p>Meet with our team and explore the collection in person.</p><div className="coordinates"><MapPin size={18} /><span>33.8603573, 35.5092753</span></div><a href="https://www.google.com/maps/dir/?api=1&destination=33.8603573%2C35.5092753" target="_blank" rel="noreferrer">Open in Google Maps <ArrowUpRight size={18} /></a></div>
        <div className="map-frame"><iframe title="HOURY location on Google Maps" src="https://www.google.com/maps?q=33.8603573,35.5092753&z=16&output=embed" loading="lazy" referrerPolicy="no-referrer-when-downgrade" allowFullScreen /></div>
      </section>
      <section className="contact section" id="contact"><div><span className="eyebrow">Private enquiries</span><h2>Looking for a<br />particular number?</h2></div><a className="whatsapp-button" href="https://wa.me/96170807973?text=Hello%20HOURY%2C%20I%27d%20like%20to%20enquire%20about%20a%20premium%20plate." target="_blank" rel="noreferrer"><MessageCircle aria-hidden="true" /> Enquire on WhatsApp</a></section>
    </main>
    <footer><a className="brand" href="#top"><Logo theme={theme} /></a><p>Premium Lebanese plates, curated with purpose.</p><div><a href="#collection">Collection</a><a href="#sold">Sold Out</a><a href="#about">About</a><a href="#location">Location</a><a href="https://wa.me/96170807973" target="_blank" rel="noreferrer">Contact</a></div><small>© 2026 HOURY. All rights reserved.</small></footer>
  </>
}
