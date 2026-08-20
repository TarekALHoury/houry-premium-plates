import { ArrowDown } from 'lucide-react'

export default function Hero() {
  return <section className="hero" id="top">
    <div className="hero-copy">
      <div className="hero-kicker"><span /> The art of distinction</div>
      <h1>More than a number.<br /><em>A signature.</em></h1>
      <p>Discover a curated collection of exceptional Lebanese plates, selected for those who understand that rarity needs no introduction.</p>
    </div>
    <div className="hero-car-stage"><img className="hero-car" src="/houry-hero-car.png" alt="Black luxury car displaying a HOURY plate" /></div>
    <a className="scroll-hint" href="#collection"><span>View collection</span><ArrowDown size={17} /></a>
  </section>
}
