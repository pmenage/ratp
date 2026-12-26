import { useDepartureBoard } from '../hooks/useDepartureBoard'
import type { StopSettings } from '../types'
import { DepartureBoard } from './DepartureBoard'

type Props = {
  settings: StopSettings
  apiKey: string
  onBack?: () => void
  onChangeProfile?: () => void
  onClearKey: () => void
}

/** Live departure board of one stop. */
export function StopBoard({ settings, apiKey, onBack, onChangeProfile, onClearKey }: Props) {
  const board = useDepartureBoard(settings, apiKey)

  return (
    <DepartureBoard
      settings={settings}
      departures={board.upcoming}
      lines={board.lines}
      now={board.now}
      error={board.error}
      isFirstLoad={board.isFirstLoad}
      loading={board.loading}
      updatedAt={board.updatedAt}
      onRefresh={board.refresh}
      onBack={onBack}
      onChangeProfile={onChangeProfile}
      onClearKey={onClearKey}
    />
  )
}
