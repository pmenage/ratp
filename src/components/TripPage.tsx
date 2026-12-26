import { useState } from 'react'
import { TRIPS } from '../config'
import type { Trip } from '../types'
import { SettingsButtons } from './SettingsButtons'
import { StopBoard } from './StopBoard'
import { TripList } from './TripList'

type Props = {
  apiKey: string
  onChangeProfile: () => void
  onClearKey: () => void
}

/** Profile F: pick a trip, then see its departures. The choice is not remembered. */
export function TripPage({ apiKey, onChangeProfile, onClearKey }: Props) {
  const [trip, setTrip] = useState<Trip | null>(null)

  if (trip) {
    return (
      <StopBoard
        settings={trip.stop}
        apiKey={apiKey}
        onBack={() => setTrip(null)}
        onChangeProfile={onChangeProfile}
        onClearKey={onClearKey}
      />
    )
  }

  return (
    <main>
      <header>
        <p className="label">Prochains passages</p>
        <h1>Quel arrêt ?</h1>
      </header>
      <TripList trips={TRIPS} onSelect={setTrip} />
      <footer>
        <SettingsButtons onChangeProfile={onChangeProfile} onClearKey={onClearKey} />
      </footer>
    </main>
  )
}
