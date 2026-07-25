import { Link } from 'react-router-dom'
import Icon from './Icon'

/** Barra superiore con il marchio; riporta alla home. */
export default function SiteHeader() {
  return (
    <header className="mb-8 flex justify-center sm:justify-start">
      <Link
        to="/"
        className="inline-flex items-center gap-2 rounded-lg py-1 text-cream-100 transition-colors hover:text-gold-300"
      >
        <Icon name="tree" size={22} className="text-gold-400" />
        <span className="font-display text-lg font-semibold tracking-tight">Secret Santa</span>
      </Link>
    </header>
  )
}
