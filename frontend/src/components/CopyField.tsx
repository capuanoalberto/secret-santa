import Button from './Button'
import Icon from './Icon'
import { useCopyToClipboard } from '../hooks/useCopyToClipboard'
import { useToast } from './Toast'

interface Props {
  label: string
  value: string
  description?: string
  /** Il link organizzatore va tenuto privato: lo segnaliamo esplicitamente. */
  privateHint?: boolean
}

/**
 * Mostra il link per intero invece di troncarlo: chi condivide deve poter
 * verificare cosa sta copiando, e poterlo selezionare a mano se serve.
 */
export default function CopyField({ label, value, description, privateHint = false }: Props) {
  const { copied, copy } = useCopyToClipboard()
  const toast = useToast()

  const handleCopy = async () => {
    try {
      await copy(value)
      toast('Link copiato negli appunti')
    } catch {
      toast('Non riesco a copiare: seleziona il link a mano', 'error')
    }
  }

  return (
    <div className="rounded-xl border border-cream-300 bg-cream-100/70 p-3.5">
      <div className="mb-2 flex items-center gap-2">
        <span className="text-[13px] font-semibold text-ink-900">{label}</span>
        {privateHint && (
          <span className="inline-flex items-center gap-1 rounded-full bg-berry-100 px-2 py-0.5 text-[11px] font-semibold text-berry-700">
            <Icon name="lock" size={11} />
            privato
          </span>
        )}
      </div>
      {description && <p className="mb-2.5 text-[13px] leading-relaxed text-ink-500">{description}</p>}
      <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
        <code className="link-box flex-1 rounded-lg border border-cream-300 bg-white px-3 py-2.5 text-ink-700">
          {value}
        </code>
        <Button
          variant="outline"
          size="sm"
          icon={copied ? 'check' : 'copy'}
          onClick={handleCopy}
          className="sm:h-11 sm:shrink-0"
        >
          {copied ? 'Copiato' : 'Copia'}
        </Button>
      </div>
    </div>
  )
}
