/**
 * Le date evento arrivano come "YYYY-MM-DD".
 * `new Date('2026-12-24')` verrebbe interpretata come mezzanotte UTC e nei
 * fusi a ovest di Greenwich mostrerebbe il giorno precedente: costruiamo
 * quindi la data nel fuso locale a partire dai singoli campi.
 */
export function formatEventDate(value: string | null, style: 'long' | 'short' = 'long'): string | null {
  if (!value) return null
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value.trim())
  if (!match) return null
  const [, year, month, day] = match
  const date = new Date(Number(year), Number(month) - 1, Number(day))
  if (Number.isNaN(date.getTime())) return null
  return date.toLocaleDateString(
    'it-IT',
    style === 'long'
      ? { day: 'numeric', month: 'long', year: 'numeric' }
      : { day: 'numeric', month: 'short' },
  )
}

export function formatBudget(budget: number | null): string | null {
  if (budget == null) return null
  return new Intl.NumberFormat('it-IT', {
    style: 'currency',
    currency: 'EUR',
    maximumFractionDigits: 0,
  }).format(budget)
}

/** "1 partecipante" / "5 partecipanti" */
export function pluralize(count: number, singular: string, plural: string): string {
  return `${count} ${count === 1 ? singular : plural}`
}

/** Oggi in formato YYYY-MM-DD, per il `min` del selettore di data. */
export function todayISO(): string {
  const now = new Date()
  const month = String(now.getMonth() + 1).padStart(2, '0')
  const day = String(now.getDate()).padStart(2, '0')
  return `${now.getFullYear()}-${month}-${day}`
}
