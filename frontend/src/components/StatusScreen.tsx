import { Link } from 'react-router-dom'
import Button from './Button'
import Icon from './Icon'
import Spinner from './Spinner'

export function LoadingScreen({ message = 'Un attimo…' }: { message?: string }) {
  return (
    <div className="flex min-h-screen items-center justify-center px-4">
      <div className="flex flex-col items-center gap-3 text-cream-200">
        <Spinner size={30} className="text-gold-400" />
        <p className="text-sm">{message}</p>
      </div>
    </div>
  )
}

interface ErrorScreenProps {
  title?: string
  message: string
  /** Mostra il ritorno alla home; da nascondere se l'utente è già lì. */
  showHomeLink?: boolean
}

export function ErrorScreen({ title = 'Qualcosa non torna', message, showHomeLink = true }: ErrorScreenProps) {
  return (
    <div className="flex min-h-screen items-center justify-center px-4 py-10">
      <div className="w-full max-w-md rounded-card border border-cream-300 bg-cream-50 p-6 text-center shadow-card">
        <span className="mx-auto mb-4 grid h-12 w-12 place-items-center rounded-full bg-berry-100 text-berry-600">
          <Icon name="alert" size={24} />
        </span>
        <h1 className="text-xl font-semibold text-pine-800">{title}</h1>
        <p className="mt-2 text-sm leading-relaxed text-ink-500">{message}</p>
        {showHomeLink && (
          <Link to="/" className="mt-5 inline-block">
            <Button variant="outline" icon="tree">
              Torna alla home
            </Button>
          </Link>
        )}
      </div>
    </div>
  )
}
