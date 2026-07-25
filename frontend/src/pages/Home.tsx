import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { createEvent } from '../api/client'
import Button from '../components/Button'
import { Card, CardHeader } from '../components/Card'
import Icon from '../components/Icon'
import type { IconName } from '../components/Icon'
import Page from '../components/Page'
import { TextField } from '../components/Field'
import { useToast } from '../components/Toast'
import { getErrorMessage } from '../lib/errors'
import { todayISO } from '../lib/format'
import { hostSession } from '../lib/storage'

const STEPS: { icon: IconName; title: string; text: string }[] = [
  { icon: 'sparkles', title: 'Crea l’evento', text: 'Un nome, il tuo, e — se vuoi — budget e data.' },
  { icon: 'link', title: 'Condividi il link', text: 'Chi partecipa entra con un clic, senza registrarsi.' },
  { icon: 'shuffle', title: 'Sorteggia', text: 'Ognuno scopre a chi fa il regalo. Tu compreso.' },
]

interface FormErrors {
  name?: string
  host_name?: string
  budget?: string
}

export default function Home() {
  const navigate = useNavigate()
  const toast = useToast()
  const [form, setForm] = useState({ name: '', host_name: '', budget: '', event_date: '' })
  const [errors, setErrors] = useState<FormErrors>({})
  const [loading, setLoading] = useState(false)

  const update = (field: keyof typeof form) => (e: React.ChangeEvent<HTMLInputElement>) => {
    setForm(f => ({ ...f, [field]: e.target.value }))
    setErrors(prev => ({ ...prev, [field]: undefined }))
  }

  const validate = (): FormErrors => {
    const next: FormErrors = {}
    if (!form.name.trim()) next.name = 'Dai un nome all’evento'
    if (!form.host_name.trim()) next.host_name = 'Serve il tuo nome, così i partecipanti sanno chi organizza'
    if (form.budget) {
      const parsed = Number(form.budget)
      if (!Number.isFinite(parsed) || parsed < 1) next.budget = 'Inserisci un importo maggiore di zero'
    }
    return next
  }

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault()
    const found = validate()
    setErrors(found)
    if (Object.keys(found).length > 0) return

    setLoading(true)
    try {
      const result = await createEvent({
        name: form.name.trim(),
        host_name: form.host_name.trim(),
        budget: form.budget ? Number(form.budget) : undefined,
        event_date: form.event_date || undefined,
      })
      hostSession.save({ eventId: result.id, joinToken: result.join_token, hostToken: result.host_token })
      navigate(`/host/${result.host_token}`)
    } catch (err) {
      toast(getErrorMessage(err, 'Non riesco a creare l’evento. Riprova tra un istante.'), 'error')
      setLoading(false)
    }
  }

  return (
    <Page width="lg" header={false}>
      {/* Hero */}
      <div className="pt-4 text-center sm:pt-10">
        <span className="mx-auto mb-5 grid h-14 w-14 place-items-center rounded-2xl border border-gold-400/30 bg-gold-500/10 text-gold-400">
          <Icon name="tree" size={28} />
        </span>
        <h1 className="font-display text-4xl font-semibold leading-[1.1] text-cream-50 sm:text-5xl">
          Secret Santa
        </h1>
        <p className="mx-auto mt-4 max-w-md text-[17px] leading-relaxed text-cream-200/85">
          Crea lo scambio di regali, condividi un link e lascia che il sorteggio pensi al resto.
        </p>
        <p className="mt-3 inline-flex items-center gap-1.5 text-sm text-gold-300">
          <Icon name="check" size={15} />
          Nessuna registrazione, per nessuno
        </p>
      </div>

      {/* Come funziona */}
      <ol className="my-10 grid gap-3 sm:my-12 sm:grid-cols-3">
        {STEPS.map((step, i) => (
          <li
            key={step.title}
            className="rounded-xl border border-cream-100/12 bg-cream-100/[0.06] p-4 backdrop-blur-[2px]"
          >
            <div className="mb-2.5 flex items-center gap-2.5">
              <span className="grid h-8 w-8 place-items-center rounded-lg bg-gold-500/15 text-gold-300">
                <Icon name={step.icon} size={17} />
              </span>
              <span className="text-[11px] font-semibold uppercase tracking-[0.16em] text-cream-200/50">
                Passo {i + 1}
              </span>
            </div>
            <p className="font-medium text-cream-50">{step.title}</p>
            <p className="mt-1 text-sm leading-relaxed text-cream-200/70">{step.text}</p>
          </li>
        ))}
      </ol>

      {/* Creazione evento */}
      <Card highlight>
        <CardHeader
          title="Crea il tuo evento"
          icon="sparkles"
          description="Ci vogliono meno di trenta secondi. Potrai modificare i dettagli dopo."
        />
        <form onSubmit={handleCreate} noValidate className="space-y-4">
          <TextField
            label="Nome dell’evento"
            placeholder="Natale in ufficio 2026"
            value={form.name}
            onChange={update('name')}
            error={errors.name}
            autoComplete="off"
          />
          <TextField
            label="Il tuo nome"
            hint="Comparirà ai partecipanti come organizzatore."
            placeholder="Alberto"
            value={form.host_name}
            onChange={update('host_name')}
            error={errors.host_name}
            autoComplete="given-name"
          />
          <div className="grid gap-4 sm:grid-cols-2">
            <TextField
              label="Budget per regalo"
              optional
              type="number"
              inputMode="numeric"
              min={1}
              step={1}
              placeholder="30"
              value={form.budget}
              onChange={update('budget')}
              error={errors.budget}
            />
            <TextField
              label="Data dello scambio"
              optional
              type="date"
              min={todayISO()}
              value={form.event_date}
              onChange={update('event_date')}
            />
          </div>

          <Button type="submit" size="lg" fullWidth loading={loading} iconRight="arrowRight" className="!mt-6">
            {loading ? 'Creo l’evento…' : 'Crea evento'}
          </Button>
        </form>
      </Card>

      <footer className="mt-10 text-center text-sm text-cream-200/45">
        <p>Open source · I link personali sono l’unica chiave d’accesso</p>
      </footer>
    </Page>
  )
}
