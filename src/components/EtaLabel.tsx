import { formatClock } from '../lib/time'
import type { Eta } from '../types'

type Props = {
  eta: Eta
  time: Date
}

function label(eta: Eta, time: Date): string {
  switch (eta.kind) {
    case 'atStop':
      return "À l'arrêt"
    case 'imminent':
      return 'Imminent'
    case 'minutes':
      return `${eta.minutes} min`
    case 'later':
      return formatClock(time)
  }
}

export function EtaLabel({ eta, time }: Props) {
  return <span className="eta">{label(eta, time)}</span>
}
