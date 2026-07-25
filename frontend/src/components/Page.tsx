import type { ReactNode } from 'react'
import SiteHeader from './SiteHeader'

const WIDTHS = {
  sm: 'max-w-md',
  md: 'max-w-xl',
  lg: 'max-w-3xl',
} as const

interface Props {
  children: ReactNode
  width?: keyof typeof WIDTHS
  /** La home ha il proprio marchio nell'hero e non ripete l'intestazione. */
  header?: boolean
}

export default function Page({ children, width = 'md', header = true }: Props) {
  return (
    <div className={`mx-auto w-full ${WIDTHS[width]} px-4 py-6 sm:py-10`}>
      {header && <SiteHeader />}
      {children}
    </div>
  )
}
