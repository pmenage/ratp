import type { ApiErrorKind, Departure, LineInfo, StopSettings } from '../types'
import { BoardFooter } from './BoardFooter'
import { DepartureList } from './DepartureList'
import { ErrorBanner } from './ErrorBanner'
import { StopHeader } from './StopHeader'

type Props = {
  settings: StopSettings
  departures: Departure[]
  lines: Record<string, LineInfo>
  now: number
  error: ApiErrorKind | null
  isFirstLoad: boolean
  loading: boolean
  updatedAt: Date | null
  onRefresh: () => void
  onClearKey: () => void
}

export function DepartureBoard(props: Props) {
  const { settings, departures, lines, now, error, isFirstLoad, loading, updatedAt } = props

  return (
    <main>
      <StopHeader settings={settings} lineName={lines[settings.line]?.name} />
      {error && <ErrorBanner kind={error} />}
      {isFirstLoad && !error && <p className="muted">Chargement…</p>}
      {!isFirstLoad && departures.length === 0 && (
        <p className="muted">Aucun passage prévu pour le moment.</p>
      )}
      <DepartureList departures={departures} lines={lines} now={now} />
      <BoardFooter
        loading={loading}
        updatedAt={updatedAt}
        onRefresh={props.onRefresh}
        onClearKey={props.onClearKey}
      />
    </main>
  )
}
