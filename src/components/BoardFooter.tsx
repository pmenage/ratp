import { formatClockWithSeconds } from '../lib/time'
import { SettingsButtons } from './SettingsButtons'

type Props = {
  loading: boolean
  updatedAt: Date | null
  onRefresh: () => void
  onChangeProfile?: () => void
  onClearKey: () => void
}

export function BoardFooter({ loading, updatedAt, onRefresh, onChangeProfile, onClearKey }: Props) {
  return (
    <footer>
      <button onClick={onRefresh} disabled={loading}>
        {loading ? 'Mise à jour…' : 'Actualiser'}
      </button>
      <p className="muted small">
        {updatedAt && `Mis à jour à ${formatClockWithSeconds(updatedAt)}`}
      </p>
      <SettingsButtons onChangeProfile={onChangeProfile} onClearKey={onClearKey} />
    </footer>
  )
}
