import { ErrorScreen } from '../components/StatusScreen'

export default function NotFound() {
  return (
    <ErrorScreen
      title="Pagina non trovata"
      message="Il link potrebbe essere incompleto o non essere più valido. Controlla di averlo copiato per intero."
    />
  )
}
