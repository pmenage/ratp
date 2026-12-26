import type { Trip } from '../types'
import { LineBadge } from './LineBadge'

type Props = {
  trips: Trip[]
  onSelect: (trip: Trip) => void
}

export function TripList({ trips, onSelect }: Props) {
  return (
    <ul className="trips">
      {trips.map((trip) => (
        <li key={trip.id}>
          <button onClick={() => onSelect(trip)}>
            <LineBadge lineId={trip.line.name} line={trip.line} />
            <span className="trip">
              <strong>{trip.stop.stopName}</strong>
              <span>→ {trip.stop.arrival}</span>
              {trip.note && <span className="muted">{trip.note}</span>}
            </span>
          </button>
        </li>
      ))}
    </ul>
  )
}
