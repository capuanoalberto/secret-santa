import { useCallback } from 'react'
import { useParams } from 'react-router-dom'
import { getMe } from '../api/client'
import WishlistEditor from '../components/WishlistEditor'
import WishlistItemCard from '../components/WishlistItemCard'
import { ErrorScreen, LoadingScreen } from '../components/StatusScreen'
import Pill from '../components/Pill'
import { useAsyncData } from '../hooks/useAsyncData'
import { useCopyToClipboard } from '../hooks/useCopyToClipboard'

export default function Me() {
  const { participantToken } = useParams<{ participantToken: string }>()
  const { copied, copy } = useCopyToClipboard()

  const fetchMe = useCallback(() => getMe(participantToken!), [participantToken])
  const { data, error, reload } = useAsyncData(
    fetchMe,
    'Non riesco a caricare i tuoi dati. Il link potrebbe essere scaduto.',
  )

  if (error) return <ErrorScreen message={error} />
  if (!data) return <LoadingScreen />

  const isLocked = data.event_status === 'LOCKED'

  return (
    <div className="min-h-screen px-4 py-8 max-w-lg mx-auto">
      {/* Header */}
      <div className="text-center mb-6">
        <div className="text-5xl mb-2">🎅</div>
        <h1 className="text-3xl font-display text-xmas-red">{data.event_name}</h1>
        <p className="text-gray-500 mt-1">Ciao, <strong className="text-xmas-green">{data.name}</strong>! 👋</p>
        <div className="flex items-center justify-center gap-2 mt-2 flex-wrap">
          {isLocked
            ? <span className="badge-locked">🔒 Assegnazioni chiuse</span>
            : <span className="badge-open">🟢 In attesa di assegnazione</span>
          }
          {data.budget != null && <Pill tone="yellow">💰 €{data.budget}</Pill>}
        </div>
      </div>

      {/* Assignment reveal */}
      {isLocked && data.receiver && (
        <div className="card mb-6 bg-gradient-to-br from-red-50 to-yellow-50 border-2 border-xmas-gold">
          <div className="text-center mb-4">
            <div className="text-4xl mb-1">🎁</div>
            <h2 className="text-2xl font-display text-xmas-red">Farai il regalo a...</h2>
            <div className="mt-3 bg-white rounded-2xl py-3 px-6 inline-block shadow-md border border-yellow-200">
              <p className="text-3xl font-display text-xmas-red">{data.receiver.name}</p>
            </div>
          </div>

          {data.receiver.wishlist_items.length > 0 ? (
            <div>
              <h3 className="font-bold text-xmas-green-dark text-sm uppercase tracking-wide mb-3">La sua wishlist 🌟</h3>
              <div className="space-y-2">
                {data.receiver.wishlist_items.map(item => (
                  <WishlistItemCard key={item.id} item={item} compact themeTone="blue" />
                ))}
              </div>
            </div>
          ) : (
            <div className="text-center text-gray-400 text-sm mt-2">
              <p>Non ha ancora aggiunto desideri 😊</p>
              <p className="text-xs mt-1">Potrà aggiungerli in qualsiasi momento!</p>
            </div>
          )}
        </div>
      )}

      {!isLocked && (
        <div className="card mb-6 text-center bg-green-50 border-green-200">
          <div className="text-3xl mb-2">⏳</div>
          <h2 className="text-xl font-display text-xmas-green">In attesa del sorteggio</h2>
          <p className="text-gray-500 text-sm mt-1">L'organizzatore non ha ancora effettuato le assegnazioni. Intanto, aggiorna la tua wishlist!</p>
        </div>
      )}

      {/* Wishlist editor */}
      <div className="card mb-6">
        <WishlistEditor
          participantToken={participantToken!}
          items={data.wishlist_items}
          onUpdate={reload}
        />
      </div>

      {/* Save link */}
      <div className="card bg-yellow-50 border-yellow-200">
        <div className="flex items-start gap-3">
          <div className="text-2xl">🔗</div>
          <div className="flex-1">
            <h3 className="font-bold text-gray-800 text-sm">Salva il tuo link personale</h3>
            <p className="text-gray-500 text-xs mt-0.5">Questo link è il tuo accesso personale all'evento. Salvalo nei preferiti!</p>
            <button
              onClick={() => copy(window.location.href)}
              className="mt-2 text-xs font-bold text-xmas-green hover:text-xmas-green-dark transition-colors"
            >
              {copied ? '✅ Link copiato!' : '📋 Copia link'}
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}
