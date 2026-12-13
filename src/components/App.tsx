import { useDepartureBoard } from '../hooks/useDepartureBoard'
import { DepartureBoard } from './DepartureBoard'
import { KeyForm } from './KeyForm'

export function App() {
  const board = useDepartureBoard()

  if (!board.hasApiKey) {
    return <KeyForm onSave={board.saveKey} />
  }

  return (
    <DepartureBoard
      settings={board.settings}
      departures={board.upcoming}
      lines={board.lines}
      now={board.now}
      error={board.error}
      isFirstLoad={board.isFirstLoad}
      loading={board.loading}
      updatedAt={board.updatedAt}
      onRefresh={board.refresh}
      onClearKey={board.clearKey}
    />
  )
}
