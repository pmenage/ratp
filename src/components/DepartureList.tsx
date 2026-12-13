import type { Departure, LineInfo } from '../types'
import { DepartureRow } from './DepartureRow'

type Props = {
  departures: Departure[]
  lines: Record<string, LineInfo>
  now: number
}

export function DepartureList({ departures, lines, now }: Props) {
  return (
    <ul className="departures">
      {departures.map((departure, index) => (
        <DepartureRow
          key={`${departure.lineId}-${departure.time.getTime()}-${index}`}
          departure={departure}
          line={lines[departure.lineId]}
          now={now}
        />
      ))}
    </ul>
  )
}
