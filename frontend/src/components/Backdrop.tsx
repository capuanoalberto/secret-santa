/**
 * Bagliore caldo dietro il contenuto: rende il verde meno piatto.
 *
 * È un elemento reale nel flusso invece che uno pseudo-elemento fisso con
 * z-index negativo o un `background-attachment: fixed`: entrambe le varianti
 * lasciano bande non ridisegnate durante lo scorrimento.
 */
export default function Backdrop() {
  return (
    <div
      className="pointer-events-none absolute inset-0 z-0"
      aria-hidden="true"
      style={{
        backgroundImage: [
          'radial-gradient(1100px 520px at 50% 0%, rgba(201, 150, 63, 0.20), transparent 70%)',
          'radial-gradient(760px 420px at 88% 6%, rgba(193, 18, 31, 0.13), transparent 65%)',
          'radial-gradient(900px 500px at 8% 88%, rgba(47, 107, 79, 0.30), transparent 70%)',
        ].join(', '),
      }}
    />
  )
}
