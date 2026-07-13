import { useState, useEffect, useCallback } from 'react'
import { useParams } from 'react-router-dom'
import { getMe } from '../api/client'
import type { MeOut } from '../api/client'
import WishlistEditor from '../components/WishlistEditor'

export default function Me() {
  const { participantToken } = useParams<{ participantToken: string }>()
  const [data, setData] = useState<MeOut | null>(null)
  const [error, setError] = useState('')
  const [copied, setCopied] = useState(false)

  const load = useCallback(() => {
    if (!participantToken) return
    getMe(participantToken)
      .then(setData)
      .catch(() => setError('Non riesco a caricare i tuoi dati. Il link potrebbe essere scaduto.'))
  }, [participantToken])

  useEffect(() => { load() }, [load])

  const copyLink = () => {
    navigator.clipboard.writeText(window.location.href)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  if (error) {
    return (
      <div className="min-h-screen flex items-center justify-center px-4">
        <div className="card max-w-sm w-full text-center">
          <div className="text-5xl mb-4">😔</div>
          <h2 className="text-2xl font-display text-xmas-red mb-2">Ops!</h2>
          <p className="text-gray-500 text-sm">{error}</p>
        </div>
      </div>
    )
  }

  if (!data) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="text-5xl animate-spin">⭐</div>
          <p className="mt-4 text-gray-500 font-body">Caricamento...</p>
        </div>
      </div>
    )
  }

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
          {data.budget && <span className="text-xs font-semibold bg-yellow-100 text-yellow-700 px-3 py-1 rounded-full">💰 €{data.budget}</span>}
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
                  <div key={item.id} className="bg-white rounded-2xl p-3 flex gap-3 items-start border border-yellow-100 shadow-sm">
                    <div className="text-xl">{item.theme ? item.theme.split(' ')[0] : '🎁'}</div>
                    <div className="flex-1 min-w-0">
                      <p className="font-bold text-gray-800 text-sm">{item.title}</p>
                      {item.description && <p className="text-xs text-gray-500 mt-0.5">{item.description}</p>}
                      {item.url && (
                        <a href={item.url} target="_blank" rel="noopener noreferrer"
                          className="text-xs text-xmas-green font-semibold mt-1 inline-flex items-center gap-1 hover:underline">
                          🔗 {item.url.includes('amazon') ? 'Cerca su Amazon' : 'Vedi prodotto'}
                        </a>
                      )}
                    </div>
                  </div>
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
          onUpdate={load}
        />
      </div>

      {/* Save link */}
      <div className="card bg-yellow-50 border-yellow-200">
        <div className="flex items-start gap-3">
          <div className="text-2xl">🔗</div>
          <div className="flex-1">
            <h3 className="font-bold text-gray-800 text-sm">Salva il tuo link personale</h3>
            <p className="text-gray-500 text-xs mt-0.5">Questo link è il tuo accesso personale all'evento. Salvalo nei preferiti!</p>
            <button onClick={copyLink} className="mt-2 text-xs font-bold text-xmas-green hover:text-xmas-green-dark transition-colors">
              {copied ? '✅ Link copiato!' : '📋 Copia link'}
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}
