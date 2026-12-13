import { formatClockWithSeconds } from '../lib/time'

type Props = {
  loading: boolean
  updatedAt: Date | null
  onRefresh: () => void
  onClearKey: () => void
}

export function BoardFooter({ loading, updatedAt, onRefresh, onClearKey }: Props) {
  const handleClearKey = () => {
    if (confirm('Effacer la clé API enregistrée sur cet appareil ?')) {
      onClearKey()
    }
  }

  return (
    <footer>
      <button onClick={onRefresh} disabled={loading}>
        {loading ? 'Mise à jour…' : 'Actualiser'}
      </button>
      <p className="muted small">
        {updatedAt && `Mis à jour à ${formatClockWithSeconds(updatedAt)}`}
      </p>
      <button className="secondary" onClick={handleClearKey}>
        Changer de clé API
      </button>
    </footer>
  )
}
