import type { ReactNode } from 'react'

const TONES = {
  yellow: 'bg-yellow-100 text-yellow-700',
  green: 'bg-green-100 text-green-700',
  blue: 'bg-blue-100 text-blue-700',
} as const

export type PillTone = keyof typeof TONES

/** Etichetta arrotondata usata per budget, data e conteggio partecipanti. */
export default function Pill({ tone, children }: { tone: PillTone; children: ReactNode }) {
  return (
    <span className={`text-xs font-semibold px-3 py-1 rounded-full ${TONES[tone]}`}>
      {children}
    </span>
  )
}
