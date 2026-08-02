import { useCallback } from 'react'
import { useParams } from 'react-router-dom'
import { getMe } from '../api/client'
import type { MeOut } from '../api/client'
import Badge from '../components/Badge'
import { Card, CardHeader } from '../components/Card'
import CopyField from '../components/CopyField'
import EmptyState from '../components/EmptyState'
import Icon from '../components/Icon'
import Page from '../components/Page'
import PageHeader, { EventFacts } from '../components/PageHeader'
import { ErrorScreen, LoadingScreen } from '../components/StatusScreen'
import WishlistEditor from '../components/WishlistEditor'
import WishlistItemCard from '../components/WishlistItemCard'
import { useAsyncData } from '../hooks/useAsyncData'

export default function Me() {
  const { participantToken } = useParams<{ participantToken: string }>()

  const fetchMe = useCallback(() => getMe(participantToken!), [participantToken])
  const { data, error, reload } = useAsyncData(
    fetchMe,
    'Non riesco a caricare la tua pagina. Il link potrebbe non essere più valido.',
  )

  if (error) return <ErrorScreen title="Accesso non riuscito" message={error} />
  if (!data) return <LoadingScreen message="Carico la tua pagina…" />

  const isLocked = data.event_status === 'LOCKED'

  return (
    <Page>
      <PageHeader
        eyebrow={`Ciao, ${data.name}`}
        title={data.event_name}
        facts={
          <>
            {isLocked ? (
              <Badge tone="green" surface="dark" icon="lock">
                Sorteggio fatto
              </Badge>
            ) : (
              <Badge tone="gold" surface="dark" icon="clock">
                In attesa del sorteggio
              </Badge>
            )}
            <EventFacts budget={data.budget} eventDate={data.event_date} />
          </>
        }
      />

      <div className="space-y-4">
        {isLocked && data.receiver && <Reveal receiver={data.receiver} />}
        {isLocked && !data.receiver && <MissedDraw />}
        {!isLocked && <Waiting />}

        {/* Le idee regalo sono il cuore della pagina: stanno sempre in evidenza. */}
        <Card>
          <WishlistEditor
            participantToken={participantToken!}
            items={data.wishlist_items}
            onUpdate={reload}
          />
        </Card>

        <Card>
          <CardHeader
            title="Il tuo accesso"
            icon="link"
            description="Questo link è personale: salvalo per rientrare da qualsiasi dispositivo."
          />
          <CopyField label="Link personale" value={window.location.href} privateHint />
        </Card>
      </div>
    </Page>
  )
}

function Reveal({ receiver }: { receiver: NonNullable<MeOut['receiver']> }) {
  return (
    <Card highlight className="animate-reveal bg-gradient-to-b from-gold-100 to-cream-50">
      <div className="text-center">
        <span className="mx-auto mb-3 grid h-12 w-12 place-items-center rounded-full bg-berry-600 text-white">
          <Icon name="gift" size={24} />
        </span>
        <p className="text-sm font-medium text-ink-500">Farai il regalo a</p>
        <p className="mt-1 font-display text-3xl font-semibold text-pine-800 sm:text-4xl">{receiver.name}</p>
      </div>

      <div className="mt-6">
        <h3 className="mb-3 flex items-center gap-2 text-sm font-semibold uppercase tracking-[0.14em] text-gold-600">
          <Icon name="list" size={15} />
          Le sue idee regalo
        </h3>
        {receiver.wishlist_items.length > 0 ? (
          <div className="space-y-2">
            {receiver.wishlist_items.map(item => (
              <WishlistItemCard key={item.id} item={item} onGoldSurface />
            ))}
          </div>
        ) : (
          <EmptyState
            icon="clock"
            title="Non ha ancora scritto nulla"
            description="Può aggiungere le sue idee in qualsiasi momento: ripassa di qui più avanti."
          />
        )}
      </div>
    </Card>
  )
}

function MissedDraw() {
  return (
    <Card>
      <div className="flex gap-3.5">
        <span className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-berry-100 text-berry-600">
          <Icon name="alert" size={20} />
        </span>
        <div>
          <h2 className="font-semibold text-pine-800">Non risulti nel sorteggio</h2>
          <p className="mt-1 text-sm leading-relaxed text-ink-500">
            Il sorteggio è stato fatto prima che ti unissi. Scrivi all’organizzatore: può ripeterlo per
            includere anche te.
          </p>
        </div>
      </div>
    </Card>
  )
}

function Waiting() {
  return (
    <Card>
      <div className="flex gap-3.5">
        <span className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-cream-200 text-gold-600">
          <Icon name="clock" size={20} />
        </span>
        <div>
          <h2 className="font-semibold text-pine-800">Il sorteggio non è ancora partito</h2>
          <p className="mt-1 text-sm leading-relaxed text-ink-500">
            Nel frattempo scrivi le tue idee regalo: chi ti verrà assegnato le vedrà appena l’organizzatore
            avvia il sorteggio.
          </p>
        </div>
      </div>
    </Card>
  )
}
