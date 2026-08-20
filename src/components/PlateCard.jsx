import { ArrowUpRight } from 'lucide-react'
import { formatPrice } from '../data/plates'
import PlateVisual from './PlateVisual'

export default function PlateCard({ plate, index }) {
  const sold = plate.status === 'sold'
  const message = `Hello HOURY, I'm interested in plate ${plate.code} ${plate.number}. Could you please share more details?`
  const enquiryUrl = `https://wa.me/96170807973?text=${encodeURIComponent(message)}`
  return <article className={`plate-card ${sold ? 'is-sold' : ''}`} style={{ '--delay': `${index * 70}ms` }}>
    <PlateVisual plate={plate} />
    <div className="card-bottom"><div><span>{sold ? 'Acquired' : 'Asking price'}</span>{!sold && <strong>{formatPrice(plate.price)}</strong>}</div>
      {sold ? <span className="sold-label">Sold</span> : <a href={enquiryUrl} target="_blank" rel="noreferrer" aria-label={`Enquire on WhatsApp about plate ${plate.code} ${plate.number}`}><span>Enquire</span><ArrowUpRight size={18} /></a>}
    </div>
  </article>
}
