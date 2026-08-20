import { SlidersHorizontal } from 'lucide-react'

export default function Filters({ filter, setFilter, sort, setSort }) {
  return <div className="filters">
    <div className="filter-label"><SlidersHorizontal size={16} /> Filter by</div>
    <div className="filter-pills">
      {['All', '3 digits', '4 digits', '5 digits', '6 digits'].map(item => <button key={item} className={filter === item ? 'active' : ''} aria-pressed={filter === item} onClick={() => setFilter(item)}>{item}</button>)}
    </div>
    <label className="sort">Sort <select value={sort} onChange={e => setSort(e.target.value)}><option value="featured">Featured</option><option value="low">Price: low to high</option><option value="high">Price: high to low</option></select></label>
  </div>
}
