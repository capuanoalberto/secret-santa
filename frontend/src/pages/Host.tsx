import { useCallback, useState } from 'react'
import { useParams } from 'react-router-dom'
import { assignRandom, getHostDashboard, resetAssignments } from '../api/client'
import Badge from '../components/Badge'
import Button from '../components/Button'
import { Card, CardHeader } from '../components/Card'
import ConfirmDialog from '../components/ConfirmDialog'
import CopyField from '../components/CopyField'
import EmptyState from '../components/EmptyState'
import Icon from '../components/Icon'
import Page from '../components/Page'
import PageHeader, { EventFacts } from '../components/PageHeader'
import { ErrorScreen, LoadingScreen } from '../components/StatusScreen'
import { useToast } from '../components/Toast'
import { useAsyncData } from '../hooks/useAsyncData'
import { getErrorMessage } from '../lib/errors'
import { pluralize } from '../lib/format'
import { hostSession } from '../lib/storage'

const MIN_PARTICIPANTS = 2

type PendingAction = 'draw' | 'reset' | null

export default function Host() {
  const { hostToken } = useParams<{ hostToken: string }>()
  const toast = useToast()
  const [pending, setPending] = useState<PendingAction>(null)
  const [working, setWorking] = useState(false)

  const fetchDashboard = useCallback(() => getHostDashboard(hostToken!), [hostToken])
  const { data, error, reload } = useAsyncData(
    fetchDashboard,
    'Non riesco ad aprire la dashboard. Controlla di aver copiato il link per intero.',
  )

  const runDraw = async () => {
    setWorking(true)
    try {
      await assignRandom(hostToken!)
      setPending(null)
      reload()
      toast('Sorteggio completato: ognuno vede il suo abbinamento')
    } catch (err) {
      toast(getErrorMessage(err, 'Il sorteggio non è riuscito. Riprova.'), 'error')
    }
    setWorking(false)
  }

  const runReset = async () => {
    setWorking(true)
    try {
      await resetAssignments(hostToken!)
      setPending(null)
      reload()
      toast('Abbinamenti annullati: l’evento è di nuovo aperto')
    } catch (err) {
      toast(getErrorMessage(err, 'Non riesco ad annullare gli abbinamenti. Riprova.'), 'error')
    }
    setWorking(false)
  }

  if (error) return <ErrorScreen title="Dashboard non raggiungibile" message={error} />
  if (!data) return <LoadingScreen message="Carico la dashboard…" />

  const { event, participants, assignments } = data
  const isLocked = event.status === 'LOCKED'
  const joinToken = event.join_token || hostSession.joinTokenFor(event.id) || ''
  const joinLink = `${window.location.origin}/join/${joinToken}`
  const canDraw = participants.length >= MIN_PARTICIPANTS

  return (
    <Page width="lg">
      <PageHeader
        eyebrow="Dashboard organizzatore"
        title={event.name}
        facts={
          <>
            {isLocked ? (
              <Badge tone="green" surface="dark" icon="lock">
                Sorteggio fatto
              </Badge>
            ) : (
              <Badge tone="gold" surface="dark" icon="unlock">
                Iscrizioni aperte
              </Badge>
            )}
            <EventFacts
              budget={event.budget}
              eventDate={event.event_date}
              participantCount={participants.length}
            />
          </>
        }
      />

      <div className="space-y-4">
        {/* Il passo successivo cambia in base allo stato dell'evento. */}
        {!isLocked && !canDraw && (
          <Card highlight>
            <CardHeader
              title="Invita le persone"
              icon="link"
              description={`Servono almeno ${MIN_PARTICIPANTS} partecipanti per sorteggiare. Al momento ${
                participants.length === 0 ? 'non c’è ancora nessuno' : 'ce n’è solo uno'
              }.`}
            />
            <CopyField
              label="Link di invito"
              value={joinLink}
              description="Condividilo pure liberamente: chi lo apre entra senza registrarsi."
            />
          </Card>
        )}

        {!isLocked && canDraw && (
          <Card highlight>
            <CardHeader
              title="Tutto pronto per il sorteggio"
              icon="shuffle"
              description={`${pluralize(participants.length, 'persona è dentro', 'persone sono dentro')}. Il sorteggio abbina tutti in modo casuale, senza che nessuno peschi sé stesso.`}
            />
            <Button size="lg" icon="shuffle" onClick={() => setPending('draw')} fullWidth>
              Avvia il sorteggio
            </Button>
            <p className="mt-3 flex items-start gap-2 text-[13px] leading-relaxed text-ink-500">
              <Icon name="info" size={15} className="mt-0.5 text-gold-600" />
              Da quel momento le iscrizioni si chiudono. Potrai comunque annullare e rifare il sorteggio.
            </p>
          </Card>
        )}

        {isLocked && (
          <Card>
            <CardHeader
              title="Abbinamenti"
              icon="gift"
              count={assignments.length}
              description="Ogni partecipante vede solo il proprio. Questa è l’unica vista completa."
            />
            {assignments.length === 0 ? (
              <EmptyState icon="alert" title="Nessun abbinamento registrato" />
            ) : (
              <ul className="space-y-2">
                {assignments.map(a => (
                  <li
                    key={a.giver_id}
                    className="flex items-center gap-3 rounded-xl border border-cream-300 bg-cream-100/70 p-3"
                  >
                    <Avatar name={a.giver_name} />
                    <span className="min-w-0 flex-1 truncate font-medium text-ink-900">{a.giver_name}</span>
                    <Icon name="arrowRight" size={17} className="text-gold-600" />
                    <span className="min-w-0 flex-1 truncate text-right font-medium text-pine-700 sm:text-left">
                      {a.receiver_name}
                    </span>
                  </li>
                ))}
              </ul>
            )}
          </Card>
        )}

        {/* Partecipanti */}
        <Card>
          <CardHeader
            title="Partecipanti"
            icon="users"
            count={participants.length}
            description="Chi non ha ancora scritto la wishlist rischia un regalo a caso: mandagli un promemoria."
          />
          {participants.length === 0 ? (
            <EmptyState
              icon="users"
              title="Ancora nessuno"
              description="Usa il link di invito per far entrare le prime persone."
            />
          ) : (
            <ul className="space-y-2">
              {participants.map(p => (
                <li
                  key={p.id}
                  className="flex items-center gap-3 rounded-xl border border-cream-300 bg-cream-100/70 p-3"
                >
                  <Avatar name={p.name} />
                  <span className="min-w-0 flex-1 truncate font-medium text-ink-900">{p.name}</span>
                  {p.wishlist_items.length > 0 ? (
                    <Badge tone="green" icon="check">
                      {pluralize(p.wishlist_items.length, 'desiderio', 'desideri')}
                    </Badge>
                  ) : (
                    <Badge tone="neutral">Wishlist vuota</Badge>
                  )}
                </li>
              ))}
            </ul>
          )}
        </Card>

        {/* Link */}
        <Card>
          <CardHeader title="Link" icon="link" />
          <div className="space-y-3">
            {!isLocked && canDraw && (
              <CopyField
                label="Link di invito"
                value={joinLink}
                description="Chi lo apre entra senza registrarsi."
              />
            )}
            <CopyField
              label="Link della dashboard"
              value={window.location.href}
              description="Ti riporta qui. Tienilo per te: chi ce l’ha può gestire l’evento e vedere tutti gli abbinamenti."
              privateHint
            />
          </div>
        </Card>

        {/* Azione distruttiva, tenuta in fondo e visivamente separata. */}
        {isLocked && (
          <div className="rounded-card border border-berry-600/25 bg-berry-600/[0.07] p-5">
            <h2 className="font-semibold text-cream-50">Annullare il sorteggio?</h2>
            <p className="mt-1 text-sm leading-relaxed text-cream-200/75">
              Gli abbinamenti vengono cancellati e le iscrizioni riaperte. Chi aveva già scoperto il proprio
              destinatario continuerà a ricordarselo.
            </p>
            <Button variant="outlineLight" size="sm" icon="unlock" className="mt-4" onClick={() => setPending('reset')}>
              Annulla gli abbinamenti
            </Button>
          </div>
        )}
      </div>

      <ConfirmDialog
        open={pending === 'draw'}
        icon="shuffle"
        title="Avviare il sorteggio?"
        description={`${pluralize(participants.length, 'partecipante verrà abbinato', 'partecipanti verranno abbinati')} in modo casuale e le iscrizioni si chiuderanno.`}
        confirmLabel="Sorteggia"
        loading={working}
        onConfirm={runDraw}
        onCancel={() => setPending(null)}
      />

      <ConfirmDialog
        open={pending === 'reset'}
        tone="danger"
        icon="unlock"
        title="Annullare gli abbinamenti?"
        description="Tutti gli abbinamenti saranno cancellati e l’evento tornerà aperto alle iscrizioni."
        confirmLabel="Annulla gli abbinamenti"
        cancelLabel="Lascia com’è"
        loading={working}
        onConfirm={runReset}
        onCancel={() => setPending(null)}
      />
    </Page>
  )
}

function Avatar({ name }: { name: string }) {
  return (
    <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-pine-700 text-sm font-semibold text-cream-100">
      {name.trim().charAt(0).toUpperCase() || '?'}
    </span>
  )
}
