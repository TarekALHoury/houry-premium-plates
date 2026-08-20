import Logo from './Logo'

export default function Loader({ leaving }) {
  return <div className={`loader ${leaving ? 'leaving' : ''}`} role="status" aria-label="Loading HOURY">
    <div className="loader-inner"><Logo theme="dark" className="loader-logo" /><div className="loader-line"><span /></div></div>
  </div>
}
