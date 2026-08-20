import { Menu, Moon, Sun, X } from 'lucide-react'
import Logo from './Logo'

export default function Navbar({ theme, toggleTheme, menuOpen, setMenuOpen, activeSection }) {
  const close = () => setMenuOpen(false)
  return <header className="navbar">
    <a className="brand" href="#top" onClick={close} aria-label="HOURY home"><Logo theme={theme} /></a>
    <nav id="main-navigation" className={menuOpen ? 'open' : ''} aria-label="Main navigation">
      <a className={activeSection === 'top' ? 'active' : ''} href="#top" onClick={close}>Home</a>
      <a className={activeSection === 'collection' ? 'active' : ''} href="#collection" onClick={close}>Collection</a>
      <a className={activeSection === 'sold' ? 'active' : ''} href="#sold" onClick={close}>Sold Out</a>
      <a className={activeSection === 'about' ? 'active' : ''} href="#about" onClick={close}>About</a>
      <a className={activeSection === 'contact' ? 'active' : ''} href="#contact" onClick={close}>Enquire</a>
    </nav>
    <div className="nav-actions">
      <button className="icon-button" onClick={toggleTheme} aria-label={`Switch to ${theme === 'dark' ? 'light' : 'dark'} theme`}>
        {theme === 'dark' ? <Sun size={18} /> : <Moon size={18} />}
      </button>
      <button className="icon-button menu-button" onClick={() => setMenuOpen(!menuOpen)} aria-label={menuOpen ? 'Close menu' : 'Open menu'} aria-expanded={menuOpen} aria-controls="main-navigation">{menuOpen ? <X /> : <Menu />}</button>
    </div>
  </header>
}
