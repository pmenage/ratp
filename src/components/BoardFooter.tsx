import { formatClockWithSeconds } from '../lib/time'
import { ClearKeyButton } from './ClearKeyButton'

type Props = {
  loading: boolean
  updatedAt: Date | null
  onRefresh: () => void
  onClearKey: () => void
}

export function BoardFooter({ loading, updatedAt, onRefresh, onClearKey }: Props) {
  return (
    <footer>
      <button onClick={onRefresh} disabled={loading}>
        {loading ? 'Mise à jour…' : 'Actualiser'}
      </button>
      <p className="muted small">
        {updatedAt && `Mis à jour à ${formatClockWithSeconds(updatedAt)}`}
      </p>
      <ClearKeyButton onClearKey={onClearKey} />
    </footer>
  )
}
