import { useEffect, useState } from 'react'

interface Flake {
  id: number
  left: number
  size: number
  duration: number
  delay: number
  char: string
}

const CHARS = ['❄', '❅', '❆', '✦', '·']

export default function Snow() {
  const [flakes, setFlakes] = useState<Flake[]>([])

  useEffect(() => {
    const generated: Flake[] = Array.from({ length: 30 }, (_, i) => ({
      id: i,
      left: Math.random() * 100,
      size: Math.random() * 16 + 10,
      duration: Math.random() * 10 + 8,
      delay: Math.random() * 10,
      char: CHARS[Math.floor(Math.random() * CHARS.length)],
    }))
    setFlakes(generated)
  }, [])

  return (
    <div className="fixed inset-0 pointer-events-none overflow-hidden z-0" aria-hidden>
      {flakes.map(f => (
        <span
          key={f.id}
          className="snowflake text-xmas-gold-light opacity-60 select-none"
          style={{
            left: `${f.left}%`,
            fontSize: `${f.size}px`,
            animationDuration: `${f.duration}s`,
            animationDelay: `${f.delay}s`,
          }}
        >
          {f.char}
        </span>
      ))}
    </div>
  )
}
