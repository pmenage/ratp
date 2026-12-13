import { computeEta, delayMinutes } from '../lib/departures'
import { formatClock } from '../lib/time'
import type { Departure, LineInfo } from '../types'
import { EtaLabel } from './EtaLabel'
import { LineBadge } from './LineBadge'

type Props = {
  departure: Departure
  line?: LineInfo
  now: number
}

export function DepartureRow({ departure, line, now }: Props) {
  const delay = delayMinutes(departure)

  return (
    <li>
      <LineBadge lineId={departure.lineId} line={line} />
      <div className="dest">
        <strong>{departure.destination}</strong>
        <span className="muted">
          {formatClock(departure.time)}
          {delay >= 1 && <span className="late"> · +{delay} min</span>}
        </span>
      </div>
      <EtaLabel eta={computeEta(departure, now)} time={departure.time} />
    </li>
  )
}
