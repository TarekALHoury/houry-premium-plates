export default function PlateVisual({ plate, compact = false }) {
  const digits = String(plate.number).replace(/\s/g, '').length
  return <div className={`lebanese-plate ${compact ? 'compact' : ''}`} data-digits={digits} aria-label={`Lebanese plate ${plate.code} ${plate.number}`}>
    <div className="plate-blue-strip"><img src="/lebanon-plate-strip.png" alt="Lebanese cedar" /><div className="strip-labels"><span lang="ar" dir="rtl">لبنان</span><strong>LIBAN</strong></div></div>
    <div className="plate-main"><span className="dynamic-code">{plate.code}</span><strong className="dynamic-number">{plate.number}</strong></div>
  </div>
}
