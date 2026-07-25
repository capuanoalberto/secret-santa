import { useMemo } from 'react'

interface Flake {
  id: number
  left: number
  size: number
  duration: number
  delay: number
  opacity: number
}

const FLAKE_COUNT = 26

/**
 * Neve discreta: piccoli punti chiari, non glifi.
 * Decorativa e non interattiva; si ferma con prefers-reduced-motion.
 */
export default function Snow() {
  const flakes = useMemo<Flake[]>(
    () =>
      Array.from({ length: FLAKE_COUNT }, (_, id) => ({
        id,
        left: Math.random() * 100,
        size: Math.random() * 3 + 1.5,
        duration: Math.random() * 14 + 14,
        delay: Math.random() * -28,
        opacity: Math.random() * 0.35 + 0.15,
      })),
    [],
  )

  return (
    <div className="pointer-events-none fixed inset-0 z-0 overflow-hidden" aria-hidden="true">
      {flakes.map(f => (
        <span
          key={f.id}
          className="absolute top-0 rounded-full bg-cream-100 animate-snow-fall"
          style={{
            left: `${f.left}%`,
            width: `${f.size}px`,
            height: `${f.size}px`,
            opacity: f.opacity,
            animationDuration: `${f.duration}s`,
            animationDelay: `${f.delay}s`,
          }}
        />
      ))}
    </div>
  )
}
