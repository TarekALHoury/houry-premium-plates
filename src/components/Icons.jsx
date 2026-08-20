export function PlateMark({ compact = false }) {
  return <span className={`brand-mark ${compact ? 'compact' : ''}`} aria-hidden="true"><i>H</i></span>
}

