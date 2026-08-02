import { useEffect, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { getEvent, joinEvent } from '../api/client'
import type { EventPublicOut } from '../api/client'
import Button from '../components/Button'
import { Card, CardHeader } from '../components/Card'
import { TextField } from '../components/Field'
import Icon from '../components/Icon'
import type { IconName } from '../components/Icon'
import Page from '../components/Page'
import PageHeader, { EventFacts } from '../components/PageHeader'
import { ErrorScreen, LoadingScreen } from '../components/StatusScreen'
import { useToast } from '../components/Toast'
import { getErrorMessage } from '../lib/errors'
import { participantSession } from '../lib/storage'

const NEXT_STEPS: { icon: IconName; text: string }[] = [
  { icon: 'list', text: 'Scrivi le tue idee regalo, così chi ti regala qualcosa non deve indovinare.' },
  { icon: 'shuffle', text: 'L’organizzatore avvia il sorteggio quando tutti sono dentro.' },
  { icon: 'gift', text: 'Scopri a chi fai il regalo — e vedi le sue idee.' },
]

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

export default function Join() {
  const { joinToken } = useParams<{ joinToken: string }>()
  const navigate = useNavigate()
  const toast = useToast()

  const [event, setEvent] = useState<EventPublicOut | null>(null)
  const [fetchError, setFetchError] = useState('')
  const [email, setEmail] = useState('')
  const [displayName, setDisplayName] = useState('')
  /** Il nome si chiede solo alle email mai viste prima. */
  const [needsName, setNeedsName] = useState(false)
  const [errors, setErrors] = useState<{ email?: string; name?: string }>({})
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    if (!joinToken) return
    // Chi ha già partecipato da questo browser salta direttamente alla sua pagina.
    const savedToken = participantSession.tokenForEvent(joinToken)
    if (savedToken) {
      navigate(`/me/${savedToken}`, { replace: true })
      return
    }
    getEvent(joinToken)
      .then(setEvent)
      .catch(() => setFetchError('Il link di invito non è valido o l’evento è stato rimosso.'))
  }, [joinToken, navigate])

  const submit = async (e: React.FormEvent) => {
    e.preventDefault()
    const trimmedEmail = email.trim()
    const trimmedName = displayName.trim()

    const next: typeof errors = {}
    if (!trimmedEmail) next.email = 'Serve un’email per ritrovare il tuo accesso'
    else if (!EMAIL_PATTERN.test(trimmedEmail)) next.email = 'Controlla l’indirizzo: sembra incompleto'
    if (needsName && !trimmedName) next.name = 'Come vuoi essere chiamato?'
    setErrors(next)
    if (Object.keys(next).length > 0) return

    setLoading(true)
    try {
      const result = await joinEvent(joinToken!, {
        email: trimmedEmail,
        display_name: needsName ? trimmedName : undefined,
      })

      if (result.status === 'needs_name') {
        setNeedsName(true)
        setLoading(false)
        return
      }

      participantSession.save({
        token: result.participant_token!,
        email: result.email!,
        name: result.name!,
        joinToken: joinToken!,
      })
      navigate(`/me/${result.participant_token}`, { replace: true })
    } catch (err) {
      // 409: l'email è stata registrata fra i due passi. Si ricomincia.
      setNeedsName(false)
      setDisplayName('')
      toast(getErrorMessage(err, 'Non riesco a farti entrare. Riprova tra un istante.'), 'error')
      setLoading(false)
    }
  }

  if (fetchError) return <ErrorScreen title="Invito non valido" message={fetchError} />
  if (!event) return <LoadingScreen message="Apro l’invito…" />

  const isLocked = event.status === 'LOCKED'

  return (
    <Page>
      <PageHeader
        eyebrow="Sei invitato"
        title={event.name}
        subtitle={
          <>
            Organizzato da <strong className="font-semibold text-cream-50">{event.host_name}</strong>
          </>
        }
        facts={
          <EventFacts
            budget={event.budget}
            eventDate={event.event_date}
            participantCount={event.participant_count}
          />
        }
      />

      {isLocked && (
        <div className="mb-4 flex gap-3 rounded-xl border border-gold-400/35 bg-gold-500/10 p-4 text-sm leading-relaxed text-gold-100">
          <Icon name="alert" size={18} className="mt-0.5 text-gold-300" />
          <p>
            Il sorteggio è già stato fatto. Puoi comunque entrare, ma resteresti senza abbinamento finché
            l’organizzatore non lo ripete: avvisalo prima di partecipare.
          </p>
        </div>
      )}

      <Card>
        <CardHeader title="Partecipa allo scambio" icon="user" />
        <form onSubmit={submit} noValidate className="space-y-4">
          {needsName ? (
            <>
              {/* L'email è già stata accettata: resta come promemoria, non come campo. */}
              <div className="flex items-center gap-2.5 rounded-xl border border-cream-300 bg-cream-100 px-3.5 py-2.5">
                <Icon name="mail" size={16} className="text-gold-600" />
                <span className="min-w-0 flex-1 truncate text-sm text-ink-700">{email.trim()}</span>
                <button
                  type="button"
                  onClick={() => {
                    setNeedsName(false)
                    setDisplayName('')
                  }}
                  className="text-[13px] font-medium text-gold-600 hover:underline"
                >
                  Cambia
                </button>
              </div>
              <TextField
                label="Come ti chiami?"
                hint="È il nome che vedranno gli altri partecipanti. Lo scegli ora e non sarà più modificabile."
                placeholder="Giulia"
                value={displayName}
                onChange={e => {
                  setDisplayName(e.target.value)
                  setErrors(p => ({ ...p, name: undefined }))
                }}
                error={errors.name}
                autoComplete="given-name"
                autoFocus
              />
            </>
          ) : (
            <TextField
              label="La tua email"
              hint="Non serve una password: se torni con la stessa email ritrovi il tuo profilo e le tue idee."
              type="email"
              placeholder="giulia@example.com"
              value={email}
              onChange={e => {
                setEmail(e.target.value)
                setErrors(p => ({ ...p, email: undefined }))
              }}
              error={errors.email}
              autoComplete="email"
              autoFocus
            />
          )}

          <Button type="submit" size="lg" fullWidth loading={loading} iconRight="arrowRight" className="!mt-6">
            {loading ? 'Un attimo…' : needsName ? 'Entra' : 'Continua'}
          </Button>
        </form>
      </Card>

      <section className="mt-6 rounded-card border border-cream-100/12 bg-cream-100/[0.06] p-5">
        <h2 className="mb-3.5 text-sm font-semibold uppercase tracking-[0.14em] text-gold-300">Cosa succede dopo</h2>
        <ol className="space-y-3">
          {NEXT_STEPS.map((step, i) => (
            <li key={i} className="flex gap-3">
              <span className="grid h-7 w-7 shrink-0 place-items-center rounded-lg bg-gold-500/15 text-gold-300">
                <Icon name={step.icon} size={15} />
              </span>
              <p className="pt-0.5 text-sm leading-relaxed text-cream-200/80">{step.text}</p>
            </li>
          ))}
        </ol>
      </section>
    </Page>
  )
}
